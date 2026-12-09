import MarkdownIt from 'markdown-it'

export interface TocItem {
  id: string
  text: string
  level: number
}

/**
 * html: false —— 禁止原始 HTML，所有标签会被转义；
 * markdown-it 自带 validateLink，会拦截 javascript: / vbscript: / file: 等危险链接，
 * 因此输出可直接用于 v-html。
 */
const md = new MarkdownIt({ html: false, linkify: true, typographer: false })

md.renderer.rules.link_open = (tokens, idx, options, _env, self) => {
  const token = tokens[idx]
  if (/^https?:\/\//i.test(String(token.attrGet('href') ?? ''))) {
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener noreferrer nofollow')
  }
  return self.renderToken(tokens, idx, options)
}

const renderImage = md.renderer.rules.image!
md.renderer.rules.image = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  token.attrSet('loading', 'lazy')
  token.attrSet('decoding', 'async')
  token.attrSet('referrerpolicy', 'no-referrer')
  return renderImage(tokens, idx, options, env, self)
}

// 表格外包一层，窄屏可横向滚动
md.renderer.rules.table_open = () => '<div class="md-table"><table>\n'
md.renderer.rules.table_close = () => '</table></div>\n'

function slugify(text: string): string {
  const s = text.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-')
  // 加前缀，避免与页面已有 id 冲突（DOM clobbering）
  return `md-${s || 'section'}`
}

/** 渲染 Markdown，同时为标题生成锚点并收集 h2 / h3 目录 */
export function renderMarkdown(src: string): { html: string; toc: TocItem[] } {
  const env = {}
  const tokens = md.parse(src, env)
  const toc: TocItem[] = []
  const used = new Map<string, number>()

  tokens.forEach((token, i) => {
    if (token.type !== 'heading_open') return
    const text = (tokens[i + 1].children ?? [])
      .filter((c) => c.type === 'text' || c.type === 'code_inline')
      .map((c) => c.content)
      .join('')
      .trim()
    let id = slugify(text)
    const n = used.get(id) ?? 0
    used.set(id, n + 1)
    if (n) id += `-${n}`
    token.attrSet('id', id)
    const level = Number(token.tag.slice(1))
    if (level === 2 || level === 3) toc.push({ id, text, level })
  })

  return { html: md.renderer.render(tokens, md.options, env), toc }
}
