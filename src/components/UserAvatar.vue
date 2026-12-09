<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ handle: string; size?: number }>(), { size: 32 })

/** 无头像图片时，按用户名生成稳定的首字母 + 色相 */
const hue = computed(() => [...props.handle].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7))
const initials = computed(() => props.handle.replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase() || '?')
</script>

<template>
  <span
    class="u-avatar"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      fontSize: `${Math.round(size * 0.38)}px`,
      '--h': hue,
    }"
    aria-hidden="true"
  >{{ initials }}</span>
</template>
