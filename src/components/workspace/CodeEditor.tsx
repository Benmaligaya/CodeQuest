'use client';

import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { sql } from '@codemirror/lang-sql';
import { EditorView, keymap } from '@codemirror/view';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

export type EditorLanguage = 'python' | 'html' | 'css' | 'js' | 'java' | 'sql';

export interface CodeEditorHandle {
  insertSnippet: (text: string, cursorBackOffset?: number) => void;
}

const bitwardStudioTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#090b0f',
      color: '#e2e8f0',
      height: '100%',
      fontSize: '15px',
    },
    '.cm-scroller': {
      fontFamily: 'var(--font-mono), ui-monospace, monospace',
      lineHeight: '1.6',
    },
    '.cm-content': {
      caretColor: '#34d399',
      paddingTop: '10px',
      paddingBottom: '10px',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#34d399',
      borderLeftWidth: '2px',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: '#16352e',
    },
    '.cm-gutters': {
      backgroundColor: '#0f1218',
      color: '#475569',
      borderRight: '1px solid #252b38',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#14171f',
      color: '#34d399',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(16, 185, 129, 0.06)',
    },
  },
  { dark: true }
);

const bitwardHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: tags.keyword, color: '#34d399', fontWeight: 'bold' },
    { tag: [tags.name, tags.deleted, tags.character, tags.propertyName, tags.macroName], color: '#e2e8f0' },
    { tag: [tags.function(tags.variableName), tags.labelName], color: '#2dd4bf' },
    { tag: [tags.color, tags.constant(tags.name), tags.standard(tags.name)], color: '#fbbf24' },
    { tag: [tags.definition(tags.name), tags.separator], color: '#f8fafc' },
    { tag: [tags.typeName, tags.className, tags.number, tags.changed, tags.annotation, tags.modifier, tags.self, tags.namespace], color: '#10b981' },
    { tag: [tags.operator, tags.operatorKeyword, tags.url, tags.escape, tags.regexp, tags.link, tags.special(tags.string)], color: '#f59e0b' },
    { tag: [tags.meta, tags.comment], color: '#64748b', fontStyle: 'italic' },
    { tag: tags.string, color: '#fde68a' },
    { tag: tags.tagName, color: '#fb7185' },
    { tag: tags.attributeName, color: '#2dd4bf' },
  ])
);

interface CodeEditorProps {
  value: string;
  language: EditorLanguage;
  onChange: (nextValue: string) => void;
  onRunShortcut?: () => void;
  onCheckShortcut?: () => void;
}

export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(
  function CodeEditor(
    { value, language, onChange, onRunShortcut, onCheckShortcut },
    ref
  ) {
    const viewRef = useRef<EditorView | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        insertSnippet(text: string, cursorBackOffset = 0) {
          const view = viewRef.current;
          if (!view) return;
          const { from, to } = view.state.selection.main;
          const anchor = Math.max(from, from + text.length - cursorBackOffset);
          view.dispatch({
            changes: { from, to, insert: text },
            selection: { anchor },
          });
          view.focus();
        },
      }),
      []
    );

    const extensions = useMemo(() => {
      const langExt =
        language === 'python'
          ? python()
          : language === 'html'
            ? html()
            : language === 'css'
              ? css()
              : language === 'java'
                ? java()
                : language === 'sql'
                  ? sql()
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

      return [langExt, bitwardHighlight, shortcuts];
    }, [language, onRunShortcut, onCheckShortcut]);

    return (
      <div className="h-full w-full overflow-hidden bg-[#090b0f]">
        <CodeMirror
          value={value}
          height="100%"
          theme={bitwardStudioTheme}
          extensions={extensions}
          onChange={onChange}
          onCreateEditor={(view) => {
            viewRef.current = view;
          }}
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
);
