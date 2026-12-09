<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '../AppIcon.vue'
import { useDropdown } from '../../composables/useDropdown'
import { useInbox } from '../../composables/useInbox'
import { useI18n } from '../../i18n'
import type { InboxItem } from '../../types'

/** GitHub 同款 Inbox 按钮：有未读时右上角显示蓝点 */
const { t, formatRelative } = useI18n()
const { items, unread, markRead, markAllRead } = useInbox()
const root = ref<HTMLElement | null>(null)
const menu = useDropdown(root)

const label = computed(() => (unread.value ? `${t('inbox')} · ${t('inboxUnread', { n: unread.value })}` : t('inbox')))

function open(n: InboxItem) {
  markRead(n.id)
  menu.close()
}
</script>

<template>
  <div ref="root" class="menu-wrap">
    <button
      type="button"
      class="btn btn-icon header-inbox"
      :class="{ 'has-unread': unread }"
      :title="label"
      :aria-label="label"
      aria-haspopup="dialog"
      :aria-expanded="menu.open.value"
      @click="menu.toggle"
    >
      <AppIcon name="inbox" />
    </button>
    <Transition name="dropdown">
      <div v-if="menu.open.value" class="dropdown inbox-panel" role="dialog" :aria-label="t('inbox')">
        <div class="inbox-head">
          <strong>{{ t('inbox') }}</strong>
          <button v-if="unread" type="button" class="link-btn" @click="markAllRead">{{ t('inboxMarkAll') }}</button>
        </div>
        <ul v-if="items.length" class="inbox-list">
          <li v-for="n in items" :key="n.id">
            <a :href="n.href" class="inbox-item" :class="{ 'is-unread': !n.read }" @click="open(n)">
              <AppIcon :name="n.submissionKind === 'post' ? 'file-text' : 'repo'" size="sm" class="inbox-icon" />
              <span class="inbox-main">
                <span class="inbox-context">
                  {{ n.submissionKind === 'post' ? t('inboxArticle') : t('inboxProject') }} ·
                  <time :datetime="n.createdAt">{{ formatRelative(n.createdAt) }}</time>
                </span>
                <span class="inbox-title">{{ n.title }}</span>
                <span class="inbox-reason">{{ t('inboxSubmitted') }}</span>
              </span>
              <span v-if="!n.read" class="inbox-dot" :aria-label="t('inboxUnreadOne')" />
            </a>
          </li>
        </ul>
        <div v-else class="inbox-empty">
          <AppIcon name="inbox" />
          <strong>{{ t('inboxEmpty') }}</strong>
          <span>{{ t('inboxEmptySub') }}</span>
        </div>
      </div>
    </Transition>
  </div>
</template>
