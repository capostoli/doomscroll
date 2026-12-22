import type { Person } from '../types';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      if (line && line.length + word.length + 1 > max) { out.push(line); line = word; } else line = line ? `${line} ${word}` : word;
    }
    out.push(line);
  }
  return out;
}

/**
 * Screenshot-style text posts (Notes statements, reposted tweets, quote cards) drawn as SVG,
 * so they stay sharp in a thumbnail and full screen.
 */
export function textTile(style: string, text: string, who: Person, tall = false): string {
  const W = 400;
  const H = tall ? 711 : 500;
  const mid = H / 2;
  const sans = '-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif';
  const block = (size: number, max: number, lh: number, x: number, y: number, attrs: string) => {
    const lines = wrap(text, max);
    const top = y - ((lines.length - 1) * size * lh) / 2 + size * 0.34;
    return { svg: `<text font-size="${size}" ${attrs}>${lines.map((l, i) => `<tspan x="${x}" y="${(top + i * size * lh).toFixed(1)}">${esc(l) || ' '}</tspan>`).join('')}</text>`, h: lines.length * size * lh };
  };
  let body = '';
  if (style === 'notes') {
    const b = block(21, 29, 1.42, 58, mid + 8, `font-family="${sans}" fill="#1c1c1e"`);
    const top = mid - b.h / 2;
    body = `<rect width="${W}" height="${H}" fill="#fff"/><text x="44" y="${top - 34}" font-family="${sans}" font-size="17" fill="#d9a400">‹ Notes</text><text x="356" y="${top - 34}" text-anchor="end" font-family="${sans}" font-size="17" font-weight="600" fill="#d9a400">Done</text>${b.svg}`;
  } else if (style === 'tweet') {
    const b = block(21, 28, 1.36, 54, mid + 20, `font-family="${sans}" fill="#0f1419"`);
    const top = mid + 20 - b.h / 2;
    body = `<rect width="${W}" height="${H}" fill="#fff"/><circle cx="74" cy="${top - 36}" r="20" fill="#cfd9de"/><text x="74" y="${top - 29}" text-anchor="middle" font-family="${sans}" font-size="19" font-weight="700" fill="#536471">${esc(who.name[0])}</text><text x="104" y="${top - 41}" font-family="${sans}" font-size="17" font-weight="700" fill="#0f1419">${esc(who.name.slice(0, 20))}</text><text x="104" y="${top - 21}" font-family="${sans}" font-size="15" fill="#536471">@${esc(who.handle.replace(/\./g, '_').slice(0, 22))}</text>${b.svg}`;
  } else if (style === 'dark') {
    const big = text.length < 46;
    const b = block(big ? 36 : 27, big ? 16 : 22, 1.2, 200, mid, `text-anchor="middle" font-family="${sans}" font-weight="800" fill="#fff"`);
    body = `<rect width="${W}" height="${H}" fill="#0e0e10"/>${b.svg}`;
  } else {
    const big = text.length < 46;
    const b = block(big ? 35 : 26, big ? 17 : 24, 1.26, 200, mid, `text-anchor="middle" font-family="Georgia,'Times New Roman',serif" fill="#3b3128"`);
    body = `<rect width="${W}" height="${H}" fill="#efe7da"/>${b.svg}<text x="200" y="${mid + b.h / 2 + 46}" text-anchor="middle" font-family="${sans}" font-size="12" letter-spacing="1" fill="#8d7f70">@${esc(who.handle)}</text>`;
  }
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}">${body}</svg>`)}`;
}
