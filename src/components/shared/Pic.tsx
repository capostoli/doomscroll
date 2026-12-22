import type { CSSProperties, ImgHTMLAttributes } from 'react';

const LOOK: Record<string, string> = {
  w: 'sepia(.22) saturate(1.2) brightness(1.02)', c: 'hue-rotate(-8deg) saturate(.92) brightness(.94)', b: 'grayscale(1) contrast(1.08)', f: 'saturate(.72) contrast(.9) brightness(1.08)',
};

export interface Crop { x: number; y: number; zoom: number; look?: string }

/** Archive photos carry their framing in the URL fragment: `photo.jpg#c=X,Y,ZOOM[,look]`. */
export function readCrop(src: string): Crop | null {
  if (src.startsWith('data:')) return null;
  const at = src.indexOf('#c=');
  if (at < 0) return null;
  const [x, y, zoom, look] = src.slice(at + 3).split(',');
  return { x: Number(x) || 50, y: Number(y) || 50, zoom: Number(zoom) || 1, look };
}

export function picStyle(src: string | undefined): CSSProperties {
  const crop = src ? readCrop(src) : null;
  if (!crop) return {};
  const pos = `${crop.x}% ${crop.y}%`;
  return { objectPosition: pos, transform: `scale(${crop.zoom})`, transformOrigin: pos, filter: crop.look ? LOOK[crop.look] : undefined };
}

/** An image that honours its crop. The parent must clip (`overflow: hidden`). */
export function Pic({ src, style, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  return <img src={src} alt="" draggable={false} {...rest} style={{ ...picStyle(src), ...style }} />;
}
