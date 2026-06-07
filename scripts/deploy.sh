#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${DEPLOY_ENV_FILE:-$ROOT_DIR/deploy.env}"

log() {
  printf '[deploy] %s\n' "$*"
}

fail() {
  printf '[deploy] ERROR: %s\n' "$*" >&2
  exit 1
}

usage() {
  cat <<'EOF'
用法:
  DEPLOY_ENV_FILE=./deploy.env bash scripts/deploy.sh

环境变量:
  SSH_HOST              服务器地址，必填
  SSH_PORT              SSH 端口，默认 22
  SSH_BOOTSTRAP_USER    初始登录账号，默认 root
  SSH_PRIVATE_KEY       本地 SSH 私钥路径，必填
  DEPLOY_USER           服务器上创建的部署账号，默认 aicenter
  APP_NAME              应用名，默认 ai-center-prototype
  APP_DIR               服务器应用目录，默认 /opt/ai-center-prototype
  NGINX_SERVER_NAME     域名或 _，默认 _
EOF
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi

if [[ -f "$ENV_FILE" ]]; then
  log "加载配置文件: $ENV_FILE"
  # shellcheck disable=SC1090
  set -a
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  set +a
fi

SSH_HOST="${SSH_HOST:-}"
SSH_PORT="${SSH_PORT:-22}"
SSH_BOOTSTRAP_USER="${SSH_BOOTSTRAP_USER:-root}"
SSH_PRIVATE_KEY="${SSH_PRIVATE_KEY:-}"
DEPLOY_USER="${DEPLOY_USER:-aicenter}"
APP_NAME="${APP_NAME:-ai-center-prototype}"
APP_DIR="${APP_DIR:-/opt/ai-center-prototype}"
NGINX_SERVER_NAME="${NGINX_SERVER_NAME:-_}"
REMOTE_BASE_DIR="${REMOTE_BASE_DIR:-/tmp/$APP_NAME}"
REMOTE_SOURCE_DIR="$REMOTE_BASE_DIR/source"
REMOTE_PUBKEY_FILE="$REMOTE_BASE_DIR/deploy.pub"

[[ -n "$SSH_HOST" ]] || fail "缺少 SSH_HOST"
[[ -n "$SSH_PRIVATE_KEY" ]] || fail "缺少 SSH_PRIVATE_KEY"
[[ -f "$SSH_PRIVATE_KEY" ]] || fail "SSH_PRIVATE_KEY 不存在: $SSH_PRIVATE_KEY"
command -v ssh >/dev/null || fail "找不到 ssh"
command -v rsync >/dev/null || fail "找不到 rsync"
command -v scp >/dev/null || fail "找不到 scp"

SSH_OPTS=(
  -i "$SSH_PRIVATE_KEY"
  -p "$SSH_PORT"
  -o StrictHostKeyChecking=accept-new
  -o ServerAliveInterval=30
)

if [[ -n "${SSH_KNOWN_HOSTS_FILE:-}" ]]; then
  SSH_OPTS+=(-o UserKnownHostsFile="$SSH_KNOWN_HOSTS_FILE")
fi

PUBKEY_FILE="${SSH_PRIVATE_KEY}.pub"
if [[ -n "${SSH_PUBLIC_KEY_FILE:-}" ]]; then
  PUBKEY_FILE="$SSH_PUBLIC_KEY_FILE"
fi

if [[ ! -f "$PUBKEY_FILE" ]]; then
  fail "找不到公钥文件: $PUBKEY_FILE，请先生成对应的 .pub 文件或设置 SSH_PUBLIC_KEY_FILE"
fi

tmp_pubkey="$(mktemp)"
cleanup() {
  rm -f "$tmp_pubkey"
}
trap cleanup EXIT

cp "$PUBKEY_FILE" "$tmp_pubkey"

log "上传公钥到服务器"
ssh "${SSH_OPTS[@]}" "${SSH_BOOTSTRAP_USER}@${SSH_HOST}" "mkdir -p '$REMOTE_BASE_DIR'"
scp -P "$SSH_PORT" -i "$SSH_PRIVATE_KEY" -o StrictHostKeyChecking=accept-new "$tmp_pubkey" "${SSH_BOOTSTRAP_USER}@${SSH_HOST}:$REMOTE_PUBKEY_FILE"

log "同步项目源码到服务器"
rsync -az --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude '.DS_Store' \
  -e "ssh ${SSH_OPTS[*]}" \
  "$ROOT_DIR"/ \
  "${SSH_BOOTSTRAP_USER}@${SSH_HOST}:$REMOTE_SOURCE_DIR/"

log "执行服务器初始化与部署"
ssh "${SSH_OPTS[@]}" "${SSH_BOOTSTRAP_USER}@${SSH_HOST}" \
  "APP_NAME='$APP_NAME' DEPLOY_USER='$DEPLOY_USER' APP_DIR='$APP_DIR' NGINX_SERVER_NAME='$NGINX_SERVER_NAME' REMOTE_BASE_DIR='$REMOTE_BASE_DIR' REMOTE_SOURCE_DIR='$REMOTE_SOURCE_DIR' REMOTE_PUBKEY_FILE='$REMOTE_PUBKEY_FILE' bash -s" <<'REMOTE'
set -euo pipefail

log() {
  printf '[remote] %s\n' "$*"
}

if ! command -v sudo >/dev/null 2>&1; then
  echo '[remote] ERROR: 服务器缺少 sudo' >&2
  exit 1
fi

sudo -n true >/dev/null 2>&1 || {
  echo '[remote] ERROR: 当前登录账号需要可用的免密 sudo 权限' >&2
  exit 1
}

log "更新系统依赖"
sudo apt-get update -y
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y \
  ca-certificates \
  curl \
  gnupg \
  nginx \
  rsync

if ! command -v node >/dev/null 2>&1 || [[ "$(node -p 'process.versions.node.split(".")[0]')" -lt 18 ]]; then
  log "安装 Node.js 20"
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y nodejs
fi

log "创建部署账号"
if ! id "$DEPLOY_USER" >/dev/null 2>&1; then
  sudo useradd --create-home --shell /bin/bash "$DEPLOY_USER"
fi

sudo install -d -m 700 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "/home/$DEPLOY_USER/.ssh"
sudo install -m 600 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$REMOTE_PUBKEY_FILE" "/home/$DEPLOY_USER/.ssh/authorized_keys"

log "准备应用目录"
sudo install -d -m 755 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$APP_DIR"
sudo rsync -a --delete "$REMOTE_SOURCE_DIR"/ "$APP_DIR"/
sudo chown -R "$DEPLOY_USER:$DEPLOY_USER" "$APP_DIR"

log "安装并构建前端"
sudo -u "$DEPLOY_USER" -H bash -lc "cd '$APP_DIR' && npm ci && npm run build"

log "配置 Nginx"
sudo tee "/etc/nginx/sites-available/$APP_NAME" >/dev/null <<EOF
server {
  listen 80;
  server_name ${NGINX_SERVER_NAME:-_};

  root $APP_DIR/dist;
  index index.html;

  location / {
    try_files \$uri \$uri/ /index.html;
  }

  location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico|webp|woff|woff2)$ {
    expires 30d;
    add_header Cache-Control "public, max-age=2592000, immutable";
    try_files \$uri =404;
  }
}
EOF

sudo ln -sfn "/etc/nginx/sites-available/$APP_NAME" "/etc/nginx/sites-enabled/$APP_NAME"
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

log "部署完成"
REMOTE

cat <<EOF
[deploy] 完成
[deploy] 访问方式: http://${NGINX_SERVER_NAME:-${SSH_HOST}}
[deploy] 应用目录: $APP_DIR
EOF
