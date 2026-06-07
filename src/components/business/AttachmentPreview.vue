<script setup lang="ts">
import { X } from "@lucide/vue";
import { BaseIconButton, BaseModal } from "../base";
import type { AttachmentItem } from "../../attachments";

defineProps<{
  item: AttachmentItem;
  closing: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();
</script>

<template>
  <BaseModal as="aside" panel-class="attachment-preview-panel" aria-label="附件预览" :closing="closing">
    <div class="attachment-preview-head">
      <span>
        <strong>附件预览</strong>
        <small :title="item.name">{{ item.name }}</small>
      </span>
      <BaseIconButton class="mini-button" aria-label="关闭附件预览" title="关闭" @click="emit('close')">
        <X :size="14" />
      </BaseIconButton>
    </div>
    <div class="attachment-preview-meta">
      <span>{{ item.kind.toUpperCase() }}</span>
      <span>{{ item.mimeType || "本地模拟文件" }}</span>
    </div>
    <div class="attachment-preview-document">
      <div class="preview-paper">
        <div class="preview-paper-bar">
          <span />
          <span />
          <span />
        </div>
        <h2>江苏农商 AI 中心附件解析示例</h2>
        <p>这里展示文件预览区域的占位效果。后续可接入真实文档解析、图片预览、Office 转码或 PDF 渲染能力。</p>
        <section>
          <h3>摘要</h3>
          <p>系统识别到该附件包含业务说明、流程节点和待确认事项，可作为本轮会话的上下文材料。</p>
        </section>
        <section>
          <h3>重点信息</h3>
          <ul>
            <li>文件已进入会话上下文，可用于问答和提炼。</li>
            <li>示例预览保持固定版式，不区分实际文件类型。</li>
            <li>右侧区域用于后续承载真实预览、标注和解析状态。</li>
          </ul>
        </section>
        <section>
          <h3>建议追问</h3>
          <p>可以继续询问“提炼风险点”“输出行动项”或“生成汇报口径”。</p>
        </section>
      </div>
    </div>
  </BaseModal>
</template>
