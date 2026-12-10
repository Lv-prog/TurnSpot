<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import AppIcon from '../AppIcon.vue'
import { useAccount } from '../../composables/useAccount'
import { userHref } from '../../composables/useRoute'
import { useI18n, type MessageKey } from '../../i18n'
import { apiMessage } from '../../utils/apiMessage'
import { DELETE_PHRASE, HANDLE_MAX, checkHandleFormat } from '../../../shared/rules'

const emit = defineEmits<{ flash: [message: string] }>()

const { t } = useI18n()
const { id, me, checkHandle, renameAccount, deleteAccount } = useAccount()

// ---------- 修改 ID：本地校验格式，再防抖查询服务端是否被占用 ----------
const newId = ref('')
type Check = { state: 'idle' | 'checking' | 'ok' | 'error'; message: string }
const check = ref<Check>({ state: 'idle', message: '' })
let timer = 0
let seq = 0
watch(newId, (value) => {
  window.clearTimeout(timer)
  const v = value.trim()
  const seqId = ++seq
  if (!v) return void (check.value = { state: 'idle', message: '' })
  if (v === id.value) return void (check.value = { state: 'error', message: t('idErr_same') })
  const problem = checkHandleFormat(v)
  if (problem) return void (check.value = { state: 'error', message: t(`idErr_${problem}` as MessageKey) })
  check.value = { state: 'checking', message: t('idChecking') }
  timer = window.setTimeout(async () => {
    try {
      const r = await checkHandle(v)
      if (seqId !== seq) return
      check.value = r.available
        ? { state: 'ok', message: t('idAvailable', { id: v }) }
        : { state: 'error', message: t(`idErr_${r.reason}` as MessageKey) }
    } catch (e) {
      if (seqId === seq) check.value = { state: 'error', message: apiMessage(e, t) }
    }
  }, 350)
})

const renameDlg = ref<HTMLDialogElement | null>(null)
const renaming = ref(false)
function openRename() {
  if (check.value.state === 'ok') renameDlg.value?.showModal()
}
async function confirmRename() {
  const next = newId.value.trim()
  renaming.value = true
  try {
    await renameAccount(next)
    renameDlg.value?.close()
    newId.value = ''
    emit('flash', t('idChanged', { id: next }))
  } catch (e) {
    renameDlg.value?.close()
    check.value = { state: 'error', message: apiMessage(e, t) }
  } finally {
    renaming.value = false
  }
}

// ---------- 注销 ----------
const deleteDlg = ref<HTMLDialogElement | null>(null)
const deleteIdEl = ref<HTMLInputElement | null>(null)
const confirmId = ref('')
const confirmPhrase = ref('')
const deleting = ref(false)
const deleteError = ref('')
const canDelete = computed(() => confirmId.value.trim() === id.value && confirmPhrase.value.trim() === DELETE_PHRASE)

function openDelete() {
  confirmId.value = ''
  confirmPhrase.value = ''
  deleteError.value = ''
  deleteDlg.value?.showModal()
  nextTick(() => deleteIdEl.value?.focus())
}
async function confirmDelete() {
  if (!canDelete.value || deleting.value) return
  deleting.value = true
  deleteError.value = ''
  try {
    await deleteAccount(confirmId.value.trim(), confirmPhrase.value.trim())
  } catch (e) {
    deleteError.value = apiMessage(e, t)
    deleting.value = false
  }
}

/** 点击遮罩关闭 */
function onBackdrop(e: MouseEvent) {
  const dlg = e.currentTarget as HTMLDialogElement
  if (e.target === dlg) dlg.close()
}
</script>

<template>
  <section class="settings-section">
    <h3 class="settings-subhead">{{ t('changeId') }}</h3>
    <p class="note">{{ t('changeIdNote') }}</p>
    <form class="id-form" novalidate @submit.prevent="openRename">
      <div class="form-group" :class="{ 'has-error': check.state === 'error' }">
        <label class="form-label" for="acc-id">{{ t('newId') }}</label>
        <div class="id-row">
          <input
            id="acc-id"
            v-model="newId"
            class="input mono"
            :placeholder="id"
            :maxlength="HANDLE_MAX"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            :aria-invalid="check.state === 'error'"
            aria-describedby="acc-id-msg"
          />
          <button type="submit" class="btn" :disabled="check.state !== 'ok'">{{ t('changeIdBtn') }}</button>
        </div>
        <p v-if="check.state === 'error'" id="acc-id-msg" class="field-error" role="alert"><AppIcon name="alert" size="sm" />{{ check.message }}</p>
        <p v-else-if="check.state === 'ok'" id="acc-id-msg" class="note text-success"><AppIcon name="check" size="sm" />{{ check.message }}</p>
        <p v-else-if="check.state === 'checking'" id="acc-id-msg" class="note">{{ check.message }}</p>
      </div>
    </form>
  </section>

  <section class="settings-section">
    <h3 class="settings-subhead">{{ t('linkedGithub') }}</h3>
    <div class="linked-row">
      <AppIcon name="repo" size="sm" class="muted" />
      <a :href="`https://github.com/${me?.githubLogin}`" target="_blank" rel="noopener noreferrer" class="mono">github.com/{{ me?.githubLogin }}</a>
    </div>
    <p class="note">{{ t('linkedGithubNote') }}</p>
  </section>

  <section class="settings-section">
    <h3 class="settings-subhead text-danger">{{ t('dangerZone') }}</h3>
    <div class="danger-box">
      <div class="danger-row">
        <div class="danger-text">
          <strong>{{ t('deleteAccount') }}</strong>
          <p class="note">{{ t('deleteAccountNote') }}</p>
        </div>
        <button type="button" class="btn btn-danger-outline" @click="openDelete">{{ t('deleteAccount') }}</button>
      </div>
    </div>
  </section>

  <dialog ref="renameDlg" class="ts-dialog" aria-labelledby="rename-title" @click="onBackdrop">
    <header class="ts-dialog-head">
      <h2 id="rename-title">{{ t('renameTitle') }}</h2>
      <button type="button" class="ts-dialog-close" :aria-label="t('close')" @click="renameDlg?.close()"><AppIcon name="x" size="sm" /></button>
    </header>
    <div class="ts-dialog-body">
      <ul class="dialog-list">
        <li>{{ t('renameWarn1', { url: userHref(id) }) }}</li>
        <li>{{ t('renameWarn2') }}</li>
        <li>{{ t('renameWarn3') }}</li>
      </ul>
    </div>
    <footer class="ts-dialog-foot">
      <button type="button" class="btn" @click="renameDlg?.close()">{{ t('cancel') }}</button>
      <button type="button" class="btn btn-danger" :disabled="renaming" @click="confirmRename">
        <AppIcon v-if="renaming" name="loader" size="sm" class="spin" />{{ t('renameConfirm') }}
      </button>
    </footer>
  </dialog>

  <dialog ref="deleteDlg" class="ts-dialog" aria-labelledby="delete-title" @click="onBackdrop">
    <header class="ts-dialog-head">
      <h2 id="delete-title">{{ t('deleteTitle') }}</h2>
      <button type="button" class="ts-dialog-close" :aria-label="t('close')" @click="deleteDlg?.close()"><AppIcon name="x" size="sm" /></button>
    </header>
    <div class="flash flash-danger dialog-flash"><AppIcon name="alert" size="sm" />{{ t('deleteWarn') }}</div>
    <form class="ts-dialog-body" novalidate @submit.prevent="confirmDelete">
      <div class="form-group">
        <label class="form-label" for="del-id">{{ t('deleteTypeId') }} <strong class="mono">{{ id }}</strong></label>
        <input id="del-id" ref="deleteIdEl" v-model="confirmId" class="input" autocomplete="off" autocapitalize="off" spellcheck="false" />
      </div>
      <div class="form-group">
        <label class="form-label" for="del-phrase">{{ t('deleteTypePhrase') }} <strong class="mono">{{ DELETE_PHRASE }}</strong></label>
        <input id="del-phrase" v-model="confirmPhrase" class="input" autocomplete="off" autocapitalize="off" spellcheck="false" />
      </div>
      <p v-if="deleteError" class="field-error" role="alert"><AppIcon name="alert" size="sm" />{{ deleteError }}</p>
      <button type="submit" class="btn btn-danger btn-block" :disabled="!canDelete || deleting">
        <AppIcon v-if="deleting" name="loader" size="sm" class="spin" />{{ t('deleteConfirm') }}
      </button>
    </form>
  </dialog>
</template>
