<script setup lang="ts">
import {
  Bot,
  BrainCircuit,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Loader2,
  Sparkles,
} from "@lucide/vue";
import type { Component } from "vue";
import type { AttachmentItem } from "../../attachments";
import type { Message } from "../../mockData";
import { BaseButton, BaseIconButton } from "../base";
import AttachmentList from "./AttachmentCards.vue";

const props = defineProps<{
  copiedMessageId: string | null;
  expandedAttachmentMessageIds: Record<string, boolean>;
  expandedMessageIds: Record<string, boolean>;
  getContentBlocks: (content?: string | string[]) => string[];
  getThoughtIcon: (status?: NonNullable<Message["thoughtChain"]>["items"][number]["status"]) => Component;
  hasThoughtDetail: (item: NonNullable<Message["thoughtChain"]>["items"][number]) => boolean;
  isLongUserMessage: (message: Message) => boolean;
  message: Message;
}>();

const emit = defineEmits<{
  copyMessage: [content: string, messageId: string];
  previewAttachment: [item: AttachmentItem];
  toggleAttachmentGroupExpanded: [messageId: string];
  toggleMessageExpanded: [messageId: string];
  useSuggestedQuestion: [question: string];
}>();
</script>

<template>
  <article
    :class="[
      'message',
      message.role,
      message.role === 'user' && message.attachments?.length ? 'has-attachments' : '',
    ].filter(Boolean).join(' ')"
    :data-message-id="message.id"
  >
    <div v-if="message.role === 'assistant'" class="assistant-message-head">
      <div class="message-avatar" role="img" aria-label="鼎鼎助手">
        <Bot :size="17" :stroke-width="2.1" aria-hidden="true" />
      </div>
      <strong class="assistant-name">鼎鼎</strong>
      <time>{{ message.time }}</time>
    </div>

    <AttachmentList
      v-if="message.role === 'user' && message.attachments?.length"
      :items="message.attachments"
      mode="message"
      :expanded="Boolean(expandedAttachmentMessageIds[message.id])"
      @preview="emit('previewAttachment', $event)"
      @toggle-expanded="emit('toggleAttachmentGroupExpanded', message.id)"
    />

    <div
      :class="[
        'message-bubble',
        isLongUserMessage(message) ? 'expandable' : '',
        isLongUserMessage(message) && !expandedMessageIds[message.id] ? 'collapsed' : '',
      ].filter(Boolean).join(' ')"
    >
      <details
        v-if="message.role === 'assistant' && message.thinking"
        :class="message.thinking.pending ? 'think-panel thinking' : 'think-panel'"
        :open="message.thinking.defaultExpanded"
      >
        <summary>
          <span class="think-panel-icon" aria-hidden="true">
            <Loader2 v-if="message.thinking.pending" :size="16" />
            <BrainCircuit v-else :size="16" />
          </span>
          <span class="think-panel-title">
            <strong>{{ message.thinking.title }}</strong>
            <small>{{ message.thinking.status }} · {{ message.thinking.duration }}</small>
          </span>
          <ChevronRight class="think-panel-chevron" :size="16" aria-hidden="true" />
        </summary>
        <blockquote class="think-quote">
          <p v-for="step in message.thinking.steps" :key="step">{{ step }}</p>
        </blockquote>
      </details>

      <p v-if="message.content">{{ message.content }}</p>

      <details
        v-if="message.role === 'assistant' && message.thoughtChain"
        class="thought-chain"
        :open="message.thoughtChain.defaultExpanded ?? true"
      >
        <summary class="thought-chain-summary">
          <span class="thought-chain-heading">{{ message.thoughtChain.title ?? "思维链" }}</span>
          <ChevronRight class="thought-chain-chevron" :size="15" aria-hidden="true" />
        </summary>
        <ol class="thought-chain-list">
          <li
            v-for="item in message.thoughtChain.items"
            :key="item.key"
            :class="`thought-chain-item ${item.status ?? 'success'}`"
          >
            <span class="thought-chain-marker" aria-hidden="true">
              <component :is="getThoughtIcon(item.status)" :size="14" />
            </span>
            <details v-if="hasThoughtDetail(item)" class="thought-chain-node" :open="item.defaultExpanded ?? true">
              <summary class="thought-chain-node-head">
                <strong>{{ item.title }}</strong>
                <ChevronRight class="thought-chain-node-chevron" :size="13" aria-hidden="true" />
              </summary>
              <div class="thought-chain-node-detail">
                <p v-if="item.description" class="thought-chain-node-description">{{ item.description }}</p>
                <div v-if="getContentBlocks(item.content).length" class="thought-chain-node-content">
                  <p v-for="content in getContentBlocks(item.content)" :key="`${item.key}-${content}`">
                    {{ content }}
                  </p>
                </div>
              </div>
            </details>
            <div v-else class="thought-chain-node">
              <div class="thought-chain-node-head">
                <strong>{{ item.title }}</strong>
              </div>
            </div>
          </li>
        </ol>
      </details>

      <AttachmentList
        v-if="message.role !== 'user' && message.attachments?.length"
        :items="message.attachments"
        mode="message"
        :expanded="Boolean(expandedAttachmentMessageIds[message.id])"
        @preview="emit('previewAttachment', $event)"
        @toggle-expanded="emit('toggleAttachmentGroupExpanded', message.id)"
      />

      <div
        v-if="message.role === 'assistant' && message.suggestedQuestions?.length"
        class="suggested-questions"
        aria-label="推荐问题"
      >
        <div class="suggested-question-label">
          <Sparkles :size="13" aria-hidden="true" />
          <span>推荐问题</span>
        </div>
        <div class="suggested-question-list">
          <BaseButton
            v-for="question in message.suggestedQuestions"
            :key="question"
            class="suggested-question"
            @click="emit('useSuggestedQuestion', question)"
          >
            <span>{{ question }}</span>
            <ChevronRight :size="14" aria-hidden="true" />
          </BaseButton>
        </div>
      </div>

      <BaseButton
        v-if="isLongUserMessage(message)"
        class="message-expand-button"
        :aria-expanded="Boolean(expandedMessageIds[message.id])"
        @click="emit('toggleMessageExpanded', message.id)"
      >
        <span>{{ expandedMessageIds[message.id] ? "收起" : "展开查看" }}</span>
        <ChevronUp v-if="expandedMessageIds[message.id]" :size="14" />
        <ChevronDown v-else :size="14" />
      </BaseButton>

      <div class="message-actions">
        <time v-if="message.role === 'user'" class="message-action-time">{{ message.time }}</time>
        <BaseIconButton
          :class="copiedMessageId === message.id ? 'copy-message-button copied' : 'copy-message-button'"
          :aria-label="message.role === 'assistant' ? '复制鼎鼎回复' : '复制用户消息'"
          :title="copiedMessageId === message.id ? '已复制' : '复制'"
          @click="emit('copyMessage', message.content, message.id)"
        >
          <Check v-if="copiedMessageId === message.id" :size="14" />
          <Copy v-else :size="14" />
        </BaseIconButton>
      </div>
    </div>
  </article>
</template>
