import { onBeforeUnmount, onMounted } from 'vue'

/** 存在无法随草稿保存的内容（如本地图片）时，关闭 / 刷新页面前提示 */
export function useLeaveGuard(shouldWarn: () => boolean) {
  const onBeforeUnload = (e: BeforeUnloadEvent) => {
    if (!shouldWarn()) return
    e.preventDefault()
    e.returnValue = ''
  }
  onMounted(() => window.addEventListener('beforeunload', onBeforeUnload))
  onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload))
}
