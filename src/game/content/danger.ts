import type { ContentItem, EndingSnapshot, Stats, Tag } from '../types';
import { START_MIN, END_MIN, formatDuration } from '../../utils/time';

/* ─────────────────────────  Reality checks  ───────────────────────── */

export interface RealityMilestone {
  id: string;
  /** Minutes after 11:47 PM when this check arrives. */
  elapsed: number;
  kicker: string;
  title: string;
  lede: string;
  fact: string;
  source: string;
}

export const REALITY_MILESTONES: RealityMilestone[] = [
  {
    id: 'rc-hour-one',
    elapsed: 40,
    kicker: 'REALITY CHECK · 12:27 AM',
    title: 'You said five minutes. It’s been forty.',
    lede: 'This is where “just checking” turns into “one more.” Nothing terrible has happened yet — that’s how the loop works. It doesn’t need a crisis. It only needs you to stay for the next one.',
    fact: 'Adults need at least 7 hours of sleep, and sleep specialists recommend putting handheld screens away 30–60 minutes before bed. Half of US adults say they use a screen in bed every day — and 26% regularly choose screen time over the sleep they need.',
    source: 'American Academy of Sleep Medicine, 2025 Sleep Prioritization Survey (2,007 US adults)',
  },
  {
    id: 'rc-spiral',
    elapsed: 135,
    kicker: 'REALITY CHECK · 2:02 AM',
    title: 'Your body thinks something is wrong.',
    lede: 'You have been feeding your brain threats, comparisons and cliffhangers in the dark. It cannot tell the difference between a headline and a bear. So it keeps you alert — exactly the state the feed needs you to be in.',
    fact: 'Every extra hour of screen time after going to bed was linked to 59% higher odds of insomnia symptoms and 24 fewer minutes of sleep in a study of 45,202 students. Threatening content also keeps the amygdala and stress hormones active, so winding down gets harder the longer you scroll.',
    source: 'Frontiers in Psychiatry, 2025 (Norwegian student survey) · American Brain Foundation',
  },
  {
    id: 'rc-autopilot',
    elapsed: 225,
    kicker: 'REALITY CHECK · 3:32 AM',
    title: 'You stopped choosing an hour ago.',
    lede: 'This is the autopilot part. You are not reading captions. You are not enjoying this. You are not even bored, exactly. Your thumb is just looking for the next thing so you don’t have to feel the quiet.',
    fact: 'A 2026 systematic review and meta-analysis of 44 studies found doomscrolling associated with more anxiety (r = .35), more depression (r = .35), greater psychological distress (r = .51) and lower wellbeing (r = −.29). It is a correlation, not a life sentence — but it is a pattern worth noticing.',
    source: 'Li & Yin (2026), Frontiers in Psychology — 44 studies, 23 independent samples',
  },
  {
    id: 'rc-dawn',
    elapsed: 318,
    kicker: 'REALITY CHECK · 5:05 AM',
    title: 'The sky is turning grey. The feed is still here.',
    lede: 'Your 6:00 AM alarm is less than an hour away. If you close your eyes now, you get less than an hour of sleep. If you keep scrolling, you get none. The next thing you watch will not be worth the morning it costs.',
    fact: 'Missing even one night of sleep is linked to worse concentration, headaches, low mood and slower thinking the next day. Over time, repeated sleep loss is associated with higher risk of heart disease, high blood pressure and diabetes.',
    source: 'American Academy of Sleep Medicine, “Americans are ‘doomscrolling’ at bedtime” (2026)',
  },
];

export function getMilestone(id: string): RealityMilestone | undefined {
  return REALITY_MILESTONES.find((m) => m.id === id);
}

/* ─────────────────────────  Doom index  ───────────────────────── */

export function computeDoomIndex(stats: Stats, timeMin: number): number {
  const elapsed = Math.max(0, timeMin - START_MIN);
  const timePart = (elapsed / (END_MIN - START_MIN)) * 42;
  const moodPart = stats.dread * 0.17 + stats.envy * 0.14 + stats.numb * 0.22 + (100 - stats.focus) * 0.11 - stats.spark * 0.05;
  return Math.round(Math.max(0, Math.min(100, timePart + moodPart - 6)));
}

export function doomBand(v: number): { label: string; color: string; note: string } {
  if (v < 20) return { label: 'Low', color: '#7fdcc4', note: 'Still mostly your own brain.' };
  if (v < 40) return { label: 'Building', color: '#f3d28c', note: 'The loop is warming up.' };
  if (v < 60) return { label: 'Elevated', color: '#f5ad5c', note: 'The feed is steering now.' };
  if (v < 80) return { label: 'Heavy', color: '#ff8a7a', note: 'You are being scrolled as much as scrolling.' };
  return { label: 'Severe', color: '#ff5d6c', note: 'Tonight is spending you.' };
}

/* ─────────────────────────  Feed mix  ───────────────────────── */

const DREAD_TAGS: Tag[] = ['dread', 'world', 'outrage', 'anxiety', 'conspiracy', 'truecrime', 'health', 'news'];
const ENVY_TAGS: Tag[] = ['envy', 'luxury', 'travel', 'relationship', 'glowup', 'home', 'fashion'];
const COMFORT_TAGS: Tag[] = ['cute', 'comfort', 'food', 'asmr'];

export type FeedMixKey = 'dread' | 'envy' | 'comfort' | 'meta';

export interface FeedMixSlice {
  key: FeedMixKey;
  label: string;
  pct: number;
  color: string;
  note: string;
}

const MIX_META: Record<FeedMixKey, { label: string; color: string; note: string }> = {
  dread: { label: 'Dread-coded', color: '#ff7679', note: 'News, outrage, health scares, threat' },
  envy: { label: 'Comparison fuel', color: '#f5ad5c', note: 'Travel, homes, glow-ups, other people’s wins' },
  comfort: { label: 'Comfort content', color: '#7fdcc4', note: 'Pets, recipes, soft reminders, ASMR' },
  meta: { label: 'Relatable / meta', color: '#b9a8ff', note: '“Literally me”, storytime, mirror posts' },
};

/**
 * Every item lands in exactly ONE bucket (dread > envy > comfort > relatable/meta),
 * so the four slices always add up to 100% and the recap chart agrees with the
 * written insights. Percentages use largest-remainder rounding to sum to exactly 100.
 */
export function feedMixBucket(item: Pick<ContentItem, 'tags'>): FeedMixKey {
  const has = (keys: Tag[]) => item.tags.some((t) => keys.includes(t));
  if (has(DREAD_TAGS)) return 'dread';
  if (has(ENVY_TAGS)) return 'envy';
  if (has(COMFORT_TAGS)) return 'comfort';
  return 'meta';
}

export function computeFeedMix(items: ContentItem[]): FeedMixSlice[] {
  const keys: FeedMixKey[] = ['dread', 'envy', 'comfort', 'meta'];
  const counts: Record<FeedMixKey, number> = { dread: 0, envy: 0, comfort: 0, meta: 0 };
  for (const item of items) counts[feedMixBucket(item)] += 1;
  const n = items.length;
  if (n === 0) {
    return keys.map((key) => ({ key, ...MIX_META[key], pct: 0 }));
  }
  const raw = keys.map((key) => ({ key, exact: (counts[key] / n) * 100 }));
  const pcts: Record<FeedMixKey, number> = { dread: 0, envy: 0, comfort: 0, meta: 0 };
  let used = 0;
  for (const r of raw) {
    pcts[r.key] = Math.floor(r.exact);
    used += pcts[r.key];
  }
  const order = [...raw].sort((a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)));
  for (let i = 0; i < 100 - used; i++) pcts[order[i % order.length].key] += 1;
  return keys.map((key) => ({ key, ...MIX_META[key], pct: pcts[key] }));
}

/* ─────────────────────────  Live body / brain readout  ───────────────────────── */

export interface BodyReadout {
  key: 'sleep' | 'stress' | 'attention' | 'compare';
  label: string;
  value: string;
  detail: string;
  tone: 'ok' | 'warn' | 'bad';
}

export function computeBodyReadout(stats: Stats, timeMin: number): BodyReadout[] {
  const leftMin = Math.max(0, END_MIN - timeMin);
  const sleep: BodyReadout =
    leftMin <= 0
      ? { key: 'sleep', label: 'Sleep left tonight', value: 'None', detail: 'The 6:00 AM alarm is already ringing.', tone: 'bad' }
      : leftMin < 90
        ? { key: 'sleep', label: 'Sleep left tonight', value: formatDuration(leftMin), detail: 'Not a night. A nap with consequences.', tone: 'bad' }
        : leftMin < 240
          ? { key: 'sleep', label: 'Sleep left tonight', value: formatDuration(leftMin), detail: 'If you stopped right now — which you can.', tone: 'warn' }
          : { key: 'sleep', label: 'Sleep left tonight', value: formatDuration(leftMin), detail: 'Still enough to wake up human. Stop now.', tone: 'ok' };

  const stress: BodyReadout =
    stats.dread >= 70
      ? { key: 'stress', label: 'Stress response', value: 'Wired', detail: 'Threat-scanning. Cortisol still circulating.', tone: 'bad' }
      : stats.dread >= 50
        ? { key: 'stress', label: 'Stress response', value: 'Elevated', detail: 'Still bracing for the next bad headline.', tone: 'warn' }
        : { key: 'stress', label: 'Stress response', value: 'Settled', detail: 'Your body is still mostly at rest.', tone: 'ok' };

  const attention: BodyReadout =
    stats.numb >= 62
      ? { key: 'attention', label: 'Attention', value: 'Buffering', detail: 'Not reading. Not choosing. Just thumb.', tone: 'bad' }
      : stats.focus < 56
        ? { key: 'attention', label: 'Attention', value: 'Frayed', detail: 'Every app switch charges a focus tax.', tone: 'warn' }
        : { key: 'attention', label: 'Attention', value: 'Mostly yours', detail: 'You can still follow a long sentence.', tone: 'ok' };

  const compare: BodyReadout =
    stats.envy >= 66
      ? { key: 'compare', label: 'Comparison', value: 'Measuring', detail: 'Their edited Tuesday vs. your real 3 AM.', tone: 'bad' }
      : stats.envy >= 46
        ? { key: 'compare', label: 'Comparison', value: 'Simmering', detail: '“Must be nice” is doing quiet damage.', tone: 'warn' }
        : { key: 'compare', label: 'Comparison', value: 'Grounded', detail: 'Other people’s highlights still feel like TV.', tone: 'ok' };

  return [sleep, stress, attention, compare];
}

/* ─────────────────────────  The cost of tonight (ending recap)  ───────────────────────── */

export interface NightCost {
  elapsedLabel: string;
  doomIndex: number;
  doomLabel: string;
  doomColor: string;
  sleepLeftLabel: string;
  sleepNote: string;
  trade: string;
  morningForecast: string;
  rows: Array<{ key: string; label: string; value: string; note: string; tone: 'ok' | 'warn' | 'bad' }>;
}

export function attentionTrade(elapsedMin: number): string {
  const pages = Math.max(1, Math.round(elapsedMin * 0.9));
  const episodes = (elapsedMin / 42).toFixed(1);
  const cycles = Math.floor(elapsedMin / 90);
  if (elapsedMin < 30) return `About ${pages} pages of a paperback — or one chapter, at least.`;
  if (cycles >= 2) return `About ${pages} pages of a paperback, ${episodes} episodes of a show you actually like, or ${cycles} complete 90-minute sleep cycles.`;
  if (cycles >= 1) return `About ${pages} pages of a paperback, ${episodes} episodes of something good, or a full 90-minute sleep cycle.`;
  return `About ${pages} pages of a paperback — or ${episodes} episodes of something you’d actually remember.`;
}

export function computeNightCost(s: EndingSnapshot): NightCost {
  const elapsed = Math.max(0, s.timeMin - START_MIN);
  const doomIndex = computeDoomIndex(s.stats, s.timeMin);
  const band = doomBand(doomIndex);
  const leftMin = Math.max(0, END_MIN - s.timeMin);
  const sleepLeftLabel = leftMin <= 0 ? '0m' : formatDuration(leftMin);
  const sleepNote =
    s.reason === 'alarm' || leftMin <= 0
      ? 'You spent the entire night window on the phone. Sleep debt like this follows you into the afternoon.'
      : leftMin < 90
        ? `If you close your eyes now, you get ${formatDuration(leftMin)} before the alarm. It isn’t enough — but it’s not nothing.`
        : `If you close your eyes now, you still get ${formatDuration(leftMin)} before your 6:00 AM alarm. The next scroll costs minutes from this.`;

  const morningForecast =
    s.reason === 'alarm'
      ? 'You have not slept. Expect a headache, a short fuse, slow thinking and a 9:00 AM shift that starts in three hours.'
      : elapsed < 55
        ? 'Tomorrow-you wakes up on time, mostly human, and never thinks about tonight’s feed again.'
        : s.stats.dread >= Math.max(s.stats.envy, s.stats.numb)
          ? 'You may wake up with a tight chest and a vague sense of threat — even though nothing happened. That’s the feed’s leftovers, not your life.'
          : s.stats.envy >= Math.max(s.stats.dread, s.stats.numb)
            ? 'You may wake up measuring your ordinary morning against someone else’s edited one. The comparison fades faster if you don’t reopen the app.'
            : 'You may wake up foggy and flat, reaching for the phone before your feet touch the floor. That’s the loop asking for its next hit.';

  const rows: NightCost['rows'] = [
    {
      key: 'sleep',
      label: 'Sleep',
      value: s.reason === 'alarm' ? '0h 00m before the alarm' : `${sleepLeftLabel} still possible`,
      note: s.reason === 'alarm' ? 'A full night of recovery, spent on a glowing rectangle.' : 'The single most valuable thing the feed took from you tonight.',
      tone: s.reason === 'alarm' || leftMin < 90 ? 'bad' : leftMin < 240 ? 'warn' : 'ok',
    },
    {
      key: 'focus',
      label: 'Focus',
      value: `${Math.round(s.stats.focus)} / 100`,
      note: `Lowest tonight: ${Math.round(s.lowestFocus ?? s.stats.focus)}. Focus doesn’t just come back because you close the app; it comes back when you sleep.`,
      tone: s.stats.focus < 55 ? 'bad' : s.stats.focus < 75 ? 'warn' : 'ok',
    },
    {
      key: 'stress',
      label: 'Nervous system',
      value: `Dread ${Math.round(s.stats.dread)} · Envy ${Math.round(s.stats.envy)}`,
      note: 'Threat + comparison are the two cheapest ways to hold a human’s attention. They were rented out all night.',
      tone: s.stats.dread >= 60 || s.stats.envy >= 60 ? 'bad' : s.stats.dread >= 45 || s.stats.envy >= 45 ? 'warn' : 'ok',
    },
    {
      key: 'numb',
      label: 'Numbness',
      value: `${Math.round(s.stats.numb)} / 100`,
      note: s.stats.numb >= 55 ? 'You weren’t entertained — you were buffering. That flatness is the loop’s signature.' : 'You stayed engaged enough that the feed never had to drag you.',
      tone: s.stats.numb >= 55 ? 'bad' : s.stats.numb >= 35 ? 'warn' : 'ok',
    },
  ];

  return {
    elapsedLabel: formatDuration(elapsed),
    doomIndex,
    doomLabel: band.label,
    doomColor: band.color,
    sleepLeftLabel,
    sleepNote,
    trade: attentionTrade(elapsed),
    morningForecast,
    rows,
  };
}
