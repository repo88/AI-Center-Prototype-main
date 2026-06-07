<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    autoResize?: boolean;
    maxRows?: number;
    modelValue: string;
    name?: string;
    placeholder?: string;
    rows?: number;
  }>(),
  {
    autoResize: false,
    maxRows: 10,
    name: undefined,
    placeholder: undefined,
    rows: 2,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  keydown: [event: KeyboardEvent];
  paste: [event: ClipboardEvent];
  setTextareaRef: [element: HTMLTextAreaElement | null];
}>();

const textareaRef = ref<HTMLTextAreaElement | null>(null);

function resizeTextarea() {
  const textarea = textareaRef.value;
  if (!textarea || !props.autoResize) return;

  const computedStyle = window.getComputedStyle(textarea);
  const lineHeight = Number.parseFloat(computedStyle.lineHeight);
  const paddingTop = Number.parseFloat(computedStyle.paddingTop);
  const paddingBottom = Number.parseFloat(computedStyle.paddingBottom);
  const borderTop = Number.parseFloat(computedStyle.borderTopWidth);
  const borderBottom = Number.parseFloat(computedStyle.borderBottomWidth);
  const minHeight = props.rows * lineHeight + paddingTop + paddingBottom + borderTop + borderBottom;
  const maxHeight = props.maxRows * lineHeight + paddingTop + paddingBottom + borderTop + borderBottom;

  textarea.style.height = "auto";
  const nextHeight = Math.max(minHeight, Math.min(textarea.scrollHeight, maxHeight));
  textarea.style.height = `${nextHeight}px`;
  textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "auto" : "hidden";
}

function setTextareaRef(element: Element | null) {
  textareaRef.value = element as HTMLTextAreaElement | null;
  emit("setTextareaRef", textareaRef.value);
  nextTick(resizeTextarea);
}

function handleInput(event: Event) {
  emit("update:modelValue", (event.target as HTMLTextAreaElement).value);
  nextTick(resizeTextarea);
}

watch(
  () => props.modelValue,
  () => nextTick(resizeTextarea),
);

onMounted(() => nextTick(resizeTextarea));
</script>

<template>
  <textarea
    :ref="setTextareaRef"
    :value="modelValue"
    :name="name"
    :placeholder="placeholder"
    :rows="rows"
    @input="handleInput"
    @keydown="emit('keydown', $event)"
    @paste="emit('paste', $event)"
  />
</template>
