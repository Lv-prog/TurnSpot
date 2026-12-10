import { readonly, ref } from 'vue'
import { readStorage, writeStorage } from '../utils/storage'

/** 关注的作者（本地持久化） */
const following = ref(new Set<string>(readStorage<string[]>('ts:following', [])))

function toggleFollow(handle: string) {
  const next = new Set(following.value)
  next.has(handle) ? next.delete(handle) : next.add(handle)
  following.value = next
  writeStorage('ts:following', [...next])
}

export function useFollows() {
  return { following: readonly(following), isFollowing: (handle: string) => following.value.has(handle), toggleFollow }
}
