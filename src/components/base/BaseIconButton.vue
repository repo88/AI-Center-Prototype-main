<script setup lang="ts">
withDefaults(
  defineProps<{
    active?: boolean;
    ariaLabel: string;
    disabled?: boolean;
    title?: string;
    type?: "button" | "submit" | "reset";
  }>(),
  {
    active: false,
    disabled: false,
    title: undefined,
    type: "button",
  },
);

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :aria-pressed="active || undefined"
    :title="title"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>
