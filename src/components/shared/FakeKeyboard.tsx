import { useState } from 'react';
import { Delete } from 'lucide-react';

const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

export function FakeKeyboard({
  theme = 'dark',
  value,
  onChange,
  onSubmit,
  returnLabel = 'return',
  suggestions = ['I', 'Love', 'This'],
}: {
  theme?: 'dark' | 'light';
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  returnLabel?: string;
  suggestions?: string[];
}) {
  const [shift, setShift] = useState(true);
  const [numbers, setNumbers] = useState(false);
  const press = (ch: string) => {
    onChange(value + ch);
    if (shift) setShift(false);
  };
  const backspace = () => onChange(value.slice(0, -1));
  const trimmed = value.trim();
  const sug = trimmed.length > 13
    ? [suggestions[0], value, suggestions[2] || 'Goodnight']
    : trimmed
      ? [value, `${value} 😭`, `${value}!!`]
      : suggestions;

  const numberRows = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['-', '/', ':', ';', '(', ')', '$', '&', '@', '"'],
    ['.', ',', '?', '!', "'", '#', '%', '°', '*', '+'],
  ];

  return (
    <div className={`fake-kb fake-kb-${theme}`} data-no-swipe>
      <div className="kb-suggestions">
        {sug.slice(0, 3).map((s, i) => (
          <button
            key={i}
            type="button"
            className="kb-suggestion"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => onChange(s)}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="kb-rows">
        {(numbers ? numberRows : ROWS).map((row, ri) => (
          <div className="kb-row" key={ri}>
            {ri === 2 && !numbers && (
              <button
                type="button"
                className={`kb-key kb-fn kb-shift ${shift ? 'kb-active' : ''}`}
                aria-label="Shift"
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => setShift((s) => !s)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 4l8 8h-5v7H9v-7H4l8-8z" fill="currentColor" /></svg>
              </button>
            )}
            {row.map((k) => {
              const ch = numbers ? k : shift ? k.toUpperCase() : k;
              return (
                <button
                  key={k}
                  type="button"
                  className="kb-key"
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => press(ch)}
                >
                  {ch}
                </button>
              );
            })}
            {ri === 2 && !numbers && (
              <button type="button" className="kb-key kb-fn kb-back" onPointerDown={(e) => e.preventDefault()} onClick={backspace} aria-label="Backspace">
                <Delete size={21} strokeWidth={1.8} />
              </button>
            )}
          </div>
        ))}
        <div className="kb-row kb-bottom-row">
          <button type="button" className="kb-key kb-fn kb-wide" onPointerDown={(e) => e.preventDefault()} onClick={() => setNumbers((n) => !n)}>
            {numbers ? 'ABC' : '123'}
          </button>
          <button type="button" className="kb-key kb-fn" aria-label="Emoji" onPointerDown={(e) => e.preventDefault()} onClick={() => press(value ? '🙂' : '😭')}>
            <span className="kb-emoji">☺</span>
          </button>
          <button type="button" className="kb-key kb-space" onPointerDown={(e) => e.preventDefault()} onClick={() => press(' ')}>
            space
          </button>
          <button
            type="button"
            className={`kb-key kb-return ${value.trim() ? 'kb-ready' : ''}`}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              if (value.trim()) onSubmit();
            }}
          >
            {returnLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
