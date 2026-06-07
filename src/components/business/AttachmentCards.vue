<script setup lang="ts">
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Download,
  Eye,
  File,
  FileAudio,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Loader2,
  RefreshCw,
  X,
} from "@lucide/vue";
import { computed, type Component, type Ref } from "vue";
import { formatFileSize, type AttachmentItem, type AttachmentKind } from "../../attachments";
import { BaseButton, BaseIconButton } from "../base";

const props = withDefaults(
  defineProps<{
    items: AttachmentItem[];
    mode: "composer" | "message";
    expanded?: boolean;
    listRef?: Ref<HTMLDivElement | null>;
  }>(),
  {
    expanded: false,
    listRef: undefined,
  },
);

const emit = defineEmits<{
  preview: [item: AttachmentItem];
  remove: [item: AttachmentItem];
  retry: [item: AttachmentItem];
  setListRef: [element: HTMLDivElement | null];
  toggleExpanded: [];
  scroll: [];
}>();

const kindLabel: Record<AttachmentKind, string> = {
  audio: "音频",
  code: "代码",
  excel: "表格",
  file: "文件",
  image: "图片",
  markdown: "Markdown",
  pdf: "PDF",
  ppt: "演示文稿",
  video: "视频",
  word: "文档",
  zip: "压缩包",
};

const kindIcon: Record<AttachmentKind, Component> = {
  audio: FileAudio,
  code: FileCode2,
  excel: FileSpreadsheet,
  file: File,
  image: FileImage,
  markdown: FileText,
  pdf: FileText,
  ppt: FileText,
  video: FileVideo,
  word: FileText,
  zip: Archive,
};

const visibleItems = computed(() => (props.mode === "message" ? props.items.slice(0, 1) : props.items));
const hiddenItems = computed(() => (props.mode === "message" ? props.items.slice(1) : []));
const hiddenCount = computed(() => hiddenItems.value.length);

function getStatusText(item: AttachmentItem) {
  if (item.status === "uploading") return `上传中 ${Math.round(item.progress)}%`;
  if (item.status === "error") return item.error ?? "上传失败";
  return `${kindLabel[item.kind]} · ${formatFileSize(item.size)}`;
}

function setListElement(element: Element | null) {
  emit("setListRef", element as HTMLDivElement | null);
  if (props.listRef) {
    props.listRef.value = element as HTMLDivElement | null;
  }
}

function preview(item: AttachmentItem) {
  emit("preview", item);
}
</script>

<template>
  <div
    v-if="items.length"
    :ref="setListElement"
    :class="['attachment-list', mode].filter(Boolean).join(' ')"
    aria-label="附件列表"
    @scroll="emit('scroll')"
  >
    <template v-if="mode === 'message'">
      <div :class="hiddenCount > 0 ? 'attachment-inline-row with-overflow' : 'attachment-inline-row single'">
        <article
          v-for="item in visibleItems"
          :key="item.id"
          :class="`attachment-card ${mode} ${item.kind} ${item.status}`"
        >
          <BaseButton
            class="attachment-card-main"
            :disabled="!(item.status === 'done')"
            :aria-label="item.status === 'done' ? `预览 ${item.name}` : item.name"
            @click="item.status === 'done' && preview(item)"
          >
            <span class="attachment-icon" aria-hidden="true">
              <img v-if="item.previewUrl" :src="item.previewUrl" alt="" />
              <component :is="kindIcon[item.kind]" v-else :size="21" />
            </span>
            <span class="attachment-meta">
              <strong :title="item.name">{{ item.name }}</strong>
              <span>
                <Loader2 v-if="item.status === 'uploading'" :size="12" class="attachment-spin" />
                <CheckCircle2 v-if="item.status === 'done'" :size="12" />
                <AlertCircle v-if="item.status === 'error'" :size="12" />
                {{ getStatusText(item) }}
              </span>
            </span>
          </BaseButton>

          <span v-if="item.status === 'uploading'" class="attachment-progress" aria-hidden="true">
            <span :style="{ width: `${item.progress}%` }" />
          </span>

          <div class="attachment-actions" :aria-label="`${item.name} 操作`">
            <BaseIconButton :aria-label="`预览 ${item.name}`" title="预览" @click="preview(item)">
              <Eye :size="14" />
            </BaseIconButton>
            <BaseIconButton :aria-label="`打开 ${item.name}`" title="打开" @click="preview(item)">
              <Download :size="14" />
            </BaseIconButton>
          </div>
        </article>

        <BaseButton
          v-if="hiddenCount > 0"
          class="attachment-overflow-card"
          :aria-expanded="expanded"
          :title="expanded ? '收起附件列表' : `展开其余 ${hiddenCount} 个附件`"
          @click="emit('toggleExpanded')"
        >
          <span class="attachment-overflow-main">
            <span class="attachment-icon" aria-hidden="true">
              <span class="attachment-overflow-mark">...</span>
            </span>
            <span class="attachment-meta attachment-overflow-meta">
              <strong>{{ expanded ? "收起附件" : `+${hiddenCount} 个附件` }}</strong>
            </span>
          </span>
          <span class="attachment-overflow-hint">{{ expanded ? "点击收起" : "点击展开" }}</span>
        </BaseButton>
      </div>

      <div v-if="expanded && hiddenCount > 0" class="attachment-dropdown-panel" role="region" aria-label="附件详情">
        <div class="attachment-dropdown-head">
          <span>附件详情</span>
          <small>共 {{ items.length }} 个文件</small>
        </div>
        <div class="attachment-dropdown-list">
          <article
            v-for="item in hiddenItems"
            :key="item.id"
            :class="`attachment-card ${mode} ${item.kind} ${item.status}`"
          >
            <BaseButton
              class="attachment-card-main"
              :disabled="!(item.status === 'done')"
              :aria-label="item.status === 'done' ? `预览 ${item.name}` : item.name"
              @click="item.status === 'done' && preview(item)"
            >
              <span class="attachment-icon" aria-hidden="true">
                <img v-if="item.previewUrl" :src="item.previewUrl" alt="" />
                <component :is="kindIcon[item.kind]" v-else :size="21" />
              </span>
              <span class="attachment-meta">
                <strong :title="item.name">{{ item.name }}</strong>
                <span>
                  <Loader2 v-if="item.status === 'uploading'" :size="12" class="attachment-spin" />
                  <CheckCircle2 v-if="item.status === 'done'" :size="12" />
                  <AlertCircle v-if="item.status === 'error'" :size="12" />
                  {{ getStatusText(item) }}
                </span>
              </span>
            </BaseButton>
            <div class="attachment-actions" :aria-label="`${item.name} 操作`">
              <BaseIconButton :aria-label="`预览 ${item.name}`" title="预览" @click="preview(item)">
                <Eye :size="14" />
              </BaseIconButton>
              <BaseIconButton :aria-label="`打开 ${item.name}`" title="打开" @click="preview(item)">
                <Download :size="14" />
              </BaseIconButton>
            </div>
          </article>
        </div>
      </div>
    </template>

    <template v-else>
      <article
        v-for="item in visibleItems"
        :key="item.id"
        :class="`attachment-card ${mode} ${item.kind} ${item.status}`"
      >
        <BaseButton
          class="attachment-card-main"
          :disabled="!(item.status === 'done')"
          :aria-label="item.status === 'done' ? `预览 ${item.name}` : item.name"
          @click="item.status === 'done' && preview(item)"
        >
          <span class="attachment-icon" aria-hidden="true">
            <img v-if="item.previewUrl" :src="item.previewUrl" alt="" />
            <component :is="kindIcon[item.kind]" v-else :size="21" />
          </span>
          <span class="attachment-meta">
            <strong :title="item.name">{{ item.name }}</strong>
            <span>
              <Loader2 v-if="item.status === 'uploading'" :size="12" class="attachment-spin" />
              <CheckCircle2 v-if="item.status === 'done'" :size="12" />
              <AlertCircle v-if="item.status === 'error'" :size="12" />
              {{ getStatusText(item) }}
            </span>
          </span>
        </BaseButton>

        <span v-if="item.status === 'uploading'" class="attachment-progress" aria-hidden="true">
          <span :style="{ width: `${item.progress}%` }" />
        </span>

        <div class="attachment-actions" :aria-label="`${item.name} 操作`">
          <BaseIconButton
            v-if="item.status === 'error'"
            :aria-label="`重试 ${item.name}`"
            title="重试"
            @click="emit('retry', item)"
          >
            <RefreshCw :size="14" />
          </BaseIconButton>
          <BaseIconButton :aria-label="`移除 ${item.name}`" title="移除" @click="emit('remove', item)">
            <X :size="14" />
          </BaseIconButton>
        </div>
      </article>
    </template>
  </div>
</template>
