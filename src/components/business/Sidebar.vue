<script setup lang="ts">
import {
  ChevronRight,
  History,
  MessageSquarePlus,
  MoreHorizontal,
  PanelTopOpen,
  PanelLeftClose,
  Search,
  Settings,
  X,
} from "@lucide/vue";
import { defineComponent, h, nextTick, onMounted, onUnmounted, ref, watch, type Component } from "vue";
import { BaseButton, BaseIconButton } from "../base";
import type { Ability, HistoryGroup } from "../../mockData";

type FilteredHistoryGroup = HistoryGroup & {
  total: number;
};

defineProps<{
  open: boolean;
  primaryAbilities: Ability[];
  activeAbility: string;
  filteredGroups: FilteredHistoryGroup[];
  activeHistoryId: string | null;
  showHistorySearch: boolean;
  query: string;
  showMoreMenu: boolean;
  showSettings: boolean;
  workbenchIcon: Component;
}>();

const emit = defineEmits<{
  newChat: [];
  close: [];
  "update:activeAbility": [value: string];
  "update:query": [value: string];
  openMoreMenu: [];
  keepMoreMenuOpen: [];
  scheduleCloseMoreMenu: [];
  toggleHistorySearch: [];
  selectHistory: [itemId: string];
  openHistoryMenu: [event: MouseEvent, itemId: string];
  showMoreHistory: [groupLabel: string];
  toggleSettingsMenu: [event: MouseEvent];
  setMoreButtonRef: [element: HTMLButtonElement | null];
  setSettingsButtonRef: [element: HTMLButtonElement | null];
}>();

const HistoryTitle = defineComponent({
  name: "HistoryTitle",
  props: {
    title: {
      type: String,
      required: true,
    },
  },
  setup(props) {
    const titleRef = ref<HTMLSpanElement | null>(null);
    const isOverflowing = ref(false);

    const checkOverflow = () => {
      const element = titleRef.value;
      if (!element) return;
      isOverflowing.value = element.scrollWidth > element.clientWidth;
    };

    onMounted(() => {
      nextTick(checkOverflow);
      window.addEventListener("resize", checkOverflow);
    });

    onUnmounted(() => {
      window.removeEventListener("resize", checkOverflow);
    });

    watch(
      () => props.title,
      () => nextTick(checkOverflow),
    );

    return () =>
      h(
        "span",
        {
          class: isOverflowing.value ? "history-item-title marquee-enabled" : "history-item-title",
          title: props.title,
        },
        [
          h("span", { ref: titleRef, class: "history-title-static" }, props.title),
          isOverflowing.value
            ? h("span", { class: "history-title-track", "aria-hidden": "true" }, [
                h("span", props.title),
                h("span", props.title),
              ])
            : null,
        ],
      );
  },
});
</script>

<template>
  <aside :class="open ? 'sidebar' : 'sidebar collapsed'">
    <div class="sidebar-head">
      <BaseButton class="new-chat" @click="emit('newChat')">
        <MessageSquarePlus :size="18" />
        <span>新建会话</span>
      </BaseButton>
      <BaseIconButton class="icon-button ghost" aria-label="收起侧边栏" @click="emit('close')">
        <PanelLeftClose :size="18" />
      </BaseIconButton>
    </div>

    <div class="sidebar-scroll">
      <section class="side-section">
        <div class="ability-list">
          <BaseButton
            v-for="item in primaryAbilities"
            :key="item.id"
            :class="activeAbility === item.id ? 'ability active' : 'ability'"
            @click="emit('update:activeAbility', item.id)"
          >
            <component :is="item.icon" :size="18" />
            <span>
              <strong>{{ item.label }}</strong>
            </span>
            <em v-if="item.badge">{{ item.badge }}</em>
          </BaseButton>

          <div class="more-wrap">
            <button
              :ref="(element) => emit('setMoreButtonRef', element as HTMLButtonElement | null)"
              class="ability more-trigger"
              aria-haspopup="menu"
              :aria-expanded="showMoreMenu"
              @mouseenter="emit('openMoreMenu')"
              @mouseleave="emit('scheduleCloseMoreMenu')"
              @focus="emit('openMoreMenu')"
            >
              <PanelTopOpen :size="18" />
              <span>
                <strong>更多功能</strong>
              </span>
              <ChevronRight :size="15" />
            </button>
          </div>
        </div>
      </section>

      <section class="side-section history-section">
        <div class="history-title">
          <span class="section-label">会话历史</span>
          <BaseIconButton
            :class="showHistorySearch ? 'mini-button search-toggle active' : 'mini-button search-toggle'"
            :aria-label="showHistorySearch ? '隐藏搜索历史' : '显示搜索历史'"
            @click="emit('toggleHistorySearch')"
          >
            <X v-if="showHistorySearch" :size="14" />
            <Search v-else :size="14" />
          </BaseIconButton>
        </div>
        <label v-if="showHistorySearch" class="history-search">
          <Search :size="15" />
          <input
            :value="query"
            name="history-search"
            placeholder="搜索历史"
            @input="emit('update:query', ($event.target as HTMLInputElement).value)"
          />
        </label>

        <div class="history-list">
          <div v-for="group in filteredGroups" :key="group.label" class="history-group">
            <div class="history-group-label">{{ group.label }}</div>
            <div
              v-for="item in group.items"
              :key="item.id"
              :class="[
                'history-item',
                activeHistoryId === item.id ? 'active' : '',
                item.status === 'running' ? 'running' : '',
                item.status === 'completed-unread' ? 'completed-unread' : '',
              ].filter(Boolean).join(' ')"
              role="button"
              tabindex="0"
              @click="emit('selectHistory', item.id)"
              @keydown.enter.prevent="emit('selectHistory', item.id)"
              @keydown.space.prevent="emit('selectHistory', item.id)"
            >
              <History :size="15" />
              <HistoryTitle :title="item.title" />
              <span class="history-item-actions">
                <span v-if="item.status === 'running'" class="history-running" aria-label="后台执行中" title="后台执行中">
                  <span class="history-running-dot" aria-hidden="true" />
                </span>
                <span
                  v-else-if="item.status === 'completed-unread'"
                  class="history-completed-unread"
                  aria-label="已执行完成未读"
                  title="已执行完成未读"
                >
                  <span class="history-completed-unread-dot" aria-hidden="true" />
                </span>
                <small v-else>{{ item.meta }}</small>
                <BaseIconButton
                  v-if="item.status !== 'running'"
                  class="history-options-button"
                  :aria-label="`${item.title} 的更多操作`"
                  @click.stop="emit('openHistoryMenu', $event, item.id)"
                >
                  <MoreHorizontal :size="15" />
                </BaseIconButton>
              </span>
            </div>
            <BaseButton v-if="group.items.length < group.total" class="history-more" @click="emit('showMoreHistory', group.label)">
              显示更多
            </BaseButton>
          </div>
        </div>
      </section>
    </div>

    <div class="sidebar-foot">
      <BaseButton class="footer-entry">
        <component :is="workbenchIcon" :size="17" />
        我的工作台
      </BaseButton>
      <div class="settings-wrap">
        <button
          :ref="(element) => emit('setSettingsButtonRef', element as HTMLButtonElement | null)"
          :class="showSettings ? 'icon-button ghost active' : 'icon-button ghost'"
          aria-label="设置"
          :aria-expanded="showSettings"
          @click="emit('toggleSettingsMenu', $event)"
        >
          <Settings :size="18" />
        </button>
      </div>
    </div>
  </aside>
</template>
