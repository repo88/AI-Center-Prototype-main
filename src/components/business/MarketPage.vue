<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ChevronRight, Flame, Search, SlidersHorizontal, Sparkles, X } from "@lucide/vue";
import type { MarketCatalog, MarketItem } from "../../mockData";
import dingdingAvatar from "../../assets/鼎鼎.png";

const props = defineProps<{
  catalog: MarketCatalog;
}>();

const searchQuery = ref("");
const activeSeriesId = ref("all");
const activeCategory = ref("全部");
const activeFilters = ref<Record<string, string>>({});
const highlightedItemId = ref("");
const currentPage = ref(1);
const activeBannerIndex = ref(0);
const bannerDismissed = ref(false);
const openTagPopoverId = ref("");
const tagVisibleCounts = ref<Record<string, number>>({});
const tagRowRefs = new Map<string, HTMLElement>();
let bannerAutoplayTimer: ReturnType<typeof window.setInterval> | null = null;
let tagMeasureFrame: ReturnType<typeof window.requestAnimationFrame> | null = null;
const agentPageSize = 16;
const bannerAutoplayDelay = 4200;
const categoryToneMap: Record<string, string> = {
  全部: "all",
  经营分析: "analysis",
  客户服务: "service",
  知识检索: "knowledge",
  风险合规: "risk",
  办公提效: "office",
  通用对话: "chat",
  深度推理: "reasoning",
  代码生成: "code",
  多模态: "multimodal",
  低成本: "lime",
};

const visibleItems = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase();
  const activeSeries = props.catalog.series?.find((series) => series.id === activeSeriesId.value);

  return props.catalog.items.filter((item) => {
    const matchesSeries = !activeSeries || activeSeries.id === "all" || item.series === activeSeries.label;
    const matchesCategory = activeCategory.value === "全部" || item.category === activeCategory.value;
    const matchesFilters = props.catalog.filters.every((filter) => {
      const selected = activeFilters.value[filter.id] ?? "全部";
      return selected === "全部" || item.filters[filter.id] === selected;
    });
    const matchesKeyword =
      !keyword ||
      [item.title, item.description, item.category, ...item.tags].some((text) => text.toLowerCase().includes(keyword));

    return matchesSeries && matchesCategory && matchesFilters && matchesKeyword;
  });
});

const seriesItems = computed(() => {
  if (!props.catalog.series) return [];

  return props.catalog.series.map((series) => ({
    ...series,
    count: series.id === "all" ? props.catalog.items.length : props.catalog.items.filter((item) => item.series === series.label).length,
  }));
});

const activeFilterCount = computed(() => {
  const seriesCount = activeSeriesId.value === "all" ? 0 : 1;
  const categoryCount = activeCategory.value === "全部" ? 0 : 1;
  const filterCount = Object.values(activeFilters.value).filter((value) => value && value !== "全部").length;
  return seriesCount + categoryCount + filterCount;
});

const popularItems = computed(() =>
  [...props.catalog.items]
    .sort((a, b) => getRankScore(b) - getRankScore(a))
    .slice(0, 4)
    .map((item) => ({
      item,
      stat: getRankStat(item),
    })),
);

const pagedItems = computed(() => {
  if (props.catalog.id !== "agent-market") return visibleItems.value;
  const start = (currentPage.value - 1) * agentPageSize;
  return visibleItems.value.slice(start, start + agentPageSize);
});

const totalPages = computed(() => {
  if (props.catalog.id !== "agent-market") return 1;
  return Math.max(1, Math.ceil(visibleItems.value.length / agentPageSize));
});

const pageStart = computed(() => (visibleItems.value.length === 0 ? 0 : (currentPage.value - 1) * agentPageSize + 1));
const pageEnd = computed(() => Math.min(currentPage.value * agentPageSize, visibleItems.value.length));
const seriesLabel = computed(() => (props.catalog.id === "agent-market" ? "智能体系列" : "模型来源"));
const categoryLabel = computed(() => (props.catalog.id === "agent-market" ? "业务场景" : "模型能力"));
const primaryActionLabel = computed(() => (props.catalog.id === "agent-market" ? "使用" : "启用"));
const bannerItems = computed(() => props.catalog.banners ?? []);
const activeBanner = computed(() => bannerItems.value[activeBannerIndex.value] ?? bannerItems.value[0]);
const shouldShowBanner = computed(
  () => props.catalog.id === "agent-market" && bannerItems.value.length > 0 && !bannerDismissed.value && activeFilterCount.value === 0 && !searchQuery.value.trim(),
);

function getRankStat(item: MarketItem) {
  return item.popularity ?? item.stats.find((stat) => stat.label.includes("调用")) ?? item.stats[0];
}

function getRankScore(item: MarketItem) {
  if (item.popularity) return item.popularity.score;
  const value = getRankStat(item)?.value ?? "0";
  const numericValue = Number.parseFloat(value.replace(/[^\d.-]/g, ""));
  if (Number.isNaN(numericValue)) return 0;
  if (/k/i.test(value)) return numericValue * 1000;
  if (value.includes("万")) return numericValue * 10000;
  return numericValue;
}

function getSeriesTone(seriesLabel?: string) {
  return props.catalog.series?.find((series) => series.label === seriesLabel)?.tone ?? "all";
}

function getCategoryTone(category: string) {
  return categoryToneMap[category] ?? "category";
}

function getModelMarkLabel(seriesLabel?: string) {
  if (!seriesLabel) return "AI";
  if (seriesLabel.includes("鼎慧")) return "鼎慧";
  if (seriesLabel.includes("通义")) return "Qwen";
  if (seriesLabel.includes("外部")) return "托管";
  return seriesLabel.slice(0, 4);
}

function getVisibleTagCount(item: MarketItem) {
  return tagVisibleCounts.value[item.id] ?? Math.min(item.tags.length, 1);
}

function getVisibleTags(item: MarketItem) {
  return item.tags.slice(0, getVisibleTagCount(item));
}

function getHiddenTags(item: MarketItem) {
  return item.tags.slice(getVisibleTagCount(item));
}

function setTagRowRef(itemId: string, element: Element | null) {
  if (element instanceof HTMLElement) {
    tagRowRefs.set(itemId, element);
    scheduleTagLayoutMeasure();
    return;
  }

  tagRowRefs.delete(itemId);
}

function getMeasuredWidth(element: Element | null) {
  return element instanceof HTMLElement ? Math.ceil(element.getBoundingClientRect().width) : 0;
}

function getMoreButtonWidth(row: HTMLElement, hiddenCount: number) {
  return getMeasuredWidth(row.querySelector(`[data-more-count="${hiddenCount}"]`));
}

function calculateVisibleTagCount(row: HTMLElement, item: MarketItem) {
  const availableWidth = Math.floor(row.clientWidth);
  if (!availableWidth || item.tags.length <= 1) return item.tags.length;

  const gap = Number.parseFloat(window.getComputedStyle(row).columnGap || "0");
  const tagWidths = item.tags.map((_, index) => getMeasuredWidth(row.querySelector(`[data-tag-index="${index}"]`)));
  const allTagsWidth = tagWidths.reduce((sum, width) => sum + width, 0) + gap * Math.max(item.tags.length - 1, 0);
  if (allTagsWidth <= availableWidth) return item.tags.length;

  for (let visibleCount = item.tags.length - 1; visibleCount >= 0; visibleCount -= 1) {
    const hiddenCount = item.tags.length - visibleCount;
    const visibleWidth = tagWidths.slice(0, visibleCount).reduce((sum, width) => sum + width, 0);
    const moreWidth = getMoreButtonWidth(row, hiddenCount);
    const itemCount = visibleCount + 1;
    const totalWidth = visibleWidth + moreWidth + gap * Math.max(itemCount - 1, 0);

    if (totalWidth <= availableWidth) return visibleCount;
  }

  return 0;
}

function measureTagLayouts() {
  tagMeasureFrame = null;
  const nextCounts: Record<string, number> = {};

  for (const item of pagedItems.value) {
    const row = tagRowRefs.get(item.id);
    nextCounts[item.id] = row ? calculateVisibleTagCount(row, item) : Math.min(item.tags.length, 1);
  }

  const currentCounts = tagVisibleCounts.value;
  const hasChanged =
    Object.keys(nextCounts).length !== Object.keys(currentCounts).length ||
    Object.entries(nextCounts).some(([itemId, count]) => currentCounts[itemId] !== count);

  if (hasChanged) tagVisibleCounts.value = nextCounts;
}

function scheduleTagLayoutMeasure() {
  if (tagMeasureFrame) window.cancelAnimationFrame(tagMeasureFrame);
  tagMeasureFrame = window.requestAnimationFrame(measureTagLayouts);
}

function toggleTagPopover(itemId: string) {
  openTagPopoverId.value = openTagPopoverId.value === itemId ? "" : itemId;
}

function closeTagPopover() {
  openTagPopoverId.value = "";
}

function handleTagPopoverKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") closeTagPopover();
}

function setFilter(filterId: string, value: string) {
  closeTagPopover();
  activeFilters.value = {
    ...activeFilters.value,
    [filterId]: value,
  };
}

function resetFilters() {
  closeTagPopover();
  searchQuery.value = "";
  activeSeriesId.value = "all";
  activeCategory.value = "全部";
  activeFilters.value = {};
  currentPage.value = 1;
}

function setSeries(seriesId: string) {
  closeTagPopover();
  activeSeriesId.value = seriesId;
  currentPage.value = 1;
}

function setCategory(category: string) {
  closeTagPopover();
  activeCategory.value = category;
  currentPage.value = 1;
}

function setPage(page: number) {
  currentPage.value = Math.min(Math.max(page, 1), totalPages.value);
}

function setBanner(index: number) {
  if (!bannerItems.value.length) return;
  activeBannerIndex.value = Math.min(Math.max(index, 0), bannerItems.value.length - 1);
  restartBannerAutoplay();
}

function dismissBanner() {
  bannerDismissed.value = true;
}

function stopBannerAutoplay() {
  if (!bannerAutoplayTimer) return;
  window.clearInterval(bannerAutoplayTimer);
  bannerAutoplayTimer = null;
}

function startBannerAutoplay() {
  stopBannerAutoplay();
  if (!shouldShowBanner.value || bannerItems.value.length < 2) return;

  bannerAutoplayTimer = window.setInterval(() => {
    activeBannerIndex.value = (activeBannerIndex.value + 1) % bannerItems.value.length;
  }, bannerAutoplayDelay);
}

function restartBannerAutoplay() {
  if (!bannerAutoplayTimer) return;
  startBannerAutoplay();
}

async function handleBannerAction() {
  if (activeBanner.value?.targetItemId) {
    await focusMarketItem(activeBanner.value.targetItemId);
  }
}

async function focusMarketItem(itemId: string) {
  if (!visibleItems.value.some((item) => item.id === itemId)) {
    resetFilters();
  }

  const itemIndex = visibleItems.value.findIndex((item) => item.id === itemId);
  if (props.catalog.id === "agent-market" && itemIndex >= 0) {
    currentPage.value = Math.floor(itemIndex / agentPageSize) + 1;
  }

  highlightedItemId.value = itemId;
  await nextTick();
  document.querySelector(`[data-market-item-id="${itemId}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  window.setTimeout(() => {
    if (highlightedItemId.value === itemId) highlightedItemId.value = "";
  }, 1400);
}

watch(searchQuery, () => {
  closeTagPopover();
  currentPage.value = 1;
});

watch(activeFilters, () => {
  closeTagPopover();
  currentPage.value = 1;
});

watch(visibleItems, () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value;
});

watch(
  () => props.catalog.id,
  () => {
    resetFilters();
    activeBannerIndex.value = 0;
    bannerDismissed.value = false;
  },
);

watch(bannerItems, () => {
  if (activeBannerIndex.value >= bannerItems.value.length) activeBannerIndex.value = 0;
});

watch([shouldShowBanner, bannerItems], startBannerAutoplay, { immediate: true });

watch(pagedItems, () => nextTick(scheduleTagLayoutMeasure), { immediate: true });

onMounted(() => {
  window.addEventListener("resize", scheduleTagLayoutMeasure);
  document.addEventListener("click", closeTagPopover);
  document.addEventListener("keydown", handleTagPopoverKeydown);
});

onBeforeUnmount(() => {
  stopBannerAutoplay();
  window.removeEventListener("resize", scheduleTagLayoutMeasure);
  document.removeEventListener("click", closeTagPopover);
  document.removeEventListener("keydown", handleTagPopoverKeydown);
  if (tagMeasureFrame) window.cancelAnimationFrame(tagMeasureFrame);
});
</script>

<template>
  <div class="market-page" @scroll.passive="closeTagPopover">
    <div class="market-page-inner">
      <section class="market-hero" :data-market="catalog.id">
        <div class="market-hero-copy">
          <h1>{{ catalog.title }}</h1>
          <span class="market-eyebrow">{{ catalog.eyebrow }}</span>
        </div>

        <div v-if="seriesItems.length" class="market-series" :aria-label="seriesLabel">
          <button
            v-for="series in seriesItems"
            :key="series.id"
            type="button"
            :class="activeSeriesId === series.id ? 'series-card active' : 'series-card'"
            :data-tone="series.tone"
            :aria-label="`${series.label}，${series.count} 个`"
            :aria-pressed="activeSeriesId === series.id"
            @click="setSeries(series.id)"
          >
            <span class="series-card-copy">
              <strong>{{ series.label }}</strong>
            </span>
            <span class="series-card-tooltip" aria-hidden="true" role="tooltip">{{ series.description }}</span>
            <em>{{ series.count }}</em>
          </button>
        </div>
      </section>

      <section v-if="shouldShowBanner && activeBanner" class="market-campaign-banner" :data-accent="activeBanner.accent" aria-label="智能体市场活动">
        <div class="market-campaign-mark" aria-hidden="true">
          <Sparkles :size="18" />
        </div>
        <Transition name="market-banner-slide" mode="out-in">
          <div :key="activeBanner.id" class="market-campaign-copy">
            <span>{{ activeBanner.label }}</span>
            <strong>{{ activeBanner.title }}</strong>
            <p>{{ activeBanner.description }}</p>
          </div>
        </Transition>
        <div class="market-campaign-actions">
          <div v-if="bannerItems.length > 1" class="market-campaign-dots" aria-label="活动切换">
            <button
              v-for="(banner, index) in bannerItems"
              :key="banner.id"
              type="button"
              :class="{ active: activeBannerIndex === index }"
              :aria-label="`切换到${banner.title}`"
              :aria-pressed="activeBannerIndex === index"
              @click="setBanner(index)"
            ></button>
          </div>
          <button type="button" class="market-campaign-action" @click="handleBannerAction">
            <span>{{ activeBanner.action }}</span>
            <ChevronRight :size="15" />
          </button>
          <button type="button" class="market-campaign-close" aria-label="隐藏活动横幅" @click="dismissBanner">
            <X :size="15" />
          </button>
        </div>
      </section>

      <section class="market-content">
        <aside class="market-side-panel" aria-label="市场筛选与摘要">
          <section class="market-toolbar" aria-label="市场筛选">
            <div class="market-panel-title">
              <span class="market-panel-title-copy">
                <SlidersHorizontal :size="16" />
                <span>筛选条件</span>
              </span>
              <button type="button" class="market-reset-button" :disabled="activeFilterCount === 0 && !searchQuery" @click="resetFilters">
                重置
              </button>
            </div>

            <label class="market-search">
              <Search :size="17" />
              <input v-model="searchQuery" :placeholder="catalog.searchPlaceholder" />
            </label>

            <div class="market-filter-group market-scenario-group" data-filter-tone="scenario">
              <span>{{ categoryLabel }}</span>
              <div class="market-quick-filters" :aria-label="categoryLabel">
                <button
                  v-for="category in catalog.categories"
                  :key="category"
                  type="button"
                  :class="activeCategory === category ? 'market-chip active' : 'market-chip'"
                  :data-filter-tone="getCategoryTone(category)"
                  @click="setCategory(category)"
                >
                  {{ category }}
                </button>
              </div>
            </div>

            <div class="market-filter-grid">
              <div v-for="filter in catalog.filters" :key="filter.id" class="market-filter-group" :data-filter-tone="filter.id">
                <span>{{ filter.label }}</span>
                <div class="market-filter-options" :aria-label="filter.label">
                  <button
                    v-for="option in filter.options"
                    :key="option"
                    type="button"
                    :class="[
                      'market-filter-option',
                      { active: (activeFilters[filter.id] ?? '全部') === option, 'is-all': option === '全部' },
                    ]"
                    :aria-pressed="(activeFilters[filter.id] ?? '全部') === option"
                    @click="setFilter(filter.id, option)"
                  >
                    {{ option }}
                  </button>
                </div>
              </div>
            </div>

            <div class="market-toolbar-foot">
              <span>
                已匹配 {{ visibleItems.length }} 项
                <template v-if="activeFilterCount"> · {{ activeFilterCount }} 个条件</template>
              </span>
            </div>
          </section>

          <div class="market-ranking">
            <div class="market-insight-title">
              <Flame :size="16" />
              <span>{{ catalog.id === "agent-market" ? "热门智能体" : "热门模型" }}</span>
            </div>

            <ol class="market-ranking-list">
              <li v-for="(rank, index) in popularItems" :key="rank.item.id">
                <button type="button" :data-accent="rank.item.accent ?? 'blue'" @click="focusMarketItem(rank.item.id)">
                  <span class="market-rank-index">{{ index + 1 }}</span>
                  <span class="market-rank-copy">
                    <strong>{{ rank.item.title }}</strong>
                    <small>
                      <span v-if="rank.item.series">{{ rank.item.series }} · </span>{{ rank.item.category }}
                    </small>
                  </span>
                  <span class="market-rank-value">
                    <strong>{{ rank.stat?.value }}</strong>
                    <small>{{ rank.stat?.label }}</small>
                  </span>
                </button>
              </li>
            </ol>
          </div>
        </aside>

        <div class="market-results">
          <div class="market-card-grid">
            <article
              v-for="item in pagedItems"
              :key="item.id"
              class="market-card"
              :class="{ highlighted: highlightedItemId === item.id }"
              :data-market-item-id="item.id"
              :data-market="catalog.id"
              :data-accent="item.accent ?? 'blue'"
            >
              <div class="market-card-head">
                <span v-if="catalog.id === 'agent-market'" class="market-card-icon agent-avatar" :data-avatar-tone="item.accent ?? 'blue'" aria-hidden="true">
                  <span class="agent-avatar-suit">
                    <span class="agent-avatar-shirt"></span>
                    <span class="agent-avatar-tie"></span>
                  </span>
                  <span class="agent-avatar-face">
                    <span class="agent-avatar-hair"></span>
                    <span class="agent-avatar-eyes"></span>
                    <span class="agent-avatar-smile"></span>
                  </span>
                  <span class="agent-avatar-badge">
                    <component :is="item.icon" :size="12" />
                  </span>
                </span>
                <span v-else class="market-card-icon model-provider-mark" :data-model-tone="item.accent ?? 'blue'">
                  <component :is="item.icon" :size="22" />
                  <span>{{ getModelMarkLabel(item.series) }}</span>
                </span>
                <div class="market-card-title">
                  <h2>{{ item.title }}</h2>
                  <span class="market-card-title-tooltip" aria-hidden="true">{{ item.title }}</span>
                </div>
                <span class="market-card-kicker">
                  <span v-if="item.series" class="market-card-series" :data-series-tone="getSeriesTone(item.series)">{{ item.series }}</span>
                  <span class="market-card-category">{{ item.category }}</span>
                </span>
              </div>

              <div class="market-card-copy">
                <p>{{ item.description }}</p>
              </div>

              <div class="market-card-tags" :ref="(element) => setTagRowRef(item.id, element)" aria-label="标签" @click.stop>
                <span v-for="tag in getVisibleTags(item)" :key="tag" class="market-card-tag">{{ tag }}</span>
                <button
                  v-if="getHiddenTags(item).length"
                  type="button"
                  class="market-tag-more"
                  :class="{ active: openTagPopoverId === item.id }"
                  :aria-expanded="openTagPopoverId === item.id"
                  aria-haspopup="dialog"
                  :aria-controls="`market-tags-popover-${item.id}`"
                  :aria-label="`查看 ${item.title} 的全部 ${item.tags.length} 个标签`"
                  @click.stop="toggleTagPopover(item.id)"
                >
                  +{{ getHiddenTags(item).length }}
                </button>
                <div v-if="openTagPopoverId === item.id" :id="`market-tags-popover-${item.id}`" class="market-tag-popover" role="dialog" aria-label="全部标签">
                  <span class="market-tag-popover-title">全部标签</span>
                  <div class="market-tag-popover-list">
                    <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
                  </div>
                </div>
                <span class="market-tag-measurer" aria-hidden="true">
                  <span v-for="(tag, index) in item.tags" :key="tag" class="market-card-tag" :data-tag-index="index">{{ tag }}</span>
                  <span v-for="count in item.tags.length" :key="count" class="market-tag-more" :data-more-count="count">
                    +{{ count }}
                  </span>
                </span>
              </div>

              <div class="market-card-actions">
                <button type="button" class="market-card-button secondary">
                  <span>详情</span>
                </button>
                <button type="button" class="market-card-button primary">
                  <span>{{ primaryActionLabel }}</span>
                </button>
              </div>
            </article>

            <div v-if="visibleItems.length === 0" class="market-empty">
              <div class="market-empty-visual" aria-hidden="true">
                <span class="market-empty-orbit"></span>
                <img :src="dingdingAvatar" alt="" />
              </div>
              <div class="market-empty-copy">
                <span class="market-empty-kicker">鼎鼎暂时没有找到匹配项</span>
                <strong>没有匹配结果</strong>
                <p>换一个关键词，或清空当前筛选条件后再看看。</p>
                <button type="button" :disabled="activeFilterCount === 0 && !searchQuery" @click="resetFilters">清空条件</button>
              </div>
            </div>
          </div>

          <div v-if="catalog.id === 'agent-market' && visibleItems.length > agentPageSize" class="market-pagination" aria-label="智能体分页">
            <div class="market-pagination-actions">
              <button type="button" :disabled="currentPage === 1" @click="setPage(currentPage - 1)">上一页</button>
              <strong>{{ currentPage }} / {{ totalPages }}</strong>
              <button type="button" :disabled="currentPage === totalPages" @click="setPage(currentPage + 1)">下一页</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
