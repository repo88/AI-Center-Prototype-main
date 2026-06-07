<script setup lang="ts">
withDefaults(
  defineProps<{
    ariaLabel: string;
    as?: "aside" | "section" | "div";
    closing?: boolean;
    panelClass?: string;
  }>(),
  {
    as: "div",
    closing: false,
    panelClass: "",
  },
);
</script>

<template>
  <component :is="as" :class="[panelClass, closing ? 'closing' : ''].filter(Boolean).join(' ')" :aria-label="ariaLabel">
    <slot />
  </component>
</template>
