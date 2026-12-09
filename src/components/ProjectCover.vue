<script setup lang="ts">
import type { CoverKind } from '../types'

defineProps<{ kind: CoverKind; owner?: string; name?: string; title?: string }>()

// 贡献图风格的心跳格子（0–4 级）
const heartbeat = [4, 3, 4, 4, 1, 4, 3, 4, 4, 2, 4, 4, 3, 4, 2, 4, 4, 4, 3, 4, 0, 4, 4, 3]
</script>

<template>
  <!-- 默认封面：仿 GitHub social preview，由标题生成 -->
  <div v-if="kind === 'og'" class="cv cv-og">
    <div class="cv-og-repo"><span class="cv-dim">{{ owner }}/</span><strong>{{ name }}</strong></div>
    <div class="cv-og-title">{{ title }}</div>
    <div class="cv-og-foot cv-dim"><span>TurnSpot</span><span class="cv-og-bar" /></div>
  </div>

  <!-- 编辑器风格：md-canvas -->
  <div v-else-if="kind === 'editor'" class="cv cv-dark">
    <div class="cv-row cv-bar-top">
      <span class="cv-dots"><span /><span /><span /></span>
      <span class="cv-dim">workspace.md</span>
    </div>
    <div class="cv-mid">
      <div class="cv-heading"># TurnSpot Architecture</div>
      <div class="cv-row" style="justify-content: flex-start">
        <span class="cv-chip solid">[[QueueEngine]]</span>
        <span class="cv-dim">→</span>
        <span class="cv-chip line">[[FairSlot]]</span>
      </div>
      <div class="cv-line" style="width: 75%; margin-top: 4px" />
      <div class="cv-line" style="width: 50%; opacity: 0.6" />
    </div>
    <div class="cv-row cv-bar-bottom cv-dim"><span>UTF-8 · LOCAL</span><span>142 NODES</span></div>
  </div>

  <!-- 概率分布：PromptLens -->
  <div v-else-if="kind === 'schema'" class="cv cv-subtle">
    <div class="cv-row">
      <span class="cv-badge">SCHEMA LOCK</span>
      <span class="cv-dim">p=0.98</span>
    </div>
    <div class="cv-mid" style="gap: 10px">
      <div class="cv-prob">
        <div class="cv-prob-head"><span>"status": "ready"</span><span>99.2%</span></div>
        <div class="cv-track"><span style="width: 96%" /></div>
      </div>
      <div class="cv-prob">
        <div class="cv-prob-head"><span>"tokens": 256</span><span>84.5%</span></div>
        <div class="cv-track"><span class="alt" style="width: 82%" /></div>
      </div>
    </div>
    <div class="cv-row cv-dim" style="font-size: 9px"><span>GGUF / ONNX</span><span>12.4 ms/tok</span></div>
  </div>

  <!-- 轮播展位：文章 -->
  <div v-else-if="kind === 'slots'" class="cv cv-subtle" style="padding: 16px">
    <div class="cv-row" style="justify-content: flex-start; gap: 6px">
      <span class="cv-live" />
      <span class="cv-dim" style="text-transform: uppercase; letter-spacing: 0.08em">Essay · 08 min read</span>
    </div>
    <div class="cv-mid">
      <div class="cv-slot"><span>Slot #01 → Active</span><i style="width: 48px" /></div>
      <div class="cv-slot next"><span class="cv-dim">Slot #02 → Next</span><i style="width: 32px" /></div>
    </div>
    <div class="cv-dim" style="font-size: 9px">FAIR DISCOVERY PROTOCOL</div>
  </div>

  <!-- 终端地牢：ASCII Rogue -->
  <div v-else-if="kind === 'rogue'" class="cv cv-dark">
    <div class="cv-row cv-dim" style="font-size: 9px">
      <span>HP: <span style="color: #3fb950">████████</span>░░ 80%</span>
      <span>LVL 04</span>
    </div>
    <pre class="cv-pre">+---------------+
| . . . # . . . |
| . <b>@</b> . # . <u>*</u> . |
| . . . . . . . |
| . <em>▲</em> . . . <u>$</u> . |
+---------------+</pre>
    <div class="cv-row cv-dim" style="font-size: 9px"><span>SEED: #8F2A</span><span>[WASD] MOVE</span></div>
  </div>

  <!-- 贡献图心跳：TinyCron -->
  <div v-else class="cv cv-subtle" style="background: var(--bg)">
    <div class="cv-row cv-dim" style="font-size: 9px">
      <span>CRON HEARTBEAT</span>
      <span class="cv-up">99.98% UP</span>
    </div>
    <div class="cv-mid">
      <div class="cv-grid">
        <span v-for="(lvl, i) in heartbeat" :key="i" :class="lvl ? `l${lvl}` : ''" :style="{ animationDelay: `${i * 18}ms` }" />
      </div>
      <div class="cv-dim" style="margin-top: 4px; font-size: 9px">0 */6 * * * backup-db.sh</div>
    </div>
    <div class="cv-row cv-dim" style="font-size: 9px"><span>SINGLE BINARY</span><span>4.2 MB</span></div>
  </div>
</template>
