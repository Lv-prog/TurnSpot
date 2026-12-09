import { ref } from 'vue'
import { readStorage, writeStorage } from '../utils/storage'

/** Star 状态（本地持久化），首页卡片与文章页共享 */
const starred = ref(new Set<number>(readStorage<number[]>('ts:starred', [])))

function toggleStar(id: number) {
  const next = new Set(starred.value)
  next.has(id) ? next.delete(id) : next.add(id)
  starred.value = next
  writeStorage('ts:starred', [...next])
}

export function useStars() {
  return { starred, toggleStar, isStarred: (id: number) => starred.value.has(id) }
}
