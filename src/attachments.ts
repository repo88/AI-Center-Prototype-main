export type AttachmentKind =
  | "audio"
  | "code"
  | "excel"
  | "file"
  | "image"
  | "markdown"
  | "pdf"
  | "ppt"
  | "video"
  | "word"
  | "zip";

export type AttachmentStatus = "uploading" | "done" | "error";

export type AttachmentItem = {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  kind: AttachmentKind;
  status: AttachmentStatus;
  progress: number;
  previewUrl?: string;
  error?: string;
};

export const MAX_ATTACHMENT_COUNT = 20;
export const MAX_ATTACHMENT_SIZE = 25 * 1024 * 1024;
export const ACCEPTED_ATTACHMENT_TYPES =
  ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md,.csv,.json,.zip,.rar,.png,.jpg,.jpeg,.webp,.gif,.mp3,.wav,.mp4,.mov,.py,.js,.ts,.tsx,.java";

const extensionKindMap: Record<string, AttachmentKind> = {
  csv: "excel",
  doc: "word",
  docx: "word",
  gif: "image",
  java: "code",
  jpeg: "image",
  jpg: "image",
  js: "code",
  json: "code",
  m4a: "audio",
  md: "markdown",
  mov: "video",
  mp3: "audio",
  mp4: "video",
  pdf: "pdf",
  png: "image",
  ppt: "ppt",
  pptx: "ppt",
  py: "code",
  rar: "zip",
  ts: "code",
  tsx: "code",
  wav: "audio",
  webp: "image",
  xls: "excel",
  xlsx: "excel",
  zip: "zip",
};

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

export function resolveAttachmentKind(name: string, mimeType = ""): AttachmentKind {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType.startsWith("video/")) return "video";

  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  return extensionKindMap[extension] ?? "file";
}

export function createAttachmentItem(file: File): AttachmentItem {
  const kind = resolveAttachmentKind(file.name, file.type);
  const isTooLarge = file.size > MAX_ATTACHMENT_SIZE;
  const canPreview = kind === "image" && !isTooLarge;

  return {
    id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${file.name}`,
    name: file.name,
    size: file.size,
    mimeType: file.type,
    kind,
    status: isTooLarge ? "error" : "uploading",
    progress: isTooLarge ? 100 : 8,
    previewUrl: canPreview ? URL.createObjectURL(file) : undefined,
    error: isTooLarge ? `文件超过 ${formatFileSize(MAX_ATTACHMENT_SIZE)} 限制` : undefined,
  };
}

export function revokeAttachmentPreview(item: AttachmentItem) {
  if (item.previewUrl) {
    URL.revokeObjectURL(item.previewUrl);
  }
}
