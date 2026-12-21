import { useRef, type KeyboardEvent } from 'react';
import { useAppStore } from '../../stores/useAppStore';

interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  placeholder?: string;
  label?: string;
  rightSlot?: React.ReactNode;
  minHeight?: string;
  onExecuteShortcut?: () => void;
  invalid?: boolean;
}

export function CodeEditor({
  value,
  onChange,
  readOnly = false,
  placeholder = 'Paste or type here...',
  label,
  rightSlot,
  minHeight = '320px',
  onExecuteShortcut,
  invalid = false,
}: CodeEditorProps) {
  const { prefs } = useAppStore();
  const gutterRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lines = (value || '').split('\n');
  const lineCount = Math.max(lines.length, 1);

  const handleScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onExecuteShortcut) {
      e.preventDefault();
      onExecuteShortcut();
      return;
    }
    if (e.key === 'Tab' && !readOnly && onChange) {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${value.slice(0, start)}  ${value.slice(end)}`;
      onChange(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div
      className={`flex flex-col border bg-[#0d0e0c] overflow-hidden ${
        invalid ? 'border-danger' : 'border-line focus-within:border-accent'
      } transition-colors`}
    >
      {(label || rightSlot) && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-surface border-b border-line text-xs">
          <span className="font-heading font-semibold text-muted tracking-wide">{label}</span>
          <div className="flex items-center gap-2">{rightSlot}</div>
        </div>
      )}
      <div className="relative flex flex-1 overflow-hidden" style={{ minHeight }}>
        {prefs.lineNumbers && (
          <div
            ref={gutterRef}
            aria-hidden="true"
            className="select-none overflow-hidden py-3 px-2.5 text-right bg-[#131511] border-r border-line/60 text-[#5d6257] font-mono leading-[1.6] shrink-0"
            style={{ fontSize: `${prefs.editorFontSize}px`, minWidth: '2.6rem' }}
          >
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
        )}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          placeholder={placeholder}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className={`code-area flex-1 w-full bg-transparent text-ink py-3 px-3 resize-none focus:outline-none leading-[1.6] placeholder:text-[#565b51] ${
            prefs.wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre overflow-x-auto'
          }`}
          style={{ fontSize: `${prefs.editorFontSize}px`, minHeight }}
          aria-label={label || 'Code editor'}
        />
      </div>
    </div>
  );
}
