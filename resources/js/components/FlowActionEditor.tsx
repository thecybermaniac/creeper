// FlowActionEditor.tsx
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { SuggestionOptions } from '@tiptap/suggestion';
import { useEffect, useState } from 'react';
import { FunctionMention } from './FunctionMention';
import { parseStorageToEditor, serializeEditorToStorage } from './editor-helpers';

export interface FunctionItem {
    id: number;
    name: string;
}

interface FlowActionEditorProps {
    value?: string;
    onChange?: (storageString: string) => void;
    fetchFunctions: (q?: string) => Promise<FunctionItem[]>;
}

// detect open sheet container
function findSheetContainer(): HTMLElement {
    const explicit = document.querySelector<HTMLElement>('[data-sheet-content]');
    if (explicit) return explicit;

    const openRoot = document.querySelector<HTMLElement>('[data-state="open"]');
    if (openRoot) {
        const inside = openRoot.querySelector<HTMLElement>('[role="dialog"], .sheet-content, .shadcn-sheet__content, .sheetContent, .portal-root');
        if (inside) return inside;
    }

    const pm = document.querySelector<HTMLElement>('.ProseMirror');
    if (pm) {
        const dialogAncestor = pm.closest<HTMLElement>('[role="dialog"], [data-state="open"], .sheet-content, .shadcn-sheet__content');
        if (dialogAncestor) return dialogAncestor;
    }

    return document.body;
}

export default function FlowActionEditor({ value, onChange, fetchFunctions }: FlowActionEditorProps) {
    const [functionsCache, setFunctionsCache] = useState<FunctionItem[]>([]);

    const suggestionConfig: Omit<SuggestionOptions<FunctionItem>, 'editor'> = {
        char: '#',
        startOfLine: false,
        command: ({ editor, range, props }) => {
            editor
                .chain()
                .focus()
                .deleteRange(range)
                .insertContent({ type: 'functionMention', attrs: { id: props.id, name: props.name } })
                .run();
        },
        items: async ({ query }) => {
            if (!query) {
                if (functionsCache.length > 0) return functionsCache;
                const res = await fetchFunctions();
                setFunctionsCache((prev) => {
                    const merged = [...prev];
                    res.forEach((r) => {
                        if (!merged.find((m) => m.id === r.id)) merged.push(r);
                    });
                    return merged;
                });
                return res;
            }
            const q = query.toLowerCase();
            const filtered = functionsCache.filter((f) => f.name.toLowerCase().includes(q));
            if (filtered.length > 0) return filtered;
            const res = await fetchFunctions(query);
            setFunctionsCache((prev) => {
                const merged = [...prev];
                res.forEach((r) => {
                    if (!merged.find((m) => m.id === r.id)) merged.push(r);
                });
                return merged;
            });
            return res;
        },
        render: () => {
            let root: HTMLDivElement | null = null;
            let list: HTMLUListElement | null = null;

            function update(props: any) {
                if (!root || !list) return;
                const items: FunctionItem[] = props.items ?? [];
                list.innerHTML = '';

                if (items.length === 0) {
                    const li = document.createElement('li');
                    li.textContent = 'No results';
                    li.className = 'px-3 py-2 text-gray-400';
                    list.appendChild(li);
                    return;
                }

                items.slice(0, 10).forEach((item, idx) => {
                    const li = document.createElement('li');
                    li.textContent = item.name;
                    li.className = 'px-3 py-2 cursor-pointer hover:bg-gray-100';
                    li.tabIndex = -1;
                    if (idx === 0) li.setAttribute('aria-selected', 'true');
                    li.addEventListener('mousedown', (e) => e.preventDefault());
                    li.addEventListener('click', () => props.command(item));
                    list.appendChild(li);
                });

                const rect = props.clientRect ? props.clientRect() : null;
                if (rect) {
                    // Position relative to the editor container itself
                    const editorContainer = root.parentElement!;
                    const editorRect = editorContainer.getBoundingClientRect();
                    root.style.left = `${rect.left - editorRect.left}px`;
                    root.style.top = `${rect.bottom - editorRect.top + 4}px`;
                }
            }

            return {
                onStart: (props) => {
                    const editorContainer = (props.editor.view.dom as HTMLElement).parentElement!;
                    root = document.createElement('div');
                    root.className =
                        'function-suggestions absolute z-50 w-64 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 overflow-auto max-h-48';
                    root.style.position = 'absolute';
                    root.style.pointerEvents = 'auto';

                    root.addEventListener('mousedown', (e) => e.stopPropagation());
                    root.addEventListener('click', (e) => e.stopPropagation());

                    list = document.createElement('ul');
                    list.className = 'divide-y divide-gray-100 m-0 p-0 list-none';
                    list.style.pointerEvents = 'auto';
                    root.appendChild(list);

                    editorContainer.appendChild(root);

                    update(props);
                },
                onUpdate: update,
                onKeyDown: ({ event }) => {
                    if (!list) return false;
                    const items = Array.from(list.querySelectorAll('li'));
                    const selected = list.querySelector('[aria-selected="true"]') as HTMLElement | null;
                    let index = items.indexOf(selected as any);
                    const key = event.key;
                    if (key === 'ArrowDown') {
                        event.preventDefault();
                        index = Math.min(items.length - 1, index + 1);
                        items.forEach((it) => it.removeAttribute('aria-selected'));
                        const sel = items[index];
                        sel?.setAttribute('aria-selected', 'true');
                        sel?.focus();
                        return true;
                    }
                    if (key === 'ArrowUp') {
                        event.preventDefault();
                        index = Math.max(0, index - 1);
                        items.forEach((it) => it.removeAttribute('aria-selected'));
                        const sel = items[index];
                        sel?.setAttribute('aria-selected', 'true');
                        sel?.focus();
                        return true;
                    }
                    if (key === 'Enter') {
                        event.preventDefault();
                        items[index || 0]?.dispatchEvent(new MouseEvent('click'));
                        return true;
                    }
                    if (key === 'Escape') return false;
                    return false;
                },
                onExit: () => {
                    if (root) root.remove();
                    root = null;
                    list = null;
                },
            };
        },
    };

    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({ placeholder: 'Write the action. Type `#` to insert a function.' }),
            FunctionMention.configure({ suggestion: suggestionConfig as any }),
        ],
        content: '',
        onUpdate({ editor }) {
            const storage = serializeEditorToStorage(editor);
            onChange?.(storage);
        },
    });

    useEffect(() => {
        if (!editor) return;
        if (!value) {
            editor.commands.setContent('');
            return;
        }
        const doc = parseStorageToEditor(value);
        editor.commands.setContent(doc);
    }, [editor, value]);

    return (
        <div className="relative">
            <EditorContent editor={editor} className="prose min-h-[140px] rounded border p-3" />
        </div>
    );
}
