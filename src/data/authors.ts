import type { Author } from '../types'

/** 演示数据，替换为接口数据即可 */
const AUTHORS: Record<string, Author> = {
  lin_dev: {
    handle: 'lin_dev', name: '林间', bio: '独立开发者，专注本地优先与知识管理工具。白天写 TypeScript，晚上写 Markdown。', followers: 1280,
    location: 'Hangzhou', website: 'https://lin.dev', following: ['kaito_ai', 'mira_writes'],
  },
  kaito_ai: {
    handle: 'kaito_ai', name: 'Kaito', bio: '端侧推理与结构化生成爱好者，正在让小模型变得更可靠。', followers: 3420,
    location: 'Tokyo', following: ['lin_dev', 'ops_zen'],
  },
  mira_writes: {
    handle: 'mira_writes', name: 'Mira', bio: '产品设计师 / 写作者。关心社区机制、冷启动与公平分发。', followers: 960,
    location: 'Shanghai', website: 'https://mira.blog', following: ['lin_dev', 'kaito_ai', 'pixel_nomad'],
  },
  pixel_nomad: {
    handle: 'pixel_nomad', name: '像素游民', bio: '在终端里做游戏的人。Roguelike、ASCII 艺术与程序化生成。', followers: 2150,
    following: ['mira_writes'],
  },
  ops_zen: {
    handle: 'ops_zen', name: 'Zen', bio: 'SRE，信奉“少即是多”的运维哲学，单二进制爱好者。', followers: 740,
    location: 'Shenzhen', following: ['kaito_ai', 'lin_dev'],
  },
}

export function getAuthor(handle: string): Author {
  return AUTHORS[handle] ?? { handle, name: handle, bio: '', followers: 0, following: [] }
}

export const hasAuthor = (handle: string) => handle in AUTHORS

/** ID 是否已被其他作者占用（不区分大小写） */
export const isHandleTaken = (handle: string) => Object.keys(AUTHORS).some((h) => h.toLowerCase() === handle.toLowerCase())

/** 社区内关注了该用户的作者 */
export const followersOf = (handle: string) =>
  Object.values(AUTHORS).filter((a) => a.following.includes(handle)).map((a) => a.handle)
