import { createDraft } from '../../composables/useDraft'
import { ARTICLE_TAG } from './shared'

/** blob: 地址（本地上传的封面）无法跨刷新保留，不写入 localStorage */
const dropBlob = <T extends { cover: string }>(s: T): T => ({ ...s, cover: s.cover.startsWith('blob:') ? '' : s.cover })

export const importDraft = createDraft(
  'ts:draft:import',
  () => ({ url: '', title: '', description: '', cover: '', category: '', tags: [] as string[], tagsTouched: false }),
  dropBlob,
)

const markdownDraft = (category: string) => () => ({
  url: '', title: '', body: '', description: '', cover: '', category, tags: [] as string[],
})

/** 项目 · 手动编辑 */
export const articleDraft = createDraft('ts:draft:article', markdownDraft(''), dropBlob)

/** 独立文章：无仓库地址，分区固定为 Article、无标签 */
export const postDraft = createDraft('ts:draft:post', markdownDraft(ARTICLE_TAG), dropBlob)
