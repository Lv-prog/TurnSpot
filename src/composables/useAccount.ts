import { computed, readonly, ref } from 'vue'
import { getAuthor } from '../data/authors'
import { api } from '../utils/api'
import type { Author } from '../types'

/** 当前登录用户（含私有字段） */
export interface Me {
  handle: string
  name: string
  bio: string
  email: string
  showEmail: boolean
  website: string
  socials: string[]
  location: string
  avatarUrl: string | null
  readme: string
  githubLogin: string
  interests: string[]
  createdAt: number
}

export type PublicUser = Omit<Me, 'showEmail' | 'interests'>

export type ProfilePatch = Partial<Pick<Me, 'name' | 'bio' | 'email' | 'showEmail' | 'website' | 'socials' | 'location' | 'readme'>>

export type HandleStatus = { available: true } | { available: false; reason: 'empty' | 'length' | 'format' | 'reserved' | 'taken' }

/** 注销时保留的设备偏好 */
const DEVICE_KEYS = new Set(['ts:theme', 'ts:lang'])

const me = ref<Me | null>(null)
/** 已向服务端确认过登录状态 */
const ready = ref(false)
let pending: Promise<void> | null = null

function refresh(): Promise<void> {
  pending ??= api<{ user: Me | null }>('GET', '/api/me')
    .then((r) => void (me.value = r.user))
    .catch(() => void (me.value = null))
    .finally(() => {
      ready.value = true
      pending = null
    })
  return pending
}
void refresh()

export function toAuthor(u: PublicUser & { showEmail?: boolean }): Author {
  return {
    handle: u.handle,
    name: u.name || u.handle,
    bio: u.bio,
    followers: 0,
    following: [],
    location: u.location || undefined,
    website: u.website || undefined,
    socials: u.socials,
    email: (u.showEmail ?? true) && u.email ? u.email : undefined,
    avatarUrl: u.avatarUrl,
  }
}

async function saveProfile(patch: ProfilePatch) {
  me.value = (await api<{ user: Me }>('PATCH', '/api/me/profile', { json: patch })).user
}

async function uploadAvatar(file: Blob) {
  const form = new FormData()
  form.append('file', file, 'avatar')
  const { avatarUrl } = await api<{ avatarUrl: string }>('POST', '/api/me/avatar', { form })
  if (me.value) me.value = { ...me.value, avatarUrl }
}

async function removeAvatar() {
  await api('DELETE', '/api/me/avatar')
  if (me.value) me.value = { ...me.value, avatarUrl: null }
}

async function saveInterests(tags: string[]) {
  const { interests } = await api<{ interests: string[] }>('PUT', '/api/me/interests', { json: { tags } })
  if (me.value) me.value = { ...me.value, interests }
}

const checkHandle = (handle: string) => api<HandleStatus>('GET', `/api/handles/${encodeURIComponent(handle)}`)

async function renameAccount(handle: string) {
  me.value = (await api<{ user: Me }>('PATCH', '/api/me/handle', { json: { handle } })).user
}

function clearLocalData() {
  try {
    const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
    for (const key of keys) if (key?.startsWith('ts:') && !DEVICE_KEYS.has(key)) localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

/** 注销：服务端删除账号后清空本地数据，回到首页 */
async function deleteAccount(handle: string, phrase: string) {
  await api('DELETE', '/api/me', { json: { handle, phrase } })
  clearLocalData()
  location.hash = '#/'
  location.reload()
}

async function logout() {
  await api('POST', '/api/auth/logout').catch(() => {})
  me.value = null
}

const self = computed(() => (me.value ? toAuthor(me.value) : null))

export function useAccount() {
  return {
    me: readonly(me),
    ready: readonly(ready),
    id: computed(() => me.value?.handle ?? ''),
    self,
    /** 当前用户返回真实资料，其余为演示作者 */
    authorOf: (handle: string) => (self.value && handle === self.value.handle ? self.value : getAuthor(handle)),
    refresh,
    saveProfile,
    uploadAvatar,
    removeAvatar,
    saveInterests,
    checkHandle,
    renameAccount,
    deleteAccount,
    logout,
  }
}
