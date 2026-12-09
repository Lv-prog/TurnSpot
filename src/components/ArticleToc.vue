<script setup lang="ts">
import type { TocItem } from '../utils/markdown'

defineProps<{ items: TocItem[]; activeId: string }>()
const emit = defineEmits<{ jump: [id: string] }>()
</script>

<template>
  <nav class="toc" aria-label="Table of contents">
    <a
      v-for="item in items"
      :key="item.id"
      :href="`#${item.id}`"
      class="toc-link"
      :class="[`toc-l${item.level}`, { 'is-active': item.id === activeId }]"
      :aria-current="item.id === activeId ? 'location' : undefined"
      @click.prevent="emit('jump', item.id)"
    >{{ item.text }}</a>
  </nav>
</template>
