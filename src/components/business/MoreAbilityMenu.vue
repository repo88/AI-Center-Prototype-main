<script setup lang="ts">
import { BaseFloatingMenu, BaseMenuItem } from "../base";
import type { Ability } from "../../mockData";

defineProps<{
  items: Ability[];
  position: {
    top: number;
    left: number;
  };
}>();

const emit = defineEmits<{
  keepOpen: [];
  scheduleClose: [];
}>();
</script>

<template>
  <BaseFloatingMenu
    class="compact more-menu-floating"
    :position="position"
    @mouseenter="emit('keepOpen')"
    @mouseleave="emit('scheduleClose')"
  >
    <BaseMenuItem v-for="item in items" :key="item.id">
      <component :is="item.icon" :size="16" />
      <span>{{ item.label }}</span>
    </BaseMenuItem>
  </BaseFloatingMenu>
</template>
