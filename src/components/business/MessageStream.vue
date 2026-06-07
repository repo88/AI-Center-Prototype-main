<script setup lang="ts">
import type { Component } from "vue";
import type { AttachmentItem } from "../../attachments";
import type { Message } from "../../mockData";
import MessageBubble from "./MessageBubble.vue";

defineProps<{
  copiedMessageId: string | null;
  expandedAttachmentMessageIds: Record<string, boolean>;
  expandedMessageIds: Record<string, boolean>;
  getContentBlocks: (content?: string | string[]) => string[];
  getThoughtIcon: (status?: NonNullable<Message["thoughtChain"]>["items"][number]["status"]) => Component;
  hasThoughtDetail: (item: NonNullable<Message["thoughtChain"]>["items"][number]) => boolean;
  isLongUserMessage: (message: Message) => boolean;
  messages: Message[];
}>();

const emit = defineEmits<{
  previewAttachment: [item: AttachmentItem];
  toggleAttachmentGroupExpanded: [messageId: string];
  toggleMessageExpanded: [messageId: string];
  useSuggestedQuestion: [question: string];
  copyMessage: [content: string, messageId: string];
  setStreamRef: [element: HTMLDivElement | null];
}>();

function setStreamElement(element: Element | null) {
  emit("setStreamRef", element as HTMLDivElement | null);
}
</script>

<template>
  <div :ref="setStreamElement" class="message-stream" aria-live="polite">
    <div class="message-list">
      <MessageBubble
        v-for="message in messages"
        :key="message.id"
        :copied-message-id="copiedMessageId"
        :expanded-attachment-message-ids="expandedAttachmentMessageIds"
        :expanded-message-ids="expandedMessageIds"
        :get-content-blocks="getContentBlocks"
        :get-thought-icon="getThoughtIcon"
        :has-thought-detail="hasThoughtDetail"
        :is-long-user-message="isLongUserMessage"
        :message="message"
        @copy-message="emit('copyMessage', $event, message.id)"
        @preview-attachment="emit('previewAttachment', $event)"
        @toggle-attachment-group-expanded="emit('toggleAttachmentGroupExpanded', $event)"
        @toggle-message-expanded="emit('toggleMessageExpanded', $event)"
        @use-suggested-question="emit('useSuggestedQuestion', $event)"
      />
    </div>
  </div>
</template>
