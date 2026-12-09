import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/** 点击外部 / Esc 自动关闭的下拉状态 */
export function useDropdown(root: Ref<HTMLElement | null>) {
  const open = ref(false)

  const onPointer = (e: PointerEvent) => {
    if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') open.value = false
  }

  onMounted(() => {
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointer)
    document.removeEventListener('keydown', onKey)
  })

  return { open, toggle: () => (open.value = !open.value), close: () => (open.value = false) }
}
