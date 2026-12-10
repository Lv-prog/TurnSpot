const PLATFORMS: [RegExp, string][] = [
  [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)(x|twitter)\.com$/, 'X'],
  [/(^|\.)weibo\.com$/, '微博'],
  [/(^|\.)bilibili\.com$/, 'Bilibili'],
  [/(^|\.)zhihu\.com$/, '知乎'],
  [/(^|\.)juejin\.cn$/, '掘金'],
  [/(^|\.)linkedin\.com$/, 'LinkedIn'],
  [/(^|\.)youtube\.com$/, 'YouTube'],
  [/(^|\.)mastodon\.social$/, 'Mastodon'],
]

/** 补全协议；无法解析为 http(s) 链接时返回 null */
export function normalizeUrl(raw: string): string | null {
  const v = raw.trim()
  if (!v) return ''
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(v) ? v : `https://${v}`)
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) return null
    return url.href
  } catch {
    return null
  }
}

export const shortUrl = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')

/** 识别常见社交平台：`GitHub · name`，否则返回简短链接 */
export function socialLabel(url: string): string {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, '')
    const platform = PLATFORMS.find(([re]) => re.test(host))?.[1]
    const user = u.pathname.split('/').filter(Boolean)[0]
    if (platform) return user ? `${platform} · ${decodeURIComponent(user).replace(/^@/, '')}` : platform
  } catch {
    /* ignore */
  }
  return shortUrl(url)
}

export function platformOf(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    return PLATFORMS.find(([re]) => re.test(host))?.[1] ?? ''
  } catch {
    return ''
  }
}
