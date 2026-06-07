import { computed, ref } from "vue";
import type { HistoryGroup } from "../mockData";

const HISTORY_PAGE_SIZE = 10;

export function useHistoryPanel(historyGroups: HistoryGroup[]) {
  const activeHistoryId = ref<string | null>(null);
  const showHistorySearch = ref(false);
  const historyVisibleCounts = ref<Record<string, number>>({
    "近 7 天": HISTORY_PAGE_SIZE,
    更早: HISTORY_PAGE_SIZE,
  });
  const query = ref("");

  const filteredGroups = computed(() => {
    const keyword = query.value.trim();
    return historyGroups
      .filter((group) => group.label === "近 7 天" || group.label === "更早")
      .map((group) => {
        const items = keyword ? group.items.filter((item) => item.title.includes(keyword)) : group.items;
        const visibleCount = historyVisibleCounts.value[group.label] ?? HISTORY_PAGE_SIZE;

        return {
          ...group,
          items: items.slice(0, visibleCount),
          total: items.length,
        };
      })
      .filter((group) => group.items.length > 0);
  });

  function toggleHistorySearch() {
    const nextVisible = !showHistorySearch.value;
    showHistorySearch.value = nextVisible;
    if (!nextVisible) {
      query.value = "";
    }
  }

  function showMoreHistory(groupLabel: string) {
    historyVisibleCounts.value = {
      ...historyVisibleCounts.value,
      [groupLabel]: (historyVisibleCounts.value[groupLabel] ?? HISTORY_PAGE_SIZE) + HISTORY_PAGE_SIZE,
    };
  }

  return {
    activeHistoryId,
    filteredGroups,
    query,
    showHistorySearch,
    showMoreHistory,
    toggleHistorySearch,
  };
}
