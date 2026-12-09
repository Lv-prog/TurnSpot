import { readonly, ref } from 'vue'

/** 极简 hash 路由：`#/` 首页，`#/p/:id` 详情页，`#/new/project|article` 新建。无需引入路由库，且兼容 base: './' 的静态部署 */
export type NewKind = 'project' | 'article'
export type Route = { name: 'home' } | { name: 'project'; id: number } | { name: 'new'; kind: NewKind }

function parse(hash: string): Route {
  // `#/submit` 为旧地址，保留兼容
  if (/^#\/submit\/?$/.test(hash)) return { name: 'new', kind: 'project' }
  const n = /^#\/new\/(project|article)\/?$/.exec(hash)
  if (n) return { name: 'new', kind: n[1] as NewKind }
  const m = /^#\/p\/(\d+)\/?$/.exec(hash)
  return m ? { name: 'project', id: Number(m[1]) } : { name: 'home' }
}

const route = ref<Route>(parse(location.hash))
window.addEventListener('hashchange', () => (route.value = parse(location.hash)))
// 由应用自行管理滚动位置（返回首页时恢复列表位置）
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

export const projectHref = (id: number) => `#/p/${id}`
export const HOME_HREF = '#/'
export const newHref = (kind: NewKind) => `#/new/${kind}`

export function useRoute() {
  return {
    route: readonly(route),
    navigate: (hash: string) => {
      if (location.hash !== hash) location.hash = hash
    },
  }
}
