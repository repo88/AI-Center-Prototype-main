<script setup lang="ts" generic="T extends string">
defineProps<{
  activeValue: T;
  ariaLabel: string;
  items: T[];
}>();

const emit = defineEmits<{
  "update:activeValue": [value: T];
}>();
</script>

<template>
  <nav :aria-label="ariaLabel">
    <slot name="item" :active-value="activeValue" :items="items" :select="(value: T) => emit('update:activeValue', value)" />
  </nav>
</template>
