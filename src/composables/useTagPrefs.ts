import { ref, watch } from 'vue'
import { DEFAULT_TAGS } from '../data/tags'
import type { TagItem } from '../types'
import { readStorage, writeStorage } from '../utils/storage'

const KEY = 'ts:tags'
const clone = () => DEFAULT_TAGS.map((t) => ({ ...t }))

/** 读取用户保存的顺序与开关；与默认标签库合并，容忍新增 / 删除的标签 */
function load(): TagItem[] {
  const saved = readStorage<{ id: string; enabled: boolean }[] | null>(KEY, null)
  if (!Array.isArray(saved)) return clone()
  const byId = new Map(DEFAULT_TAGS.map((t) => [t.id, t]))
  const result: TagItem[] = []
  for (const s of saved) {
    const base = byId.get(s?.id)
    if (!base) continue
    result.push({ ...base, enabled: base.locked ? true : Boolean(s.enabled) })
    byId.delete(s.id)
  }
  result.push(...[...byId.values()].map((t) => ({ ...t })))
  // 锁定项（All Projects）始终置顶
  result.sort((a, b) => Number(Boolean(b.locked)) - Number(Boolean(a.locked)))
  return result
}

const tags = ref<TagItem[]>(load())
watch(tags, (v) => writeStorage(KEY, v.map(({ id, enabled }) => ({ id, enabled }))), { deep: true })

/** 注册时选择的兴趣标签：只在首页侧栏显示这些（保持原有顺序） */
export function applyInterests(ids: string[]) {
  if (!ids.length) return
  const picked = new Set(ids)
  tags.value = tags.value.map((t) => ({ ...t, enabled: t.locked || picked.has(t.id) }))
}

export function useTagPrefs() {
  function move(idx: number, dir: -1 | 1) {
    const to = idx + dir
    if (to < 1 || to >= tags.value.length || tags.value[idx].locked) return
    const list = tags.value
    ;[list[idx], list[to]] = [list[to], list[idx]]
  }

  function toggle(idx: number, on: boolean) {
    const tag = tags.value[idx]
    if (tag && !tag.locked) tag.enabled = on
  }

  function reset() {
    tags.value = clone()
  }

  return { tags, move, toggle, reset }
}
