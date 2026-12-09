<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import DatePicker from './DatePicker.vue'
import { useI18n } from '../i18n'
import { daysAgoStr } from '../utils/date'

const start = defineModel<string>('start', { required: true })
const end = defineModel<string>('end', { required: true })
const props = defineProps<{ rankActive?: boolean; today: string }>()
const { lang } = useI18n()

const PRESETS = [
  { days: 0, label: 'Today' },
  { days: 7, label: 'Last 7d' },
  { days: 30, label: 'Last 30d' },
]

const activeDays = computed(() => {
  if (props.rankActive || end.value !== props.today) return null
  return PRESETS.find((preset) => daysAgoStr(preset.days) === start.value)?.days ?? null
})
const locale = computed(() => lang.value === 'zh' ? 'zh-CN' : lang.value === 'ja' ? 'ja-JP' : 'en-US')

function applyPreset(days: number) {
  start.value = daysAgoStr(days)
  end.value = props.today
}

function clampStart(value: string) {
  start.value = end.value && end.value < props.today && value > end.value ? end.value : value
}

function clampEnd(value: string) {
  end.value = value > props.today ? props.today : start.value && value < start.value ? start.value : value
}
</script>

<template>
  <section class="date-bar box">
    <div class="date-bar-left">
      <span class="date-label mono"><AppIcon name="calendar" class="muted" />Date</span>
      <DatePicker :model-value="start" :today="today" label="Start date" :locale="locale" :max="end < today ? end : today" @update:model-value="clampStart" />
      <span class="date-arrow muted mono" aria-hidden="true">→</span>
      <DatePicker :model-value="end" :today="today" label="End date" :locale="locale" :min="start" @update:model-value="clampEnd" />
    </div>
    <div class="segmented" role="group">
      <button v-for="preset in PRESETS" :key="preset.days" type="button" :class="{ 'is-active': activeDays === preset.days }" :aria-pressed="activeDays === preset.days" @click="applyPreset(preset.days)">
        {{ preset.label }}
      </button>
    </div>
  </section>
</template>
