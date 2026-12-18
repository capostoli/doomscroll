import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent, type WheelEvent as ReactWheelEvent } from 'react';
import type { AppId, ReelItem } from '../../game/types';
import { useGame } from '../../game/store';
import { getItemById } from '../../game/content/config';
import { sound } from '../../utils/sound';

export const REEL_H = 780;

export interface HeartBurst {
  id: number;
  x: number;
  y: number;
  rot: number;
}

export function useReelDeck(feedKey: string, poolId: string, app: AppId, surface: string) {
  const ids = useGame((s) => s.feeds[feedKey]?.ids) ?? [];
  const storeIndex = useGame((s) => s.feeds[feedKey]?.index ?? 0);
  const ensureFeed = useGame((s) => s.ensureFeed);
  const loadMore = useGame((s) => s.loadMore);
  const goNextStore = useGame((s) => s.goNext);
  const goPrevStore = useGame((s) => s.goPrev);
  const viewItem = useGame((s) => s.viewItem);
  const engage = useGame((s) => s.engage);
  const pushToast = useGame((s) => s.pushToast);

  const [center, setCenter] = useState<number>(storeIndex);
  const centerRef = useRef(storeIndex);
  const animatingRef = useRef(false);
  const [animating, setAnimating] = useState(false);
  const [offset, setOffset] = useState(0);
  const [dragPx, setDragPx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [snapBack, setSnapBack] = useState(false);
  const [paused, setPaused] = useState(false);
  const [bursts, setBursts] = useState<HeartBurst[]>([]);
  const burstSeq = useRef(0);
  const dragRef = useRef<{ pointerId: number; startY: number; startDrag: number; startTime: number; moved: boolean; active: boolean } | null>(null);
  const suppressClickRef = useRef(false);
  const tapTimer = useRef<number | null>(null);
  const lastTapRef = useRef<{ t: number; id: string } | null>(null);
  const lastWheelRef = useRef(0);
  const tapCount = useRef(0);

  useEffect(() => {
    ensureFeed(feedKey, poolId, 3);
  }, [feedKey, poolId, ensureFeed]);

  // keep the store index in sync if it was changed from outside while idle
  useEffect(() => {
    if (!animatingRef.current && storeIndex !== centerRef.current) {
      centerRef.current = storeIndex;
      setCenter(storeIndex);
    }
  }, [storeIndex]);

  const prevId = ids[center - 1];
  const centerId = ids[center];
  const nextId = ids[center + 1];

  // Always keep the next slide pre-loaded.
  useEffect(() => {
    if (!centerId) return;
    if (ids.length <= center + 2) loadMore(feedKey, poolId);
  }, [center, ids.length, centerId, feedKey, poolId, loadMore]);

  // Warm the browser cache for the upcoming two reels (photo + motion clip) so a swipe never flashes.
  useEffect(() => {
    for (const id of [ids[center + 1], ids[center + 2]]) {
      if (!id) continue;
      const upcoming = getItemById(id) as ReelItem | undefined;
      if (!upcoming) continue;
      const img = new Image();
      img.decoding = 'async';
      img.src = upcoming.media;
      if (upcoming.video) {
        const v = document.createElement('video');
        v.preload = 'metadata';
        v.muted = true;
        v.src = upcoming.video;
      }
    }
  }, [center, ids]);

  // Register the active item view + reset playback state when the active slide settles.
  useEffect(() => {
    if (centerId) viewItem(centerId, app, surface);
    setPaused(false);
    setOffset(0);
    setDragPx(0);
    setSnapBack(false);
  }, [centerId, app, surface, viewItem]);

  useEffect(() => {
    return () => {
      if (tapTimer.current) window.clearTimeout(tapTimer.current);
    };
  }, []);

  // Space toggles play/pause while this feed is the active screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const t = e.target as HTMLElement | null;
      if (t && t.closest('input, textarea, [contenteditable="true"]')) return;
      const st = useGame.getState();
      if (st.phase !== 'playing' || st.modal !== null || st.locked || st.displayOff) return;
      if (st.screen !== app) return;
      if (document.querySelector('.sheet-layer, .story-viewer, .tt-creator-page, .tt-create-overlay, .ig-creator-page, .ig-post-modal, .ig-create, .ig-overlay-panel, .fb-overlay')) return;
      e.preventDefault();
      setPaused((p) => !p);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [app]);

  const item = centerId ? (getItemById(centerId) as ReelItem | undefined) : undefined;

  const slide = useCallback(
    (dir: 1 | -1) => {
      if (animatingRef.current) return;
      const st = useGame.getState();
      const feed = st.feeds[feedKey];
      if (!feed) return;
      if (dir < 0 && feed.index <= 0) {
        setSnapBack(true);
        setDragPx(0);
        window.setTimeout(() => setSnapBack(false), 200);
        return;
      }
      animatingRef.current = true;
      setAnimating(true);
      setDragging(false);
      setSnapBack(false);
      setDragPx(0);
      dragRef.current = null;
      if (tapTimer.current) {
        window.clearTimeout(tapTimer.current);
        tapTimer.current = null;
      }
      sound.swipe();
      if (dir > 0) goNextStore(feedKey, poolId);
      else goPrevStore(feedKey);
      setOffset(-dir * REEL_H);
      window.setTimeout(() => {
        const cur = useGame.getState();
        const f = cur.feeds[feedKey];
        const newIndex = f ? f.index : Math.max(0, centerRef.current + dir);
        centerRef.current = newIndex;
        setCenter(newIndex);
        setAnimating(false);
        animatingRef.current = false;
        setOffset(0);
      }, 260);
    },
    [feedKey, poolId, goNextStore, goPrevStore],
  );

  const onWheel = useCallback(
    (e: ReactWheelEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.sheet-layer') || target.closest('[data-no-swipe]')) return;
      const now = performance.now();
      if (now - lastWheelRef.current < 420) return;
      if (Math.abs(e.deltaY) < 18) return;
      lastWheelRef.current = now;
      slide(e.deltaY > 0 ? 1 : -1);
    },
    [slide],
  );

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, input, a, .sheet-layer, [data-no-swipe], .reel-controls, .tt-rail, .ig-rail, .fb-rail, .tt-top, .ig-top, .fb-top')) return;
    if (animatingRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startDrag: 0,
      startTime: performance.now(),
      moved: false,
      active: true,
    };
  }, []);

  const onPointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || !d.active || d.pointerId !== e.pointerId) return;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.abs(dy) > 8) {
      d.moved = true;
      setDragging(true);
      setSnapBack(false);
      setPaused(false);
      try {
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    if (!d.moved) return;
    let next = dy;
    // scale gesture space to the fixed 1600×900 stage rendered size
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const factor = REEL_H / (rect.height || REEL_H);
    next = dy * factor;
    if (next > 0 && centerRef.current <= 0) next *= 0.22;
    if (next < 0 && !ids[centerRef.current + 1] && !animatingRef.current) next *= 0.4;
    setDragPx(next);
  }, [ids]);

  const finishDrag = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d) return;
      dragRef.current = null;
      if (!d.moved) return;
      const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
      const factor = REEL_H / (rect.height || REEL_H);
      const dy = (e.clientY - d.startY) * factor;
      const dt = Math.max(1, performance.now() - d.startTime);
      const velocity = Math.abs(dy) / dt;
      suppressClickRef.current = true;
      window.setTimeout(() => { suppressClickRef.current = false; }, 90);
      setDragging(false);
      // read latest drag from computed dy (dragPx ref may lag a frame)
      setDragPx(dy);
      if (Math.abs(dy) > 78 || velocity > 0.42) {
        slide(dy < 0 ? 1 : -1);
      } else {
        setSnapBack(true);
        setDragPx(0);
        window.setTimeout(() => setSnapBack(false), 210);
      }
    },
    [slide],
  );

  const onPointerCancel = useCallback(() => {
    dragRef.current = null;
    setDragging(false);
    setSnapBack(true);
    setDragPx(0);
    window.setTimeout(() => setSnapBack(false), 200);
  }, []);

  const addBurst = useCallback((x: number, y: number) => {
    const id = ++burstSeq.current;
    const rot = (Math.random() * 2 - 1) * 18;
    setBursts((b) => [...b, { id, x, y, rot }]);
    window.setTimeout(() => setBursts((b) => b.filter((h) => h.id !== id)), 900);
  }, []);

  const onTap = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>, explicitLike?: () => void) => {
      if (suppressClickRef.current) return;
      const st = useGame.getState();
      const cur = st.feeds[feedKey];
      if (!cur) return;
      const id = cur.ids[cur.index];
      if (!id) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const now = performance.now();
      const last = lastTapRef.current;
      if (last && last.id === id && now - last.t < 320) {
        if (tapTimer.current) {
          window.clearTimeout(tapTimer.current);
          tapTimer.current = null;
        }
        lastTapRef.current = null;
        addBurst(x, y);
        const inter = useGame.getState().interactions[id];
        if (!inter?.liked) {
          if (explicitLike) explicitLike();
          else useGame.getState().engage(id, 'like');
        } else {
          sound.like();
        }
        // a double-tap means the video is playing
        setPaused(false);
      } else {
        lastTapRef.current = { t: now, id };
        tapTimer.current = window.setTimeout(() => {
          tapCount.current += 1;
          setPaused((p) => !p);
          tapTimer.current = null;
        }, 270);
      }
    },
    [feedKey, addBurst],
  );

  const togglePause = useCallback(() => setPaused((p) => !p), []);

  const trackStyle: CSSProperties = {
    transform: `translate3d(0, ${-REEL_H + offset + dragPx}px, 0)`,
    transition: animating ? 'transform 260ms cubic-bezier(0.22, 0.82, 0.24, 1)' : dragging ? 'none' : snapBack ? 'transform 200ms cubic-bezier(0.22, 0.82, 0.24, 1)' : 'none',
  };

  const deckProps = {
    onWheel,
    onPointerDown,
    onPointerMove,
    onPointerUp: finishDrag,
    onPointerCancel,
  };

  return {
    item,
    itemId: centerId,
    slots: {
      prev: prevId ? (getItemById(prevId) as ReelItem | undefined) : undefined,
      center: item,
      next: nextId ? (getItemById(nextId) as ReelItem | undefined) : undefined,
    },
    paused,
    setPaused,
    togglePause,
    animating,
    dragging,
    trackStyle,
    deckProps,
    onTap,
    bursts,
    slide,
    pushToast,
  };
}
