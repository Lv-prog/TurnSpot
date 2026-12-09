<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '../AppIcon.vue'
import { useDropdown } from '../../composables/useDropdown'
import { newHref } from '../../composables/useRoute'
import { useI18n } from '../../i18n'

/** GitHub 同款 “Create new” 下拉按钮（+ ▾） */
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const menu = useDropdown(root)
</script>

<template>
  <div ref="root" class="menu-wrap">
    <button
      type="button"
      class="btn header-create"
      :title="t('createNew')"
      :aria-label="t('createNew')"
      aria-haspopup="menu"
      :aria-expanded="menu.open.value"
      @click="menu.toggle"
    >
      <AppIcon name="plus" />
      <AppIcon name="chevron-down" size="sm" class="header-create-caret" />
    </button>
    <Transition name="dropdown">
      <div v-if="menu.open.value" class="dropdown dropdown-create" role="menu" :aria-label="t('createNew')">
        <a :href="newHref('project')" role="menuitem" class="dropdown-item" @click="menu.close()">
          <AppIcon name="repo" size="sm" class="muted" />{{ t('newProject') }}
        </a>
        <a :href="newHref('article')" role="menuitem" class="dropdown-item" @click="menu.close()">
          <AppIcon name="file-text" size="sm" class="muted" />{{ t('newArticle') }}
        </a>
      </div>
    </Transition>
  </div>
</template>
