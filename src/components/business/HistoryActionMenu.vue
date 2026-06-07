<script setup lang="ts">
import { PencilLine, Trash2 } from "@lucide/vue";
import { BaseFloatingMenu, BaseMenuItem } from "../base";

defineProps<{
  menu: {
    id: string;
    top: number;
    left: number;
  };
}>();

const emit = defineEmits<{
  close: [];
}>();
</script>

<template>
  <BaseFloatingMenu class="history-action-menu" :position="menu" @click.stop>
    <BaseMenuItem @click="emit('close')">
      <PencilLine :size="16" />
      <span>修改名称</span>
    </BaseMenuItem>
    <BaseMenuItem class="danger-menu-item" @click="emit('close')">
      <Trash2 :size="16" />
      <span>删除会话</span>
    </BaseMenuItem>
  </BaseFloatingMenu>
</template>
