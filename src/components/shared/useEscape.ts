import { useEffect, useRef } from 'react';

/**
 * A tiny LIFO escape stack for overlays, sheets, panels and app roots.
 * Only the topmost active handler runs, so closing a sheet never ALSO closes the
 * creator page or tab behind it. Inputs keep their first Escape: while a field is
 * focused the handlers are skipped so the field can dismiss the keyboard / blur.
 */
type EscapeEntry = { id: symbol; get: () => () => void };

const stack: EscapeEntry[] = [];
let listening = false;

function onGlobalKey(e: KeyboardEvent) {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  const target = e.target as HTMLElement | null;
  if (target && target.closest('input, textarea, [contenteditable="true"]')) return;
  for (let i = stack.length - 1; i >= 0; i--) {
    const fn = stack[i].get();
    if (typeof fn === 'function') {
      e.preventDefault();
      fn();
      break;
    }
  }
}

function ensureListener() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  window.addEventListener('keydown', onGlobalKey);
}

export function useEscapeKey(onEscape: () => void, active = true) {
  const ref = useRef(onEscape);
  ref.current = onEscape;
  const idRef = useRef<symbol | null>(null);
  if (!idRef.current) idRef.current = Symbol('escape');
  useEffect(() => {
    if (!active) return;
    ensureListener();
    const id = idRef.current as symbol;
    stack.push({ id, get: () => ref.current });
    return () => {
      const idx = stack.findIndex((entry) => entry.id === id);
      if (idx >= 0) stack.splice(idx, 1);
    };
  }, [active]);
}
