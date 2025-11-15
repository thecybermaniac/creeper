// editor-helpers.ts
import { Editor } from '@tiptap/react'

/**
 * Serialize editor to storage string using JSON tokens:
 * {function:{"id":7,"name":"Test Function"}}
 */
export function serializeEditorToStorage(editor: Editor): string {
  const json = editor.getJSON()

  function walk(node: any): string {
    if (!node) return ''

    if (node.type === 'text') return node.text ?? ''

    if (node.type === 'functionMention') {
      const id = node.attrs?.id ?? ''
      const name = node.attrs?.name ?? ''
      const payload = { id, name }
      // stringify compact JSON, then wrap
      return `{function:${JSON.stringify(payload)}}`
    }

    if (Array.isArray(node)) return node.map(walk).join('')

    if (node.content) return node.content.map(walk).join('')

    return ''
  }

  return walk(json)
}

/**
 * Parse storage string into TipTap document JSON.
 * Accepts both:
 *   {function:{"id":7,"name":"Test Function"}}
 * and legacy:
 *   {function_id:7}
 */
export function parseStorageToEditor(storageString: string) {
  const nodes: any[] = []
  let lastIndex = 0

  // pattern finds either {function:JSON} or legacy {function_id:7}
  const tokenRegex = /\{function:({[^}]+})\}|\{function_id:(\d+)\}/g
  let match: RegExpExecArray | null

  while ((match = tokenRegex.exec(storageString))) {
    if (match.index > lastIndex) {
      nodes.push({
        type: 'text',
        text: storageString.slice(lastIndex, match.index),
      })
    }

    if (match[1]) {
      // new JSON form
      try {
        const parsed = JSON.parse(match[1])
        const id = parsed.id ?? null
        const name = parsed.name ?? null
        nodes.push({
          type: 'functionMention',
          attrs: { id, name },
        })
      } catch (err) {
        // fallback: treat as plain text if JSON parse fails
        nodes.push({
          type: 'text',
          text: match[0],
        })
      }
    } else if (match[2]) {
      // legacy form {function_id:7}
      const id = Number(match[2])
      nodes.push({
        type: 'functionMention',
        attrs: { id, name: null },
      })
    }

    lastIndex = match.index + match[0].length
  }

  if (lastIndex < storageString.length) {
    nodes.push({
      type: 'text',
      text: storageString.slice(lastIndex),
    })
  }

  return {
    type: 'doc',
    content: [{ type: 'paragraph', content: nodes }],
  }
}
