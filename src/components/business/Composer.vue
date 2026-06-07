<script setup lang="ts">
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  UploadCloud,
  X,
} from "@lucide/vue";
import { ref, watch, type Component } from "vue";
import type { AttachmentItem } from "../../attachments";
import type { ModelGroup, ModelOption } from "../../mockData";
import { BaseIconButton, BaseTextarea } from "../base";
import AttachmentList from "./AttachmentCards.vue";
import FunctionAppMenu from "./FunctionAppMenu.vue";
import ModelPicker from "./ModelPicker.vue";

const props = defineProps<{
  accept: string;
  maxAttachmentCount: number;
  attachments: AttachmentItem[];
  attachmentNotice: string;
  hasUploadingAttachments: boolean;
  composerAttachmentScroll: {
    canScrollLeft: boolean;
    canScrollRight: boolean;
  };
  draft: string;
  canSend: boolean;
  isDraggingFiles: boolean;
  showModelMenu: boolean;
  showOtherModels: boolean;
  modelModes: ModelGroup[];
  modelMenuPosition: {
    top: number;
    left: number;
  };
  otherModels: ModelOption[];
  selectedModelId: string;
  modelTriggerIcon: Component;
  modelTriggerLabel: string;
  isOtherModelSelected: boolean;
  showFunctionAppMenu: boolean;
  functionAppMenuPosition: {
    top: number;
    left: number;
  };
  functionApplications: Array<{ id: string; label: string; icon: Component }>;
}>();

const emit = defineEmits<{
  "update:draft": [value: string];
  "update:selectedModelId": [value: string];
  "update:showModelMenu": [value: boolean];
  "update:showOtherModels": [value: boolean];
  "update:showFunctionAppMenu": [value: boolean];
  fileChange: [event: Event];
  dragEnter: [event: DragEvent];
  dragOver: [event: DragEvent];
  dragLeave: [event: DragEvent];
  drop: [event: DragEvent];
  paste: [event: ClipboardEvent];
  keydown: [event: KeyboardEvent];
  scrollAttachments: [direction: "left" | "right"];
  previewAttachment: [item: AttachmentItem];
  removeAttachment: [item: AttachmentItem];
  retryAttachment: [item: AttachmentItem];
  updateAttachmentScroll: [];
  toggleModelMenu: [event: MouseEvent];
  toggleFunctionAppMenu: [event: MouseEvent];
  send: [];
  setComposerAttachmentListRef: [element: HTMLDivElement | null];
  setFileInputRef: [element: HTMLInputElement | null];
  setTextareaRef: [element: HTMLTextAreaElement | null];
  setModelMenuRef: [element: HTMLDivElement | null];
  setFunctionAppButtonRef: [element: HTMLButtonElement | null];
}>();

const composerAttachmentListRef = ref<HTMLDivElement | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);

watch(
  composerAttachmentListRef,
  (element) => {
    emit("setComposerAttachmentListRef", element);
  },
  { immediate: true },
);

function setFileInputRef(element: Element | null) {
  fileInputRef.value = element as HTMLInputElement | null;
  emit("setFileInputRef", fileInputRef.value);
}

function setTextareaRef(element: Element | null) {
  emit("setTextareaRef", element as HTMLTextAreaElement | null);
}

</script>

<template>
  <div
    :class="isDraggingFiles ? 'composer-shell dragging-files' : 'composer-shell'"
    @dragenter="emit('dragEnter', $event)"
    @dragover="emit('dragOver', $event)"
    @dragleave="emit('dragLeave', $event)"
    @drop="emit('drop', $event)"
  >
    <input
      :ref="setFileInputRef"
      class="attachment-input"
      type="file"
      name="attachments"
      :accept="accept"
      multiple
      @change="emit('fileChange', $event)"
    />
    <div class="composer-body">
      <div v-if="attachments.length" class="attachment-tray">
        <div class="attachment-tray-head">
          <span>
            附件队列
            <em>{{ attachments.length }}/{{ maxAttachmentCount }}</em>
          </span>
          <small>{{ hasUploadingAttachments ? "正在上传，完成后可随消息发送" : "可发送或继续添加附件" }}</small>
        </div>
        <div class="attachment-tray-scroll">
          <BaseIconButton
            class="attachment-scroll-button left"
            :disabled="!composerAttachmentScroll.canScrollLeft"
            aria-label="向左查看更多附件"
            title="向左查看更多附件"
            @click="emit('scrollAttachments', 'left')"
          >
            <ChevronLeft :size="16" />
          </BaseIconButton>
          <AttachmentList
            :items="attachments"
            mode="composer"
            :list-ref="composerAttachmentListRef"
            @preview="emit('previewAttachment', $event)"
            @remove="emit('removeAttachment', $event)"
            @retry="emit('retryAttachment', $event)"
            @set-list-ref="emit('setComposerAttachmentListRef', $event)"
            @scroll="emit('updateAttachmentScroll')"
          />
          <BaseIconButton
            class="attachment-scroll-button right"
            :disabled="!composerAttachmentScroll.canScrollRight"
            aria-label="向右查看更多附件"
            title="向右查看更多附件"
            @click="emit('scrollAttachments', 'right')"
          >
            <ChevronRight :size="16" />
          </BaseIconButton>
        </div>
        <div v-if="attachmentNotice" class="attachment-notice">{{ attachmentNotice }}</div>
      </div>

      <BaseTextarea
        auto-resize
        :model-value="draft"
        :max-rows="10"
        name="message"
        placeholder="和鼎鼎说说你的问题吧，按 Enter 发送，Shift + Enter 换行"
        :rows="2"
        @update:model-value="emit('update:draft', $event)"
        @set-textarea-ref="setTextareaRef"
        @paste="emit('paste', $event)"
        @keydown="emit('keydown', $event)"
      />

      <div class="composer-actions">
        <div class="left-tools">
          <BaseIconButton class="tool-button icon-action" aria-label="添加附件" title="添加附件" @click="fileInputRef?.click()">
            <Paperclip :size="16" />
          </BaseIconButton>
          <ModelPicker
            :is-other-model-selected="isOtherModelSelected"
            :model-modes="modelModes"
            :model-menu-position="modelMenuPosition"
            :model-trigger-icon="modelTriggerIcon"
            :model-trigger-label="modelTriggerLabel"
            :other-models="otherModels"
            :selected-model-id="selectedModelId"
            :show-model-menu="showModelMenu"
            :show-other-models="showOtherModels"
            @set-model-menu-ref="emit('setModelMenuRef', $event)"
            @toggle-model-menu="emit('toggleModelMenu', $event)"
            @update:selected-model-id="emit('update:selectedModelId', $event)"
            @update:show-model-menu="emit('update:showModelMenu', $event)"
            @update:show-other-models="emit('update:showOtherModels', $event)"
          />
          <FunctionAppMenu
            :function-applications="functionApplications"
            :position="functionAppMenuPosition"
            :show="showFunctionAppMenu"
            @close="emit('update:showFunctionAppMenu', false)"
            @set-function-app-button-ref="emit('setFunctionAppButtonRef', $event)"
            @toggle-function-app-menu="emit('toggleFunctionAppMenu', $event)"
          />
        </div>

        <div class="right-tools">
          <BaseIconButton
            v-if="draft.trim()"
            class="tool-button icon-action quiet"
            aria-label="清空输入"
            title="清空输入"
            @click="emit('update:draft', '')"
          >
            <X :size="16" />
          </BaseIconButton>
          <BaseIconButton class="send-button" :disabled="!canSend" aria-label="发送消息" title="发送" @click="emit('send')">
            <ArrowUp :size="17" :stroke-width="2.4" />
          </BaseIconButton>
        </div>
      </div>

      <div v-if="isDraggingFiles" class="attachment-drop-layer">
        <UploadCloud :size="24" />
        <strong>松开上传附件</strong>
        <span>支持文档、图片、音视频、压缩包和代码文件</span>
      </div>
    </div>

    <div v-if="attachmentNotice && !attachments.length" class="attachment-toast" role="status">
      {{ attachmentNotice }}
    </div>
  </div>
</template>
