<script setup lang="ts">
import type { Lang } from '../types'

defineProps<{ lang: Lang }>()
</script>

<template>
  <span class="flag" aria-hidden="true">
    <svg v-if="lang === 'zh'" viewBox="0 0 24 16">
      <rect width="24" height="16" fill="#DE2910" />
      <polygon points="4,2 4.7,4.1 6.9,4.1 5.1,5.4 5.8,7.5 4,6.2 2.2,7.5 2.9,5.4 1.1,4.1 3.3,4.1" fill="#FFDE00" />
      <circle cx="8.5" cy="2" r="0.6" fill="#FFDE00" />
      <circle cx="10" cy="3.8" r="0.6" fill="#FFDE00" />
      <circle cx="10" cy="6.2" r="0.6" fill="#FFDE00" />
      <circle cx="8.5" cy="8" r="0.6" fill="#FFDE00" />
    </svg>
    <svg v-else-if="lang === 'en'" viewBox="0 0 24 16">
      <rect width="24" height="16" fill="#B22234" />
      <rect y="2.3" width="24" height="1.8" fill="#FFFFFF" />
      <rect y="6" width="24" height="1.8" fill="#FFFFFF" />
      <rect y="9.7" width="24" height="1.8" fill="#FFFFFF" />
      <rect y="13.4" width="24" height="1.8" fill="#FFFFFF" />
      <rect width="10.5" height="8.8" fill="#3C3B6E" />
    </svg>
    <svg v-else viewBox="0 0 24 16">
      <rect width="24" height="16" fill="#FFFFFF" />
      <circle cx="12" cy="8" r="4.2" fill="#BC002D" />
    </svg>
  </span>
</template>
