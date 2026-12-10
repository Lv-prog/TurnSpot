<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import ProjectCover from './ProjectCover.vue'
import { useI18n } from '../i18n'
import { daysAgoStr } from '../utils/date'
import { projectHref, userHref } from '../composables/useRoute'
import type { Project, RankKey } from '../types'

const props = defineProps<{
  project: Project
  index: number
  rank: RankKey
  starred: boolean
}>()
const emit = defineEmits<{ toggleStar: [id: number]; pickTag: [tag: string] }>()

const { t, formatCompact } = useI18n()

const displayRank = computed(() => `#${String(props.index + 1).padStart(2, '0')}`)
const date = computed(() => daysAgoStr(props.project.daysAgo))
const stars = computed(() => props.project.stars + (props.starred ? 1 : 0))

/** 将 `code` 片段拆出，避免使用 v-html */
const outlineParts = computed(() =>
  props.project.outline.split('`').map((text, i) => ({ text, code: i % 2 === 1 })),
)

const gainText = computed(() => {
  const g = props.project.gain
  if (props.rank === 'week') return t('thisWeek', { n: g.week })
  if (props.rank === 'month') return t('thisMonth', { n: g.month })
  if (props.rank === 'year') return t('thisYear', { n: g.year })
  return ''
})

// 自定义封面加载失败时回退到内置封面
const failedImage = ref<string>()

const popping = ref(false)
function onStar() {
  emit('toggleStar', props.project.id)
  popping.value = false
  requestAnimationFrame(() => (popping.value = true))
}
</script>

<template>
  <article :id="`p-${project.id}`" class="card">
    <a class="cover" :href="projectHref(project.id)" tabindex="-1" aria-hidden="true">
      <div class="cover-inner">
        <img
          v-if="project.coverImage && failedImage !== project.coverImage"
          class="cover-img"
          :src="project.coverImage"
          alt=""
          loading="lazy"
          decoding="async"
          referrerpolicy="no-referrer"
          @error="failedImage = project.coverImage"
        />
        <ProjectCover v-else :kind="project.cover" :owner="project.owner" :name="project.name" :title="project.title" />
      </div>
    </a>

    <div class="card-body">
      <div>
        <div class="card-top">
          <h2 class="card-title">
            <span class="rank-badge">{{ displayRank }}</span>
            <a :href="projectHref(project.id)"><span class="owner">{{ project.owner }} / </span>{{ project.name }}</a>
          </h2>
          <span v-if="project.category" class="label">{{ project.category }}</span>
        </div>
        <p class="card-tagline">{{ project.title }}</p>
        <p v-if="project.outline" class="card-outline">
          <span class="outline-tag">Outline</span>
          <template v-for="(part, i) in outlineParts" :key="i">
            <code v-if="part.code">{{ part.text }}</code>
            <template v-else>{{ part.text }}</template>
          </template>
        </p>
        <div class="topics">
          <button v-for="tag in project.tags" :key="tag" type="button" class="topic" @click="emit('pickTag', tag)">
            {{ tag.toLowerCase() }}
          </button>
        </div>
      </div>

      <div class="card-meta">
        <div class="meta-left">
          <a :href="userHref(project.owner)" class="meta-item meta-user">@{{ project.owner }}</a>
          <span v-if="project.language.name" class="meta-item">
            <span class="lang-dot" :style="{ background: project.language.color }" />{{ project.language.name }}
          </span>
          <button
            type="button"
            class="star-btn"
            :class="{ pop: popping }"
            :aria-pressed="starred"
            :title="starred ? t('starred') : t('star')"
            @click="onStar"
            @animationend="popping = false"
          >
            <AppIcon name="star" />
            <span class="count">{{ formatCompact(stars) }}</span>
          </button>
          <span class="meta-item"><AppIcon name="git-fork" size="sm" />{{ project.forks }}</span>
          <span v-if="gainText" class="meta-item meta-gain">★ {{ gainText }}</span>
          <span v-else class="meta-item meta-date mono">{{ date }}</span>
        </div>
        <span class="meta-views"><AppIcon name="eye" size="sm" /><span class="count">{{ formatCompact(project.views) }}</span></span>
      </div>
    </div>
  </article>
</template>
