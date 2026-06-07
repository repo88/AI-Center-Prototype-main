<script setup lang="ts">
import { ChevronDown, Sparkles } from "@lucide/vue";
import type { Component } from "vue";
import { BaseMenuItem } from "../base";

defineProps<{
  functionApplications: Array<{ id: string; label: string; icon: Component }>;
  position: {
    top: number;
    left: number;
  };
  show: boolean;
}>();

const emit = defineEmits<{
  close: [];
  setFunctionAppButtonRef: [element: HTMLButtonElement | null];
  toggleFunctionAppMenu: [event: MouseEvent];
}>();

function setFunctionAppButtonRef(element: Element | null) {
  emit("setFunctionAppButtonRef", element as HTMLButtonElement | null);
}
</script>

<template>
  <button
    :ref="setFunctionAppButtonRef"
    :class="show ? 'function-app-trigger active' : 'function-app-trigger'"
    type="button"
    aria-haspopup="menu"
    :aria-expanded="show"
    @click="emit('toggleFunctionAppMenu', $event)"
  >
    <Sparkles class="function-app-trigger-icon" :size="15" />
    <span>功能应用</span>
    <ChevronDown :size="14" />
  </button>

  <div
    v-if="show"
    class="function-app-menu"
    role="menu"
    :style="{ top: `${position.top}px`, left: `${position.left}px` }"
    @click.stop
  >
    <BaseMenuItem
      v-for="item in functionApplications"
      :key="item.id"
      class="function-app-option"
      @click="emit('close')"
    >
      <component :is="item.icon" :size="16" />
      <span>{{ item.label }}</span>
    </BaseMenuItem>
  </div>
</template>
