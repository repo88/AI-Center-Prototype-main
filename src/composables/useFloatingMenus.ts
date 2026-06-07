import { onUnmounted, ref, watch, type Ref } from "vue";

const FUNCTION_APP_MENU_WIDTH = 156;
const FUNCTION_APP_MENU_HEIGHT = 138;
const MODEL_MENU_WIDTH = 220;
const MODEL_MENU_HEIGHT = 189;
const COMPOSER_MENU_GAP = 8;

export function useFloatingMenus(options: {
  modelMenuRef: Ref<HTMLDivElement | null>;
  moreButtonRef: Ref<HTMLButtonElement | null>;
  settingsButtonRef: Ref<HTMLButtonElement | null>;
  functionAppButtonRef: Ref<HTMLButtonElement | null>;
}) {
  const showSettings = ref(false);
  const settingsMenuPosition = ref({ top: 0, left: 0 });
  const showMoreMenu = ref(false);
  const moreMenuPosition = ref({ top: 0, left: 0 });
  const historyMenu = ref<{ id: string; top: number; left: number } | null>(null);
  const showModelMenu = ref(false);
  const modelMenuPosition = ref({ top: 0, left: 0 });
  const showOtherModels = ref(false);
  const showFunctionAppMenu = ref(false);
  const functionAppMenuPosition = ref({ top: 0, left: 0 });
  const moreMenuCloseTimer = ref<number | null>(null);

  watch(historyMenu, (menu, _previous, onCleanup) => {
    if (!menu) return;

    const closeHistoryMenu = () => {
      historyMenu.value = null;
    };
    window.addEventListener("click", closeHistoryMenu);
    window.addEventListener("resize", closeHistoryMenu);
    onCleanup(() => {
      window.removeEventListener("click", closeHistoryMenu);
      window.removeEventListener("resize", closeHistoryMenu);
    });
  });

  watch(showSettings, (visible, _previous, onCleanup) => {
    if (!visible) return;

    const closeSettingsMenu = () => {
      showSettings.value = false;
    };
    window.addEventListener("click", closeSettingsMenu);
    window.addEventListener("resize", closeSettingsMenu);
    onCleanup(() => {
      window.removeEventListener("click", closeSettingsMenu);
      window.removeEventListener("resize", closeSettingsMenu);
    });
  });

  watch(showModelMenu, (visible, _previous, onCleanup) => {
    if (!visible) return;

    const closeModelMenu = (event: Event) => {
      if (event instanceof MouseEvent && options.modelMenuRef.value?.contains(event.target as Node)) return;
      showModelMenu.value = false;
      showOtherModels.value = false;
    };

    window.addEventListener("click", closeModelMenu);
    window.addEventListener("resize", closeModelMenu);
    onCleanup(() => {
      window.removeEventListener("click", closeModelMenu);
      window.removeEventListener("resize", closeModelMenu);
    });
  });

  watch(showFunctionAppMenu, (visible, _previous, onCleanup) => {
    if (!visible) return;

    const closeFunctionAppMenu = () => {
      showFunctionAppMenu.value = false;
    };
    window.addEventListener("click", closeFunctionAppMenu);
    window.addEventListener("resize", closeFunctionAppMenu);
    onCleanup(() => {
      window.removeEventListener("click", closeFunctionAppMenu);
      window.removeEventListener("resize", closeFunctionAppMenu);
    });
  });

  function openMoreMenu() {
    keepMoreMenuOpen();

    const rect = options.moreButtonRef.value?.getBoundingClientRect();
    if (!rect) return;

    moreMenuPosition.value = {
      top: rect.top,
      left: rect.right + 8,
    };
    showMoreMenu.value = true;
  }

  function keepMoreMenuOpen() {
    if (moreMenuCloseTimer.value) {
      window.clearTimeout(moreMenuCloseTimer.value);
      moreMenuCloseTimer.value = null;
    }
  }

  function scheduleCloseMoreMenu() {
    moreMenuCloseTimer.value = window.setTimeout(() => {
      showMoreMenu.value = false;
    }, 420);
  }

  function toggleSettingsMenu(event: MouseEvent) {
    event.stopPropagation();

    const rect = options.settingsButtonRef.value?.getBoundingClientRect();
    if (!rect) return;

    settingsMenuPosition.value = {
      top: rect.bottom,
      left: rect.right + 8,
    };
    showSettings.value = !showSettings.value;
  }

  function openHistoryMenu(event: MouseEvent, itemId: string) {
    event.stopPropagation();
    const target = event.currentTarget as HTMLButtonElement;
    const rect = target.getBoundingClientRect();

    historyMenu.value = {
      id: itemId,
      top: rect.top,
      left: rect.right + 8,
    };
  }

  function toggleFunctionAppMenu(event: MouseEvent) {
    event.stopPropagation();

    const rect = options.functionAppButtonRef.value?.getBoundingClientRect();
    const target = event.currentTarget as HTMLElement;
    const shellRect = target.closest(".composer-shell")?.getBoundingClientRect();
    if (!rect || !shellRect) return;

    const menuTop = rect.top - shellRect.top - FUNCTION_APP_MENU_HEIGHT - COMPOSER_MENU_GAP;
    const menuLeft = Math.min(rect.left - shellRect.left, shellRect.width - FUNCTION_APP_MENU_WIDTH - 8);

    functionAppMenuPosition.value = {
      top: menuTop,
      left: Math.max(8, menuLeft),
    };
    showModelMenu.value = false;
    showOtherModels.value = false;
    showFunctionAppMenu.value = !showFunctionAppMenu.value;
  }

  function toggleModelMenu(event: MouseEvent) {
    event.stopPropagation();
    const rect = options.modelMenuRef.value?.getBoundingClientRect();
    const target = event.currentTarget as HTMLElement;
    const shellRect = target.closest(".composer-shell")?.getBoundingClientRect();
    if (!rect || !shellRect) return;

    const menuTop = rect.top - shellRect.top - MODEL_MENU_HEIGHT - COMPOSER_MENU_GAP;
    const menuLeft = Math.min(rect.left - shellRect.left, shellRect.width - MODEL_MENU_WIDTH - 8);

    modelMenuPosition.value = {
      top: menuTop,
      left: Math.max(8, menuLeft),
    };
    showFunctionAppMenu.value = false;
    showModelMenu.value = !showModelMenu.value;
    showOtherModels.value = false;
  }

  onUnmounted(() => {
    if (moreMenuCloseTimer.value) {
      window.clearTimeout(moreMenuCloseTimer.value);
    }
  });

  return {
    functionAppMenuPosition,
    historyMenu,
    keepMoreMenuOpen,
    modelMenuPosition,
    moreMenuPosition,
    openHistoryMenu,
    openMoreMenu,
    scheduleCloseMoreMenu,
    settingsMenuPosition,
    showFunctionAppMenu,
    showMoreMenu,
    showModelMenu,
    showOtherModels,
    showSettings,
    toggleFunctionAppMenu,
    toggleModelMenu,
    toggleSettingsMenu,
  };
}
