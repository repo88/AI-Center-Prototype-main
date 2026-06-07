import { ref, watch } from "vue";

export type AppTheme = "corporate" | "chatgpt";

export type ThemeOption = {
  id: AppTheme;
  label: string;
  description: string;
  swatches: string[];
};

export const themeOptions: ThemeOption[] = [
  {
    id: "corporate",
    label: "企业默认风格",
    description: "蓝色主调，适合平台默认展示",
    swatches: ["#2f63f6", "#2dbb9b", "#f6f8fb"],
  },
  {
    id: "chatgpt",
    label: "类 ChatGPT 风格",
    description: "灰白工作区，黑色用于关键状态",
    swatches: ["#f7f7f5", "#202123", "#8e8e89"],
  },
];

const THEME_STORAGE_KEY = "ai-center-theme";

function getInitialTheme(): AppTheme {
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === "chatgpt" || savedTheme === "corporate") return savedTheme;
  return "chatgpt";
}

export function useTheme() {
  const activeTheme = ref<AppTheme>(getInitialTheme());

  watch(activeTheme, (theme) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  });

  return {
    activeTheme,
    themeOptions,
  };
}
