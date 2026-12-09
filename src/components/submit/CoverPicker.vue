<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import AppIcon from '../AppIcon.vue'
import { useDropdown } from '../../composables/useDropdown'
import { MAX_IMAGE_MB } from '../../composables/useLocalImages'
import { useI18n } from '../../i18n'

/**
 * 封面选择：v-model 为自定义图片地址（http(s) 或本地 blob:），空字符串表示使用默认封面。
 * 默认封面由父组件通过 `#default-cover` 插槽或 `defaultSrc` 提供。
 */
const props = defineProps<{ defaultSrc?: string; compact?: boolean }>()
const model = defineModel<string>({ required: true })

const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
const menu = useDropdown(root)
const fileEl = ref<HTMLInputElement | null>(null)
const linkEl = ref<HTMLInputElement | null>(null)
const linkMode = ref(false)
const link = ref('')
const error = ref('')
const checking = ref(false)
const dragging = ref(false)
const defaultFailed = ref(false)

watch(() => props.defaultSrc, () => (defaultFailed.value = false))
watch(menu.open, (open) => {
  if (!open) linkMode.value = false
})

function setCover(url: string) {
  if (model.value.startsWith('blob:') && model.value !== url) URL.revokeObjectURL(model.value)
  model.value = url
  error.value = ''
}

function useFile(file: File | undefined) {
  if (!file) return
  if (!file.type.startsWith('image/')) return void (error.value = t('subErrImageType'))
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return void (error.value = t('subErrImageSize', { n: MAX_IMAGE_MB }))
  setCover(URL.createObjectURL(file))
  menu.close()
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  useFile(input.files?.[0])
  input.value = ''
}

function pickFile() {
  menu.close()
  fileEl.value?.click()
}

function startLink() {
  linkMode.value = true
  link.value = model.value.startsWith('http') ? model.value : ''
  nextTick(() => linkEl.value?.focus())
}

/** 先试加载，确认是可显示的图片再采用 */
function applyLink() {
  const url = link.value.trim()
  if (!/^https?:\/\/\S+$/i.test(url)) return void (error.value = t('subErrImageUrl'))
  checking.value = true
  const img = new Image()
  img.referrerPolicy = 'no-referrer'
  img.onload = () => {
    checking.value = false
    setCover(url)
    menu.close()
  }
  img.onerror = () => {
    checking.value = false
    error.value = t('subErrImageLoad')
  }
  img.src = url
}

function reset() {
  setCover('')
  menu.close()
}

function onDrop(e: DragEvent) {
  dragging.value = false
  useFile(e.dataTransfer?.files[0])
}
</script>

<template>
  <div class="cover-picker" :class="{ 'is-compact': compact }">
    <div
      class="cover-frame"
      :class="{ 'is-dragging': dragging }"
      @dragover.prevent="dragging = true"
      @dragleave="dragging = false"
      @drop.prevent="onDrop"
    >
      <img v-if="model" :src="model" alt="" referrerpolicy="no-referrer" />
      <img
        v-else-if="defaultSrc && !defaultFailed"
        :src="defaultSrc"
        alt=""
        referrerpolicy="no-referrer"
        loading="lazy"
        @error="defaultFailed = true"
      />
      <slot v-else name="default-cover" />
      <span class="cover-badge">{{ model ? t('subCoverCustom') : t('subCoverDefault') }}</span>
      <span v-if="dragging" class="cover-drop">{{ t('subCoverDrop') }}</span>
    </div>

    <div ref="root" class="menu-wrap">
      <button type="button" class="btn btn-sm" aria-haspopup="menu" :aria-expanded="menu.open.value" @click="menu.toggle">
        <AppIcon name="image" size="sm" />{{ t('subCoverChange') }}<AppIcon name="chevron-down" size="sm" class="muted" />
      </button>
      <Transition name="dropdown">
        <div v-if="menu.open.value" class="dropdown cover-menu" role="menu">
          <template v-if="!linkMode">
            <button type="button" role="menuitem" class="dropdown-item" @click="pickFile">
              <AppIcon name="upload" size="sm" class="muted" />{{ t('subCoverUpload') }}
            </button>
            <button type="button" role="menuitem" class="dropdown-item" @click="startLink">
              <AppIcon name="link-2" size="sm" class="muted" />{{ t('subCoverLink') }}
            </button>
            <template v-if="model">
              <div class="dropdown-divider" />
              <button type="button" role="menuitem" class="dropdown-item danger" @click="reset">
                <AppIcon name="refresh-cw" size="sm" />{{ t('subCoverReset') }}
              </button>
            </template>
          </template>
          <div v-else class="cover-link-form">
            <input
              ref="linkEl"
              v-model="link"
              type="url"
              class="input input-sm"
              placeholder="https://"
              :aria-label="t('subCoverLink')"
              @input="error = ''"
              @keydown.enter.prevent="applyLink"
            />
            <button type="button" class="btn btn-sm" :disabled="checking" @click="applyLink">
              <AppIcon v-if="checking" name="loader" size="sm" class="spin" />{{ t('subCoverApply') }}
            </button>
          </div>
        </div>
      </Transition>
    </div>
    <input ref="fileEl" type="file" accept="image/*" hidden @change="onFileChange" />
    <p v-if="error" class="field-error" role="alert"><AppIcon name="alert" size="sm" />{{ error }}</p>
  </div>
</template>
