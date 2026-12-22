import type { ClockStyle, ContentItem, Customization, HandSide, PhoneFinish, SkinTone, WallpaperId } from '../types';
import { TIKTOK_REELS } from './tiktok';
import { TIKTOK_REELS_2026 } from './tiktok-2026';
import { IG_POSTS, IG_REELS, IG_STORIES } from './instagram';
import { IG_POSTS_2026, IG_REELS_2026 } from './instagram-2026';
import { FB_POSTS, FB_REELS, FB_STORIES } from './facebook';
import { FB_POSTS_2026, FB_REELS_2026 } from './facebook-2026';

import { archiveItemById } from './archive';
import { ownItemById } from './own';
import { tonightById } from '../social/tonight';

export const ALL_TT_REELS = [...TIKTOK_REELS, ...TIKTOK_REELS_2026];
export const ALL_IG_REELS = [...IG_REELS, ...IG_REELS_2026];
export const ALL_IG_POSTS = [...IG_POSTS, ...IG_POSTS_2026];
export const ALL_FB_POSTS = [...FB_POSTS, ...FB_POSTS_2026];
export const ALL_FB_REELS = [...FB_REELS, ...FB_REELS_2026];

export const POOLS = {
  ttForYou: ALL_TT_REELS,
  igReels: ALL_IG_REELS,
  igHome: ALL_IG_POSTS,
  fbHome: ALL_FB_POSTS,
  fbFriends: ALL_FB_POSTS.filter((p) =>
    [
      'fb-lost-dog', 'fb-ashley-engaged', 'fb-brenda-pancakes', 'fb-mike-day47', 'fb-linda-italy', 'fb-biscuit-lost',
      'fb-jerry-storm', 'fb-karen-lawn', 'fb-pastor-jim', 'fb-linda-lake-memory', 'fb-bob-jerky',
    ].includes(p.id),
  ),
  fbGroups: ALL_FB_POSTS.filter((p) => !!p.group),
  fbReels: ALL_FB_REELS,
} satisfies Record<string, ContentItem[]>;

export type PoolId = keyof typeof POOLS;

export function getPool(poolId: string): ContentItem[] {
  return (POOLS as Record<string, ContentItem[]>)[poolId] || [];
}

/** Everything in the feeds by one person, across apps. */
export function feedItemsBy(key: string): ContentItem[] {
  const seen = new Map<string, ContentItem>();
  for (const pool of Object.values(POOLS)) {
    for (const item of pool as ContentItem[]) if ((item.kind === 'reel' ? item.creator : item.author) === key) seen.set(item.id, item);
  }
  return [...seen.values()];
}

const FEED_INDEX = new Map<string, ContentItem>(Object.values(POOLS).flatMap((pool) => (pool as ContentItem[]).map((i) => [i.id, i] as const)));
const MINE = new Map<string, ContentItem>();
export const registerMyPost = (item: ContentItem) => { MINE.set(item.id, item); };

/** Looks through the feeds, tonight's posts, your own posts and creator archives. */
export function getItemById(id: string): ContentItem | undefined {
  return FEED_INDEX.get(id) || tonightById(id)?.item || MINE.get(id) || ownItemById(id) || archiveItemById(id, feedItemsBy);
}

export const STORIES = {
  instagram: IG_STORIES,
  facebook: FB_STORIES,
};

export interface Option<T extends string> {
  id: T;
  label: string;
  sub?: string;
}

export const SKIN_OPTIONS: Array<Option<SkinTone> & { swatch: string }> = [
  { id: 'fair', label: 'Fair', swatch: 'linear-gradient(135deg,#f3d2c0,#dfb19c)' },
  { id: 'sand', label: 'Sand', swatch: 'linear-gradient(135deg,#e3b596,#c58f73)' },
  { id: 'bronze', label: 'Bronze', swatch: 'linear-gradient(135deg,#c58d67,#9a6547)' },
  { id: 'umber', label: 'Umber', swatch: 'linear-gradient(135deg,#996646,#6f4630)' },
  { id: 'espresso', label: 'Espresso', swatch: 'linear-gradient(135deg,#6c4431,#472b1f)' },
];

export const HAND_OPTIONS: Array<Option<HandSide>> = [
  { id: 'left', label: 'Left hand' },
  { id: 'right', label: 'Right hand' },
];

export const FINISH_OPTIONS: Array<Option<PhoneFinish> & { c1: string; c2: string; glow: string }> = [
  { id: 'graphite', label: 'Graphite', c1: '#4a4f5a', c2: '#17191e', glow: 'rgba(140,160,190,0.22)' },
  { id: 'copper', label: 'Copper', c1: '#e2a074', c2: '#8d5233', glow: 'rgba(226,160,116,0.35)' },
  { id: 'sage', label: 'Sage', c1: '#a8c1ad', c2: '#5e7a69', glow: 'rgba(140,180,155,0.35)' },
  { id: 'cobalt', label: 'Cobalt', c1: '#739bdd', c2: '#31538f', glow: 'rgba(90,140,230,0.38)' },
  { id: 'ivory', label: 'Ivory', c1: '#f4ecdd', c2: '#b9ad98', glow: 'rgba(240,230,210,0.35)' },
];

export const WALLPAPER_OPTIONS: Array<Option<WallpaperId>> = [
  { id: 'midnight', label: 'Midnight', sub: 'Deep blue dusk' },
  { id: 'ember', label: 'Ember', sub: 'Warm afterglow' },
  { id: 'aurora', label: 'Aurora', sub: 'Teal & violet' },
  { id: 'bloom', label: 'Bloom', sub: 'Soft rose haze' },
  { id: 'mono', label: 'Mono', sub: 'Silver grain' },
  { id: 'noir', label: 'Noir', sub: 'Black sand' },
];

/** Photographic lock/home-screen wallpapers drawn from the game's bespoke editorial library. */
export const WALLPAPER_PHOTOS: Record<WallpaperId, { image: string; overlay: string }> = {
  midnight: {
    image: 'assets/media/ai_tt-4000-weeks.jpg',
    overlay: 'linear-gradient(180deg, rgba(5,9,24,.46) 0%, rgba(7,11,28,.22) 36%, rgba(3,5,14,.84) 100%)',
  },
  ember: {
    image: 'assets/media/ai_igp-claudia-lifeupdate_5.jpg',
    overlay: 'linear-gradient(180deg, rgba(24,10,14,.44) 0%, rgba(42,16,18,.22) 36%, rgba(14,5,9,.84) 100%)',
  },
  aurora: {
    image: 'assets/media/ai_igp-camille-gstaad_3.jpg',
    overlay: 'linear-gradient(180deg, rgba(7,16,38,.48) 0%, rgba(14,22,48,.24) 38%, rgba(4,8,18,.86) 100%)',
  },
  bloom: {
    image: 'assets/media/ai_igr-manifest.jpg',
    overlay: 'linear-gradient(180deg, rgba(32,14,34,.46) 0%, rgba(44,22,46,.22) 36%, rgba(15,8,22,.86) 100%)',
  },
  mono: {
    image: 'assets/media/ai_igp-patagonia_3.jpg',
    overlay: 'linear-gradient(180deg, rgba(130,134,140,.42) 0%, rgba(52,54,58,.34) 38%, rgba(6,7,9,.86) 100%)',
  },
  noir: {
    image: 'assets/media/ai_igr-ari-nightlife.jpg',
    overlay: 'linear-gradient(180deg, rgba(6,6,11,.42) 0%, rgba(10,8,18,.22) 38%, rgba(2,2,4,.88) 100%)',
  },
};

export const CLOCK_OPTIONS: Array<Option<ClockStyle>> = [
  { id: 'ios', label: 'iOS' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'minimal', label: 'Minimal' },
];

/** Initial inbox count shown on the Mail app icon and the Mail app header. */
export const INITIAL_MAIL_UNREAD = 23;
/** Indices in MiniApps.tsx EMAILS that start unread (opening one decrements the badge). */
export const MAIL_UNREAD_INDICES = [0, 1, 2];

export const DEFAULT_CUSTOMIZATION: Customization = {
  skin: 'sand',
  hand: 'left',
  finish: 'graphite',
  wallpaper: 'midnight',
  clock: 'ios',
  displayName: 'Your Phone',
};

export const FINISH_MAP = Object.fromEntries(FINISH_OPTIONS.map((f) => [f.id, f])) as Record<PhoneFinish, (typeof FINISH_OPTIONS)[number]>;
export const WALLPAPER_MAP = Object.fromEntries(WALLPAPER_OPTIONS.map((w) => [w.id, w])) as Record<WallpaperId, (typeof WALLPAPER_OPTIONS)[number]>;
export const SKIN_MAP = Object.fromEntries(SKIN_OPTIONS.map((s) => [s.id, s])) as Record<SkinTone, (typeof SKIN_OPTIONS)[number]>;

export const PHONE_HERO: Record<SkinTone, string> = {
  fair: 'assets/hero/hero-fair.jpg',
  sand: 'assets/hero/hero-sand.jpg',
  bronze: 'assets/hero/hero-bronze.jpg',
  umber: 'assets/hero/hero-umber.jpg',
  espresso: 'assets/hero/hero-espresso.jpg',
};
