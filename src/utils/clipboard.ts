/**
 * Copy text with a graceful fallback for browsers / contexts where the async
 * Clipboard API is unavailable or rejects (non-secure contexts, permissions, headless).
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the textarea fallback */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = typeof document.execCommand === 'function' && document.execCommand('copy');
    ta.remove();
    return !!ok;
  } catch {
    return false;
  }
}

/** Fake-but-stable share permalink used by the in-game share / copy-link surfaces. */
export function shareLink(kind: 'tiktok' | 'instagram' | 'facebook', id: string): string {
  return `https://capostoli.github.io/doomscroll/#${kind}/${id}`;
}
