<script setup lang="ts">
import type { IconName } from '../types'

defineProps<{ name: IconName; size?: 'sm' }>()
</script>

<template>
  <svg class="ic" :class="{ 'ic-sm': size === 'sm' }" aria-hidden="true"><use :href="`#i-${name}`" /></svg>
</template>
