import { ALL_TAG, DEFAULT_TAGS, TAG_GROUPS } from '../../data/tags'
import type { RepoInfo } from '../../utils/github'
import type { TagItem } from '../../types'

export type SelectOption = Pick<TagItem, 'id' | 'icon' | 'group' | 'color' | 'keywords'>

/** 文章专属分区：只能由「撰写文章」使用，项目投稿不可选为分区或标签 */
export const ARTICLE_TAG = 'Article'

/** 项目投稿可用的分区 / 标签（不含 All Projects 与 Article） */
export const TAG_OPTIONS: SelectOption[] = DEFAULT_TAGS.filter((t) => t.id !== ALL_TAG && t.id !== ARTICLE_TAG)

/** 清理旧草稿中残留的 Article 分区 / 标签 */
export function stripArticle(f: { category: string; tags: string[] }) {
  if (f.category === ARTICLE_TAG) f.category = ''
  if (f.tags.includes(ARTICLE_TAG)) f.tags = f.tags.filter((x) => x !== ARTICLE_TAG)
}
export const MAX_TAGS = 4
export const TITLE_MAX = 60
export const DESC_MAX = 200

/**
 * 根据仓库 topics 与主语言推荐社区标签：
 * 领域 → 平台 → 语言，组内按 topic 在仓库中的先后排序；第一个结果会被用作分区。
 */
export function suggestTags(repo: RepoInfo): string[] {
  const topics = repo.topics.map((x) => x.toLowerCase())
  const rank = (o: SelectOption) => {
    const at = Math.min(...(o.keywords ?? []).map((k) => (topics.includes(k) ? topics.indexOf(k) : Infinity)))
    return o.group === 'language' && o.id === repo.language ? -1 : at
  }
  return TAG_OPTIONS.map((o) => ({ id: o.id, g: TAG_GROUPS.indexOf(o.group), at: rank(o) }))
    .filter((x) => x.at !== Infinity)
    .sort((a, b) => a.g - b.g || a.at - b.at)
    .map((x) => x.id)
}

/** 由标题生成 URL 友好的短名；无可用 ASCII 字符时按日期命名 */
export function slugify(title: string): string {
  const s = title
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .slice(0, 40)
    .replace(/-$/, '')
  if (s.length >= 3) return s
  const d = new Date()
  return `post-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}
