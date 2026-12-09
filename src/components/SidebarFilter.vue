<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import TagIcon from './TagIcon.vue'
import { useI18n } from '../i18n'
import { tagMatches } from '../data/tags'
import type { IconName, RankKey, TagItem } from '../types'

const props = defineProps<{
  tags: TagItem[]
  counts: Record<string, number>
  startDate: string
  endDate: string
  today: string
}>()
const emit = defineEmits<{
  move: [idx: number, dir: -1 | 1]
  toggle: [idx: number, on: boolean]
  resetTags: []
  selectInterval: [start: string, end: string]
}>()
const label = defineModel<string>('label', { required: true })
const rank = defineModel<RankKey | null>('rank', { required: true })

const { t, lang } = useI18n()

const RANKS: { key: RankKey; name: string; icon: IconName }[] = [
  { key: 'week', name: 'Week', icon: 'calendar-days' },
  { key: 'month', name: 'Month', icon: 'calendar' },
  { key: 'year', name: 'Year', icon: 'award' },
  { key: 'total', name: 'Total', icon: 'trophy' },
]

const tab = ref<'label' | 'rank'>('label')
const editorOpen = ref(false)
const enabledTags = computed(() => props.tags.filter((tag) => tag.enabled))

// 标签库较大，编辑器内提供筛选；筛选时隐藏排序按钮（相邻项可能被隐藏，移动结果不直观）
const tagFilter = ref('')
const filtering = computed(() => !!tagFilter.value.trim())
const editorRows = computed(() =>
  props.tags.map((tag, idx) => ({ tag, idx })).filter(({ tag }) => tagMatches(tag, tagFilter.value)),
)

function toggleEditor() {
  editorOpen.value = !editorOpen.value
  if (editorOpen.value) tab.value = 'label'
}

function toggleRank(key: RankKey) {
  rank.value = rank.value === key ? null : key
}

// ---------- 区间生成 ----------
function isoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getLocale() {
  return lang.value === 'zh' ? 'zh-CN' : lang.value === 'ja' ? 'ja-JP' : 'en-US'
}

function getThisMonday(): Date {
  const today = new Date()
  const dow = today.getDay()
  const diff = dow === 0 ? -6 : 1 - dow
  const mon = new Date(today)
  mon.setDate(today.getDate() + diff)
  mon.setHours(0, 0, 0, 0)
  return mon
}

const intervals = computed<{ start: string; end: string; label: string }[]>(() => {
  if (!rank.value || rank.value === 'total') return []
  const locale = getLocale()
  const today = props.today

  if (rank.value === 'week') {
    const thisMonday = getThisMonday()
    return Array.from({ length: 8 }, (_, i) => {
      const mon = new Date(thisMonday)
      mon.setDate(thisMonday.getDate() - i * 7)
      const sun = new Date(mon)
      sun.setDate(mon.getDate() + 6)
      const fmtMon = mon.toLocaleDateString(locale, { month: 'short', day: 'numeric' })
      const end = isoDate(sun) > today ? today : isoDate(sun)
      const fmtSun = new Date(`${end}T00:00:00`).toLocaleDateString(locale, { month: 'short', day: 'numeric' })
      return { start: isoDate(mon), end, label: `${fmtMon} – ${fmtSun}` }
    })
  }

  if (rank.value === 'month') {
    const currentDate = new Date(`${today}T00:00:00`)
    return Array.from({ length: 8 }, (_, i) => {
      const d = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      const endD = new Date(d.getFullYear(), d.getMonth() + 1, 0)
      const label = d.toLocaleDateString(locale, { year: 'numeric', month: 'long' })
      return { start: isoDate(d), end: isoDate(endD) > today ? today : isoDate(endD), label }
    })
  }

  // year
  const year = Number(today.slice(0, 4))
  return Array.from({ length: 5 }, (_, i) => {
    const y = year - i
    return { start: `${y}-01-01`, end: `${y}-12-31` > today ? today : `${y}-12-31`, label: String(y) }
  })
})

const showIntervals = computed(() => intervals.value.length > 0)
const showLabelEditor = computed(() => tab.value === 'label')
const showFoot = computed(() => showLabelEditor.value || showIntervals.value)
</script>

<template>
  <aside class="sidebar box">
    <div class="tabs" role="tablist">
      <button type="button" role="tab" class="tab" :aria-selected="tab === 'label'" @click="tab = 'label'">
        <AppIcon name="layers" size="sm" /><span>Label</span>
      </button>
      <button type="button" role="tab" class="tab" :aria-selected="tab === 'rank'" @click="tab = 'rank'">
        <AppIcon name="bar-chart" size="sm" /><span>Rank</span>
      </button>
    </div>

    <Transition name="panel" mode="out-in">
      <nav v-if="tab === 'label'" key="label" class="nav-list" aria-label="Label">
        <TransitionGroup name="list">
          <button
            v-for="tag in enabledTags"
            :key="tag.id"
            type="button"
            class="nav-item"
            :class="{ 'is-active': tag.id === label }"
            :aria-current="tag.id === label || undefined"
            @click="label = tag.id"
          >
            <span class="nav-item-label"><TagIcon :id="tag.id" :icon="tag.icon" :color="tag.color" /><span class="truncate">{{ tag.id }}</span></span>
            <span class="count">{{ counts[tag.id] ?? 0 }}</span>
          </button>
        </TransitionGroup>
      </nav>
      <nav v-else key="rank" class="nav-list" aria-label="Rank">
        <button
          v-for="r in RANKS"
          :key="r.key"
          type="button"
          class="nav-item nav-mono"
          :class="{ 'is-active': r.key === rank }"
          :aria-current="r.key === rank || undefined"
          @click="toggleRank(r.key)"
        >
          <span class="nav-item-label"><AppIcon :name="r.icon" size="sm" /><span>{{ r.name }}</span></span>
          <span class="muted rank-zh">{{ t(`rank_${r.key}`) }}</span>
        </button>
      </nav>
    </Transition>

    <div v-if="showFoot" class="sidebar-foot">
      <Transition name="fade" mode="out-in">
        <!-- Label tab: 自定义标签编辑器 -->
        <div v-if="showLabelEditor" key="editor">
          <button
            type="button"
            class="custom-toggle"
            :aria-expanded="editorOpen"
            aria-controls="customLabelEditor"
            @click="toggleEditor"
          >
            <span class="custom-toggle-label"><AppIcon name="settings" size="sm" class="gear" />{{ t('customLabels') }}</span>
            <AppIcon name="chevron-down" size="sm" class="chevron" />
          </button>
          <div id="customLabelEditor" class="accordion" :class="{ 'is-open': editorOpen }" :inert="!editorOpen">
            <div class="accordion-inner">
              <div class="editor-head">
                <span>{{ t('customHint') }}</span>
                <button type="button" class="link-btn" @click="emit('resetTags')">{{ t('reset') }}</button>
              </div>
              <input
                v-model="tagFilter"
                type="search"
                class="tag-filter"
                :placeholder="t('tagFilter')"
                :aria-label="t('tagFilter')"
              />
              <TransitionGroup tag="div" name="list" class="tag-manager">
                <div v-for="{ tag, idx } in editorRows" :key="tag.id" class="tag-row" :class="{ 'is-off': !tag.enabled }">
                  <label>
                    <input
                      type="checkbox"
                      :checked="tag.enabled"
                      :disabled="tag.locked"
                      @change="emit('toggle', idx, ($event.target as HTMLInputElement).checked)"
                    />
                    <TagIcon :id="tag.id" :icon="tag.icon" :color="tag.color" class="tag-row-icon" />
                    <span class="tag-name truncate">{{ tag.id }}</span>
                  </label>
                  <span v-if="!filtering" class="row-actions">
                    <button
                      type="button"
                      class="move-btn"
                      :title="t('moveUp')"
                      :aria-label="`${t('moveUp')} ${tag.id}`"
                      :disabled="idx <= 1"
                      @click="emit('move', idx, -1)"
                    >
                      <AppIcon name="arrow-up" />
                    </button>
                    <button
                      type="button"
                      class="move-btn"
                      :title="t('moveDown')"
                      :aria-label="`${t('moveDown')} ${tag.id}`"
                      :disabled="idx === 0 || idx === tags.length - 1"
                      @click="emit('move', idx, 1)"
                    >
                      <AppIcon name="arrow-down" />
                    </button>
                  </span>
                </div>
              </TransitionGroup>
              <p v-if="!editorRows.length" class="tag-empty">{{ t('subNoMatch') }}</p>
            </div>
          </div>
        </div>

        <!-- Rank tab + week/month/year: 区间选择器 -->
        <div v-else-if="showIntervals" key="intervals" class="interval-section">
          <div class="interval-list">
            <button
              v-for="iv in intervals"
              :key="iv.start"
              type="button"
              class="interval-item"
              :class="{ 'is-active': iv.start === startDate && iv.end === endDate }"
              @click="emit('selectInterval', iv.start, iv.end)"
            >
              {{ iv.label }}
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </aside>
</template>
