<script setup lang="ts">
import { computed, ref } from 'vue'
import UserAvatar from './UserAvatar.vue'
import AppIcon from './AppIcon.vue'
import { useFollows } from '../composables/useFollows'
import { useI18n } from '../i18n'
import type { Author } from '../types'

const props = defineProps<{ author: Author; projectCount: number }>()
const emit = defineEmits<{ showProjects: [] }>()

const { t, formatCompact } = useI18n()
const { isFollowing, toggleFollow } = useFollows()

const followed = computed(() => isFollowing(props.author.handle))
const followers = computed(() => props.author.followers + (followed.value ? 1 : 0))

const bump = ref(false)
function onFollow() {
  toggleFollow(props.author.handle)
  bump.value = false
  requestAnimationFrame(() => (bump.value = true))
}
</script>

<template>
  <section class="box side-card author-card">
    <div class="author-row">
      <UserAvatar :handle="author.handle" :size="48" />
      <div class="author-info">
        <button type="button" class="author-nickname truncate" @click="emit('showProjects')">{{ author.name }}</button>
        <p v-if="author.bio" class="author-bio" :title="author.bio">{{ author.bio }}</p>
      </div>
    </div>
    <div class="author-footer">
      <div class="author-stats mono">
        <span>{{ t('followers', { n: formatCompact(followers) }) }}</span>
        <span>·</span>
        <button type="button" class="link-btn" @click="emit('showProjects')">{{ t('projectsCount', { n: projectCount }) }}</button>
      </div>
      <button
          type="button"
          class="btn follow-btn"
          :class="{ 'is-following': followed, bump }"
          :aria-pressed="followed"
          @click="onFollow"
          @animationend="bump = false"
        >
          <AppIcon :name="followed ? 'check' : 'user'" size="sm" />
          {{ followed ? t('following') : t('follow') }}
      </button>
    </div>
  </section>
</template>
