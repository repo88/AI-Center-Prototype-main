<script setup lang="ts">
import { ChevronDown, UserRound } from "@lucide/vue";
import { BaseButton, BaseIconButton } from "../base";

defineProps<{
  topModules: string[];
  activeModule: string;
}>();

const emit = defineEmits<{
  "update:activeModule": [value: string];
}>();
</script>

<template>
  <header class="topbar">
    <div class="brand-mark" aria-label="AI 中心 Logo">
      <span class="brand-symbol">鼎</span>
      <div>
        <strong>数字农商平台</strong>
        <small>AI Center</small>
      </div>
    </div>

    <nav class="topnav" aria-label="平台一级模块">
      <BaseButton
        v-for="item in topModules"
        :key="item"
        :class="item === activeModule ? 'topnav-item active' : 'topnav-item'"
        @click="emit('update:activeModule', item)"
      >
        {{ item }}
      </BaseButton>
    </nav>

    <div class="top-actions">
      <BaseIconButton class="icon-button top-user-entry" aria-label="用户入口">
        <UserRound :size="18" />
      </BaseIconButton>
      <BaseButton class="user-pill">
        <span class="user-pill-avatar">刘晨</span>
        <span class="user-meta">
          <strong>刘晨</strong>
          <small>数据资产部</small>
        </span>
        <ChevronDown :size="15" />
      </BaseButton>
    </div>
  </header>
</template>
