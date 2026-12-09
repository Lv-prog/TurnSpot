<script setup lang="ts">
import ProjectCard from '../ProjectCard.vue'
import { useI18n } from '../../i18n'
import type { Project } from '../../types'

/** 首页卡片的实时预览（inert：不可点击、不进入 Tab 顺序） */
defineProps<{ project: Project; bare?: boolean }>()
const { t } = useI18n()
</script>

<template>
  <section class="card-preview" :class="{ 'is-bare': bare }">
    <h2 v-if="!bare" class="card-preview-head">
      {{ t('subPreview') }}<span class="muted">{{ t('subPreviewNote') }}</span>
    </h2>
    <div class="card-preview-body" inert>
      <ProjectCard :project="project" :index="0" rank="total" :starred="false" />
    </div>
  </section>
</template>
