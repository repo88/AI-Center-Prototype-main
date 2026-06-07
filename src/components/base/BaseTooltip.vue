<script setup lang="ts">
withDefaults(
  defineProps<{
    ariaLabel?: string;
    as?: "span" | "div";
    text: string;
  }>(),
  {
    ariaLabel: undefined,
    as: "span",
  },
);
</script>

<template>
  <component :is="as" :data-tooltip="text" :aria-label="ariaLabel ?? text">
    <slot />
  </component>
</template>
