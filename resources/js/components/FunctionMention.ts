// FunctionMention.ts
import { Node, mergeAttributes } from '@tiptap/core'
import Suggestion, { SuggestionOptions } from '@tiptap/suggestion'

export interface FunctionMentionOptions {
  HTMLAttributes?: Record<string, any>
  suggestion?: Omit<SuggestionOptions<{ id: number; name: string }>, 'editor'>
}

export const FunctionMention = Node.create<FunctionMentionOptions>({
  name: 'functionMention',
  inline: true,
  group: 'inline',
  atom: true,

  addOptions() {
    return {
      HTMLAttributes: {},
      suggestion: undefined,
    }
  },

  addAttributes() {
    return {
      id: { default: null },
      name: { default: null },
    }
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        class:
          'inline-block bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-sm font-medium',
        'data-id': node.attrs.id,
      }),
      node.attrs.name || 'Unknown',
    ]
  },

  addCommands() {
    return {
      insertFunction: (attrs: { id: number; name: string }) => ({ commands }) =>
        commands.insertContent({ type: this.name, attrs }),
    }
  },

  addProseMirrorPlugins() {
    // Delay plugin creation until editor is available
    if (!this.options.suggestion || !this.editor) return []
    // Suggestion expects the `editor` field; v3 style is Suggestion({ editor, ... })
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ]
  },
})
