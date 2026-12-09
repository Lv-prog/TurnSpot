import type { CommentItem } from '../types'

type Seed = Omit<CommentItem, 'createdAt'> & { minutesAgo: number }

/** 演示评论（按项目 id），替换为接口数据即可 */
const SEEDS: Record<number, Seed[]> = {
  1: [
    { id: 's1-1', author: 'kaito_ai', body: '双链 + 本地优先这个组合太对味了，图谱预览的性能怎么样？一万张卡片会卡吗？', likes: 12, minutesAgo: 60 * 26 },
    { id: 's1-2', author: 'lin_dev', body: '实测 1.2 万张卡片首屏 < 300ms，图谱用了增量布局，只重算受影响的子图。', likes: 18, minutesAgo: 60 * 25 },
    { id: 's1-3', author: 'ops_zen', body: '希望能出一个 CLI 导出静态站点的功能 🙏', likes: 4, minutesAgo: 95 },
  ],
  2: [
    { id: 's2-1', author: 'mira_writes', body: 'Token 概率可视化对排查 JSON 截断问题帮助很大，终于不用盲调 prompt 了。', likes: 9, minutesAgo: 60 * 8 },
    { id: 's2-2', author: 'pixel_nomad', body: '支持 GGUF 吗？想在 M1 上跑一下试试。', likes: 3, minutesAgo: 42 },
  ],
  3: [
    { id: 's3-1', author: 'lin_dev', body: '“按队列轮转”这个思路很有意思，但怎么防止刷队列？', likes: 7, minutesAgo: 60 * 50 },
    { id: 's3-2', author: 'mira_writes', body: '文中第四节有提到：入队需要通过最低质量门槛 + 同一作者冷却期，后续会单独写一篇展开。', likes: 11, minutesAgo: 60 * 49 },
  ],
  4: [{ id: 's4-1', author: 'kaito_ai', body: 'SSH 直连玩了三局，第三层的 Boss 太难了 😂', likes: 6, minutesAgo: 60 * 72 }],
}

export function seedComments(projectId: number): CommentItem[] {
  const now = Date.now()
  return (SEEDS[projectId] ?? []).map(({ minutesAgo, ...c }) => ({
    ...c,
    createdAt: new Date(now - minutesAgo * 60_000).toISOString(),
  }))
}
