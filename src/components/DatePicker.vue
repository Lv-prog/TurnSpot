<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { formatLocalDate } from '../utils/date'

const props = defineProps<{
  modelValue: string
  today: string
  label: string
  locale: string
  min?: string
  max?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const open = ref(false)
const month = ref(new Date())
const popoverOffset = ref(0)

const displayedMonth = computed(() => new Intl.DateTimeFormat(props.locale, { year: 'numeric', month: 'long' }).format(month.value))
const weekdays = computed(() => Array.from({ length: 7 }, (_, i) => {
  const date = new Date(2024, 0, 1 + i)
  return new Intl.DateTimeFormat(props.locale, { weekday: 'short' }).format(date)
}))
const dates = computed(() => {
  const year = month.value.getFullYear()
  const monthIndex = month.value.getMonth()
  const offset = (new Date(year, monthIndex, 1).getDay() + 6) % 7
  const count = new Date(year, monthIndex + 1, 0).getDate()
  return [
    ...Array<string | null>(offset).fill(null),
    ...Array.from({ length: count }, (_, i) => formatLocalDate(new Date(year, monthIndex, i + 1))),
  ]
})
const upperBound = computed(() => props.max && props.max < props.today ? props.max : props.today)
const previousDisabled = computed(() => !!props.min && formatLocalDate(new Date(month.value.getFullYear(), month.value.getMonth(), 0)) < props.min)
const nextDisabled = computed(() => formatLocalDate(new Date(month.value.getFullYear(), month.value.getMonth() + 1, 1)) > upperBound.value)

function toggle() {
  if (open.value) {
    open.value = false
    return
  }
  const selected = props.modelValue ? new Date(`${props.modelValue}T00:00:00`) : new Date()
  month.value = new Date(selected.getFullYear(), selected.getMonth(), 1)
  placePopover()
  open.value = true
}

function placePopover() {
  if (!root.value) return
  const left = root.value.getBoundingClientRect().left
  const width = Math.min(256, document.documentElement.clientWidth - 24)
  popoverOffset.value = Math.max(12 - left, Math.min(0, document.documentElement.clientWidth - 12 - left - width))
}

function changeMonth(offset: number) {
  month.value = new Date(month.value.getFullYear(), month.value.getMonth() + offset, 1)
}

function disabled(date: string) {
  return date > upperBound.value || (!!props.min && date < props.min)
}

function select(date: string) {
  if (disabled(date)) return
  emit('update:modelValue', date)
  open.value = false
  trigger.value?.focus()
}

function onPointerDown(event: PointerEvent) {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    open.value = false
    trigger.value?.focus()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', onPointerDown)
  document.addEventListener('keydown', onKeyDown)
  window.addEventListener('resize', placePopover)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  document.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('resize', placePopover)
})
</script>

<template>
  <div ref="root" class="date-field">
    <button ref="trigger" type="button" class="date-trigger mono" :aria-label="label" aria-haspopup="dialog" :aria-expanded="open" @click="toggle">
      <span>{{ modelValue.replaceAll('-', '/') }}</span>
      <AppIcon name="calendar" />
    </button>
    <div v-if="open" class="date-popover box" role="dialog" :aria-label="label" :style="{ left: `${popoverOffset}px` }">
      <div class="date-calendar-head">
        <button type="button" aria-label="Previous month" :disabled="previousDisabled" @click="changeMonth(-1)">‹</button>
        <strong>{{ displayedMonth }}</strong>
        <button type="button" aria-label="Next month" :disabled="nextDisabled" @click="changeMonth(1)">›</button>
      </div>
      <div class="date-calendar-grid">
        <span v-for="(weekday, index) in weekdays" :key="`weekday-${index}`" class="date-weekday">{{ weekday }}</span>
        <template v-for="(date, index) in dates" :key="date ?? `empty-${index}`">
          <span v-if="!date" />
          <button
            v-else
            type="button"
            :disabled="disabled(date)"
            :class="{ 'is-selected': date === modelValue, 'is-today': date === today }"
            :aria-label="date"
            :aria-pressed="date === modelValue"
            @click="select(date)"
          >{{ Number(date.slice(-2)) }}</button>
        </template>
      </div>
    </div>
  </div>
</template>
