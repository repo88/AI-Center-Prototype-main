# AI Center Prototype

AI Center Prototype 是一个基于 Vite + Vue 3 + TypeScript 的前端原型，用来模拟 AI 中心首页和通用问答助手的工作台体验。当前版本以本地 mock 数据驱动，重点展示信息架构、交互节奏和页面视觉，而不是后端接入。

## 主要能力

- 顶部平台导航，支持在首页、AI 中心、知识库、数据分析、流程中心之间切换
- 左侧工作台侧边栏，包含新建会话、能力入口、会话历史和底部快捷区
- 会话历史支持搜索、分组展示、更多加载和菜单操作
- 右侧问答区支持消息流、模型切换、附件入口、清空输入和发送
- 支持 Enter 发送、Shift + Enter 换行
- 侧边栏在窄屏下可收起，适配更小的可视区域

## 技术栈

- Vite
- Vue 3
- TypeScript
- @lucide/vue

## 环境要求

- Node.js 18 或更高版本
- npm

## 快速开始

安装依赖：

```bash
npm install
```

启动本地开发服务：

```bash
npm run dev
```

默认访问地址：

```text
http://localhost:5173/
```

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务，监听 `0.0.0.0` |
| `npm run build` | 先执行 TypeScript 类型检查，再生成生产构建 |
| `npm run preview` | 本地预览生产构建结果，监听 `0.0.0.0` |

## 项目结构

```text
.
├── docs/               # 设计与重构说明
├── public/             # 静态资源
├── src/                # 前端源码
│   ├── App.vue         # 主应用界面
│   ├── AttachmentCards.vue # 附件卡片组件
│   ├── main.ts         # 入口文件
│   ├── mockData.ts     # 本地模拟数据
│   ├── styles.css      # 全局样式
│   └── assets/鼎鼎.png  # 品牌形象资源
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 当前说明

- 页面数据和交互状态都在前端本地维护，刷新后会重置
- 当前版本未接入真实模型服务、后端接口或持久化存储
- 相关重构思路见 [AI 中心首页 & 通用问答助手重构规划](<./docs/AI 中心首页 & 通用问答助手重构规划.md>)

## 构建验证

提交或部署前建议执行：

```bash
npm run build
```

## 服务器部署

仓库提供了一个面向 Ubuntu / Debian 服务器的部署脚本，流程包含：

- 使用已有的 SSH 账号登录服务器
- 创建独立的部署账号
- 上传项目源码
- 安装 Node.js 和 Nginx
- 执行 `npm ci` 和生产构建
- 自动写入 Nginx 配置并重载服务

### 使用方式

1. 复制配置样例并修改：

```bash
cp deploy.env.example deploy.env
```

2. 填写 `SSH_HOST`、`SSH_PRIVATE_KEY`、`SSH_BOOTSTRAP_USER` 等变量。

3. 执行部署：

```bash
bash scripts/deploy.sh
```

### 说明

- 服务器需要能通过 `SSH_BOOTSTRAP_USER` 登录，并且具备免密 `sudo` 权限。
- 脚本默认把站点部署为静态页面，由 Nginx 直接提供访问。
- 如果你使用域名，请把 `NGINX_SERVER_NAME` 改成实际域名；没有域名时保持 `_` 即可。
