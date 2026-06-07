<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch, type Component } from "vue";
import {
  Check,
  CircleAlert,
  Loader2,
  Menu,
  MoreHorizontal,
  PencilLine,
  Sparkles,
  X,
} from "@lucide/vue";
import AttachmentPreview from "./components/business/AttachmentPreview.vue";
import Composer from "./components/business/Composer.vue";
import HistoryActionMenu from "./components/business/HistoryActionMenu.vue";
import MarketPage from "./components/business/MarketPage.vue";
import MessageStream from "./components/business/MessageStream.vue";
import MoreAbilityMenu from "./components/business/MoreAbilityMenu.vue";
import Sidebar from "./components/business/Sidebar.vue";
import ThemeSettingsMenu from "./components/business/ThemeSettingsMenu.vue";
import Topbar from "./components/business/Topbar.vue";
import { useAttachments } from "./composables/useAttachments";
import { useConversation } from "./composables/useConversation";
import { useCopyFeedback } from "./composables/useCopyFeedback";
import { useFloatingMenus } from "./composables/useFloatingMenus";
import { useHistoryPanel } from "./composables/useHistoryPanel";
import { useMessagePresentation } from "./composables/useMessagePresentation";
import { useTheme } from "./composables/useTheme";
import { ACCEPTED_ATTACHMENT_TYPES, MAX_ATTACHMENT_COUNT } from "./attachments";
import { BaseIconButton } from "./components/base";
import {
  historyGroups,
  marketCatalogs,
  modelModes,
  moreAbilities,
  otherModels,
  primaryAbilities,
  settingGroups,
  topModules,
} from "./mockData";
import dingdingLogo from "./assets/鼎鼎.png";

type ThoughtStatus = "loading" | "success" | "pending" | "error" | "abort";

const functionApplications: Array<{ id: string; label: string; icon: Component }> = [
  { id: "write", label: "帮我写作", icon: PencilLine },
  { id: "polish", label: "帮我润色", icon: Sparkles },
  { id: "other", label: "其他功能", icon: MoreHorizontal },
];

const thoughtChainStatus: Record<ThoughtStatus, Component> = {
  loading: Loader2,
  success: Check,
  pending: MoreHorizontal,
  error: CircleAlert,
  abort: X,
};

const WorkbenchIcon = computed(() => settingGroups[0].icon);
const { activeTheme, themeOptions } = useTheme();
const { activeHistoryId, filteredGroups, query, showHistorySearch, showMoreHistory, toggleHistorySearch } =
  useHistoryPanel(historyGroups);
const { clearCopyFeedback, copiedMessageId, copyMessage } = useCopyFeedback();
const { getContentBlocks, getThoughtIcon, hasThoughtDetail, isLongUserMessage } = useMessagePresentation(thoughtChainStatus);
const moreButtonRef = ref<HTMLButtonElement | null>(null);
const settingsButtonRef = ref<HTMLButtonElement | null>(null);
const modelMenuRef = ref<HTMLDivElement | null>(null);
const functionAppButtonRef = ref<HTMLButtonElement | null>(null);
const messageStreamRef = ref<HTMLDivElement | null>(null);
const composerTextareaRef = ref<HTMLTextAreaElement | null>(null);
const sidebarOpen = ref(window.innerWidth > 900);
const activeModule = ref("AI中心");
const activeAbility = ref("");
const selectedModelId = ref("dingai-flash");
const showDemoNotice = ref(true);
const {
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
} = useFloatingMenus({
  functionAppButtonRef,
  modelMenuRef,
  moreButtonRef,
  settingsButtonRef,
});
const {
  attachmentNotice,
  attachments,
  closeAttachmentPreview,
  composerAttachmentListRef,
  composerAttachmentScroll,
  handleAttachmentDragEnter,
  handleAttachmentDragLeave,
  handleAttachmentDragOver,
  handleAttachmentDrop,
  handleAttachmentPaste,
  handleFileChange,
  isDraggingFiles,
  isPreviewClosing,
  previewAttachment,
  previewAttachmentItem,
  removeAttachment,
  resetAttachmentState,
  retryAttachment,
  scrollComposerAttachments,
  showAttachmentNotice,
  updateComposerAttachmentScrollState,
} = useAttachments();
const {
  canSend,
  draft,
  expandedAttachmentMessageIds,
  expandedMessageIds,
  handleComposerKeydown,
  handleSend,
  hasConversation,
  hasUploadingAttachments,
  messages,
  selectHistory,
  startNewChat,
  toggleAttachmentGroupExpanded,
  toggleMessageExpanded,
  useSuggestedQuestion,
} = useConversation({
  activeHistoryId,
  attachments,
  clearCopyFeedback,
  composerTextareaRef,
  messageStreamRef,
  resetAttachmentState,
  showAttachmentNotice,
});

const selectedModelGroup = computed(() => modelModes.find((group) => group.defaultModel.id === selectedModelId.value));
const selectedOtherModel = computed(() => otherModels.find((model) => model.id === selectedModelId.value));
const modelTriggerLabel = computed(() => selectedModelGroup.value?.label ?? selectedOtherModel.value?.id ?? "其他");
const ModelTriggerIcon = computed<Component>(() => selectedModelGroup.value?.icon ?? MoreHorizontal);
const isOtherModelSelected = computed(() => Boolean(selectedOtherModel.value));
const activePrimaryAbility = computed(() => primaryAbilities.find((ability) => ability.id === activeAbility.value));
const activeMarketCatalog = computed(() =>
  activeAbility.value === "agent-market" || activeAbility.value === "model-market" ? marketCatalogs[activeAbility.value] : null,
);
const showAbilityPlaceholder = computed(() => Boolean(activePrimaryAbility.value && !activeMarketCatalog.value));

function openConversationHistory(itemId: string) {
  activeAbility.value = "";
  selectHistory(itemId);
}

function createConversation() {
  activeAbility.value = "";
  startNewChat();
}

watch(
  () => attachments.value.length,
  () => nextTick(updateComposerAttachmentScrollState),
);

onMounted(() => {
  const handleResize = () => {
    if (window.innerWidth <= 900) {
      sidebarOpen.value = false;
    }
  };
  const updateScrollState = () => updateComposerAttachmentScrollState();

  window.addEventListener("resize", handleResize);
  window.addEventListener("resize", updateScrollState);
  updateScrollState();

  onUnmounted(() => {
    window.removeEventListener("resize", handleResize);
    window.removeEventListener("resize", updateScrollState);
  });
});

</script>

<template>
  <div class="app-shell" :data-theme="activeTheme">
    <Topbar :top-modules="topModules" v-model:active-module="activeModule" />

    <div class="workspace">
      <Sidebar
        v-model:active-ability="activeAbility"
        v-model:query="query"
        :open="sidebarOpen"
        :primary-abilities="primaryAbilities"
        :filtered-groups="filteredGroups"
        :active-history-id="activeHistoryId"
        :show-history-search="showHistorySearch"
        :show-more-menu="showMoreMenu"
        :show-settings="showSettings"
        :workbench-icon="WorkbenchIcon"
        @new-chat="createConversation"
        @close="sidebarOpen = false"
        @set-more-button-ref="moreButtonRef = $event"
        @set-settings-button-ref="settingsButtonRef = $event"
        @open-more-menu="openMoreMenu"
        @keep-more-menu-open="keepMoreMenuOpen"
        @schedule-close-more-menu="scheduleCloseMoreMenu"
        @toggle-history-search="toggleHistorySearch"
        @select-history="openConversationHistory"
        @open-history-menu="openHistoryMenu"
        @show-more-history="showMoreHistory"
        @toggle-settings-menu="toggleSettingsMenu"
      />

      <ThemeSettingsMenu
        v-if="showSettings"
        v-model:active-theme="activeTheme"
        :items="settingGroups.slice(1)"
        :position="settingsMenuPosition"
        :theme-options="themeOptions"
        @close="showSettings = false"
      />

      <MoreAbilityMenu
        v-if="showMoreMenu"
        :items="moreAbilities"
        :position="moreMenuPosition"
        @keep-open="keepMoreMenuOpen"
        @schedule-close="scheduleCloseMoreMenu"
      />

      <HistoryActionMenu
        v-if="historyMenu"
        :menu="historyMenu"
        @close="historyMenu = null"
      />

      <BaseIconButton v-if="!sidebarOpen" class="rail-toggle" aria-label="展开侧边栏" @click="sidebarOpen = true">
        <Menu :size="18" />
      </BaseIconButton>

      <main
        :class="[
          'main',
          hasConversation && !showAbilityPlaceholder ? 'conversation-mode' : '',
          activeMarketCatalog ? 'market-mode' : '',
          previewAttachmentItem ? 'preview-open' : '',
          isPreviewClosing ? 'preview-closing' : '',
        ].filter(Boolean).join(' ')"
      >
        <div class="main-content">
          <div v-if="showDemoNotice" class="demo-marquee" role="status" aria-label="系统提示">
            <div class="demo-marquee-viewport">
              <div class="demo-marquee-track" aria-hidden="true">
                <span>本系统仅为前端 demo，页面数据与交互效果仅用于原型演示，不代表真实业务流程或生产环境能力。</span>
                <span>本系统仅为前端 demo，页面数据与交互效果仅用于原型演示，不代表真实业务流程或生产环境能力。</span>
              </div>
            </div>
            <span class="sr-only">
              本系统仅为前端 demo，页面数据与交互效果仅用于原型演示，不代表真实业务流程或生产环境能力。
            </span>
            <BaseIconButton
              class="demo-marquee-close"
              aria-label="关闭前端 demo 提示"
              title="关闭"
              @click="showDemoNotice = false"
            >
              <X :size="14" />
            </BaseIconButton>
          </div>

          <section class="assistant-stage">
            <div class="ambient-grid" />

            <MarketPage v-if="activeMarketCatalog" :catalog="activeMarketCatalog" />

            <div v-else-if="showAbilityPlaceholder" class="ability-placeholder">
              <div class="ability-placeholder-icon">
                <component :is="activePrimaryAbility?.icon" :size="28" />
              </div>
              <span>功能建设中</span>
              <h1>{{ activePrimaryAbility?.label }}</h1>
              <p>{{ activePrimaryAbility?.description }}正在建设中，后续将接入完整的业务能力。</p>
            </div>

            <div v-else-if="!hasConversation" class="welcome-panel">
              <div class="logo-orbit">
                <img :src="dingdingLogo" alt="鼎鼎" />
              </div>
              <h1>你好，我是鼎鼎，江苏农商的 AI 助手！</h1>
              <p class="subtitle">有问题就直接问，我会把知道的都告诉你。</p>
            </div>

            <MessageStream
              v-else
              :messages="messages"
              :copied-message-id="copiedMessageId"
              :expanded-message-ids="expandedMessageIds"
              :expanded-attachment-message-ids="expandedAttachmentMessageIds"
              :is-long-user-message="isLongUserMessage"
              :get-thought-icon="getThoughtIcon"
              :get-content-blocks="getContentBlocks"
              :has-thought-detail="hasThoughtDetail"
              @preview-attachment="previewAttachment"
              @toggle-attachment-group-expanded="toggleAttachmentGroupExpanded"
              @toggle-message-expanded="toggleMessageExpanded"
              @use-suggested-question="useSuggestedQuestion"
              @copy-message="copyMessage"
              @set-stream-ref="messageStreamRef = $event"
            />

            <Composer
              v-if="!showAbilityPlaceholder && !activeMarketCatalog"
              v-model:draft="draft"
              v-model:selected-model-id="selectedModelId"
              v-model:show-model-menu="showModelMenu"
              v-model:show-other-models="showOtherModels"
              v-model:show-function-app-menu="showFunctionAppMenu"
              :accept="ACCEPTED_ATTACHMENT_TYPES"
              :max-attachment-count="MAX_ATTACHMENT_COUNT"
              :attachments="attachments"
              :attachment-notice="attachmentNotice"
              :has-uploading-attachments="hasUploadingAttachments"
              :composer-attachment-scroll="composerAttachmentScroll"
              :can-send="canSend"
              :is-dragging-files="isDraggingFiles"
              :model-modes="modelModes"
              :other-models="otherModels"
              :model-trigger-icon="ModelTriggerIcon"
              :model-trigger-label="modelTriggerLabel"
              :model-menu-position="modelMenuPosition"
              :is-other-model-selected="isOtherModelSelected"
              :function-app-menu-position="functionAppMenuPosition"
              :function-applications="functionApplications"
              @set-composer-attachment-list-ref="composerAttachmentListRef = $event"
              @set-textarea-ref="composerTextareaRef = $event"
              @set-model-menu-ref="modelMenuRef = $event"
              @set-function-app-button-ref="functionAppButtonRef = $event"
              @file-change="handleFileChange"
              @drag-enter="handleAttachmentDragEnter"
              @drag-over="handleAttachmentDragOver"
              @drag-leave="handleAttachmentDragLeave"
              @drop="handleAttachmentDrop"
              @paste="handleAttachmentPaste"
              @keydown="handleComposerKeydown"
              @scroll-attachments="scrollComposerAttachments"
              @preview-attachment="previewAttachment"
              @remove-attachment="removeAttachment"
              @retry-attachment="retryAttachment"
              @update-attachment-scroll="updateComposerAttachmentScrollState"
              @toggle-model-menu="toggleModelMenu"
              @toggle-function-app-menu="toggleFunctionAppMenu"
              @send="handleSend"
            />
          </section>
        </div>

        <AttachmentPreview
          v-if="previewAttachmentItem"
          :item="previewAttachmentItem"
          :closing="isPreviewClosing"
          @close="closeAttachmentPreview"
        />
      </main>
    </div>
  </div>
</template>
