import { ref } from 'vue'
import { readStorage, writeStorage } from '../utils/storage'
import type { Submission } from '../types'
import { dropForSubmission, notifySubmitted } from './useInbox'

/** 我的投稿（纯前端：保存在 localStorage） */
const KEY = 'ts:submissions'
const list = ref<Submission[]>(readStorage<Submission[]>(KEY, []))
const save = () => writeStorage(KEY, list.value)

export function useSubmissions() {
  return {
    submissions: list,
    add(s: Submission) {
      list.value = [s, ...list.value]
      save()
      notifySubmitted(s)
    },
    remove(id: string) {
      list.value = list.value.filter((s) => s.id !== id)
      save()
      dropForSubmission(id)
    },
    hasRepo(owner: string, name: string) {
      const key = `${owner}/${name}`.toLowerCase()
      return list.value.some((s) => s.kind === 'repo' && `${s.owner}/${s.name}`.toLowerCase() === key)
    },
  }
}

export const newId = () =>
  crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
