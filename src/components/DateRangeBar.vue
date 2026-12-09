<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { daysAgoStr } from '../utils/date'

const start = defineModel<string>('start', { required: true })
const end = defineModel<string>('end', { required: true })
const props = defineProps<{ rankActive?: boolean }>()

const PRESETS = [
  { days: 0, label: 'Today' },
  { days: 7, label: 'Last 7d' },
  { days: 30, label: 'Last 30d' },
]

const activeDays = computed(() => {
  if (props.rankActive) return null
  if (end.value !== daysAgoStr(0)) return null
  return PRESETS.find((p) => daysAgoStr(p.days) === start.value)?.days ?? null
})

function applyPreset(days: number) {
  start.value = daysAgoStr(days)
  end.value = daysAgoStr(0)
}
</script>

<template>
  <section class="date-bar box">
    <div class="date-bar-left">
      <span class="date-label mono"><AppIcon name="calendar" size="sm" class="muted" />Date</span>
      <input v-model="start" type="date" class="date-input" aria-label="Start date" :max="end || undefined" />
      <span class="muted mono">→</span>
      <input v-model="end" type="date" class="date-input" aria-label="End date" :min="start || undefined" />
    </div>
    <div class="segmented" role="group">
      <button
        v-for="p in PRESETS"
        :key="p.days"
        type="button"
        :class="{ 'is-active': activeDays === p.days }"
        :aria-pressed="activeDays === p.days"
        @click="applyPreset(p.days)"
      >
        {{ p.label }}
      </button>
    </div>
  </section>
</template>
