import { computed, nextTick, ref, watch, type Ref } from "vue";
import { historyMessages, starterMessages, type Message } from "../mockData";
import type { AttachmentItem } from "../attachments";

export function useConversation(options: {
  activeHistoryId: Ref<string | null>;
  attachments: Ref<AttachmentItem[]>;
  clearCopyFeedback: () => void;
  composerTextareaRef: Ref<HTMLTextAreaElement | null>;
  messageStreamRef: Ref<HTMLDivElement | null>;
  resetAttachmentState: (itemsToRevoke?: AttachmentItem[]) => void;
  showAttachmentNotice: (message: string) => void;
}) {
  const messages = ref<Message[]>(starterMessages);
  const draft = ref("");
  const expandedMessageIds = ref<Record<string, boolean>>({});
  const expandedAttachmentMessageIds = ref<Record<string, boolean>>({});

  const hasConversation = computed(() => messages.value.length > 1);
  const hasUploadingAttachments = computed(() => options.attachments.value.some((item) => item.status === "uploading"));
  const readyAttachments = computed(() => options.attachments.value.filter((item) => item.status === "done"));
  const canSend = computed(
    () => (Boolean(draft.value.trim()) || readyAttachments.value.length > 0) && !hasUploadingAttachments.value,
  );

  watch(
    () => messages.value.length,
    () => {
      if (!hasConversation.value) return;

      nextTick(() => {
        const stream = options.messageStreamRef.value;
        if (!stream) return;
        stream.scrollTo({
          top: stream.scrollHeight,
          behavior: "smooth",
        });
      });
    },
  );

  function resetConversationUi() {
    expandedMessageIds.value = {};
    expandedAttachmentMessageIds.value = {};
    options.clearCopyFeedback();
    draft.value = "";
  }

  function handleSend() {
    const content = draft.value.trim();
    if (hasUploadingAttachments.value) {
      options.showAttachmentNotice("附件还在上传，完成后再发送");
      return;
    }
    if (!content && !readyAttachments.value.length) return;

    const now = new Date();
    const time = now.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
    const sentAttachments = readyAttachments.value;
    const userMessage: Message = {
      id: `u-${now.getTime()}`,
      role: "user",
      content: content || "请处理这些附件。",
      time,
      attachments: sentAttachments.length ? sentAttachments : undefined,
    };
    const assistantMessage: Message = {
      id: `a-${now.getTime()}`,
      role: "assistant",
      content: sentAttachments.length
        ? `已收到 ${sentAttachments.length} 个附件。我会先识别文件类型，再做摘要、风险点提取和可追问问题推荐。当前是模拟上传版本，后续可在这里接入真实文件解析、向量化和工具调用状态。`
        : "我会先帮你梳理问题背景，再给出可继续追问的结构化答案。当前是模拟数据版本，后续可在这里接入真实通用问答接口、文件解析和工具调用状态。",
      time,
    };

    messages.value = [...messages.value, userMessage, assistantMessage];
    options.activeHistoryId.value = null;
    draft.value = "";
    options.attachments.value = options.attachments.value.filter((item) => item.status === "error");
  }

  function startNewChat() {
    options.resetAttachmentState(messages.value.flatMap((message) => message.attachments ?? []));
    options.activeHistoryId.value = null;
    resetConversationUi();
    messages.value = starterMessages;
  }

  function keepExpandedMessageVisible(messageId: string) {
    window.requestAnimationFrame(() => {
      const stream = options.messageStreamRef.value;
      const messageNode = stream?.querySelector<HTMLElement>(`[data-message-id="${messageId}"]`);
      if (!stream || !messageNode) return;

      const streamRect = stream.getBoundingClientRect();
      const messageRect = messageNode.getBoundingClientRect();
      const bottomPadding = 56;
      const topPadding = 16;

      if (messageRect.bottom > streamRect.bottom - bottomPadding) {
        stream.scrollBy({
          top: messageRect.bottom - (streamRect.bottom - bottomPadding),
          behavior: "smooth",
        });
        return;
      }

      if (messageRect.top < streamRect.top + topPadding) {
        stream.scrollBy({
          top: messageRect.top - (streamRect.top + topPadding),
          behavior: "smooth",
        });
      }
    });
  }

  function toggleMessageExpanded(messageId: string) {
    const nextExpanded = !expandedMessageIds.value[messageId];
    expandedMessageIds.value = {
      ...expandedMessageIds.value,
      [messageId]: nextExpanded,
    };

    if (nextExpanded) {
      keepExpandedMessageVisible(messageId);
    }
  }

  function toggleAttachmentGroupExpanded(messageId: string) {
    const nextExpanded = !expandedAttachmentMessageIds.value[messageId];
    expandedAttachmentMessageIds.value = {
      ...expandedAttachmentMessageIds.value,
      [messageId]: nextExpanded,
    };

    if (nextExpanded) {
      keepExpandedMessageVisible(messageId);
    }
  }

  function useSuggestedQuestion(question: string) {
    draft.value = question;
    nextTick(() => {
      options.composerTextareaRef.value?.focus();
    });
  }

  function selectHistory(itemId: string) {
    const historyConversation = historyMessages[itemId];
    if (!historyConversation) return;

    options.resetAttachmentState(messages.value.flatMap((message) => message.attachments ?? []));
    options.activeHistoryId.value = itemId;
    resetConversationUi();
    messages.value = historyConversation;
  }

  function handleComposerKeydown(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  return {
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
  };
}
