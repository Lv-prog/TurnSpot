<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { tagById } from '../data/tags'
import type { IconName } from '../types'

/** 标签图标：语言标签显示 GitHub 语言色点，其余显示线性图标 */
const props = defineProps<{ id: string; icon?: IconName; color?: string }>()
const tag = computed(() => tagById(props.id))
const color = computed(() => props.color ?? tag.value?.color)
const icon = computed<IconName>(() => props.icon ?? tag.value?.icon ?? 'hexagon')
</script>

<template>
  <span v-if="color" class="tag-dot" :style="{ background: color }" aria-hidden="true" />
  <AppIcon v-else :name="icon" size="sm" />
</template>
