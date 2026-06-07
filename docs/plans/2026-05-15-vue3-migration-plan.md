# Vue 3 Migration Implementation Plan

> **For AI Agent:** 后续执行本计划时，必须逐阶段推进。每次只执行当前阶段，不要提前做后续阶段。

**Goal:** 将当前 `React + Vite + TypeScript` 项目迁移为 `Vue 3 + Vite + TypeScript`，同时尽量保持现有视觉、布局、交互和样式不变。

**Architecture:** 先做框架等价迁移，再做组件拆分，最后沉淀内部 UI 基础组件和设计 Token。迁移期间优先保护现有 `styles.css`，避免同时引入新 UI 框架、Tailwind 或大规模样式重构。

**Tech Stack:** Vue 3, Vite, TypeScript, script setup, Composition API, @lucide/vue, 原有全局 CSS。后续按需引入 Pinia、Vue Router、Vitest、Vue Test Utils、Playwright。

---

## 核心原则

1. 先保证视觉和交互等价，再考虑架构优化。
2. 不在迁移阶段引入 Tailwind、Element Plus、Ant Design Vue、Naive UI。
3. 不使用 `<style scoped>`，避免改变现有全局 CSS 的命中方式。
4. 尽量保持原有 DOM 层级、标签类型和 class 名。
5. 不借迁移机会重做 UI、改文案、改交互。
6. 每迁移一个独立模块，就运行构建并做浏览器验证。
7. 如果必须修改 CSS，先说明原因，并把修改控制在最小范围。

## 推荐技术栈

### 第一阶段采用

- `Vue 3`
- `Vite`
- `TypeScript`
- `script setup`
- Composition API
- `@lucide/vue`
- 原有 `styles.css`

### 暂缓引入

- Tailwind CSS
- Element Plus
- Ant Design Vue
- Naive UI
- Vuetify
- Pinia
- Vue Router
- 独立组件库工程

### 后续按需引入

- `Pinia`：当模型配置、用户信息、会话状态跨组件共享明显变多时引入。
- `Vue Router`：当项目从单页 AI 对话界面扩展到多页面后台时引入。
- `Vitest + Vue Test Utils`：用于组件逻辑测试。
- `Playwright`：用于视觉回归和关键交互检查。

## 当前项目关键文件

- `package.json`：当前依赖和脚本。
- `vite.config.ts`：当前 Vite React 插件配置。
- `src/main.tsx`：React 应用入口。
- `src/App.tsx`：主界面和绝大多数交互逻辑。
- `src/AttachmentCards.tsx`：附件卡片组件。
- `src/attachments.ts`：附件类型、大小、预览等工具逻辑。
- `src/mockData.ts`：菜单、模型、历史消息、示例消息等数据。
- `src/styles.css`：当前已固化的主要视觉样式。

## 阶段 0：迁移前基线

**目标:** 固定当前 React 版本的视觉、交互和构建基线。

**Files:**

- Read: `package.json`
- Read: `vite.config.ts`
- Read: `src/main.tsx`
- Read: `src/App.tsx`
- Read: `src/AttachmentCards.tsx`
- Read: `src/attachments.ts`
- Read: `src/mockData.ts`
- Read: `src/styles.css`

**Steps:**

1. 运行当前项目，确认 React 版本能正常启动。
2. 运行 `npm run build`，记录当前构建状态。
3. 使用浏览器保存关键页面状态截图：
   - 默认首页
   - 展开侧边栏
   - 收起侧边栏
   - 模型选择菜单
   - 更多功能菜单
   - 设置与主题切换菜单
   - 附件上传状态
   - 附件预览面板
   - 消息展开和收起状态
   - 移动端窄屏布局
4. 记录当前 UI 中关键交互：
   - 主题切换
   - 历史搜索
   - 模型选择
   - 附件选择、上传、移除、重试、预览
   - 消息复制
   - 推荐问题点击
   - 侧边栏展开和收起

**Acceptance Criteria:**

- 当前 React 版本构建状态已记录。
- 当前关键 UI 状态已有截图基线。
- 没有修改任何业务代码和样式代码。

## 阶段 1：工程栈切换

**目标:** 将工程从 React 插件和入口切换到 Vue 3。

**Files:**

- Modify: `package.json`
- Modify: `vite.config.ts`
- Delete/Rename: `src/main.tsx`
- Create: `src/main.ts`
- Create: `src/App.vue`

**Steps:**

1. 修改依赖：
   - 移除 `react`
   - 移除 `react-dom`
   - 移除 `@vitejs/plugin-react`
   - 移除 `lucide-react`
   - 移除 `@types/react`
   - 移除 `@types/react-dom`
   - 增加 `vue`
   - 增加 `@vitejs/plugin-vue`
   - 增加 `@lucide/vue`
2. 修改 `vite.config.ts`：
   - `import react from "@vitejs/plugin-react"` 改为 `import vue from "@vitejs/plugin-vue"`
   - `plugins: [react()]` 改为 `plugins: [vue()]`
3. 将 `src/main.tsx` 替换为 `src/main.ts`：

```ts
import { createApp } from "vue";
import App from "./App.vue";
import "./styles.css";

createApp(App).mount("#root");
```

4. 创建最小 `src/App.vue`，先验证 Vue 应用能启动。
5. 运行 `npm install`。
6. 运行 `npm run build`。

**Acceptance Criteria:**

- Vue 3 应用可以启动。
- `npm run build` 可以通过，或已记录明确的待迁移错误。
- 此阶段不迁移完整业务 UI。

## 阶段 2：保留样式的等价迁移

**目标:** 将 React 组件等价迁移为 Vue 组件，尽量保持 DOM 结构和 class 名不变。

### Task 2.1：迁移附件工具逻辑

**Files:**

- Review: `src/attachments.ts`

**Steps:**

1. 检查 `attachments.ts` 是否依赖 React 类型。
2. 如果没有 React 依赖，则保持不变。
3. 如果存在 React 类型，替换为浏览器标准类型或 Vue 无关类型。

**Acceptance Criteria:**

- `attachments.ts` 可被 Vue 组件直接复用。
- 附件类型识别、大小格式化、预览 URL 创建与释放逻辑不变。

### Task 2.2：迁移 mock 数据

**Files:**

- Modify: `src/mockData.ts`

**Steps:**

1. 将 `lucide-react` 替换为 `@lucide/vue`。
2. 如 icon 类型不兼容，优先降低类型复杂度，不重构数据结构。
3. 保持菜单、模型、历史消息、示例消息数据内容不变。

**Acceptance Criteria:**

- `mockData.ts` 不再依赖 React。
- 数据字段名和业务内容保持不变。
- Vue 组件可以正常读取 icon 配置。

### Task 2.3：迁移 AttachmentCards 组件

**Files:**

- Delete/Rename: `src/AttachmentCards.tsx`
- Create: `src/AttachmentCards.vue`

**Steps:**

1. 将 React props 改为 Vue `defineProps`。
2. 将回调 props 改为 `defineEmits`。
3. 将 JSX 改为 Vue template。
4. 将 `className` 改为 `class`。
5. 保持以下 class 名不变：
   - `attachment-card`
   - `attachment-card-main`
   - `attachment-icon`
   - `attachment-meta`
   - `attachment-progress`
   - `attachment-actions`
   - `attachment-list`
   - `attachment-inline-row`
   - `attachment-overflow-card`
   - `attachment-dropdown-panel`
6. 保持原有标签类型和嵌套层级。

**Acceptance Criteria:**

- 附件卡片在 composer 和 message 两种模式下视觉不变。
- 附件预览、移除、重试、展开/收起事件可用。
- 不修改 `styles.css`，除非有明确结构差异。

### Task 2.4：迁移 App 主组件

**Files:**

- Delete/Rename: `src/App.tsx`
- Modify: `src/App.vue`

**Steps:**

1. 将 `useState` 改为 `ref`。
2. 将 `useMemo` 改为 `computed`。
3. 将 `useEffect` 改为 `watch`、`onMounted`、`onUnmounted`。
4. 将 `useRef` 改为 Vue `ref<HTMLElement | null>`。
5. 将 React 事件类型改为 Vue 事件处理。
6. 将 JSX 条件渲染改为 `v-if` / `v-else`。
7. 将 JSX 列表渲染改为 `v-for`，并保留稳定 key。
8. 将动态 class 拼接改为 Vue `:class`。
9. 将动态 style 改为 Vue `:style`。
10. 保持主结构 class 名不变，例如：
    - `app-shell`
    - `topbar`
    - `workspace`
    - `sidebar`
    - `assistant-stage`
    - `message-stream`
    - `composer-shell`
    - `model-menu`
    - `function-app-menu`
    - `attachment-preview-panel`

**Acceptance Criteria:**

- 页面主体视觉与迁移前保持一致。
- 侧边栏、历史搜索、模型菜单、主题菜单、附件、消息操作可用。
- 不主动改 CSS 变量、颜色、间距、布局。

## 阶段 3：视觉和交互回归验证

**目标:** 确认 Vue 版本与 React 版本在关键页面状态下视觉一致。

**Files:**

- Review: `src/App.vue`
- Review: `src/AttachmentCards.vue`
- Review: `src/styles.css`

**Steps:**

1. 运行 `npm run build`。
2. 启动本地开发服务器。
3. 使用浏览器逐项检查：
   - 默认首页
   - 侧边栏展开和收起
   - 历史搜索
   - 模型选择菜单
   - 其他模型子菜单
   - 更多能力菜单
   - 设置和主题切换菜单
   - 附件上传状态
   - 附件移除和重试
   - 附件预览面板
   - 消息展开和收起
   - 消息复制
   - 移动端窄屏布局
4. 对比阶段 0 的截图。

**Acceptance Criteria:**

- 没有明显布局偏移。
- 没有按钮文字溢出。
- 没有弹层错位。
- 没有滚动区域异常。
- 没有移动端横向溢出。
- 如果存在差异，优先修 Vue template 结构，其次才小范围修改 CSS。

**Execution Status:** 已完成。

**Verification Record:**

- `npm run build` 已通过。
- 桌面端默认页面渲染正常。
- 移动端窄屏布局无横向溢出。
- 发送消息正常。
- `Shift + Enter` 换行正常。
- 历史搜索正常。
- 模型选择菜单正常。
- 更多能力菜单正常。
- 附件拖拽、上传、预览正常。
- 长消息展开正常。
- 推荐问题点击正常。
- 浏览器控制台未发现业务异常错误，仅有 Vite 开发日志。

**Conclusion:** 阶段 3 已完成，后续可以进入阶段 4：组件拆分。

## 阶段 4：组件拆分

**目标:** 在 Vue 迁移稳定后，将巨大的 `App.vue` 拆成清晰的业务组件。

**Execution Status:** 已完成。

**Completed in current pass:**

- 创建 `src/components/business/` 目录。
- 将 `src/AttachmentCards.vue` 移动为 `src/components/business/AttachmentCards.vue`。
- 新增 `Topbar.vue`，承接顶部导航和用户入口。
- 新增 `Sidebar.vue`，承接侧边栏、能力入口、历史搜索和底部设置入口。
- 新增 `MessageStream.vue`，承接消息列表、思考过程、附件展示、推荐问题和消息操作。
- 新增 `Composer.vue`，承接输入框、附件队列、模型菜单、功能应用菜单和发送操作。
- 新增 `AttachmentPreview.vue`，承接附件预览面板。
- 新增 `MessageBubble.vue`，承接单条消息气泡、思考过程、思维链、推荐问题、复制操作和消息内附件展示。
- 新增 `ModelPicker.vue`，承接模型触发按钮、模型主菜单、其他模型子菜单和模型选择逻辑。
- 新增 `FunctionAppMenu.vue`，承接功能应用触发按钮和功能应用菜单。
- 新增 `ThemeSettingsMenu.vue`，承接主题切换和设置菜单项。
- 新增 `MoreAbilityMenu.vue`，承接侧边栏更多能力浮层。
- 新增 `HistoryActionMenu.vue`，承接历史会话操作浮层。
- 新增 `useTheme.ts`，承接主题配置、主题初始化和本地持久化。
- 新增 `useHistoryPanel.ts`，承接历史搜索、历史分页和当前历史会话状态。
- 新增 `useMessagePresentation.ts`，承接消息内容分块、长消息判断和思考链图标解析。
- 新增 `useCopyFeedback.ts`，承接消息复制和复制反馈重置。
- 新增 `useFloatingMenus.ts`，承接设置菜单、更多能力菜单、历史操作菜单、模型菜单和功能应用菜单状态。
- 新增 `useAttachments.ts`，承接附件队列、上传模拟、拖拽/粘贴/选择、附件预览、滚动状态和资源释放。
- 新增 `useConversation.ts`，承接会话消息、发送、新建会话、历史切换、消息展开和推荐问题回填。
- 修复 `Composer.vue` 附件按钮模板 ref 访问方式，避免点击附件按钮时出现运行时错误。
- `App.vue` 主要保留页面编排、组件装配和少量跨组件状态连接，已从巨型组件显著收敛。

**Remaining in Stage 4:**

- 无阻塞剩余项。
- 后续如果继续优化，可在阶段 5 中把当前业务组件里的重复按钮、菜单和浮层沉淀为 `BaseButton`、`BaseIconButton`、`BaseMenu` 等基础组件。

**Verification:**

- `npm run build` 通过。
- 使用 Playwright CLI 验证移动端 `390x844`：页面无横向溢出，输入区保持 2 行，发送按钮无阴影，折叠状态下模型名和功能应用文字隐藏。
- 使用 Playwright CLI 验证发送、模型菜单、功能应用菜单、设置菜单和历史操作菜单：交互正常，console error 为 0。

**Suggested Structure:**

```text
src/
  components/
    base/
      BaseIconButton.vue
      BaseFloatingMenu.vue
      BaseModal.vue
      BaseTextarea.vue
    business/
      Sidebar.vue
      Topbar.vue
      MessageStream.vue
      MessageBubble.vue
      Composer.vue
      ModelPicker.vue
      ThemeMenu.vue
      AttachmentCards.vue
      AttachmentPreview.vue
  composables/
    useAttachments.ts
    useFloatingMenu.ts
    useTheme.ts
    useMessageDraft.ts
  styles/
    tokens.css
    components.css
  App.vue
  main.ts
```

**Steps:**

1. 先拆 `AttachmentCards.vue`，因为边界最清楚。
2. 再拆 `Topbar.vue`。
3. 再拆 `Sidebar.vue`。
4. 再拆 `MessageStream.vue` 和 `MessageBubble.vue`。
5. 再拆 `Composer.vue`。
6. 再拆 `ModelPicker.vue`。
7. 再拆 `ThemeMenu.vue` 和 `AttachmentPreview.vue`。
8. 每拆一个组件都运行构建和浏览器验证。

**Acceptance Criteria:**

- `App.vue` 明显变薄。
- 每个组件职责单一。
- 没有改变现有视觉和交互。
- 组件之间通过 props/emits 或 composables 通信，不引入全局状态滥用。

## 阶段 5：沉淀内部 UI 基础组件

**目标:** 为未来单位自己的 UI 组件库做准备，但先留在当前项目内部。

**Execution Status:** 已完成。

**Completed in current pass:**

- 新增 `src/components/base/` 基础组件目录。
- 新增 `BaseButton.vue`，承接普通按钮的基础行为。
- 新增 `BaseIconButton.vue`，承接图标按钮、无障碍标签、标题和禁用状态。
- 新增 `BaseFloatingMenu.vue`，承接浮层菜单容器、定位样式和 `role="menu"`。
- 新增 `BaseMenuItem.vue`，承接菜单项、单选菜单项和禁用状态。
- 新增 `BaseTextarea.vue`，承接输入框双向绑定、ref 传递、键盘和粘贴事件。
- 新增 `BaseTooltip.vue`，承接 `data-tooltip` 和无障碍标签。
- 新增 `BaseModal.vue`，承接弹层/侧边预览面板的基础容器语义。
- 新增 `BaseTabs.vue` 和 `BaseSegmentedControl.vue`，为后续导航/分段选择控件沉淀基础 API。
- 新增 `src/components/base/index.ts`，统一导出基础组件。
- 回替业务组件中的重复结构：
  - `Topbar.vue`：顶部导航按钮、用户入口按钮。
  - `Sidebar.vue`：新建会话、收起按钮、能力按钮、历史搜索按钮、历史更多操作、显示更多、工作台入口。
  - `Composer.vue`：附件滚动按钮、textarea、附件按钮、清空按钮、发送按钮。
  - `ThemeSettingsMenu.vue`、`MoreAbilityMenu.vue`、`HistoryActionMenu.vue`：浮层菜单和菜单项。
  - `ModelPicker.vue`：模型菜单项和模型 ID tooltip。
  - `FunctionAppMenu.vue`：功能应用菜单项。
  - `MessageBubble.vue`：推荐问题、长消息展开、复制按钮。
  - `AttachmentCards.vue`：附件卡片主按钮、预览/打开/重试/移除按钮、附件折叠入口。
  - `AttachmentPreview.vue`：预览面板容器和关闭按钮。

**Remaining in Stage 5:**

- 无阻塞剩余项。
- 后续如果进入独立组件库阶段，可继续为基础组件补充统一 variant、size、theme token 和自动化组件测试。

**Suggested Components:**

- `BaseButton`
- `BaseIconButton`
- `BaseMenu`
- `BaseMenuItem`
- `BaseModal`
- `BaseTextarea`
- `BaseTooltip`
- `BaseTabs`
- `BaseSegmentedControl`

**Design Rules:**

1. API 必须语义化，例如：

```vue
<BaseButton variant="primary" size="sm">
  发送
</BaseButton>
```

2. 不要求业务层传大量 class。
3. 样式优先使用 CSS variables。
4. 组件内部可以复用现有 class。
5. 不依赖第三方 UI 框架。
6. 图标通过 slot 或 prop 传入。

**Acceptance Criteria:**

- 基础组件能覆盖当前项目中的重复按钮、菜单、弹层、输入框。
- 业务组件调用更清晰。
- 未抽成 npm 包前，不引入发布和构建复杂度。

**Verification:**

- `npm run build` 通过。
- 使用 Playwright CLI 验证发送、模型菜单、功能应用菜单、设置菜单和历史操作菜单。
- 使用 Playwright CLI 验证移动端 `390x844`：页面无横向溢出，输入区保持 2 行，发送按钮无阴影，折叠状态下模型名和功能应用文字隐藏。

## 阶段 6：建立设计 Token

**目标:** 将现有视觉规范逐步沉淀为单位内部设计语言。

**Execution Status:** 已完成。

**Completed in current pass:**

- 新增 `src/styles/tokens.css`，集中定义字体、颜色、圆角、间距、阴影和布局高度 token。
- 在 `src/styles/index.css` 中优先引入 `tokens.css`。
- 将 `src/styles/00-foundation.css` 中的主题语义变量映射到 token，例如 `--brand`、`--ink`、`--radius`、`--shadow-soft`、`--topbar-height`。
- 小范围替换重复度高、语义明确且值完全一致的样式值：
  - 滚动条颜色：`--color-scroll-thumb`
  - 常用边框色：`--color-border-subtle`、`--color-border-panel`
  - 常用文字色：`--color-text-secondary`、`--color-text-soft`
  - 品牌浅色背景：`--color-primary-tint`
  - 圆角：`--radius-sm`、`--radius-md`、`--radius-pill`
- 保持现有主题变量和业务 class 不变，避免一次性重写全部 CSS。

**Files:**

- Create: `src/styles/tokens.css`
- Modify: `src/styles/index.css`
- Modify: `src/styles/00-foundation.css`
- Modify: selected files in `src/styles/`

**Suggested Tokens:**

```css
:root {
  --color-primary: #2f63f6;
  --color-success: #2dbb9b;
  --color-text-main: #202123;
  --color-text-muted: #6b7280;

  --radius-sm: 6px;
  --radius-md: 8px;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;

  --shadow-menu: 0 12px 32px rgba(15, 23, 42, 0.14);
}
```

**Steps:**

1. 先新增 `tokens.css`。
2. 在总样式入口中引入 token。
3. 只替换重复度高、语义明确的颜色、间距、圆角、阴影。
4. 每次替换一小组变量。
5. 每次替换后做截图验证。

**Acceptance Criteria:**

- token 命名清晰。
- 视觉没有明显变化。
- 没有一次性重写全部 CSS。

**Verification:**

- `npm run build` 通过。
- 使用 Playwright CLI 验证移动端 `390x844`：页面无横向溢出，输入区保持 2 行，发送按钮无阴影，折叠状态下模型名和功能应用文字隐藏。
- 使用 Playwright CLI 验证发送、模型菜单、功能应用菜单、设置菜单和历史操作菜单。

## 阶段 7：抽离单位 UI 组件库

**触发条件:**

- 至少有 2 个以上项目需要复用。
- 当前项目中的 base components 已经稳定。
- 组件 API 经历过真实业务验证。
- 设计 token 已经比较清晰。

**Suggested Stack:**

- Vue 3
- TypeScript
- Vite library mode
- VitePress 或 Storybook
- Vitest
- Playwright

**Suggested Package Structure:**

```text
packages/
  ui/
    src/
      components/
      styles/
      tokens/
      index.ts
    vite.config.ts
    package.json
    README.md
```

**Do Not Start With:**

- 大而全组件库
- 复杂主题系统
- 完整复制 Element Plus 或 Ant Design Vue 能力
- 私有 npm 发布流程
- monorepo 工程复杂化

**Acceptance Criteria:**

- 组件库只包含已经被业务验证的基础组件。
- 文档中有使用示例、props、events、slots。
- 组件库样式不污染业务项目全局样式。

## 给后续 AI Agent 的执行提示词

```text
请按照 docs/plans/2026-05-15-vue3-migration-plan.md 执行当前阶段。

重点要求：

1. 只做当前阶段，不提前做后续阶段。
2. 保持现有视觉不变。
3. 保持现有 class 名和 DOM 层级尽量不变。
4. 不引入 Tailwind、Element Plus、Ant Design Vue、Naive UI。
5. 不使用 scoped style。
6. 每完成一个组件迁移，运行构建并用浏览器检查关键交互。
7. 如果必须修改 CSS，说明原因，并把修改限制在最小范围。
8. 不重构业务逻辑，不改变产品文案，不改变交互设计。
9. 遇到已有未提交改动时，不要回滚用户改动。
```

## 总结

推荐路线是：

1. React 到 Vue 3 等价迁移。
2. 视觉和交互回归验证。
3. 拆业务组件。
4. 沉淀内部 base components。
5. 建立 design tokens。
6. 在多个项目有复用需求后，再抽单位内部 UI 组件库。

不要把迁 Vue 3、改样式体系、抽组件库、上状态管理、上路由放在同一个阶段做。分阶段执行更容易验证，也更适合后续由 AI 可靠地推进。
