import type { Author } from '../types'

/** 演示数据，替换为接口数据即可 */
const AUTHORS: Record<string, Author> = {
  lin_dev: { handle: 'lin_dev', name: '林间', bio: '独立开发者，专注本地优先与知识管理工具。白天写 TypeScript，晚上写 Markdown。', followers: 1280 },
  kaito_ai: { handle: 'kaito_ai', name: 'Kaito', bio: '端侧推理与结构化生成爱好者，正在让小模型变得更可靠。', followers: 3420 },
  mira_writes: { handle: 'mira_writes', name: 'Mira', bio: '产品设计师 / 写作者。关心社区机制、冷启动与公平分发。', followers: 960 },
  pixel_nomad: { handle: 'pixel_nomad', name: '像素游民', bio: '在终端里做游戏的人。Roguelike、ASCII 艺术与程序化生成。', followers: 2150 },
  ops_zen: { handle: 'ops_zen', name: 'Zen', bio: 'SRE，信奉“少即是多”的运维哲学，单二进制爱好者。', followers: 740 },
}

export function getAuthor(handle: string): Author {
  return AUTHORS[handle] ?? { handle, name: handle, bio: '', followers: 0 }
}
