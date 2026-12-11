import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import * as monaco from 'monaco-editor';
import Editor, { loader, OnMount } from '@monaco-editor/react';
import modes, { Mode } from '@/modes';
import Spinner from '@/components/elements/Spinner';

loader.config({ monaco });

let themeDefined = false;
function ensureTheme(m: typeof monaco): void {
    if (themeDefined) return;
    themeDefined = true;

    m.editor.defineTheme('neodesigns-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [
            { token: 'comment', foreground: '6b7280', fontStyle: 'italic' },
            { token: 'keyword', foreground: 'c4b5fd' },
            { token: 'string', foreground: '86efac' },
            { token: 'number', foreground: 'fdba74' },
            { token: 'type', foreground: '93c5fd' },
        ],
        colors: {
            'editor.background': '#0a0a0a',
            'editor.foreground': '#ededed',
            'editorGutter.background': '#0a0a0a',
            'editorLineNumber.foreground': '#525252',
            'editorLineNumber.activeForeground': '#ededed',
            'editor.lineHighlightBackground': '#141414',
            'editor.lineHighlightBorder': '#1a1a1a',
            'editor.selectionBackground': '#262626',
            'editor.inactiveSelectionBackground': '#1a1a1a',
            'editorCursor.foreground': '#ffffff',
            'editorIndentGuide.background': '#1a1a1a',
            'editorIndentGuide.activeBackground': '#2e2e2e',
            'editorWidget.background': '#111111',
            'editorWidget.border': '#262626',
            'editorSuggestWidget.background': '#111111',
            'editorSuggestWidget.border': '#262626',
            'editorSuggestWidget.selectedBackground': '#1f1f1f',
            'input.background': '#171717',
            'input.border': '#262626',
            'scrollbarSlider.background': '#26262680',
            'scrollbarSlider.hoverBackground': '#3f3f46a0',
            'scrollbarSlider.activeBackground': '#52525b',
        },
    });
}

const MIME_TO_MONACO_LANGUAGE: Record<string, string> = {
    'text/x-csrc': 'c',
    'text/x-c++src': 'cpp',
    'text/x-csharp': 'csharp',
    'text/x-java': 'java',
    'text/css': 'css',
    'text/x-cassandra': 'sql',
    'text/x-diff': 'plaintext',
    'text/x-dockerfile': 'dockerfile',
    'text/x-gfm': 'markdown',
    'text/x-go': 'go',
    'text/html': 'html',
    'message/http': 'plaintext',
    'text/javascript': 'javascript',
    'application/json': 'json',
    'text/x-lua': 'lua',
    'text/x-markdown': 'markdown',
    'text/x-mariadb': 'mysql',
    'text/x-mssql': 'sql',
    'text/x-mysql': 'mysql',
    'text/x-nginx-conf': 'ini',
    'text/x-php': 'php',
    'text/plain': 'plaintext',
    'text/x-pgsql': 'pgsql',
    'text/x-properties': 'ini',
    'text/x-pug': 'plaintext',
    'text/x-python': 'python',
    'text/x-ruby': 'ruby',
    'text/x-rustsrc': 'rust',
    'text/x-sass': 'scss',
    'text/x-scss': 'scss',
    'text/x-sh': 'shell',
    'text/x-sql': 'sql',
    'text/x-sqlite': 'sql',
    'text/x-toml': 'ini',
    'application/typescript': 'typescript',
    'script/x-vue': 'html',
    'application/xml': 'xml',
    'text/x-yaml': 'yaml',
};

export function detectModeFromFilename(filename?: string): Mode | undefined {
    if (!filename) return undefined;
    const clean = filename.replace(/^#+/, '').split('/').pop()?.trim();
    if (!clean) return undefined;

    for (const mode of modes) {
        if (mode.file && mode.file.test(clean)) {
            return mode;
        }
    }

    const parts = clean.split('.');
    if (parts.length > 1) {
        const ext = parts.pop()!.toLowerCase();
        for (const mode of modes) {
            if (mode.ext?.some((item) => item.toLowerCase() === ext)) {
                return mode;
            }
        }
    }

    return undefined;
}

export function detectMimeFromContent(content: string): string | null {
    const sample = content.slice(0, 4000);
    const trimmed = sample.trim();
    if (trimmed.length < 4) return null;

    // Shebang & explicit headers
    const firstLine = trimmed.split(/\r?\n/, 1)[0].trim();
    if (firstLine.startsWith('#!')) {
        if (/python/i.test(firstLine)) return 'text/x-python';
        if (/(bash|sh|zsh|ksh)/i.test(firstLine)) return 'text/x-sh';
        if (/node/i.test(firstLine)) return 'text/javascript';
        if (/php/i.test(firstLine)) return 'text/x-php';
        if (/ruby/i.test(firstLine)) return 'text/x-ruby';
    }

    if (/^<\?php\b/i.test(trimmed)) return 'text/x-php';
    if (/^<!doctype\s+html/i.test(trimmed) || /<html[\s>]/i.test(sample)) return 'text/html';
    if (/^<\?xml\b/i.test(trimmed) || /^<svg[\s>]/i.test(trimmed)) return 'application/xml';

    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
        try {
            JSON.parse(trimmed);
            return 'application/json';
        } catch {
            // Fall through if invalid JSON
        }
    }

    if (/^FROM\s+\S+/m.test(sample) && /^\s*(RUN|CMD|ENTRYPOINT|WORKDIR|COPY|ADD|ENV|EXPOSE)\b/m.test(sample)) {
        return 'text/x-dockerfile';
    }

    if (/^\s*(def\s+\w+\s*\(|from\s+[\w.]+\s+import\s+|class\s+\w+(\([^)]*\))?:|if\s+__name__\s*==)/m.test(sample)) {
        return 'text/x-python';
    }

    if (
        /^\s*(interface\s+\w+|type\s+\w+\s*=|enum\s+\w+)/m.test(sample) ||
        /:\s*(string|number|boolean|unknown)\b/.test(sample)
    ) {
        return 'application/typescript';
    }

    if (
        /^\s*(import\s+.+\s+from\s+['"]|export\s+(default|const|function|class)\b|const\s+\w+\s*=|module\.exports\s*=)/m.test(
            sample
        )
    ) {
        return 'text/javascript';
    }

    if (/^\s*package\s+main\b/m.test(sample) && /\bfunc\s+\w+\s*\(/m.test(sample)) {
        return 'text/x-go';
    }

    if (/^\s*(fn\s+main\s*\(|use\s+std::|let\s+mut\s+)/m.test(sample)) {
        return 'text/x-rustsrc';
    }

    if (/^\s*(SELECT\s+.+\s+FROM|CREATE\s+TABLE|INSERT\s+INTO|ALTER\s+TABLE)\b/im.test(sample)) {
        return 'text/x-sql';
    }

    if (/^---\s*$/m.test(firstLine) || (/^[a-zA-Z0-9_-]+:\s+.+/m.test(sample) && !/[;{}]/.test(sample))) {
        return 'text/x-yaml';
    }

    if (/^\s*[@.#]?[a-zA-Z0-9_-]+\s*\{[^}]*:\s*[^;]+;/m.test(sample)) {
        return 'text/css';
    }

    if (/^#{1,6}\s+\S+/m.test(sample) && /\n/.test(sample)) {
        return 'text/x-markdown';
    }

    return null;
}

export interface Props {
    style?: React.CSSProperties;
    initialContent?: string;
    mode: string;
    filename?: string;
    manualMode?: boolean;
    onModeChanged: (mode: string) => void;
    fetchContent: (callback: () => Promise<string>) => void;
    onContentSaved: () => void;
    onContentChanged?: (content: string) => void;
}

export default ({
    style,
    initialContent = '',
    mode,
    filename,
    manualMode = false,
    onModeChanged,
    fetchContent,
    onContentSaved,
    onContentChanged,
}: Props) => {
    const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
    const valueRef = useRef<string>(initialContent);
    const onSavedRef = useRef(onContentSaved);
    const onChangedRef = useRef(onContentChanged);
    const onModeChangedRef = useRef(onModeChanged);
    const manualModeRef = useRef(manualMode);

    onSavedRef.current = onContentSaved;
    onChangedRef.current = onContentChanged;
    onModeChangedRef.current = onModeChanged;
    manualModeRef.current = manualMode;

    useEffect(() => {
        valueRef.current = initialContent;
    }, [initialContent]);

    // Auto-detect language from filename whenever filename changes
    useEffect(() => {
        if (manualModeRef.current) return;

        const detected = detectModeFromFilename(filename);
        if (detected) {
            if (detected.mime !== mode) {
                onModeChangedRef.current(detected.mime);
            }
            return;
        }

        if (initialContent) {
            const fromContent = detectMimeFromContent(initialContent);
            if (fromContent && fromContent !== mode) {
                onModeChangedRef.current(fromContent);
            }
        }
    }, [filename, initialContent]);

    useEffect(() => {
        fetchContent(() => Promise.resolve(editorRef.current?.getValue() ?? valueRef.current));
    }, [fetchContent]);

    const monacoLanguage = useMemo(() => MIME_TO_MONACO_LANGUAGE[mode] || 'plaintext', [mode]);

    const handleBeforeMount = useCallback((m: typeof monaco) => {
        ensureTheme(m);
    }, []);

    const handleMount: OnMount = useCallback((editor, m) => {
        ensureTheme(m);
        editorRef.current = editor;
        editor.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.KeyS, () => {
            onSavedRef.current();
        });
    }, []);

    const handleChange = useCallback(
        (nextValue: string | undefined) => {
            const val = nextValue ?? '';
            valueRef.current = val;
            onChangedRef.current?.(val);

            if (!manualModeRef.current && mode === 'text/plain' && !detectModeFromFilename(filename)) {
                const detected = detectMimeFromContent(val);
                if (detected && detected !== mode) {
                    onModeChangedRef.current(detected);
                }
            }
        },
        [mode, filename]
    );

    return (
        <div
            dir={'ltr'}
            style={{ minHeight: '24rem', height: 'calc(100vh - 16rem)', width: '100%', ...style }}
            className={'relative bg-[#0a0a0a]'}
        >
            <Editor
                height={'100%'}
                width={'100%'}
                theme={'neodesigns-dark'}
                language={monacoLanguage}
                value={initialContent}
                beforeMount={handleBeforeMount}
                onMount={handleMount}
                onChange={handleChange}
                loading={
                    <div className={'h-full w-full flex items-center justify-center bg-[#0a0a0a]'}>
                        <Spinner centered />
                    </div>
                }
                options={{
                    automaticLayout: true,
                    fontSize: 13,
                    lineHeight: 20,
                    fontFamily:
                        '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    smoothScrolling: true,
                    cursorSmoothCaretAnimation: 'on',
                    tabSize: 4,
                    insertSpaces: true,
                    wordWrap: 'off',
                    padding: { top: 14, bottom: 14 },
                    renderLineHighlight: 'line',
                    bracketPairColorization: { enabled: true },
                    overviewRulerBorder: false,
                    hideCursorInOverviewRuler: true,
                }}
            />
        </div>
    );
};
