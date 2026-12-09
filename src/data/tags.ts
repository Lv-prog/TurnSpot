import type { TagGroup, TagItem } from '../types'

export const ALL_TAG = 'All Projects'

export const TAG_GROUPS: TagGroup[] = ['topic', 'platform', 'language', 'content']

type Def = Omit<TagItem, 'enabled' | 'group'> & { enabled?: boolean }
const group = (g: TagGroup, defs: Def[]): TagItem[] => defs.map((d) => ({ enabled: false, ...d, group: g }))

/**
 * 社区标签库。分区与标签共用同一套体系。
 * `keywords`：GitHub topics 与搜索别名（小写），用于导入时自动匹配，以及选择面板中的筛选。
 * 新增标签默认不显示在首页侧栏，用户可在「自定义标签」中开启。
 */
export const DEFAULT_TAGS: readonly TagItem[] = [
  { id: ALL_TAG, icon: 'layout-grid', enabled: true, locked: true, group: 'topic' },

  ...group('topic', [
    { id: 'Tools', icon: 'wrench', enabled: true, keywords: ['tool', 'tools', 'utility', 'utilities', 'developer-tools', 'devtools', '工具'] },
    { id: 'AI', icon: 'cpu', enabled: true, keywords: ['ai', 'llm', 'llms', 'machine-learning', 'deep-learning', 'ml', 'gpt', 'nlp', 'artificial-intelligence', 'rag', 'agent', 'agents', '人工智能'] },
    { id: 'Game', icon: 'gamepad-2', enabled: true, keywords: ['game', 'games', 'gamedev', 'game-development', 'roguelike', 'game-engine', 'godot', 'unity', '游戏'] },
    { id: 'Design', icon: 'pen-tool', enabled: true, keywords: ['design', 'ui', 'ux', 'design-system', 'figma', '设计'] },
    { id: 'Productivity', icon: 'zap', keywords: ['productivity', 'notes', 'note-taking', 'pkm', 'knowledge-base', 'todo', 'obsidian', '效率'] },
    { id: 'Frontend', icon: 'globe', keywords: ['frontend', 'front-end', 'react', 'vue', 'svelte', 'angular', 'css', 'nextjs', 'nuxt', '前端'] },
    { id: 'Backend', icon: 'server', keywords: ['backend', 'back-end', 'server', 'microservices', 'rest', 'graphql', '后端'] },
    { id: 'API', icon: 'plug', keywords: ['api', 'sdk', 'openapi', 'rest-api', 'webhook', 'webhooks', '接口'] },
    { id: 'Framework', icon: 'layers', keywords: ['framework', 'web-framework', '框架'] },
    { id: 'Library', icon: 'package', keywords: ['library', 'lib', 'package', 'npm-package', 'crate', '库'] },
    { id: 'CLI', icon: 'terminal', keywords: ['cli', 'terminal', 'command-line', 'tui', 'shell', '命令行'] },
    { id: 'DevOps', icon: 'refresh-cw', keywords: ['devops', 'ci', 'cicd', 'ci-cd', 'github-actions', 'automation', 'monitoring', 'sre', '运维'] },
    { id: 'Cloud', icon: 'cloud', keywords: ['cloud', 'kubernetes', 'k8s', 'docker', 'serverless', 'aws', 'infrastructure', 'iac', '云'] },
    { id: 'Self-hosted', icon: 'home', keywords: ['self-hosted', 'selfhosted', 'homelab', '自托管'] },
    { id: 'Database', icon: 'database', keywords: ['database', 'db', 'sql', 'sqlite', 'postgresql', 'mysql', 'redis', 'orm', '数据库'] },
    { id: 'Data', icon: 'bar-chart', keywords: ['data', 'analytics', 'data-science', 'data-visualization', 'etl', 'big-data', 'visualization', '数据'] },
    { id: 'Security', icon: 'shield', keywords: ['security', 'infosec', 'cryptography', 'pentest', 'pentesting', 'privacy', 'encryption', '安全'] },
    { id: 'Networking', icon: 'network', keywords: ['network', 'networking', 'proxy', 'vpn', 'dns', 'http', 'p2p', '网络'] },
    { id: 'Testing', icon: 'test-tube', keywords: ['testing', 'test', 'e2e', 'unit-testing', 'benchmark', '测试'] },
    { id: 'Docs', icon: 'book-open', keywords: ['documentation', 'docs', 'static-site-generator', 'ssg', 'wiki', '文档'] },
    { id: 'Graphics', icon: 'palette', keywords: ['graphics', 'webgl', 'webgpu', 'opengl', 'vulkan', 'shader', 'rendering', '3d', 'image-processing', '图形'] },
    { id: 'Media', icon: 'film', keywords: ['video', 'media', 'streaming', 'ffmpeg', 'player', '视频'] },
    { id: 'Audio', icon: 'music', keywords: ['audio', 'music', 'sound', 'synthesizer', 'podcast', '音频', '音乐'] },
    { id: 'IoT', icon: 'wifi', keywords: ['iot', 'embedded', 'arduino', 'esp32', 'raspberry-pi', 'firmware', 'hardware', 'home-assistant', '物联网', '嵌入式', '硬件'] },
    { id: 'Robotics', icon: 'bot', keywords: ['robotics', 'robot', 'ros', 'drone', '机器人'] },
    { id: 'Web3', icon: 'blocks', keywords: ['web3', 'blockchain', 'ethereum', 'solidity', 'crypto', 'smart-contracts', '区块链'] },
    { id: 'Finance', icon: 'wallet', keywords: ['finance', 'fintech', 'trading', 'accounting', 'payments', '金融', '记账'] },
    { id: 'Education', icon: 'graduation-cap', keywords: ['education', 'learning', 'tutorial', 'course', 'interview', 'roadmap', '教程', '教育'] },
    { id: 'Science', icon: 'flask', keywords: ['science', 'research', 'physics', 'math', 'mathematics', 'bioinformatics', 'simulation', '科研'] },
  ]),

  ...group('platform', [
    { id: 'Web', icon: 'globe', keywords: ['web', 'webapp', 'web-app', 'pwa', 'website', '网页'] },
    { id: 'macOS', icon: 'brand-apple', keywords: ['macos', 'mac', 'osx', 'apple', 'menubar', '苹果'] },
    { id: 'iOS', icon: 'brand-apple', keywords: ['ios', 'iphone', 'ipad', 'ipados', 'swiftui', 'apple', '苹果'] },
    { id: 'Android', icon: 'brand-android', keywords: ['android', 'android-app', 'jetpack-compose', '安卓'] },
    { id: 'HarmonyOS', icon: 'smartphone', keywords: ['harmonyos', 'openharmony', 'arkts', 'arkui', '鸿蒙'] },
    { id: 'Windows', icon: 'brand-windows', keywords: ['windows', 'win32', 'winui', 'wpf', 'powershell'] },
    { id: 'Linux', icon: 'brand-linux', keywords: ['linux', 'ubuntu', 'debian', 'arch-linux', 'archlinux', 'wayland', 'gnome', 'kde'] },
    { id: 'Cross-platform', icon: 'monitor', keywords: ['cross-platform', 'flutter', 'react-native', 'electron', 'tauri', 'desktop', 'desktop-app', '跨平台', '桌面'] },
    { id: 'Mini Program', icon: 'brand-wechat', keywords: ['miniprogram', 'mini-program', 'wechat', 'weapp', 'uniapp', 'taro', '小程序', '微信'] },
    { id: 'Browser Extension', icon: 'puzzle', keywords: ['browser-extension', 'chrome-extension', 'firefox-addon', 'extension', 'userscript', 'tampermonkey', '浏览器插件', '扩展'] },
    { id: 'Editor Plugin', icon: 'code', keywords: ['vscode', 'vscode-extension', 'neovim', 'vim', 'neovim-plugin', 'jetbrains', 'emacs', 'obsidian-plugin', '编辑器插件'] },
  ]),

  // 语言标签与 GitHub 仓库主语言同名，导入时直接匹配；以语言色点代替图标
  ...group('language', [
    { id: 'TypeScript', icon: 'code', color: '#3178c6', keywords: ['typescript', 'ts'] },
    { id: 'JavaScript', icon: 'code', color: '#f1e05a', keywords: ['javascript', 'js', 'nodejs', 'node'] },
    { id: 'Python', icon: 'code', color: '#3572a5', keywords: ['python', 'python3', 'py'] },
    { id: 'Go', icon: 'code', color: '#00add8', keywords: ['go', 'golang'] },
    { id: 'Rust', icon: 'code', color: '#dea584', keywords: ['rust', 'rust-lang', 'rustlang'] },
    { id: 'Java', icon: 'code', color: '#b07219', keywords: ['java', 'spring', 'spring-boot'] },
    { id: 'Kotlin', icon: 'code', color: '#a97bff', keywords: ['kotlin'] },
    { id: 'Swift', icon: 'code', color: '#f05138', keywords: ['swift', 'swiftui'] },
    { id: 'C', icon: 'code', color: '#555555', keywords: ['c', 'clang'] },
    { id: 'C++', icon: 'code', color: '#f34b7d', keywords: ['cpp', 'c-plus-plus', 'cplusplus'] },
    { id: 'C#', icon: 'code', color: '#178600', keywords: ['csharp', 'dotnet', '.net'] },
    { id: 'Dart', icon: 'code', color: '#00b4ab', keywords: ['dart', 'flutter'] },
    { id: 'Zig', icon: 'code', color: '#ec915c', keywords: ['zig', 'ziglang'] },
    { id: 'PHP', icon: 'code', color: '#4f5d95', keywords: ['php', 'laravel'] },
    { id: 'Ruby', icon: 'code', color: '#701516', keywords: ['ruby', 'rails'] },
    { id: 'Lua', icon: 'code', color: '#000080', keywords: ['lua'] },
    { id: 'Shell', icon: 'code', color: '#89e051', keywords: ['shell', 'bash', 'zsh', 'fish'] },
  ]),

  ...group('content', [{ id: 'Article', icon: 'file-text', enabled: true, keywords: ['article', 'blog', 'essay', '文章'] }]),
]

const BY_ID = new Map(DEFAULT_TAGS.map((t) => [t.id, t]))
export const tagById = (id: string) => BY_ID.get(id)

/** 标签是否匹配筛选词（名称或关键词，忽略大小写） */
export function tagMatches(tag: Pick<TagItem, 'id' | 'keywords'>, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return tag.id.toLowerCase().includes(q) || !!tag.keywords?.some((k) => k.includes(q))
}
