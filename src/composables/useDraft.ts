import { reactive, ref, watch, type UnwrapNestedRefs } from 'vue'
import { readStorage, writeStorage } from '../utils/storage'

/**
 * 自动保存的表单草稿。需在模块顶层调用：
 * 内存中的状态在页面内跳转时保留，localStorage 中的副本在刷新后恢复。
 * `persist` 可剔除不能持久化的字段（如 blob: 图片地址）。
 */
export function createDraft<T extends object>(key: string, initial: () => T, persist: (s: T) => Partial<T> = (s) => s) {
  const state = reactive({ ...initial(), ...readStorage<Partial<T>>(key, {}) }) as UnwrapNestedRefs<T>
  const savedAt = ref<Date | null>(null)
  let timer = 0
  let paused = false

  watch(
    state,
    () => {
      if (paused) return
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        writeStorage(key, persist(state as T))
        savedAt.value = new Date()
      }, 400)
    },
    { deep: true },
  )

  function reset() {
    paused = true
    clearTimeout(timer)
    Object.assign(state, initial())
    try {
      localStorage.removeItem(key)
    } catch {
      /* ignore */
    }
    savedAt.value = null
    queueMicrotask(() => (paused = false))
  }

  return { state, savedAt, reset }
}
