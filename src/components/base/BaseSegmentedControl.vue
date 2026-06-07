<script setup lang="ts" generic="T extends string">
defineProps<{
  activeValue: T;
  ariaLabel: string;
  items: Array<{
    label: string;
    value: T;
  }>;
}>();

const emit = defineEmits<{
  "update:activeValue": [value: T];
}>();
</script>

<template>
  <div role="radiogroup" :aria-label="ariaLabel">
    <slot name="item" :active-value="activeValue" :items="items" :select="(value: T) => emit('update:activeValue', value)" />
  </div>
</template>
