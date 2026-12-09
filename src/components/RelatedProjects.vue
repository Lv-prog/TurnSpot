<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { projectHref } from '../composables/useRoute'
import { useI18n } from '../i18n'
import type { Project } from '../types'

const props = defineProps<{ projects: Project[] }>()
const { t, formatCompact } = useI18n()
const pageSize = 4
const offset = ref(0)

const visibleProjects = computed(() => {
  const count = Math.min(pageSize, props.projects.length)
  if (!count) return []
  const start = offset.value % props.projects.length
  return Array.from({ length: count }, (_, index) => props.projects[(start + index) % props.projects.length])
})

function refresh() {
  if (props.projects.length > 1) {
    offset.value = (offset.value + 1) % props.projects.length
  }
}
</script>

<template>
  <section v-if="visibleProjects.length" class="box side-card">
    <div class="related-heading">
      <h2 class="side-title">{{ t('related') }}</h2>
      <button
        type="button"
        class="related-refresh"
        :aria-label="t('refreshRelated')"
        :title="t('refreshRelated')"
        @click="refresh"
      >
        <AppIcon name="refresh-cw" />
      </button>
    </div>
    <ul class="related-list">
      <li v-for="p in visibleProjects" :key="p.id">
        <a :href="projectHref(p.id)" class="related-item">
          <span class="related-name truncate"><span class="owner">{{ p.owner }} / </span>{{ p.name }}</span>
          <span class="related-title">{{ p.title }}</span>
          <span class="related-meta">
            <span class="meta-item"><span class="lang-dot" :style="{ background: p.language.color }" />{{ p.language.name }}</span>
            <span class="meta-item"><AppIcon name="star" size="sm" />{{ formatCompact(p.stars) }}</span>
          </span>
        </a>
      </li>
    </ul>
  </section>
</template>
