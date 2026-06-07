# Project Cleanup Audit

**Date:** 2026-05-16

**Scope:** Vue 3 迁移后的工程残留、依赖、配置、Git 跟踪和文档一致性检查。

**Rule:** 初始审计只记录问题；后续已按用户确认执行安全清理和 Git 索引清理。

## 结论

当前运行代码已经完成 Vue 3 迁移，源码和依赖层面没有 React 运行时残留。工程卫生问题已处理：

1. `node_modules` 已从 Git 索引移除，并加入 `.gitignore`。
2. `dist` 已从 Git 索引移除，并加入 `.gitignore`。
3. `.gitignore` 已补充常见本地产物。
4. `README.md` 已更新为 Vue 3 技术栈和 Vue 文件结构。
5. `tsconfig.json` 已移除迁移期的 `exclude: ["src/**/*.tsx"]`。
6. `package.json` 已整理依赖分类，将构建工具放入 `devDependencies`。

## 已检查项目

### 依赖

命令：

```bash
npm ls --depth=0
npm ls react react-dom lucide-react @vitejs/plugin-react @types/react @types/react-dom
```

结果：

- 当前直接依赖：
  - `vue`
  - `@lucide/vue`
  - `@vitejs/plugin-vue`
  - `vite`
  - `typescript`
- React 相关包检查结果为空。
- `package.json` / `package-lock.json` 中未发现：
  - `react`
  - `react-dom`
  - `lucide-react`
  - `@vitejs/plugin-react`
  - `@types/react`
  - `@types/react-dom`

处理结果：

- 保留 `vue` 和 `@lucide/vue` 在 `dependencies`。
- 将 `vite`、`typescript`、`@vitejs/plugin-vue` 移到 `devDependencies`。

### 源码残留

命令：

```bash
rg -n "lucide-react|@vitejs/plugin-react|react-dom|from ['\"]react['\"]|useState|useEffect|className=|\\.tsx|\\.jsx|react-jsx" -g '!node_modules' -g '!dist' .
```

结果：

- `src` 下无 React API 残留。
- `package.json`、`vite.config.ts`、`tsconfig.json` 无 React 配置残留。
- `src/attachments.ts` 中的 `.tsx` 只是允许上传的代码文件扩展名，不是 React 残留。
- `docs/plans/2026-05-15-vue3-migration-plan.md` 中仍有旧 React 文件名，是迁移计划的历史上下文，非运行问题。
- `README.md` 已更新为 Vue 3 技术栈和 Vue 文件结构。

当前源码文件：

```text
src/App.vue
src/AttachmentCards.vue
src/assets/鼎鼎.png
src/attachments.ts
src/main.ts
src/mockData.ts
src/styles.css
src/vite-env.d.ts
src/vue-shims.d.ts
```

处理结果：

- 保留当前 Vue 源码结构。
- 已移除 `tsconfig.json` 里的 `exclude: ["src/**/*.tsx"]`。
- `vue-shims.d.ts` 可以暂时保留，后续如 TypeScript/Vite 对 `.vue` 类型解析稳定，也可评估是否移除。

### 构建配置

已检查：

- `vite.config.ts` 使用 `@vitejs/plugin-vue`。
- `index.html` 入口已改为 `/src/main.ts`。
- `tsconfig.json` 已是 Vue 项目可用配置。

处理结果：

- 已清理 `tsconfig.json` 中迁移期 `exclude`。
- 后续如果引入路径别名，再统一配置 `tsconfig` 和 `vite.config.ts`。

### Git 跟踪

命令：

```bash
git ls-files node_modules | wc -l
git ls-files dist | wc -l
```

初始结果：

- `node_modules` 被 Git 跟踪：5979 个文件。
- `dist` 被 Git 跟踪：5 个文件。
- Git 索引中仍有旧 React 相关缓存文件，例如：
  - `node_modules/.vite/deps/react.js`
  - `node_modules/.vite/deps/react-dom.js`
  - `node_modules/.vite/deps/lucide-react.js`

这是当前最大的工程卫生问题。它会导致：

- 每次 `npm install` 都产生大量 Git 变更。
- 每次 `npm run build` 都产生 `dist` 删除/新增。
- 旧 React 依赖即使已从 `package.json` 移除，也仍在 Git 索引中出现。
- PR diff 会被依赖文件和构建产物污染。

已执行：

```bash
git rm -r --cached node_modules dist
```

并扩展 `.gitignore`：

```gitignore
node_modules/
dist/
.vite/
.DS_Store
*.local
deploy.env
```

当前验证：

- `git ls-files node_modules | wc -l` 输出 `0`。
- `git ls-files dist | wc -l` 输出 `0`。
- 本地 `node_modules/` 和 `dist/` 未删除，只是不再由 Git 跟踪。

### `.gitignore`

初始内容：

```gitignore
deploy.env
```

初始问题：

- 没有忽略 `node_modules/`。
- 没有忽略 `dist/`。
- 没有忽略常见本地文件。

已更新为：

```gitignore
node_modules/
dist/
.vite/
.DS_Store
*.local
deploy.env
```

### README

初始问题：

- 仍写着 `Vite + React + TypeScript`。
- 技术栈仍写 `React 19`、`lucide-react`。
- 项目结构仍写：
  - `src/App.tsx`
  - `src/main.tsx`

已更新为：

- `Vite + Vue 3 + TypeScript`
- `@lucide/vue`
- `src/App.vue`
- `src/AttachmentCards.vue`
- `src/main.ts`

### 部署脚本

已检查：

- `scripts/deploy.sh` 部署时已经排除：
  - `.git`
  - `node_modules`
  - `dist`
  - `.DS_Store`
- 服务器端使用 `npm ci && npm run build`，适合当前静态前端部署模式。

建议：

- `deploy.env.example` 可以保留。
- `scripts/deploy.sh` 可以保留。
- 若未来项目需要 API 代理或后端接口，再扩展 Nginx 配置。

### 静态资源

已检查：

- `public/favicon.svg` 被 `index.html` 使用。
- `src/assets/鼎鼎.png` 被 `src/App.vue` 使用。

当前未发现无用图片资源。

## 已执行清理

1. 更新 `.gitignore`。
2. 更新 `README.md` 技术栈和项目结构。
3. 移除 `tsconfig.json` 里的 `exclude: ["src/**/*.tsx"]`。
4. 调整 `package.json` 的 dependencies/devDependencies。
5. 运行 `npm install` 同步 lockfile。
6. 执行 `git rm -r --cached node_modules dist`。
7. 运行构建验证：

```bash
npm run build
```

## 提交建议

建议分成两个提交：

1. `chore: clean up vue migration metadata`
   - `.gitignore`
   - `README.md`
   - `tsconfig.json`
   - `package.json`
   - `package-lock.json`

2. `chore: stop tracking generated dependencies and build output`
   - 从 Git 索引移除 `node_modules`
   - 从 Git 索引移除 `dist`

## 当前不建议做的事

- 不要删除 `scripts/deploy.sh`。
- 不要删除 `deploy.env.example`。
- 不要删除 `src/vite-env.d.ts`。
- 不要现在重构 `src/styles.css`。
- 不要在清理阶段开始拆 `App.vue`。

## 下一步

建议先提交本次 Vue 迁移与工程清理结果，再进入阶段 4：拆分 `App.vue` 业务组件。
