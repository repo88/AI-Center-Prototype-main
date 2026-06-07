import type { Component } from "vue";
import type { Message } from "../mockData";

const LONG_USER_MESSAGE_LENGTH = 120;
const LONG_USER_MESSAGE_LINES = 5;

type ThoughtStatus = "loading" | "success" | "pending" | "error" | "abort";

export function useMessagePresentation(thoughtChainStatus: Record<ThoughtStatus, Component>) {
  function isLongUserMessage(message: Message) {
    return (
      message.role === "user" &&
      (message.content.length > LONG_USER_MESSAGE_LENGTH ||
        message.content.split(/\r?\n/).length >= LONG_USER_MESSAGE_LINES)
    );
  }

  function getThoughtIcon(status?: ThoughtStatus) {
    return thoughtChainStatus[status ?? "success"];
  }

  function getContentBlocks(content?: string | string[]) {
    if (Array.isArray(content)) return content;
    return content ? [content] : [];
  }

  function hasThoughtDetail(item: NonNullable<Message["thoughtChain"]>["items"][number]) {
    return Boolean(item.description || getContentBlocks(item.content).length);
  }

  return {
    getContentBlocks,
    getThoughtIcon,
    hasThoughtDetail,
    isLongUserMessage,
  };
}
