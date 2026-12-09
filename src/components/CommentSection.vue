<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'
import UserAvatar from './UserAvatar.vue'
import { seedComments } from '../data/comments'
import { useI18n } from '../i18n'
import { readStorage, writeStorage } from '../utils/storage'
import type { CommentItem } from '../types'

const props = defineProps<{ projectId: number; currentUser: string }>()
const emit = defineEmits<{ count: [n: number] }>()

const { t, formatRelative } = useI18n()

const MAX = 1000
const storeKey = `ts:comments:${props.projectId}`
const seeds = seedComments(props.projectId)
const mine = ref<CommentItem[]>(readStorage<CommentItem[]>(storeKey, []))
const liked = ref(new Set<string>(readStorage<string[]>('ts:comment-likes', [])))

const all = computed(() => [...seeds, ...mine.value].sort((a, b) => a.createdAt.localeCompare(b.createdAt)))
watch(() => all.value.length, (n) => emit('count', n), { immediate: true })

const draft = ref('')
const remaining = computed(() => MAX - draft.value.length)
const canSubmit = computed(() => draft.value.trim().length > 0 && remaining.value >= 0)
const modKey = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'

const newId = () => (crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`)

function persist() {
  writeStorage(storeKey, mine.value)
}

function submit() {
  if (!canSubmit.value) return
  mine.value = [
    ...mine.value,
    { id: newId(), author: props.currentUser, body: draft.value.trim(), createdAt: new Date().toISOString(), likes: 0 },
  ]
  draft.value = ''
  persist()
}

function remove(id: string) {
  mine.value = mine.value.filter((c) => c.id !== id)
  persist()
}

function toggleLike(id: string) {
  const next = new Set(liked.value)
  next.has(id) ? next.delete(id) : next.add(id)
  liked.value = next
  writeStorage('ts:comment-likes', [...next])
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
    e.preventDefault()
    submit()
  }
}
</script>

<template>
  <div class="comments-body">
    <form class="comment-composer" @submit.prevent="submit">
      <UserAvatar :handle="currentUser" :size="32" />
      <div class="composer-main">
        <textarea
          v-model="draft"
          class="composer-input"
          rows="3"
          :maxlength="MAX"
          :placeholder="t('commentPlaceholder')"
          :aria-label="t('commentPlaceholder')"
          @keydown="onKeydown"
        />
        <div class="composer-foot">
          <span class="muted mono">{{ t('commentHint', { mod: modKey }) }}</span>
          <span class="composer-actions">
            <span class="mono" :class="remaining < 50 ? 'text-danger' : 'muted'">{{ remaining }}</span>
            <button type="submit" class="btn btn-primary" :disabled="!canSubmit">{{ t('commentSubmit') }}</button>
          </span>
        </div>
      </div>
    </form>

    <TransitionGroup tag="ol" name="comment" class="comment-list">
      <li v-for="c in all" :key="c.id" class="comment">
        <UserAvatar :handle="c.author" :size="32" />
        <div class="comment-main">
          <div class="comment-head">
            <strong>@{{ c.author }}</strong>
            <span v-if="c.author === currentUser" class="label">{{ t('you') }}</span>
            <time class="muted" :datetime="c.createdAt" :title="new Date(c.createdAt).toLocaleString()">{{ formatRelative(c.createdAt) }}</time>
          </div>
          <p class="comment-text">{{ c.body }}</p>
          <div class="comment-actions">
            <button
              type="button"
              class="comment-act"
              :class="{ 'is-liked': liked.has(c.id) }"
              :aria-pressed="liked.has(c.id)"
              :aria-label="t('like')"
              @click="toggleLike(c.id)"
            >
              <AppIcon name="heart" size="sm" />
              <span class="mono">{{ c.likes + (liked.has(c.id) ? 1 : 0) }}</span>
            </button>
            <button v-if="c.author === currentUser" type="button" class="comment-act danger" @click="remove(c.id)">
              <AppIcon name="trash" size="sm" />{{ t('deleteComment') }}
            </button>
          </div>
        </div>
      </li>
    </TransitionGroup>
    <p v-if="!all.length" class="comment-empty muted">{{ t('commentEmpty') }}</p>
  </div>
</template>
