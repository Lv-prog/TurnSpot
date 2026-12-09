/** 文章正文按需加载：每篇 Markdown 单独拆包，仅在打开文章时请求 */
const loaders = import.meta.glob<string>('../content/*.md', { query: '?raw', import: 'default' })

export async function loadArticle(slug: string): Promise<string | null> {
  const load = loaders[`../content/${slug}.md`]
  return load ? load() : null
}
