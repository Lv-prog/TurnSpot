/**
 * Markdown textarea 编辑操作。
 * 统一经 `document.execCommand('insertText')` 写入，以保留浏览器原生的撤销 / 重做栈；
 * 不支持时回退到 setRangeText 并手动派发 input 事件。
 */

type El = HTMLTextAreaElement

/** 用 text 替换 [start, end)，然后选中 [selStart, selEnd)（相对于替换后的文本） */
export function replaceRange(el: El, start: number, end: number, text: string, selStart?: number, selEnd?: number) {
  el.focus()
  el.setSelectionRange(start, end)
  const ok = text ? document.execCommand('insertText', false, text) : document.execCommand('delete')
  if (!ok) {
    el.setRangeText(text, start, end, 'end')
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const s = selStart ?? start + text.length
  el.setSelectionRange(s, selEnd ?? s)
}

/** 当前选区覆盖的整行范围 */
function lineRange(el: El) {
  const v = el.value
  const { selectionStart: s } = el
  let e = el.selectionEnd
  // 选区以换行结尾时，不把下一行算进来
  if (e > s && v[e - 1] === '\n') e--
  const start = v.lastIndexOf('\n', s - 1) + 1
  const nl = v.indexOf('\n', e)
  return { start, end: nl === -1 ? v.length : nl }
}

/** 加粗 / 斜体 / 行内代码：再次执行可取消 */
export function toggleWrap(el: El, mark: string, placeholder: string) {
  const v = el.value
  const { selectionStart: s, selectionEnd: e } = el
  const n = mark.length
  if (v.slice(s - n, s) === mark && v.slice(e, e + n) === mark) {
    replaceRange(el, s - n, e + n, v.slice(s, e), s - n, e - n)
    return
  }
  const inner = v.slice(s, e) || placeholder
  replaceRange(el, s, e, mark + inner + mark, s + n, s + n + inner.length)
}

const LIST_MARK = /^(\s*)([-*+] \[[ xX]\] |[-*+] |\d+[.)] )/

export type LineStyle = 'heading' | 'quote' | 'ul' | 'ol' | 'task'

/** 标题 / 引用 / 列表：对选区内所有行统一添加或移除前缀 */
export function toggleLines(el: El, style: LineStyle) {
  const { start, end } = lineRange(el)
  const lines = el.value.slice(start, end).split('\n')
  const test: Record<LineStyle, RegExp> = {
    heading: /^#{1,6} /,
    quote: /^> ?/,
    ul: /^(\s*)[-*+] (?!\[[ xX]\] )/,
    ol: /^(\s*)\d+[.)] /,
    task: /^(\s*)[-*+] \[[ xX]\] /,
  }
  const all = lines.every((l) => test[style].test(l) || !l.trim())
  const next = lines.map((line, i) => {
    if (!line.trim() && lines.length > 1) return line
    if (all) return line.replace(test[style], style === 'heading' || style === 'quote' ? '' : '$1')
    const indent = /^\s*/.exec(line)![0]
    const body = line.replace(LIST_MARK, '$1').replace(/^#{1,6} /, '').slice(indent.length)
    const prefix = { heading: '## ', quote: '> ', ul: '- ', ol: `${i + 1}. `, task: '- [ ] ' }[style]
    return style === 'heading' || style === 'quote' ? prefix + line.replace(/^#{1,6} /, '') : indent + prefix + body
  })
  const text = next.join('\n')
  const single = lines.length === 1
  replaceRange(el, start, end, text, single ? start + text.length : start, start + text.length)
}

/** 代码：多行或空行用代码块，否则用行内代码 */
export function toggleCode(el: El, placeholder: string) {
  const v = el.value
  const { selectionStart: s, selectionEnd: e } = el
  const sel = v.slice(s, e)
  const { start, end } = lineRange(el)
  const lineEmpty = !v.slice(start, end).trim()
  if (sel.includes('\n') || (lineEmpty && !sel)) {
    const before = s > 0 && v[s - 1] !== '\n' ? '\n' : ''
    const body = sel || placeholder
    const text = `${before}\`\`\`\n${body}\n\`\`\`\n`
    const at = s + before.length + 4
    replaceRange(el, s, e, text, at, at + body.length)
    return
  }
  toggleWrap(el, '`', placeholder)
}

/** 链接：选中的是 URL 时作为地址，否则作为链接文字 */
export function insertLink(el: El, placeholder: string) {
  const { selectionStart: s, selectionEnd: e } = el
  const sel = el.value.slice(s, e)
  if (/^https?:\/\/\S+$/.test(sel)) {
    replaceRange(el, s, e, `[](${sel})`, s + 1)
    return
  }
  const label = sel || placeholder
  const text = `[${label}](url)`
  const at = s + label.length + 3
  sel ? replaceRange(el, s, e, text, at, at + 3) : replaceRange(el, s, e, text, s + 1, s + 1 + label.length)
}

/** Tab / Shift+Tab：选区为多行或反缩进时整行处理，否则插入两个空格 */
export function indent(el: El, outdent: boolean) {
  const { selectionStart: s, selectionEnd: e } = el
  const multi = el.value.slice(s, e).includes('\n')
  if (!outdent && !multi) {
    replaceRange(el, s, e, '  ')
    return
  }
  const { start, end } = lineRange(el)
  const lines = el.value.slice(start, end).split('\n')
  let firstDelta = 0
  const next = lines.map((line, i) => {
    if (!outdent) {
      if (i === 0) firstDelta = 2
      return `  ${line}`
    }
    const cut = /^( {1,2}|\t)/.exec(line)?.[0].length ?? 0
    if (i === 0) firstDelta = -cut
    return line.slice(cut)
  })
  const text = next.join('\n')
  if (text === lines.join('\n')) return
  const newS = Math.max(start, s + firstDelta)
  replaceRange(el, start, end, text, multi ? start : newS, multi ? start + text.length : newS)
}

/** 回车续写列表 / 引用；空项回车则结束列表。返回是否已处理 */
export function continueList(el: El): boolean {
  const v = el.value
  const { selectionStart: s, selectionEnd: e } = el
  if (s !== e) return false
  // 在代码块中不处理
  if ((v.slice(0, s).match(/^```/gm)?.length ?? 0) % 2 === 1) return false
  const start = v.lastIndexOf('\n', s - 1) + 1
  const nl = v.indexOf('\n', s)
  const line = v.slice(start, nl === -1 ? v.length : nl)
  const m = /^(\s*)([-*+] \[[ xX]\] |[-*+] |(\d+)([.)]) |> )/.exec(line)
  if (!m || s - start < m[0].length) return false

  if (!line.slice(m[0].length).trim()) {
    // 空项：移除标记，结束列表
    replaceRange(el, start, start + line.length, '')
    return true
  }
  const [, ws, mark, num, sep] = m
  const nextMark = num ? `${Number(num) + 1}${sep} ` : mark.replace(/\[[xX]\]/, '[ ]')
  replaceRange(el, s, s, `\n${ws}${nextMark}`)
  return true
}

/** 在光标处插入独立成行的文本块 */
export function insertBlock(el: El, text: string) {
  const v = el.value
  const { selectionStart: s, selectionEnd: e } = el
  const before = s > 0 && v[s - 1] !== '\n' ? '\n' : ''
  const after = v[e] && v[e] !== '\n' ? '\n' : ''
  replaceRange(el, s, e, before + text + after)
}

/** 字数：中日文按字计，其余按词计 */
export function countWords(text: string): number {
  const cjk = text.match(/[぀-ヿ㐀-鿿豈-﫿가-힯]/g)?.length ?? 0
  const rest = text.replace(/[぀-ヿ㐀-鿿豈-﫿가-힯]/g, ' ')
  const words = rest.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0
  return cjk + words
}
