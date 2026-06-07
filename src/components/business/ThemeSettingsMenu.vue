<script setup lang="ts">
import { Check, Palette } from "@lucide/vue";
import type { Component } from "vue";
import { BaseFloatingMenu, BaseMenuItem } from "../base";
import type { AppTheme, ThemeOption } from "../../composables/useTheme";

defineProps<{
  activeTheme: AppTheme;
  items: Array<{ id: string; label: string; icon: Component }>;
  position: {
    top: number;
    left: number;
  };
  themeOptions: ThemeOption[];
}>();

const emit = defineEmits<{
  close: [];
  "update:activeTheme": [value: AppTheme];
}>();
</script>

<template>
  <BaseFloatingMenu class="compact settings-menu-floating" :position="position" @click.stop>
    <div class="theme-settings-group" role="group" aria-label="主题切换">
      <div class="settings-menu-title">
        <Palette :size="15" />
        <span>页面主题</span>
      </div>
      <div class="theme-option-list">
        <BaseMenuItem
          v-for="theme in themeOptions"
          :key="theme.id"
          :class="activeTheme === theme.id ? 'theme-option active' : 'theme-option'"
          role="menuitemradio"
          :aria-checked="activeTheme === theme.id"
          @click="emit('update:activeTheme', theme.id)"
        >
          <span class="theme-option-main">
            <span class="theme-option-name">{{ theme.label }}</span>
            <small>{{ theme.description }}</small>
          </span>
          <span class="theme-swatches" aria-hidden="true">
            <span v-for="color in theme.swatches" :key="color" :style="{ background: color }" />
          </span>
          <span class="theme-option-check" aria-hidden="true">
            <Check v-if="activeTheme === theme.id" :size="14" />
          </span>
        </BaseMenuItem>
      </div>
    </div>
    <div class="settings-menu-divider" />
    <BaseMenuItem v-for="item in items" :key="item.id" @click="emit('close')">
      <component :is="item.icon" :size="16" />
      <span>{{ item.label }}</span>
    </BaseMenuItem>
  </BaseFloatingMenu>
</template>
