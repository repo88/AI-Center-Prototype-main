import { nextTick, onUnmounted, ref, watch } from "vue";
import {
  MAX_ATTACHMENT_COUNT,
  MAX_ATTACHMENT_SIZE,
  createAttachmentItem,
  revokeAttachmentPreview,
  type AttachmentItem,
} from "../attachments";

export function useAttachments() {
  const composerAttachmentListRef = ref<HTMLDivElement | null>(null);
  const attachmentNoticeTimer = ref<number | null>(null);
  const previewCloseTimer = ref<number | null>(null);
  const attachmentUploadTimers = ref<Record<string, number>>({});
  const attachments = ref<AttachmentItem[]>([]);
  const attachmentNotice = ref("");
  const isDraggingFiles = ref(false);
  const previewAttachmentItem = ref<AttachmentItem | null>(null);
  const isPreviewClosing = ref(false);
  const composerAttachmentScroll = ref({
    canScrollLeft: false,
    canScrollRight: false,
  });
  const attachmentScrollFrame = ref<number | null>(null);
  const attachmentResizeObserver = ref<ResizeObserver | null>(null);

  function revokeUniqueAttachmentPreviews(items: AttachmentItem[]) {
    const previewUrls = new Set<string>();
    items.forEach((item) => {
      if (item.previewUrl && !previewUrls.has(item.previewUrl)) {
        previewUrls.add(item.previewUrl);
        revokeAttachmentPreview(item);
      }
    });
  }

  function clearAttachmentUploadTimer(attachmentId: string) {
    const timer = attachmentUploadTimers.value[attachmentId];
    if (!timer) return;

    window.clearInterval(timer);
    delete attachmentUploadTimers.value[attachmentId];
  }

  function clearAttachmentUploadTimers() {
    Object.values(attachmentUploadTimers.value).forEach((timer) => window.clearInterval(timer));
    attachmentUploadTimers.value = {};
  }

  function showAttachmentNotice(message: string) {
    attachmentNotice.value = message;
    if (attachmentNoticeTimer.value) {
      window.clearTimeout(attachmentNoticeTimer.value);
    }
    attachmentNoticeTimer.value = window.setTimeout(() => {
      attachmentNotice.value = "";
    }, 2200);
  }

  function updateComposerAttachmentScrollState() {
    const list = composerAttachmentListRef.value;
    if (!list) {
      composerAttachmentScroll.value = { canScrollLeft: false, canScrollRight: false };
      return;
    }

    const maxScrollLeft = Math.max(0, list.scrollWidth - list.clientWidth);
    composerAttachmentScroll.value = {
      canScrollLeft: maxScrollLeft > 2 && list.scrollLeft > 2,
      canScrollRight: maxScrollLeft > 2 && list.scrollLeft < maxScrollLeft - 2,
    };
  }

  async function scheduleComposerAttachmentScrollStateUpdate() {
    await nextTick();

    if (attachmentScrollFrame.value) {
      window.cancelAnimationFrame(attachmentScrollFrame.value);
    }

    attachmentScrollFrame.value = window.requestAnimationFrame(() => {
      attachmentScrollFrame.value = window.requestAnimationFrame(() => {
        attachmentScrollFrame.value = null;
        updateComposerAttachmentScrollState();
      });
    });
  }

  function observeComposerAttachmentList() {
    attachmentResizeObserver.value?.disconnect();
    attachmentResizeObserver.value = null;

    const list = composerAttachmentListRef.value;
    if (!list) return;

    attachmentResizeObserver.value = new ResizeObserver(() => {
      void scheduleComposerAttachmentScrollStateUpdate();
    });
    attachmentResizeObserver.value.observe(list);
  }

  function scrollComposerAttachments(direction: "left" | "right") {
    const list = composerAttachmentListRef.value;
    if (!list) return;

    list.scrollBy({
      left: direction === "left" ? -264 : 264,
      behavior: "smooth",
    });
    window.setTimeout(updateComposerAttachmentScrollState, 260);
  }

  function clearPreviewCloseTimer() {
    if (!previewCloseTimer.value) return;

    window.clearTimeout(previewCloseTimer.value);
    previewCloseTimer.value = null;
  }

  function simulateAttachmentUpload(attachmentId: string) {
    clearAttachmentUploadTimer(attachmentId);

    attachmentUploadTimers.value[attachmentId] = window.setInterval(() => {
      attachments.value = attachments.value.map((item) => {
        if (item.id !== attachmentId || item.status !== "uploading") return item;

        const nextProgress = Math.min(100, item.progress + 16 + Math.round(Math.random() * 18));
        if (nextProgress >= 100) {
          clearAttachmentUploadTimer(attachmentId);
          return {
            ...item,
            status: "done",
            progress: 100,
          };
        }

        return {
          ...item,
          progress: nextProgress,
        };
      });
    }, 420);
  }

  function addAttachmentFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (!files.length) return;

    const remainingSlots = MAX_ATTACHMENT_COUNT - attachments.value.length;
    if (remainingSlots <= 0) {
      showAttachmentNotice(`最多支持 ${MAX_ATTACHMENT_COUNT} 个附件`);
      return;
    }

    const selectedFiles = files.slice(0, remainingSlots);
    const nextItems = selectedFiles.map(createAttachmentItem);

    attachments.value = [...attachments.value, ...nextItems];
    nextItems.forEach((item) => {
      if (item.status === "uploading") {
        simulateAttachmentUpload(item.id);
      }
    });

    if (files.length > selectedFiles.length) {
      showAttachmentNotice(`已达到 ${MAX_ATTACHMENT_COUNT} 个附件上限，超出的文件没有加入队列`);
    }
    void scheduleComposerAttachmentScrollStateUpdate();
  }

  function removeAttachment(item: AttachmentItem) {
    clearAttachmentUploadTimer(item.id);
    revokeAttachmentPreview(item);
    attachments.value = attachments.value.filter((attachment) => attachment.id !== item.id);
    if (previewAttachmentItem.value?.id === item.id) {
      clearPreviewCloseTimer();
      previewAttachmentItem.value = null;
    }
    isPreviewClosing.value = false;
    void scheduleComposerAttachmentScrollStateUpdate();
  }

  function retryAttachment(item: AttachmentItem) {
    if (item.size > MAX_ATTACHMENT_SIZE) {
      showAttachmentNotice("文件体积超过限制，请移除后选择更小的文件");
      return;
    }

    attachments.value = attachments.value.map((attachment) =>
      attachment.id === item.id
        ? {
            ...attachment,
            status: "uploading",
            progress: 8,
            error: undefined,
          }
        : attachment,
    );
    simulateAttachmentUpload(item.id);
    void scheduleComposerAttachmentScrollStateUpdate();
  }

  function previewAttachment(item: AttachmentItem) {
    clearPreviewCloseTimer();
    isPreviewClosing.value = false;
    previewAttachmentItem.value = item;
  }

  function closeAttachmentPreview() {
    if (!previewAttachmentItem.value || isPreviewClosing.value) return;

    isPreviewClosing.value = true;
    clearPreviewCloseTimer();
    previewCloseTimer.value = window.setTimeout(() => {
      previewAttachmentItem.value = null;
      isPreviewClosing.value = false;
      previewCloseTimer.value = null;
    }, 420);
  }

  function resetAttachmentState(itemsToRevoke: AttachmentItem[] = []) {
    clearAttachmentUploadTimers();
    revokeUniqueAttachmentPreviews([...attachments.value, ...itemsToRevoke]);
    clearPreviewCloseTimer();
    previewAttachmentItem.value = null;
    isPreviewClosing.value = false;
    attachmentNotice.value = "";
    isDraggingFiles.value = false;
    attachments.value = [];
    void scheduleComposerAttachmentScrollStateUpdate();
  }

  function dragEventHasFiles(event: DragEvent) {
    return Array.from(event.dataTransfer?.types ?? []).includes("Files");
  }

  function handleAttachmentDragEnter(event: DragEvent) {
    if (!dragEventHasFiles(event)) return;

    event.preventDefault();
    isDraggingFiles.value = true;
  }

  function handleAttachmentDragOver(event: DragEvent) {
    if (!dragEventHasFiles(event)) return;

    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = "copy";
    }
    isDraggingFiles.value = true;
  }

  function handleAttachmentDragLeave(event: DragEvent) {
    const nextTarget = event.relatedTarget;
    const currentTarget = event.currentTarget;
    if (nextTarget instanceof Node && currentTarget instanceof HTMLElement && currentTarget.contains(nextTarget)) return;

    isDraggingFiles.value = false;
  }

  function handleAttachmentDrop(event: DragEvent) {
    if (!dragEventHasFiles(event)) return;

    event.preventDefault();
    isDraggingFiles.value = false;
    if (event.dataTransfer?.files) {
      addAttachmentFiles(event.dataTransfer.files);
    }
  }

  function handleAttachmentPaste(event: ClipboardEvent) {
    if (!event.clipboardData?.files.length) return;

    addAttachmentFiles(event.clipboardData.files);
  }

  function handleFileChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    addAttachmentFiles(input.files ?? []);
    input.value = "";
  }

  watch(
    () => composerAttachmentListRef.value,
    () => {
      observeComposerAttachmentList();
      void scheduleComposerAttachmentScrollStateUpdate();
    },
  );

  watch(
    () => attachments.value.length,
    () => {
      void scheduleComposerAttachmentScrollStateUpdate();
    },
  );

  onUnmounted(() => {
    if (attachmentScrollFrame.value) {
      window.cancelAnimationFrame(attachmentScrollFrame.value);
    }
    attachmentResizeObserver.value?.disconnect();
    if (attachmentNoticeTimer.value) {
      window.clearTimeout(attachmentNoticeTimer.value);
    }
    if (previewCloseTimer.value) {
      window.clearTimeout(previewCloseTimer.value);
    }
    clearAttachmentUploadTimers();
    revokeUniqueAttachmentPreviews(attachments.value);
  });

  return {
    attachmentNotice,
    attachments,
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
    closeAttachmentPreview,
  };
}
