'use client';

import React, { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { EditorView, keymap } from '@codemirror/view';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

export type EditorLanguage = 'python' | 'html' | 'css' | 'js';

const retroNavyTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#090e1c',
      color: '#e2e8f0',
      height: '100%',
      fontSize: '14px',
    },
    '.cm-scroller': {
      fontFamily: 'var(--font-mono), ui-monospace, monospace',
      lineHeight: '1.6',
    },
    '.cm-content': {
      caretColor: '#facc15',
      paddingTop: '10px',
      paddingBottom: '10px',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#facc15',
      borderLeftWidth: '2px',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: '#1e3a5f',
    },
    '.cm-gutters': {
      backgroundColor: '#0b1020',
      color: '#475569',
      borderRight: '2px solid #1e2c52',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#131b31',
      color: '#38bdf8',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(56, 189, 248, 0.06)',
    },
  },
  { dark: true }
);

const retroHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: tags.keyword, color: '#38bdf8', fontWeight: 'bold' },
    { tag: [tags.name, tags.deleted, tags.character, tags.propertyName, tags.macroName], color: '#e2e8f0' },
    { tag: [tags.function(tags.variableName), tags.labelName], color: '#60a5fa' },
    { tag: [tags.color, tags.constant(tags.name), tags.standard(tags.name)], color: '#facc15' },
    { tag: [tags.definition(tags.name), tags.separator], color: '#f8fafc' },
    { tag: [tags.typeName, tags.className, tags.number, tags.changed, tags.annotation, tags.modifier, tags.self, tags.namespace], color: '#34d399' },
    { tag: [tags.operator, tags.operatorKeyword, tags.url, tags.escape, tags.regexp, tags.link, tags.special(tags.string)], color: '#a78bfa' },
    { tag: [tags.meta, tags.comment], color: '#64748b', fontStyle: 'italic' },
    { tag: tags.string, color: '#fde047' },
    { tag: tags.tagName, color: '#fb7185' },
    { tag: tags.attributeName, color: '#34d399' },
  ])
);

interface CodeEditorProps {
  value: string;
  language: EditorLanguage;
  onChange: (nextValue: string) => void;
  onRunShortcut?: () => void;
  onCheckShortcut?: () => void;
}

export function CodeEditor({
  value,
  language,
  onChange,
  onRunShortcut,
  onCheckShortcut,
}: CodeEditorProps) {
  const extensions = useMemo(() => {
    const langExt =
      language === 'python'
        ? python()
        : language === 'html'
          ? html()
          : language === 'css'
            ? css()
            : javascript();

    const shortcuts = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRunShortcut?.();
          return true;
        },
      },
      {
        key: 'Mod-Shift-Enter',
        run: () => {
          onCheckShortcut?.();
          return true;
        },
      },
    ]);

    return [langExt, retroHighlight, shortcuts];
  }, [language, onRunShortcut, onCheckShortcut]);

  return (
    <div className="h-full w-full overflow-hidden bg-[#090e1c]">
      <CodeMirror
        value={value}
        height="100%"
        theme={retroNavyTheme}
        extensions={extensions}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          foldGutter: false,
          autocompletion: true,
          bracketMatching: true,
          closeBrackets: true,
          indentOnInput: true,
          tabSize: 4,
        }}
        className="h-full"
      />
    </div>
  );
}
