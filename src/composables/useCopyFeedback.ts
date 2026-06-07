import { onUnmounted, ref } from "vue";

export function useCopyFeedback() {
  const copiedMessageId = ref<string | null>(null);
  const copyResetTimer = ref<number | null>(null);

  async function copyMessage(content: string, messageId: string) {
    const copyWithTextarea = () => {
      const textarea = document.createElement("textarea");
      textarea.value = content;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      textarea.style.top = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    };

    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(content);
        } catch {
          copyWithTextarea();
        }
      } else {
        copyWithTextarea();
      }

      copiedMessageId.value = messageId;
      if (copyResetTimer.value) {
        window.clearTimeout(copyResetTimer.value);
      }
      copyResetTimer.value = window.setTimeout(() => {
        copiedMessageId.value = null;
      }, 1200);
    } catch {
      copiedMessageId.value = null;
    }
  }

  function clearCopyFeedback() {
    copiedMessageId.value = null;
  }

  onUnmounted(() => {
    if (copyResetTimer.value) {
      window.clearTimeout(copyResetTimer.value);
    }
  });

  return {
    clearCopyFeedback,
    copiedMessageId,
    copyMessage,
  };
}
