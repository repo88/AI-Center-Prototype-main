<script setup lang="ts">
import { Check, ChevronDown, ChevronRight, CircleAlert, MoreHorizontal } from "@lucide/vue";
import type { Component } from "vue";
import { BaseMenuItem, BaseTooltip } from "../base";
import type { ModelGroup, ModelOption } from "../../mockData";

defineProps<{
  isOtherModelSelected: boolean;
  modelModes: ModelGroup[];
  modelMenuPosition: {
    top: number;
    left: number;
  };
  modelTriggerIcon: Component;
  modelTriggerLabel: string;
  otherModels: ModelOption[];
  selectedModelId: string;
  showModelMenu: boolean;
  showOtherModels: boolean;
}>();

const emit = defineEmits<{
  setModelMenuRef: [element: HTMLDivElement | null];
  toggleModelMenu: [event: MouseEvent];
  "update:selectedModelId": [value: string];
  "update:showModelMenu": [value: boolean];
  "update:showOtherModels": [value: boolean];
}>();

function setModelMenuRef(element: Element | null) {
  emit("setModelMenuRef", element as HTMLDivElement | null);
}

function setSelectedModel(id: string) {
  emit("update:selectedModelId", id);
  emit("update:showModelMenu", false);
  emit("update:showOtherModels", false);
}
</script>

<template>
  <div :ref="setModelMenuRef" class="model-picker">
    <button
      :class="showModelMenu ? 'model-trigger active' : 'model-trigger'"
      aria-haspopup="menu"
      :aria-expanded="showModelMenu"
      @click="emit('toggleModelMenu', $event)"
    >
      <component :is="modelTriggerIcon" class="model-trigger-icon" :size="15" />
      <span class="model-name-inline">{{ modelTriggerLabel }}</span>
      <ChevronDown :size="14" />
    </button>
  </div>

  <div
    v-if="showModelMenu"
    class="model-menu"
    role="menu"
    :style="{ top: `${modelMenuPosition.top}px`, left: `${modelMenuPosition.left}px` }"
  >
    <BaseMenuItem
      v-for="group in modelModes"
      :key="group.id"
      :class="group.defaultModel.id === selectedModelId ? 'model-category selected' : 'model-category'"
      role="menuitemradio"
      :aria-checked="group.defaultModel.id === selectedModelId"
      @mouseenter="emit('update:showOtherModels', false)"
      @click="setSelectedModel(group.defaultModel.id)"
    >
      <component :is="group.icon" :size="22" />
      <span>
        <strong>
          {{ group.label }}
          <BaseTooltip class="model-info" :text="group.defaultModel.id" :aria-label="`模型 ID：${group.defaultModel.id}`">
            <CircleAlert :size="12" />
          </BaseTooltip>
        </strong>
        <small>{{ group.description }}</small>
      </span>
      <span class="model-category-status">
        <Check v-if="group.defaultModel.id === selectedModelId" :size="15" />
      </span>
    </BaseMenuItem>

    <div
      class="model-other-wrap"
      @mouseenter="emit('update:showOtherModels', true)"
      @mouseleave="emit('update:showOtherModels', false)"
    >
      <BaseMenuItem
        :class="isOtherModelSelected || showOtherModels ? 'model-category active' : 'model-category'"
        @click="emit('update:showOtherModels', !showOtherModels)"
      >
        <MoreHorizontal :size="22" />
        <span>
          <strong>其他</strong>
          <small>选择其他可用模型</small>
        </span>
        <ChevronRight :size="17" />
      </BaseMenuItem>
      <div v-if="showOtherModels" class="model-submenu" role="menu">
        <BaseMenuItem
          v-for="model in otherModels"
          :key="model.id"
          :class="model.id === selectedModelId ? 'model-option selected' : 'model-option'"
          role="menuitemradio"
          :aria-checked="model.id === selectedModelId"
          @click="setSelectedModel(model.id)"
        >
          <span>
            <strong>{{ model.label }}</strong>
            <small>{{ model.description }}</small>
          </span>
          <Check v-if="model.id === selectedModelId" :size="15" />
        </BaseMenuItem>
      </div>
    </div>
  </div>
</template>
