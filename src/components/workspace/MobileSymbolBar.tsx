'use client';

import React from 'react';

interface SymbolKey {
  label: string;
  insert: string;
  back?: number;
}

const PYTHON_KEYS: SymbolKey[] = [
  { label: 'Tab', insert: '    ' },
  { label: '()', insert: '()', back: 1 },
  { label: ':', insert: ':' },
  { label: '""', insert: '""', back: 1 },
  { label: "''", insert: "''", back: 1 },
  { label: '=', insert: ' = ' },
  { label: '[]', insert: '[]', back: 1 },
  { label: '_', insert: '_' },
  { label: '#', insert: '# ' },
  { label: ',', insert: ', ' },
];

const WEB_KEYS: SymbolKey[] = [
  { label: 'Tab', insert: '  ' },
  { label: '<>', insert: '<>', back: 1 },
  { label: '/', insert: '/' },
  { label: '=', insert: '=' },
  { label: '""', insert: '""', back: 1 },
  { label: '{}', insert: '{}', back: 1 },
  { label: ':', insert: ': ' },
  { label: ';', insert: ';' },
  { label: '()', insert: '()', back: 1 },
];

interface MobileSymbolBarProps {
  mode: 'python' | 'web';
  onInsert: (text: string, cursorBackOffset?: number) => void;
}

export function MobileSymbolBar({ mode, onInsert }: MobileSymbolBarProps) {
  const keys = mode === 'python' ? PYTHON_KEYS : WEB_KEYS;

  return (
    <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto border-t border-[#252b38] bg-[#0f1218] px-2.5 py-1.5">
      {keys.map((item) => (
        <button
          key={item.label}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onInsert(item.insert, item.back ?? 0)}
          className="bw-btn shrink-0 mono-font text-xs font-semibold px-2.5 py-1.5 bg-[#1b202b] border border-[#252b38] text-slate-200 active:bg-emerald-500/25 active:border-emerald-400 cursor-pointer"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
