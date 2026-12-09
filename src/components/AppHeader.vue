<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import FlagIcon from './FlagIcon.vue'
import { LANGS, useI18n } from '../i18n'
import { useTheme } from '../composables/useTheme'
import { useDropdown } from '../composables/useDropdown'
import CreateMenu from './header/CreateMenu.vue'
import InboxMenu from './header/InboxMenu.vue'
import { HOME_HREF } from '../composables/useRoute'
import { ACCOUNT } from '../config'
import type { IconName, Lang, ThemeMode } from '../types'

defineProps<{ query: string }>()
defineEmits<{ openSearch: [] }>()

const { lang, t } = useI18n()
const { mode, cycle } = useTheme()

const langRoot = ref<HTMLElement | null>(null)
const userRoot = ref<HTMLElement | null>(null)
const langMenu = useDropdown(langRoot)
const userMenu = useDropdown(userRoot)

const themeIcon: Record<ThemeMode, IconName> = { system: 'monitor', light: 'sun', dark: 'moon' }
const themeTitle = computed(() =>
  t(mode.value === 'system' ? 'themeSystem' : mode.value === 'light' ? 'themeLight' : 'themeDark'),
)
// 切换主题时让图标重新挂载以播放旋入动画
const themeAnimKey = ref(0)
function onThemeClick() {
  cycle()
  themeAnimKey.value++
}

function pickLang(code: Lang) {
  lang.value = code
  langMenu.close()
}
function toggleLang() {
  userMenu.close()
  langMenu.toggle()
}
function toggleUser() {
  langMenu.close()
  userMenu.toggle()
}
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <a :href="HOME_HREF" class="brand">
        <svg class="brand-logo" viewBox="0 0 40 40" aria-hidden="true">
          <rect class="logo-bg" x="0.5" y="0.5" width="39" height="39" rx="8.5" stroke-width="1" />
          <rect class="logo-outline" x="6" y="7" width="12" height="6" rx="3" fill="none" stroke-width="1.4" />
          <rect class="logo-fill" x="6" y="17" width="21" height="6" rx="3" />
          <rect class="logo-fill" x="6" y="27" width="28" height="6" rx="3" />
        </svg>
        <span class="brand-text">
          <span class="brand-name">TurnSpot</span>
          <Transition name="fade" mode="out-in">
            <span :key="lang" class="brand-sub">{{ t('brandSub') }}</span>
          </Transition>
        </span>
      </a>

      <div class="header-actions">
        <button type="button" class="search-trigger" :class="{ 'has-query': query }" @click="$emit('openSearch')">
          <span class="search-trigger-label">
            <AppIcon name="search" />
            <span class="truncate search-trigger-text">{{ query || t('searchPlaceholder') }}</span>
          </span>
          <kbd class="kbd">/</kbd>
        </button>

        <div ref="langRoot" class="menu-wrap">
          <button
            type="button"
            class="btn"
            :title="t('switchLang')"
            aria-haspopup="menu"
            :aria-expanded="langMenu.open.value"
            @click="toggleLang"
          >
            <FlagIcon :lang="lang" />
            <span class="mono">{{ lang.toUpperCase() }}</span>
            <AppIcon name="chevron-down" size="sm" class="muted" />
          </button>
          <Transition name="dropdown">
            <div v-if="langMenu.open.value" class="dropdown" role="menu">
              <button
                v-for="l in LANGS"
                :key="l.code"
                type="button"
                role="menuitemradio"
                class="dropdown-item"
                :aria-checked="l.code === lang"
                @click="pickLang(l.code)"
              >
                <span class="grow"><FlagIcon :lang="l.code" />{{ l.label }}</span>
                <AppIcon name="check" size="sm" class="check" />
              </button>
            </div>
          </Transition>
        </div>

        <button type="button" class="btn btn-icon" :title="themeTitle" :aria-label="themeTitle" @click="onThemeClick">
          <AppIcon :key="themeAnimKey" :name="themeIcon[mode]" :class="{ 'icon-pop': themeAnimKey > 0 }" />
        </button>

        <CreateMenu />
        <InboxMenu />

        <div ref="userRoot" class="menu-wrap">
          <button
            type="button"
            class="avatar"
            aria-haspopup="menu"
            :aria-expanded="userMenu.open.value"
            :aria-label="ACCOUNT.login"
            @click="toggleUser"
          >
            {{ ACCOUNT.login.slice(0, 2).toUpperCase() }}
          </button>
          <Transition name="dropdown">
            <div v-if="userMenu.open.value" class="dropdown dropdown-user" role="menu">
              <div class="dropdown-head">
                <strong>{{ ACCOUNT.login }}</strong>
                <span class="mono muted">Queue #04 · Active</span>
              </div>
              <a href="#" role="menuitem" class="dropdown-item"><AppIcon name="user" size="sm" class="muted" />{{ t('profile') }}</a>
              <a href="#" role="menuitem" class="dropdown-item"><AppIcon name="repo" size="sm" class="muted" />{{ t('myProjects') }}</a>
              <a href="#" role="menuitem" class="dropdown-item"><AppIcon name="settings" size="sm" class="muted" />{{ t('settings') }}</a>
              <div class="dropdown-divider" />
              <a href="#" role="menuitem" class="dropdown-item danger"><AppIcon name="log-out" size="sm" />{{ t('logout') }}</a>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </header>
</template>
