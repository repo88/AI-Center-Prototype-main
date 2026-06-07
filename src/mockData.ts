import {
  AppWindow,
  Bot,
  BookOpenCheck,
  Boxes,
  BrainCircuit,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Cpu,
  DatabaseZap,
  FileSearch,
  FileText,
  Gauge,
  LayoutTemplate,
  Layers,
  Megaphone,
  PenTool,
  ReceiptText,
  SearchCheck,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  Wrench,
  Zap,
} from "@lucide/vue";
import type { LucideIcon } from "@lucide/vue";
import type { AttachmentItem } from "./attachments";

export type Ability = {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
};

export type HistoryGroup = {
  label: string;
  items: {
    id: string;
    title: string;
    meta: string;
    pinned?: boolean;
    status?: "running" | "completed-unread";
  }[];
};

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  time: string;
  attachments?: AttachmentItem[];
  suggestedQuestions?: string[];
  thoughtChain?: {
    title?: string;
    defaultExpanded?: boolean;
    items: {
      key: string;
      title: string;
      description?: string;
      content?: string | string[];
      status?: "loading" | "success" | "pending" | "error" | "abort";
      defaultExpanded?: boolean;
    }[];
  };
  thinking?: {
    title: string;
    status: string;
    duration: string;
    steps: string[];
    defaultExpanded?: boolean;
    pending?: boolean;
  };
};

export type ModelOption = {
  id: string;
  label: string;
  description: string;
  isDefault?: boolean;
};

export type ModelGroup = {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  defaultModel: ModelOption;
};

export type MarketFilter = {
  id: string;
  label: string;
  options: string[];
};

export type MarketItem = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  category: string;
  series?: string;
  tags: string[];
  filters: Record<string, string>;
  stats: {
    label: string;
    value: string;
  }[];
  popularity?: {
    label: string;
    value: string;
    score: number;
  };
  badge?: string;
  accent?: "blue" | "mint" | "amber" | "coral" | "violet" | "cyan" | "lime" | "rose";
};

export type MarketBanner = {
  id: string;
  label: string;
  title: string;
  description: string;
  action: string;
  targetItemId?: string;
  accent: "blue" | "mint" | "amber" | "coral" | "violet" | "cyan" | "lime" | "rose";
};

export type MarketCatalog = {
  id: "agent-market" | "model-market";
  eyebrow: string;
  title: string;
  description: string;
  searchPlaceholder: string;
  categories: string[];
  filters: MarketFilter[];
  metrics: {
    label: string;
    value: string;
    note: string;
  }[];
  highlights: {
    label: string;
    value: string;
  }[];
  series?: {
    id: string;
    label: string;
    description: string;
    tone: "all" | "blue" | "mint" | "amber";
  }[];
  banners?: MarketBanner[];
  items: MarketItem[];
};

export const topModules = ["首页", "管理中心", "资产中心", "分析中心", "服务中心", "AI中心", "知识中心", "个人中心"];

export const primaryAbilities: Ability[] = [
  {
    id: "agent-market",
    label: "智能体市场",
    description: "业务场景专家助手",
    icon: Bot,
  },
  {
    id: "model-market",
    label: "大模型市场",
    description: "查看可用模型与成本策略",
    icon: Boxes,
  },
  {
    id: "mcp-tools",
    label: "MCP服务/工具",
    description: "连接外部工具与数据源",
    icon: Wrench,
  },
];

export const moreAbilities: Ability[] = [
  {
    id: "more-feature-1",
    label: "更多功能 1",
    description: "预留扩展能力入口",
    icon: AppWindow,
  },
  {
    id: "more-feature-2",
    label: "更多功能 2",
    description: "预留扩展能力入口",
    icon: DatabaseZap,
  },
  {
    id: "more-feature-3",
    label: "更多功能 3",
    description: "预留扩展能力入口",
    icon: LayoutTemplate,
  },
];

export const historyGroups: HistoryGroup[] = [
  {
    label: "近 7 天",
    items: [
      { id: "h-thinking-demo", title: "思考过程展示示例", meta: "刚刚" },
      { id: "h-attachment-demo", title: "附件上传与预览效果 Demo", meta: "刚刚" },
      { id: "h-ui-message-demo", title: "长消息折叠与对话样式演示", meta: "刚刚" },
      { id: "h1", title: "整理周会纪要并输出行动项", meta: "18:24", status: "running" },
      { id: "h2", title: "农商业务系统权限说明", meta: "16:08", status: "completed-unread" },
      { id: "h3", title: "将产品方案改写成汇报口径", meta: "10:42" },
      { id: "h4", title: "合同审查风险点摘要", meta: "昨天" },
      { id: "h5", title: "数据库查询 MCP 调用示例", meta: "周二" },
      { id: "h6", title: "客户走访记录提炼", meta: "周一" },
      { id: "h7", title: "汇总客户反馈并生成跟进计划", meta: "周一" },
      { id: "h8", title: "智能体市场入口说明文案", meta: "周日" },
      { id: "h9", title: "经营分析报告摘要", meta: "周六" },
      { id: "h10", title: "内部通知改写为正式口径", meta: "周五" },
      { id: "h11", title: "OA 流程节点说明", meta: "周四" },
      { id: "h12", title: "产品需求评审问题清单", meta: "周三" },
      { id: "h13", title: "文件问答功能边界整理", meta: "周三" },
      { id: "h14", title: "新员工培训资料提纲", meta: "周二" },
    ],
  },
  {
    label: "更早",
    items: [
      { id: "h15", title: "AI 中心首页重构建议", meta: "4 月 29 日" },
      { id: "h16", title: "运营日报模板优化", meta: "4 月 21 日" },
      { id: "h17", title: "客户分层策略讨论", meta: "4 月 18 日" },
      { id: "h18", title: "知识库目录结构整理", meta: "4 月 12 日" },
      { id: "h19", title: "模型成本策略对比", meta: "4 月 8 日" },
      { id: "h20", title: "智能写作助手场景梳理", meta: "4 月 2 日" },
      { id: "h21", title: "系统管理权限说明", meta: "3 月 28 日" },
      { id: "h22", title: "MCP 工具接入清单", meta: "3 月 20 日" },
      { id: "h23", title: "农商业务术语表", meta: "3 月 16 日" },
      { id: "h24", title: "历史会话迁移方案", meta: "3 月 9 日" },
      { id: "h25", title: "通用问答助手回答规范", meta: "3 月 3 日" },
      { id: "h26", title: "模板中心信息架构", meta: "2 月 24 日" },
    ],
  },
];

export const settingGroups = [
  { id: "workspace", label: "我的工作台", icon: BriefcaseBusiness },
  { id: "preference", label: "个人偏好", icon: SlidersHorizontal },
  { id: "ai", label: "AI 设置", icon: Sparkles },
  { id: "ops", label: "运营管理", icon: FileText },
  { id: "system", label: "系统管理", icon: ShieldCheck },
  { id: "settings", label: "设置中心", icon: Settings },
];

export const modelModes: ModelGroup[] = [
  {
    id: "fast",
    label: "快速",
    description: "适用于大部分情况",
    icon: Zap,
    defaultModel: { id: "dingai-flash", label: "DingAI Flash", description: "默认模型 · 响应更快" },
  },
  {
    id: "thinking",
    label: "思考",
    description: "擅长解决更难的问题",
    icon: BrainCircuit,
    defaultModel: { id: "dingai-pro", label: "DingAI Pro", description: "默认模型 · 复杂分析" },
  },
  {
    id: "expert",
    label: "专家",
    description: "研究级智能模型",
    icon: Sparkles,
    defaultModel: { id: "dingai-max", label: "DingAI Max", description: "默认模型 · 高质量输出" },
  },
];

export const otherModels: ModelOption[] = [
  { id: "qwen-turbo", label: "Qwen Turbo", description: "轻量模型 · 更省成本" },
  { id: "qwen-plus", label: "Qwen Plus", description: "通用模型 · 平衡表现" },
  { id: "qwen-max", label: "Qwen Max", description: "高阶模型 · 复杂任务" },
];

export const marketCatalogs: Record<"agent-market" | "model-market", MarketCatalog> = {
  "agent-market": {
    id: "agent-market",
    eyebrow: "Agent Market",
    title: "智能体市场",
    description: "面向农商业务场景沉淀专家助手，支持按条线、任务类型和权限范围快速筛选。",
    searchPlaceholder: "搜索智能体、业务场景或关键词",
    categories: ["全部", "经营分析", "客户服务", "办公提效", "风险合规", "知识检索"],
    filters: [
      { id: "line", label: "业务条线", options: ["全部", "零售金融", "公司业务", "风险合规", "运营管理"] },
      { id: "status", label: "上线状态", options: ["全部", "已上线", "灰度中", "内测"] },
      { id: "permission", label: "权限范围", options: ["全部", "全员可用", "需申请", "管理岗"] },
    ],
    metrics: [
      { label: "可用智能体", value: "48", note: "覆盖 6 类高频任务" },
      { label: "本月调用", value: "12.8k", note: "较上月 +18%" },
      { label: "平均节省", value: "31%", note: "按流程耗时估算" },
    ],
    highlights: [
      { label: "推荐", value: "经营分析助手" },
      { label: "最新", value: "网点材料归档助手" },
      { label: "治理", value: "权限审批留痕" },
    ],
    series: [
      { id: "all", label: "全部", description: "查看全部智能体", tone: "all" },
      { id: "ding-hui-ban", label: "鼎慧办", description: "AI + 员工", tone: "blue" },
      { id: "ding-hui-guan", label: "鼎慧管", description: "AI + 管理", tone: "mint" },
      { id: "ding-hui-gan", label: "鼎慧干", description: "AI + 员工", tone: "amber" },
    ],
    banners: [
      {
        id: "agent-banner-business",
        label: "本周推荐",
        title: "经营分析专题上线",
        description: "经营日报、客户分层、指标归因三个场景已整理成管理岗常用组合。",
        action: "查看专题",
        targetItemId: "agent-business-analysis",
        accent: "cyan",
      },
      {
        id: "agent-banner-service",
        label: "场景活动",
        title: "客户服务智能体试用",
        description: "走访、投诉、产品问答等高频服务流程支持一键体验。",
        action: "立即体验",
        targetItemId: "agent-customer-visit",
        accent: "mint",
      },
      {
        id: "agent-banner-office",
        label: "效率提升",
        title: "办公提效工具包",
        description: "会议行动项、通知写作和归档助手适合日常协同场景快速使用。",
        action: "去看看",
        targetItemId: "agent-meeting-action",
        accent: "violet",
      },
    ],
    items: [
      {
        id: "agent-business-analysis",
        title: "经营分析助手",
        description: "汇总经营日报、客户分层和指标波动，生成管理层可读的分析口径。",
        icon: ChartNoAxesCombined,
        category: "经营分析",
        series: "鼎慧管",
        tags: ["报表摘要", "指标归因", "管理口径", "日报汇总", "客户分层", "波动分析", "领导视图"],
        filters: { line: "运营管理", status: "已上线", permission: "管理岗" },
        badge: "高频",
        accent: "cyan",
        popularity: { label: "调用", value: "4.2k", score: 4200 },
        stats: [
          { label: "调用", value: "4.2k" },
          { label: "满意度", value: "96%" },
        ],
      },
      {
        id: "agent-customer-visit",
        title: "客户走访助手",
        description: "根据走访记录提炼客户诉求、风险信号和下一步跟进计划。",
        icon: Users,
        category: "客户服务",
        series: "鼎慧干",
        tags: ["客户纪要", "跟进计划", "关系维护", "诉求提炼", "风险信号", "拜访复盘"],
        filters: { line: "零售金融", status: "已上线", permission: "全员可用" },
        accent: "lime",
        popularity: { label: "调用", value: "2.7k", score: 2700 },
        stats: [
          { label: "调用", value: "2.7k" },
          { label: "复用率", value: "82%" },
        ],
      },
      {
        id: "agent-policy-search",
        title: "制度问答助手",
        description: "面向制度、流程和操作规范进行检索式问答，附带引用来源。",
        icon: BookOpenCheck,
        category: "知识检索",
        series: "鼎慧办",
        tags: ["制度检索", "引用来源", "流程问答", "操作规范", "知识库", "命中来源", "合规口径"],
        filters: { line: "运营管理", status: "灰度中", permission: "全员可用" },
        badge: "新",
        accent: "violet",
        popularity: { label: "调用", value: "1.8k", score: 1800 },
        stats: [
          { label: "知识库", value: "18" },
          { label: "命中率", value: "91%" },
        ],
      },
      {
        id: "agent-contract-risk",
        title: "合同风险审查助手",
        description: "识别合同条款中的缺失项、异常约定和潜在合规风险。",
        icon: ShieldCheck,
        category: "风险合规",
        series: "鼎慧管",
        tags: ["合同审查", "风险提示", "条款摘要", "缺失项", "异常约定", "合规校验"],
        filters: { line: "风险合规", status: "内测", permission: "需申请" },
        accent: "rose",
        popularity: { label: "调用", value: "1.2k", score: 1200 },
        stats: [
          { label: "场景", value: "12" },
          { label: "准确率", value: "89%" },
        ],
      },
      {
        id: "agent-writing",
        title: "公文写作助手",
        description: "根据要点生成通知、汇报、会议纪要和正式说明，保持统一表达口径。",
        icon: PenTool,
        category: "办公提效",
        series: "鼎慧办",
        tags: ["公文", "润色", "会议纪要", "通知模板", "汇报材料", "正式说明", "表达统一"],
        filters: { line: "运营管理", status: "已上线", permission: "全员可用" },
        accent: "coral",
        popularity: { label: "调用", value: "2.1k", score: 2100 },
        stats: [
          { label: "模板", value: "26" },
          { label: "节省", value: "38%" },
        ],
      },
      {
        id: "agent-archive",
        title: "网点材料归档助手",
        description: "识别材料类型、补齐归档字段，并提示缺失附件和命名规范。",
        icon: FileSearch,
        category: "办公提效",
        series: "鼎慧干",
        tags: ["材料识别", "归档规范", "附件检查"],
        filters: { line: "运营管理", status: "灰度中", permission: "需申请" },
        badge: "最新",
        accent: "mint",
        popularity: { label: "调用", value: "1.5k", score: 1500 },
        stats: [
          { label: "字段", value: "42" },
          { label: "漏填率", value: "-24%" },
        ],
      },
      {
        id: "agent-credit-brief",
        title: "授信材料预审助手",
        description: "按授信清单核对客户材料完整性，提示缺失附件和常见退回原因。",
        icon: ReceiptText,
        category: "风险合规",
        series: "鼎慧干",
        tags: ["授信材料", "缺件提示", "预审清单"],
        filters: { line: "公司业务", status: "已上线", permission: "需申请" },
        accent: "amber",
        popularity: { label: "调用", value: "1.6k", score: 1600 },
        stats: [
          { label: "调用", value: "1.6k" },
          { label: "退回率", value: "-18%" },
        ],
      },
      {
        id: "agent-marketing-copy",
        title: "营销活动文案助手",
        description: "根据客群、产品和渠道生成短信、海报短文案和厅堂话术。",
        icon: Megaphone,
        category: "客户服务",
        series: "鼎慧办",
        tags: ["活动文案", "厅堂话术", "客群触达"],
        filters: { line: "零售金融", status: "已上线", permission: "全员可用" },
        badge: "热门",
        accent: "rose",
        popularity: { label: "调用", value: "2.4k", score: 2400 },
        stats: [
          { label: "调用", value: "2.4k" },
          { label: "采纳率", value: "84%" },
        ],
      },
      {
        id: "agent-risk-monitor",
        title: "风险线索归因助手",
        description: "汇总预警记录、交易特征和处置结果，形成风险线索归因摘要。",
        icon: TrendingUp,
        category: "风险合规",
        series: "鼎慧管",
        tags: ["预警归因", "处置摘要", "风险线索"],
        filters: { line: "风险合规", status: "灰度中", permission: "管理岗" },
        accent: "violet",
        popularity: { label: "调用", value: "1.9k", score: 1900 },
        stats: [
          { label: "调用", value: "1.9k" },
          { label: "命中率", value: "88%" },
        ],
      },
      {
        id: "agent-meeting-action",
        title: "会议行动项助手",
        description: "从会议纪要中提取责任人、截止时间和待办事项，生成跟踪清单。",
        icon: FileText,
        category: "办公提效",
        series: "鼎慧办",
        tags: ["会议纪要", "行动项", "任务跟踪"],
        filters: { line: "运营管理", status: "已上线", permission: "全员可用" },
        accent: "cyan",
        popularity: { label: "调用", value: "2.0k", score: 2000 },
        stats: [
          { label: "调用", value: "2.0k" },
          { label: "节省", value: "32%" },
        ],
      },
      {
        id: "agent-branch-ops",
        title: "网点运营问答助手",
        description: "围绕柜面流程、服务规范和常见异常处理提供标准化问答。",
        icon: DatabaseZap,
        category: "知识检索",
        series: "鼎慧干",
        tags: ["柜面流程", "服务规范", "异常处理"],
        filters: { line: "运营管理", status: "内测", permission: "全员可用" },
        accent: "lime",
        popularity: { label: "调用", value: "1.4k", score: 1400 },
        stats: [
          { label: "调用", value: "1.4k" },
          { label: "知识库", value: "23" },
        ],
      },
      {
        id: "agent-management-brief",
        title: "管理驾驶舱解读助手",
        description: "把关键经营指标、排名变化和异常波动整理成管理层摘要。",
        icon: Gauge,
        category: "经营分析",
        series: "鼎慧管",
        tags: ["指标解读", "排名变化", "管理摘要"],
        filters: { line: "运营管理", status: "灰度中", permission: "管理岗" },
        badge: "管理",
        accent: "coral",
        popularity: { label: "调用", value: "2.2k", score: 2200 },
        stats: [
          { label: "调用", value: "2.2k" },
          { label: "覆盖", value: "16项" },
        ],
      },
      {
        id: "agent-branch-service-review",
        title: "厅堂服务复盘助手",
        description: "汇总厅堂服务记录、客户评价和等待时长，提炼服务改进建议。",
        icon: Users,
        category: "客户服务",
        series: "鼎慧管",
        tags: ["服务复盘", "客户评价", "改进建议"],
        filters: { line: "运营管理", status: "已上线", permission: "管理岗" },
        accent: "blue",
        popularity: { label: "调用", value: "1.7k", score: 1700 },
        stats: [
          { label: "调用", value: "1.7k" },
          { label: "覆盖", value: "38网点" },
        ],
      },
      {
        id: "agent-product-qa",
        title: "产品话术问答助手",
        description: "围绕存贷款、理财和惠农产品提供标准话术、适配客群和风险提示。",
        icon: BookOpenCheck,
        category: "知识检索",
        series: "鼎慧干",
        tags: ["产品话术", "客群匹配", "风险提示"],
        filters: { line: "零售金融", status: "已上线", permission: "全员可用" },
        accent: "mint",
        popularity: { label: "调用", value: "2.6k", score: 2600 },
        stats: [
          { label: "调用", value: "2.6k" },
          { label: "产品", value: "64" },
        ],
      },
      {
        id: "agent-loan-postcheck",
        title: "贷后检查纪要助手",
        description: "根据贷后走访材料生成检查纪要，提示经营变化、担保状态和后续动作。",
        icon: SearchCheck,
        category: "风险合规",
        series: "鼎慧办",
        tags: ["贷后检查", "经营变化", "跟踪动作"],
        filters: { line: "公司业务", status: "灰度中", permission: "需申请" },
        accent: "amber",
        popularity: { label: "调用", value: "1.3k", score: 1300 },
        stats: [
          { label: "调用", value: "1.3k" },
          { label: "模板", value: "9" },
        ],
      },
      {
        id: "agent-complaint-summary",
        title: "投诉工单摘要助手",
        description: "压缩客户投诉工单内容，识别诉求类型、处理进度和升级风险。",
        icon: FileText,
        category: "客户服务",
        series: "鼎慧办",
        tags: ["投诉摘要", "诉求分类", "升级风险"],
        filters: { line: "运营管理", status: "已上线", permission: "全员可用" },
        accent: "violet",
        popularity: { label: "调用", value: "1.1k", score: 1100 },
        stats: [
          { label: "调用", value: "1.1k" },
          { label: "压缩", value: "72%" },
        ],
      },
      {
        id: "agent-customer-layering",
        title: "客户分层建议助手",
        description: "结合资产、交易和触达记录，生成客户分层依据和维护建议。",
        icon: ChartNoAxesCombined,
        category: "经营分析",
        series: "鼎慧管",
        tags: ["客户分层", "维护建议", "触达策略"],
        filters: { line: "零售金融", status: "灰度中", permission: "管理岗" },
        accent: "lime",
        popularity: { label: "调用", value: "1.8k", score: 1800 },
        stats: [
          { label: "调用", value: "1.8k" },
          { label: "客群", value: "12" },
        ],
      },
      {
        id: "agent-regulatory-brief",
        title: "监管报送口径助手",
        description: "整理监管报送材料中的字段口径、引用依据和常见校验问题。",
        icon: ShieldCheck,
        category: "风险合规",
        series: "鼎慧管",
        tags: ["监管报送", "字段口径", "校验问题"],
        filters: { line: "风险合规", status: "内测", permission: "需申请" },
        accent: "rose",
        popularity: { label: "调用", value: "980", score: 980 },
        stats: [
          { label: "调用", value: "980" },
          { label: "规则", value: "31" },
        ],
      },
      {
        id: "agent-training-course",
        title: "新员工培训课件助手",
        description: "根据制度文档和岗位要求生成培训大纲、课件要点和随堂测验。",
        icon: LayoutTemplate,
        category: "办公提效",
        series: "鼎慧办",
        tags: ["培训大纲", "课件要点", "随堂测验"],
        filters: { line: "运营管理", status: "已上线", permission: "全员可用" },
        accent: "cyan",
        popularity: { label: "调用", value: "1.4k", score: 1400 },
        stats: [
          { label: "调用", value: "1.4k" },
          { label: "课程", value: "18" },
        ],
      },
      {
        id: "agent-asset-clue",
        title: "资产营销线索助手",
        description: "从客户资产变动和产品偏好中发现营销线索，生成触达建议。",
        icon: TrendingUp,
        category: "客户服务",
        series: "鼎慧干",
        tags: ["资产变动", "营销线索", "触达建议"],
        filters: { line: "零售金融", status: "灰度中", permission: "全员可用" },
        accent: "coral",
        popularity: { label: "调用", value: "1.9k", score: 1900 },
        stats: [
          { label: "调用", value: "1.9k" },
          { label: "转化", value: "+11%" },
        ],
      },
      {
        id: "agent-data-quality",
        title: "数据质量巡检助手",
        description: "检查业务报表字段缺失、异常波动和重复记录，生成巡检清单。",
        icon: DatabaseZap,
        category: "经营分析",
        series: "鼎慧管",
        tags: ["质量巡检", "异常波动", "重复记录"],
        filters: { line: "运营管理", status: "已上线", permission: "管理岗" },
        accent: "amber",
        popularity: { label: "调用", value: "1.6k", score: 1600 },
        stats: [
          { label: "调用", value: "1.6k" },
          { label: "规则", value: "45" },
        ],
      },
      {
        id: "agent-visit-script",
        title: "客户拜访话术助手",
        description: "根据客户画像和拜访目的生成开场、产品介绍和异议处理话术。",
        icon: Megaphone,
        category: "客户服务",
        series: "鼎慧干",
        tags: ["拜访话术", "异议处理", "客户画像"],
        filters: { line: "零售金融", status: "已上线", permission: "全员可用" },
        accent: "blue",
        popularity: { label: "调用", value: "2.3k", score: 2300 },
        stats: [
          { label: "调用", value: "2.3k" },
          { label: "采纳", value: "86%" },
        ],
      },
      {
        id: "agent-process-checklist",
        title: "流程检查清单助手",
        description: "把复杂业务流程拆成检查清单，标注责任环节、输入材料和注意事项。",
        icon: SlidersHorizontal,
        category: "办公提效",
        series: "鼎慧办",
        tags: ["流程清单", "责任环节", "材料要求"],
        filters: { line: "运营管理", status: "已上线", permission: "全员可用" },
        accent: "mint",
        popularity: { label: "调用", value: "1.5k", score: 1500 },
        stats: [
          { label: "调用", value: "1.5k" },
          { label: "流程", value: "27" },
        ],
      },
      {
        id: "agent-knowledge-update",
        title: "知识库更新摘要助手",
        description: "对新增制度、产品说明和流程变更生成更新摘要和影响范围。",
        icon: FileSearch,
        category: "知识检索",
        series: "鼎慧干",
        tags: ["更新摘要", "影响范围", "制度变更"],
        filters: { line: "运营管理", status: "灰度中", permission: "全员可用" },
        accent: "violet",
        popularity: { label: "调用", value: "1.2k", score: 1200 },
        stats: [
          { label: "调用", value: "1.2k" },
          { label: "更新", value: "34" },
        ],
      },
    ],
  },
  "model-market": {
    id: "model-market",
    eyebrow: "Model Market",
    title: "大模型市场",
    description: "统一查看模型能力、成本、权限策略和适用任务，为后续模型路由与治理预留入口。",
    searchPlaceholder: "搜索模型名称、厂商或能力标签",
    categories: ["全部", "通用对话", "深度推理", "代码生成", "多模态", "低成本"],
    filters: [
      { id: "capability", label: "核心能力", options: ["全部", "文本", "推理", "代码", "视觉"] },
      { id: "policy", label: "使用策略", options: ["全部", "默认可用", "按需申请", "受控调用"] },
      { id: "deployment", label: "部署方式", options: ["全部", "平台内置", "托管 API", "专属接入"] },
    ],
    metrics: [
      { label: "接入模型", value: "17", note: "含 7 个生产可用" },
      { label: "平均响应", value: "1.8s", note: "按近 7 天统计" },
      { label: "成本优化", value: "23%", note: "路由策略预估" },
    ],
    highlights: [
      { label: "默认", value: "DingAI Flash" },
      { label: "复杂任务", value: "DingAI Max" },
      { label: "策略", value: "按场景自动路由" },
    ],
    series: [
      { id: "all", label: "全部", description: "查看全部可用模型", tone: "all" },
      { id: "dinghui", label: "鼎慧自研", description: "平台内置模型与默认路由能力", tone: "blue" },
      { id: "qwen", label: "通义千问", description: "通用文本、推理和多模态备用能力", tone: "mint" },
      { id: "hosted", label: "外部托管", description: "按需接入的专用模型与行业能力", tone: "amber" },
    ],
    items: [
      {
        id: "model-dingai-flash",
        title: "DingAI Flash",
        description: "面向日常问答、摘要和轻量写作的默认模型，响应快、成本稳定。",
        icon: Zap,
        category: "通用对话",
        series: "鼎慧自研",
        tags: ["默认模型", "低延迟", "低成本", "日常问答", "摘要", "轻量写作", "高频调用"],
        filters: { capability: "文本", policy: "默认可用", deployment: "平台内置" },
        badge: "默认",
        accent: "mint",
        popularity: { label: "调用", value: "8.6k", score: 8600 },
        stats: [
          { label: "延迟", value: "0.9s" },
          { label: "成本", value: "低" },
        ],
      },
      {
        id: "model-dingai-pro",
        title: "DingAI Pro",
        description: "适合业务分析、方案推演和长文档处理，在质量和速度之间保持平衡。",
        icon: BrainCircuit,
        category: "深度推理",
        series: "鼎慧自研",
        tags: ["长上下文", "业务分析", "稳态质量", "方案推演", "文档处理", "指标归因"],
        filters: { capability: "推理", policy: "默认可用", deployment: "平台内置" },
        accent: "blue",
        popularity: { label: "调用", value: "7.4k", score: 7400 },
        stats: [
          { label: "上下文", value: "128k" },
          { label: "质量", value: "高" },
        ],
      },
      {
        id: "model-dingai-max",
        title: "DingAI Max",
        description: "研究级复杂推理模型，适合高价值分析、严谨写作和复杂规划。",
        icon: Gauge,
        category: "深度推理",
        series: "鼎慧自研",
        tags: ["高质量", "复杂推理", "受控调用", "严谨写作", "规划拆解", "高价值分析", "专家模式"],
        filters: { capability: "推理", policy: "受控调用", deployment: "专属接入" },
        badge: "专家",
        accent: "amber",
        popularity: { label: "调用", value: "3.8k", score: 3800 },
        stats: [
          { label: "质量", value: "极高" },
          { label: "成本", value: "高" },
        ],
      },
      {
        id: "model-dingai-lite",
        title: "DingAI Lite",
        description: "低成本批处理模型，适合批量摘要、分类和格式化生成。",
        icon: DatabaseZap,
        category: "低成本",
        series: "鼎慧自研",
        tags: ["批处理", "低成本", "高并发"],
        filters: { capability: "文本", policy: "默认可用", deployment: "平台内置" },
        accent: "lime",
        popularity: { label: "调用", value: "5.9k", score: 5900 },
        stats: [
          { label: "延迟", value: "1.1s" },
          { label: "成本", value: "极低" },
        ],
      },
      {
        id: "model-dingai-report",
        title: "DingAI Report",
        description: "面向经营报告、会议纪要和制度材料的长文生成模型。",
        icon: ReceiptText,
        category: "通用对话",
        series: "鼎慧自研",
        tags: ["长文写作", "报告生成", "口径稳定", "会议纪要", "经营报告", "制度材料"],
        filters: { capability: "文本", policy: "默认可用", deployment: "平台内置" },
        accent: "coral",
        popularity: { label: "调用", value: "4.6k", score: 4600 },
        stats: [
          { label: "上下文", value: "96k" },
          { label: "质量", value: "高" },
        ],
      },
      {
        id: "model-qwen-plus",
        title: "Qwen Plus",
        description: "通用任务备用模型，适合常规问答、结构化生成和文档整理。",
        icon: Layers,
        category: "通用对话",
        series: "通义千问",
        tags: ["通用", "备用路由", "结构化输出"],
        filters: { capability: "文本", policy: "按需申请", deployment: "托管 API" },
        accent: "blue",
        popularity: { label: "调用", value: "3.3k", score: 3300 },
        stats: [
          { label: "稳定性", value: "高" },
          { label: "适配", value: "广" },
        ],
      },
      {
        id: "model-qwen-turbo",
        title: "Qwen Turbo",
        description: "轻量文本模型，用于常规问答、快速摘要和低成本兜底。",
        icon: Zap,
        category: "低成本",
        series: "通义千问",
        tags: ["轻量", "快速", "兜底路由"],
        filters: { capability: "文本", policy: "默认可用", deployment: "托管 API" },
        accent: "mint",
        popularity: { label: "调用", value: "5.1k", score: 5100 },
        stats: [
          { label: "延迟", value: "0.8s" },
          { label: "成本", value: "低" },
        ],
      },
      {
        id: "model-qwen-max",
        title: "Qwen Max",
        description: "高质量通用模型，适合复杂问答、方案撰写和多轮推演。",
        icon: BrainCircuit,
        category: "深度推理",
        series: "通义千问",
        tags: ["高质量", "复杂问答", "备用推理", "多轮推演", "方案撰写", "知识整合"],
        filters: { capability: "推理", policy: "按需申请", deployment: "托管 API" },
        accent: "violet",
        popularity: { label: "调用", value: "2.7k", score: 2700 },
        stats: [
          { label: "质量", value: "高" },
          { label: "权限", value: "申请" },
        ],
      },
      {
        id: "model-qwen-vl",
        title: "Qwen VL",
        description: "图文理解模型，适合材料截图、表单图片和业务单据识别。",
        icon: SearchCheck,
        category: "多模态",
        series: "通义千问",
        tags: ["图文理解", "材料识别", "多模态"],
        filters: { capability: "视觉", policy: "受控调用", deployment: "托管 API" },
        accent: "cyan",
        popularity: { label: "调用", value: "1.9k", score: 1900 },
        stats: [
          { label: "输入", value: "图文" },
          { label: "状态", value: "灰度" },
        ],
      },
      {
        id: "model-code",
        title: "CodePilot Coder",
        description: "面向研发和数据脚本场景，支持代码生成、解释和重构建议。",
        icon: Cpu,
        category: "代码生成",
        series: "外部托管",
        tags: ["代码", "脚本", "研发辅助"],
        filters: { capability: "代码", policy: "按需申请", deployment: "托管 API" },
        accent: "mint",
        popularity: { label: "调用", value: "2.8k", score: 2800 },
        stats: [
          { label: "语言", value: "18+" },
          { label: "权限", value: "申请" },
        ],
      },
      {
        id: "model-vision",
        title: "Vision Reader",
        description: "支持图片、截图和票据材料理解，为后续多模态流程预留能力。",
        icon: SearchCheck,
        category: "多模态",
        series: "外部托管",
        tags: ["视觉理解", "票据识别", "材料校验"],
        filters: { capability: "视觉", policy: "受控调用", deployment: "托管 API" },
        badge: "灰度",
        accent: "blue",
        popularity: { label: "调用", value: "1.6k", score: 1600 },
        stats: [
          { label: "输入", value: "图文" },
          { label: "状态", value: "灰度" },
        ],
      },
      {
        id: "model-sql-analyst",
        title: "SQL Analyst",
        description: "面向数据分析场景，生成查询脚本、解释指标口径和定位异常。",
        icon: DatabaseZap,
        category: "代码生成",
        series: "外部托管",
        tags: ["SQL", "指标口径", "数据分析"],
        filters: { capability: "代码", policy: "按需申请", deployment: "托管 API" },
        accent: "amber",
        popularity: { label: "调用", value: "1.4k", score: 1400 },
        stats: [
          { label: "语言", value: "SQL" },
          { label: "权限", value: "申请" },
        ],
      },
      {
        id: "model-doc-reader",
        title: "Doc Reader Pro",
        description: "长文档阅读与跨章节问答模型，适合制度、合同和尽调材料。",
        icon: FileSearch,
        category: "通用对话",
        series: "外部托管",
        tags: ["长文档", "文件问答", "引用定位"],
        filters: { capability: "文本", policy: "按需申请", deployment: "托管 API" },
        accent: "rose",
        popularity: { label: "调用", value: "2.1k", score: 2100 },
        stats: [
          { label: "上下文", value: "200k" },
          { label: "引用", value: "支持" },
        ],
      },
      {
        id: "model-math-reasoner",
        title: "Math Reasoner",
        description: "擅长数字推演、测算过程和经营指标拆解的推理模型。",
        icon: ChartNoAxesCombined,
        category: "深度推理",
        series: "外部托管",
        tags: ["数字推演", "指标拆解", "计算"],
        filters: { capability: "推理", policy: "受控调用", deployment: "专属接入" },
        accent: "coral",
        popularity: { label: "调用", value: "1.1k", score: 1100 },
        stats: [
          { label: "推理", value: "强" },
          { label: "权限", value: "受控" },
        ],
      },
      {
        id: "model-ocr-reader",
        title: "OCR Reader",
        description: "票据、表格和扫描件识别模型，适合文档入库前的结构化处理。",
        icon: FileText,
        category: "多模态",
        series: "外部托管",
        tags: ["OCR", "表格识别", "结构化"],
        filters: { capability: "视觉", policy: "默认可用", deployment: "托管 API" },
        accent: "lime",
        popularity: { label: "调用", value: "3.1k", score: 3100 },
        stats: [
          { label: "输入", value: "图片" },
          { label: "结构化", value: "支持" },
        ],
      },
      {
        id: "model-secure-chat",
        title: "Secure Chat",
        description: "适合权限敏感问答和内部制度咨询，默认启用更严格的输出策略。",
        icon: ShieldCheck,
        category: "通用对话",
        series: "鼎慧自研",
        tags: ["安全策略", "内部问答", "权限敏感"],
        filters: { capability: "文本", policy: "受控调用", deployment: "专属接入" },
        accent: "rose",
        popularity: { label: "调用", value: "1.8k", score: 1800 },
        stats: [
          { label: "策略", value: "严格" },
          { label: "权限", value: "受控" },
        ],
      },
      {
        id: "model-meeting-note",
        title: "Meeting Note",
        description: "面向会议录音转写后的纪要整理、行动项提取和责任人归纳。",
        icon: BookOpenCheck,
        category: "低成本",
        series: "鼎慧自研",
        tags: ["纪要整理", "行动项", "批量处理"],
        filters: { capability: "文本", policy: "默认可用", deployment: "平台内置" },
        accent: "cyan",
        popularity: { label: "调用", value: "4.2k", score: 4200 },
        stats: [
          { label: "延迟", value: "1.0s" },
          { label: "成本", value: "低" },
        ],
      },
    ],
  },
};

export const starterMessages: Message[] = [
  {
    id: "m1",
    role: "assistant",
    content: "你好，我是鼎鼎。你可以直接问我业务流程、写作润色、文件总结或平台使用问题。",
    time: "09:30",
  },
];

const attachmentDemoItems: AttachmentItem[] = [
  {
    id: "demo-file-1",
    name: "20260509224830-meeting-summary.md",
    size: 66 * 1024,
    mimeType: "text/markdown",
    kind: "markdown",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-2",
    name: "AI中心迭代管理规范.docx",
    size: 350 * 1024,
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    kind: "word",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-3",
    name: "AI中心迭代计划.xlsx",
    size: 388 * 1024,
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    kind: "excel",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-4",
    name: "AI中心持续优化规划.xlsx",
    size: 726 * 1024,
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    kind: "excel",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-5",
    name: "文字文稿1.pdf",
    size: 91 * 1024,
    mimeType: "application/pdf",
    kind: "pdf",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-6",
    name: "日程管理.md",
    size: 5.7 * 1024,
    mimeType: "text/markdown",
    kind: "markdown",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-7",
    name: "modelflux-2026-03-17.ts",
    size: 2.2 * 1024,
    mimeType: "text/typescript",
    kind: "code",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-8",
    name: "iShot_2026-03-17_08.42.11.png",
    size: 70 * 1024,
    mimeType: "image/png",
    kind: "image",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-9",
    name: "佳鑫员工课题场景实施方案.xlsx",
    size: 23 * 1024,
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    kind: "excel",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-10",
    name: "智能体分类体系及命名规范.docx",
    size: 118 * 1024,
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    kind: "word",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-11",
    name: "客户走访纪要-风险点.csv",
    size: 42 * 1024,
    mimeType: "text/csv",
    kind: "excel",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-12",
    name: "经营分析报告模板.pptx",
    size: 824 * 1024,
    mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    kind: "ppt",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-13",
    name: "知识库目录结构.json",
    size: 18 * 1024,
    mimeType: "application/json",
    kind: "code",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-14",
    name: "流程节点说明归档.zip",
    size: 1.8 * 1024 * 1024,
    mimeType: "application/zip",
    kind: "zip",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-15",
    name: "晨会录音摘要.wav",
    size: 2.4 * 1024 * 1024,
    mimeType: "audio/wav",
    kind: "audio",
    status: "done",
    progress: 100,
  },
  {
    id: "demo-file-16",
    name: "产品演示片段.mp4",
    size: 6.2 * 1024 * 1024,
    mimeType: "video/mp4",
    kind: "video",
    status: "done",
    progress: 100,
  },
];

export const historyMessages: Record<string, Message[]> = {
  "h-thinking-demo": [
    {
      id: "thinking-demo-a1",
      role: "assistant",
      content: "这是 Think 思考过程展示示例。点击左侧这条历史记录后，会直接看到一段默认展开的思考过程和最终回答。",
      time: "10:28",
    },
    {
      id: "thinking-demo-u1",
      role: "user",
      content: "请分析本月客户流失率上升的可能原因，并给出运营跟进建议。",
      time: "10:29",
    },
    {
      id: "thinking-demo-a2",
      role: "assistant",
      content:
        "结论：本月客户流失率上升更可能是服务体验、权益触达和客户分层跟进共同作用的结果。建议先按客户价值与流失信号分层，优先处理高价值且近期有负向行为的客户；同时复盘投诉、办理等待时长、权益到达率和竞品活动影响，形成一周内可执行的挽回清单。",
      time: "10:29",
      thinking: {
        title: "已完成思考",
        status: "思考过程",
        duration: "8 秒",
        defaultExpanded: true,
        steps: [
          "先判断问题类型：用户不是要单点答案，而是要原因归因和运营动作，所以需要把分析拆成数据侧、体验侧和执行侧。",
          "把“流失率上升”拆成可验证信号：流失客户画像、最近接触记录、投诉与等待时长、权益领取情况、竞品活动窗口。",
          "优先级按业务影响排序：高价值客户和近期活跃下降客户应先处理，低价值客户适合批量触达和自动化召回。",
          "最终输出需要避免泛泛而谈，所以把建议落到分层名单、触达话术、服务复盘和一周行动节奏上。",
        ],
      },
    },
    {
      id: "thinking-demo-u2",
      role: "user",
      content: "如果现在还在生成答案，思考过程应该怎么展示？",
      time: "10:30",
    },
    {
      id: "thinking-demo-a3",
      role: "assistant",
      content: "",
      time: "10:30",
      thinking: {
        title: "思考中",
        status: "正在分析",
        duration: "12 秒",
        defaultExpanded: true,
        pending: true,
        steps: [
          "正在识别用户意图：用户想看模型仍在推理、尚未输出最终答案时的过渡状态。",
          "正在组织回答结构：先保留已产生的思考摘要，再等待最终结论生成后补充正文。",
          "正在检查展示层级：思考内容应弱于正式回答，不打断用户对后续结果的阅读。",
        ],
      },
    },
    {
      id: "thinking-demo-u3",
      role: "user",
      content: "再看一下基础思维链的展示形式。",
      time: "10:31",
    },
    {
      id: "thinking-demo-a4",
      role: "assistant",
      content: "下面是一次智能体处理任务时的基础思维链示例。标题行只保留状态图标和节点标题，展开后展示具体处理内容。",
      time: "10:31",
      thoughtChain: {
        title: "基础思维链",
        defaultExpanded: true,
        items: [
          {
            key: "understand-task",
            title: "理解问题",
            description: "识别用户想查看可折叠、可快速扫读的思维链展示。",
            content: "确认标题行不再额外显示状态文案，状态通过图标、颜色和动效表达。",
            status: "success",
          },
          {
            key: "knowledge-query",
            title: "检索知识库",
            description: "参考思维链组件的标题、描述、内容与折叠结构。",
            content: "对齐默认展开、节点可折叠、节点间通过竖线连接的展示方式。",
            status: "loading",
          },
          {
            key: "wait-metrics",
            title: "等待外部数据",
            description: "外部指标尚未返回，节点保留在队列中。",
            content: "界面先展示等待中的处理说明，后续数据返回后可替换为工具结果摘要。",
            status: "pending",
          },
          {
            key: "tool-error",
            title: "工具调用异常",
            description: "工具调用超时，需要回退到本地示例内容。",
            content: "异常节点仅用红色图标做提示，不在标题行追加错误状态文字。",
            status: "error",
          },
          {
            key: "task-abort",
            title: "用户取消输出",
            description: "用户中止后停止追加新的推理节点。",
            content: "保留已经生成的处理步骤，避免把未完成内容误认为最终结论。",
            status: "abort",
            defaultExpanded: false,
          },
        ],
      },
    },
  ],
  "h-attachment-demo": [
    {
      id: "attachment-demo-a1",
      role: "assistant",
      content:
        "这是固定的附件上传效果 Demo。用户消息里模拟了一次性发送 16 个附件，可展示首个附件卡、汇总卡、展开后的两列附件详情，以及点击任意预览后右侧 50% 预览区域的打开和关闭效果。",
      time: "10:20",
    },
    {
      id: "attachment-demo-u1",
      role: "user",
      content: "请处理这些附件。",
      time: "10:21",
      attachments: attachmentDemoItems,
    },
    {
      id: "attachment-demo-a2",
      role: "assistant",
      content:
        "已收到 16 个附件。我会先识别文件类型，再做摘要、风险点提取和可追问问题推荐。当前是演示数据，点击附件卡片或预览按钮可以打开右侧预览区域。",
      time: "10:21",
    },
  ],
  "h-ui-message-demo": [
    {
      id: "demo-a1",
      role: "assistant",
      content:
        "这是对话页面样式演示会话。这里集中放了短问题、长问题、超长问题和回复内容，你可以直接点开用户消息里的“展开查看”，检查收起、展开、内部滚动和复制入口的效果。",
      time: "09:30",
    },
    {
      id: "demo-u1",
      role: "user",
      content: "短问题场景：用户只问一句话时，气泡应该紧凑，不出现展开按钮。",
      time: "09:31",
    },
    {
      id: "demo-a2",
      role: "assistant",
      content:
        "短问题会保持普通用户气泡样式。助手回复不再包一层白色气泡，只保留鼎鼎头像、名称和正文，方便用户连续阅读。",
      time: "09:31",
    },
    {
      id: "demo-u2",
      role: "user",
      content:
        "中等长问题场景：我想看用户发送出去后的消息气泡默认收起是什么效果。这里模拟用户把需求背景、页面问题、期望设计和约束都写在一条消息里。比如顶部菜单已经确定用系统主题蓝色，对话区希望更接近 ChatGPT 的阅读方式，用户问题保留灰色气泡，助手回答不再包气泡。同时用户消息下方需要在悬浮时显示时间和复制 icon，复制 icon 不要外框，鼠标移动过去时不要一下就消失。",
      time: "09:33",
    },
    {
      id: "demo-a3",
      role: "assistant",
      content:
        "这条用户消息会默认收起，适合检查灰色气泡、展开入口、下方时间和复制按钮的悬浮状态。展开后如果内容没有特别长，会在限制高度内完整读完。",
      time: "09:34",
    },
    {
      id: "demo-u3",
      role: "user",
      content:
        "超长问题场景：这条消息用来测试展开后仍然限制高度，并通过内部滚动查看全文。\n第 1 段：用户可能一次性粘贴一段很长的需求说明，包括页面背景、设计目标、交互问题、当前感受和希望参考的产品。\n第 2 段：比如用户会说，输入框上方和内容之间有间距，看起来像被强行切断，希望这个地方更自然一些。\n第 3 段：用户也可能继续补充，发送出去的用户消息如果非常长，不希望完全展开后把整个对话页面撑得很高。\n第 4 段：默认状态应该只露出几行，让用户知道这是一条长消息，并提供一个清楚但克制的“展开查看”入口。\n第 5 段：展开之后也不应该无限显示，最多显示一段合理高度，超过的内容在气泡内部滚动。\n第 6 段：滚动条颜色要轻一点，用默认灰色，不要抢页面视觉重点，也不要让整体显得灰蒙蒙。\n第 7 段：用户消息框下方需要保留时间和复制 icon，在鼠标悬浮到会话内容区域后显示。\n第 8 段：复制 icon 不需要外面的方框，悬浮区域要足够稳定，避免用户想点时按钮消失。\n第 9 段：助手回答仍然按鼎鼎头像在上、回复内容在下的方式展示，内容左侧与头像区域保持对齐。\n第 10 段：移动端也要能阅读，用户气泡不能太窄，展开后内部滚动高度要比桌面更克制。",
      time: "09:36",
    },
    {
      id: "demo-a4",
      role: "assistant",
      content:
        "这条超长用户消息适合专门检查两件事：默认收起时是否足够紧凑；点击展开后是否只在气泡内部滚动，而不是把整个对话流撑开。你也可以把鼠标移到消息附近，检查时间和复制 icon 的显示时机。",
      time: "09:37",
      suggestedQuestions: [
        "用户长消息默认折叠几行更合适？",
        "复制按钮和时间在悬浮时怎么避免抖动？",
        "移动端消息气泡宽度应该怎么调整？",
      ],
    },
  ],
};
