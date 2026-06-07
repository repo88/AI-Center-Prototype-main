<script setup lang="ts">
defineProps<{
  position?: {
    top: number;
    left: number;
  };
}>();
</script>

<template>
  <div
    class="floating-menu"
    role="menu"
    :style="position ? { top: `${position.top}px`, left: `${position.left}px` } : undefined"
  >
    <slot />
  </div>
</template>
