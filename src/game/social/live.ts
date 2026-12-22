import { useEffect, useReducer } from 'react';
import type { ContentItem } from '../types';
import { useGame } from '../store';
import { agoDate, hashSeed, unit } from '../content/archive';
import { tonightById } from './tonight';
import { END_MIN, START_MIN, clockLabel } from '../../utils/time';

let lastMin = START_MIN;
let changedAt = 0;
useGame.subscribe((s) => {
  if (s.timeMin !== lastMin) { lastMin = s.timeMin; changedAt = performance.now(); }
});

/** Minutes into the night, with a fraction so counters can move between clock ticks. Never runs backwards. */
export function nowElapsed(): number {
  const whole = useGame.getState().timeMin - START_MIN;
  if (typeof performance === 'undefined' || !changedAt) return whole;
  return whole + Math.min(0.95, Math.max(0, (performance.now() - changedAt) / 6000));
}

/** How old the post says it is, in minutes at the start of the night. */
function startAge(item: ContentItem): number {
  if (item.daysAgo !== undefined) return item.daysAgo * 1440;
  const m = item.kind === 'post' ? item.timeLabel.match(/(\d+)\s*(m|h|d|w)/i) : null;
  if (m) return Number(m[1]) * { m: 1, h: 60, d: 1440, w: 10080 }[m[2].toLowerCase() as 'm']!;
  return 180 + unit(item.id) * 2400;
}

/** Share of a post's eventual engagement it has collected after `age` minutes. */
const reach = (age: number) => 1 - Math.exp(-Math.max(0, age) / 260);

export interface LiveCounts { likes: number; comments: number; shares: number; saves: number }

export function liveCounts(item: ContentItem, elapsed: number): LiveCounts {
  let factor: number;
  if (item.liveAt !== undefined) {
    // Posted tonight: climbs from nothing toward its total.
    const age = Math.max(0, elapsed - item.liveAt);
    factor = 0.012 + 0.988 * (1 - Math.exp(-age / 42));
  } else {
    const age = startAge(item);
    factor = age > 20_000 ? 1 + elapsed * 0.000004 : reach(age + elapsed) / Math.max(0.05, reach(age));
  }
  const at = (n: number | undefined, seed: number) => Math.floor((n || 0) * factor + (item.liveAt === undefined ? 0 : seed));
  return { likes: at(item.likes, 0), comments: at(item.commentsCount, 0), shares: at(item.shares, 0), saves: at(item.kind === 'reel' ? item.saves : 0, 0) };
}

/** Re-renders about once a second while mounted, for anything that ticks. */
export function useElapsed(active = true, every = 1100): number {
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const minute = useGame((s) => s.timeMin);
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => {
      const s = useGame.getState();
      if (!s.locked && !s.displayOff && s.modal === null) bump();
    }, every);
    return () => window.clearInterval(t);
  }, [active, every]);
  void minute;
  return nowElapsed();
}

export const useLive = (item: ContentItem, active = true): LiveCounts => liveCounts(item, useElapsed(active));

export function isGone(item: ContentItem, elapsed: number): boolean {
  const t = item.liveAt !== undefined ? tonightById(item.id) : undefined;
  return t?.gone !== undefined && t.gone <= elapsed;
}

/** "Just now", "14m", "2h"… for tonight's posts; the original label for everything else. */
export function ageLabel(item: ContentItem, elapsed: number, short = false): string {
  if (item.liveAt !== undefined) return sinceLabel(elapsed - item.liveAt, short);
  if (item.daysAgo !== undefined) return agoDate(item.daysAgo, short);
  return item.kind === 'post' ? item.timeLabel : short ? `${2 + Math.floor(unit(item.id) * 20)}h ago` : '';
}

export function sinceLabel(min: number, short = false): string {
  const m = Math.floor(min);
  if (m < 1) return short ? 'now' : 'Just now';
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h`;
}

export const dmTime = (at: number) => (at < START_MIN - 1400 ? `${Math.round((START_MIN - at) / 1440)}d` : clockLabel(Math.min(at, END_MIN)));

/** People you know who got to a reel before you did. */
const REEL_FRIENDS = ['sofia', 'luke', 'claudia', 'maya', 'matt', 'theo', 'rae'];
export function friendOn(item: ContentItem): { key: string; verb: string } | null {
  if (unit(`${item.id}fr`) > 0.42) return null;
  const key = REEL_FRIENDS[hashSeed(item.id) % REEL_FRIENDS.length];
  return key === (item.kind === 'reel' ? item.creator : item.author) ? null : { key, verb: unit(`${item.id}vb`) > 0.5 ? 'reposted' : 'liked' };
}

