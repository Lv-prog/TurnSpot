<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import AppIcon from '../AppIcon.vue'
import TagIcon from '../TagIcon.vue'
import { TAG_GROUPS, tagMatches } from '../../data/tags'
import { useDropdown } from '../../composables/useDropdown'
import { useI18n } from '../../i18n'
import type { SelectOption } from './shared'

/** GitHub 风格的选择面板：带筛选、键盘导航；单选选中即关闭，多选可设上限 */
const props = withDefaults(
  defineProps<{
    options: SelectOption[]
    title: string
    multiple?: boolean
    max?: number
    align?: 'left' | 'right'
  }>(),
  { multiple: false, max: Infinity, align: 'left' },
)
const model = defineModel<string | string[]>({ required: true })

const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const filterEl = ref<HTMLInputElement | null>(null)
const listEl = ref<HTMLElement | null>(null)
const menu = useDropdown(root)
const filter = ref('')
const active = ref(0)
const panelId = `sm-${Math.random().toString(36).slice(2, 8)}`

const selected = computed(() => (Array.isArray(model.value) ? model.value : model.value ? [model.value] : []))
const full = computed(() => props.multiple && selected.value.length >= props.max)
/** 按分组排序后筛选；筛选词同时匹配名称与关键词（如「苹果」→ macOS / iOS） */
const shown = computed(() =>
  props.options
    .filter((o) => tagMatches(o, filter.value))
    .sort((a, b) => TAG_GROUPS.indexOf(a.group) - TAG_GROUPS.indexOf(b.group)),
)
/** 分组展示，保留在 shown 中的序号供键盘导航使用 */
const sections = computed(() => {
  const out: { group: (typeof TAG_GROUPS)[number]; items: { o: (typeof shown.value)[number]; i: number }[] }[] = []
  shown.value.forEach((o, i) => {
    const last = out[out.length - 1]
    if (last?.group === o.group) last.items.push({ o, i })
    else out.push({ group: o.group, items: [{ o, i }] })
  })
  return out
})

watch(menu.open, (open) => {
  if (!open) return
  filter.value = ''
  active.value = Math.max(0, shown.value.findIndex((o) => selected.value.includes(o.id)))
  nextTick(() => filterEl.value?.focus())
})
watch(filter, () => (active.value = 0))

function pick(id: string) {
  if (!props.multiple) {
    model.value = id
    menu.close()
    return
  }
  const cur = selected.value
  if (cur.includes(id)) model.value = cur.filter((x) => x !== id)
  else if (!full.value) model.value = [...cur, id]
}

function onKey(e: KeyboardEvent) {
  const n = shown.value.length
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (!n) return
    active.value = (active.value + (e.key === 'ArrowDown' ? 1 : -1) + n) % n
    nextTick(() => listEl.value?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' }))
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const o = shown.value[active.value]
    if (o) pick(o.id)
  }
}

defineExpose({ open: () => (menu.open.value = true) })
</script>

<template>
  <div ref="root" class="menu-wrap select-menu">
    <slot name="trigger" :open="menu.open.value" :toggle="menu.toggle" :panel-id="panelId" />
    <Transition name="dropdown">
      <div v-if="menu.open.value" :id="panelId" class="dropdown select-panel" :class="`align-${align}`" @keydown="onKey">
        <div class="select-head">
          <strong>{{ title }}</strong>
          <button type="button" class="select-close" :aria-label="'Close'" @click="menu.close()"><AppIcon name="x" size="sm" /></button>
        </div>
        <div class="select-filter">
          <input
            ref="filterEl"
            v-model="filter"
            type="text"
            class="input input-sm"
            :placeholder="t('subFilter')"
            :aria-label="t('subFilter')"
            role="combobox"
            aria-expanded="true"
            :aria-controls="`${panelId}-list`"
          />
        </div>
        <div :id="`${panelId}-list`" ref="listEl" class="select-list" role="listbox" :aria-multiselectable="multiple || undefined">
          <div v-for="sec in sections" :key="sec.group" role="group" :aria-labelledby="`${panelId}-${sec.group}`">
            <p v-if="sections.length > 1" :id="`${panelId}-${sec.group}`" class="select-group">{{ t(`tagGroup_${sec.group}`) }}</p>
            <button
              v-for="{ o, i } in sec.items"
              :key="o.id"
              type="button"
              role="option"
              class="select-item"
              :class="{ 'is-active': i === active }"
              :aria-selected="selected.includes(o.id)"
              :disabled="full && !selected.includes(o.id)"
              @click="pick(o.id)"
              @mousemove="active = i"
            >
              <AppIcon name="check" size="sm" class="select-check" />
              <TagIcon :id="o.id" :icon="o.icon" :color="o.color" class="muted" />
              <span class="truncate">{{ o.id }}</span>
            </button>
          </div>
          <p v-if="!shown.length" class="select-empty">{{ t('subNoMatch') }}</p>
        </div>
        <p v-if="multiple && max !== Infinity" class="select-foot" :class="{ 'is-full': full }">
          {{ t('subTagsMax', { n: max }) }} · {{ selected.length }}/{{ max }}
        </p>
      </div>
    </Transition>
  </div>
</template>
