import type { CommentSeed, ContentItem, Person, PostItem, ReelItem, StorySeed, Tag, Valence } from '../types';
import { ARCHIVE } from './archive-data';
import { PEOPLE } from './people';
import { textTile } from './tiles';
import { FB_TIMELINES } from './fb-timelines';

/** Library files that were saved without a `_1` suffix. */
const NO_SUFFIX = new Set([
  'igp-ari-dumplings', 'igp-brooke-bali', 'igp-camille-gstaad', 'igp-claire-cortisol', 'igp-dev-raise', 'igp-dylan-checkin',
  'igp-hannah-home', 'igp-kenji-midnight', 'igp-marcus-sponsored', 'igp-priya-spend', 'igp-sienna-pipeline', 'igp-zoe-vantour',
]);

/** Resolve compact archive image notation to a URL. The crop travels in the URL fragment (see `Pic`). */
export function resolveImage(spec: string, who: Person, tall = false): string {
  if (spec.startsWith('t:')) {
    const [, style, ...rest] = spec.split(':');
    return textTile(style, rest.join(':').replace(/\\n/g, '\n'), who, tall);
  }
  const [name, crop] = spec.split('@');
  let file = name.startsWith('s:') ? name.slice(2) : `ai_${name}`;
  if (file.endsWith('_1') && NO_SUFFIX.has(file.slice(3, -2))) file = file.slice(0, -2);
  return `assets/media/${file}.jpg${crop ? `#c=${crop}` : ''}`;
}

/** `+` joins images, but only where another image name follows: text tiles may contain plus signs. */
const splitImages = (list: string) => list.split(/\+(?=(?:t:|s:|igp-|igr-|tt-))/);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function agoDate(days: number, short = false): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
  if (short) {
    if (days < 7) return `${days}d ago`;
    return d.getFullYear() === now.getFullYear() ? `${d.getMonth() + 1}-${d.getDate()}` : `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return `${MONTHS[d.getMonth()]} ${d.getDate()}${d.getFullYear() === now.getFullYear() ? '' : `, ${d.getFullYear()}`}`;
}

export function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const unit = (text: string): number => {
  let t = (hashSeed(text) + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export function countOf(label?: string): number {
  const m = (label || '').trim().match(/^([\d.]+)\s*([KMB]?)/i);
  if (!m) return 0;
  return parseFloat(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2].toUpperCase()] || 1);
}

/** Everyday accounts that show up under other people's posts. */
export const CROWD = [
  'laid_off_larry', 'sleepmaxxer', 'tradwife_jen', 'luckygirl_lex', 'recession_babe', 'internet_auntie', 'notmebrave', 'sleepdeprived',
  'caffeine_iv', 'delulu_dani', 'accountant_by_day', 'lurker_2049', 'monday_hater', 'redflagdetector', 'ceo_overthinking', 'npc_042',
  'books_boba', 'matcha_maya', 'finance_gremlin', 'therapist_friend', 'boomer_uncle', 'catmom_84', 'dev_null', 'plant_parent',
  'girl_dinner', 'gym_ghost', 'ex_situ', 'soft_launch', 'unemployed_but_cute', 'your_mom',
];

const VALENCE: Record<string, { tags: Tag[]; valence: Valence }> = {
  camille: { tags: ['envy', 'luxury', 'travel'], valence: { envy: 9, spark: 6 } },
  sienna: { tags: ['storytime', 'outrage', 'relatable'], valence: { dread: 3, spark: 9 } },
  maya: { tags: ['relationship', 'travel', 'home'], valence: { envy: 8, spark: 7 } },
  claudia: { tags: ['comfort', 'inspiration', 'home'], valence: { envy: 6, spark: 6 } },
  hannah: { tags: ['home', 'family', 'food'], valence: { envy: 6, spark: 6 } },
  kenji: { tags: ['food', 'asmr', 'comfort'], valence: { spark: 10 } },
  ari: { tags: ['travel', 'food', 'storytime'], valence: { envy: 5, spark: 8 } },
  priya: { tags: ['finance', 'relatable', 'career'], valence: { envy: 3, dread: 3, spark: 7 } },
  luke: { tags: ['fitness', 'community', 'relatable'], valence: { envy: 5, spark: 6 } },
  sofia: { tags: ['food', 'comfort', 'relatable'], valence: { spark: 9 } },
  ines: { tags: ['home', 'envy', 'travel'], valence: { envy: 8, spark: 6 } },
  livia: { tags: ['luxury', 'envy', 'fashion'], valence: { envy: 11, spark: 6 } },
  claire: { tags: ['health', 'anxiety', 'beauty'], valence: { dread: 7, spark: 6 } },
  brooke: { tags: ['health', 'fitness', 'travel'], valence: { envy: 5, dread: 3, spark: 6 } },
  mitch: { tags: ['finance', 'anxiety', 'career'], valence: { dread: 5, envy: 4, spark: 8 } },
  dev: { tags: ['career', 'tech', 'envy'], valence: { envy: 6, spark: 6 } },
  zoe: { tags: ['travel', 'cute', 'relationship'], valence: { envy: 7, spark: 7 } },
  dylan: { tags: ['fitness', 'inspiration', 'relatable'], valence: { envy: 4, spark: 7 } },
  cass: { tags: ['home', 'asmr', 'family'], valence: { envy: 3, spark: 9 } },
  sophie: { tags: ['career', 'inspiration', 'relatable'], valence: { envy: 6, spark: 6 } },
  dani: { tags: ['meta', 'comfort', 'relatable'], valence: { dread: 2, spark: 5 } },
  marcus: { tags: ['health', 'anxiety', 'science'], valence: { dread: 8, spark: 6 } },
  yasmin: { tags: ['dating', 'relationship', 'relatable'], valence: { envy: 3, dread: 3, spark: 8 } },
  owen: { tags: ['ai', 'career', 'finance'], valence: { dread: 7, envy: 4, spark: 6 } },
  nia: { tags: ['dating', 'storytime', 'relatable'], valence: { spark: 9 } },
};

function archiveComments(key: string, id: string, reach: number): CommentSeed[] {
  const prof = ARCHIVE[key];
  if (!prof) return [];
  const out: CommentSeed[] = [];
  const offset = hashSeed(id);
  const n = prof.fans.length;
  for (let i = 0; i < 4; i++) {
    const fan = prof.fans[(offset + i * 5) % n];
    if (out.some((c) => c.text === fan)) continue;
    const by = CROWD[(offset + i * 7) % CROWD.length];
    out.push({ by, text: fan, likes: Math.round(reach * 0.004 * (1 - i * 0.2) * (0.4 + unit(id + i))) + 3, time: `${1 + ((offset >>> i) % 5)}d`, replies: i < 2 ? 2 + ((offset >>> (i + 3)) % 9) : 0, creatorLiked: i === 1 });
  }
  const friend = prof.friends[offset % prof.friends.length];
  out.splice(1, 0, { by: friend[0], text: friend[1], likes: Math.round(reach * 0.003) + 8, time: `${1 + (offset % 4)}d`, creatorLiked: true });
  return out;
}

export interface CreatorArchive {
  instagram: ContentItem[];
  tiktok: ReelItem[];
  facebook: PostItem[];
  highlights: Array<{ id: string; title: string; cover: string; slides: StorySeed[] }>;
}

function build(key: string): CreatorArchive | null {
  const prof = ARCHIVE[key];
  const who = PEOPLE[key];
  if (!prof || !who) return null;
  const followers = Math.max(20_000, countOf(who.followers));
  const { tags, valence } = VALENCE[key] || { tags: ['relatable'] as Tag[], valence: { spark: 5 } };
  const instagram: ContentItem[] = [];
  const tiktok: ReelItem[] = [];
  prof.posts.trim().split('\n').forEach((line, i) => {
    const [imgs, daysRaw, reachRaw, flags, location, caption, hook] = line.split(/\s*\|\s*/);
    const days = Number(daysRaw);
    const wobble = 0.75 + unit(`${key}${i}`) * 0.5;
    const likes = Math.round(followers * 0.045 * Number(reachRaw) * wobble);
    const specs = splitImages(imgs);
    const video = flags.includes('v');
    const pinned = flags.includes('p');
    const isText = specs[0].startsWith('t:');
    const base = { caption, tags, valence, pinned: pinned || undefined, daysAgo: days, location: location || undefined };
    const reel = (id: string, scale: number, sound: string): ReelItem => ({
      ...base, kind: 'reel', id, creator: key, sound,
      likes: Math.round(likes * scale), commentsCount: Math.round(likes * scale * 0.012) + 9, saves: Math.round(likes * scale * 0.09), shares: Math.round(likes * scale * 0.05),
      media: resolveImage(specs[0], who, true), motion: isText ? 'static' : (['zoomIn', 'handheld', 'panRight', 'zoomOut'] as const)[i % 4], duration: 11 + (i % 5) * 2,
      overlays: hook && !isText ? [{ style: i % 3 === 0 ? 'sticker' : 'caption', text: hook, at: 0, position: i % 2 ? 'top' : 'center' }] : [],
      comments: archiveComments(key, id, likes * scale),
    });
    const igId = `arc-${key}-${i}`;
    instagram.push(video ? reel(igId, 1, 'original audio') : {
      ...base, kind: 'post', id: igId, app: 'instagram', author: key, timeLabel: agoDate(days), media: specs.map((s) => resolveImage(s, who)), mediaType: 'photo',
      carousel: specs.length > 1 ? specs.length : undefined, likes, commentsCount: Math.round(likes * 0.011) + 6, shares: Math.round(likes * 0.02), comments: archiveComments(key, igId, likes),
    });
    // The same posts are not simply mirrored: roughly a quarter of the stills never make it to TikTok.
    if (video || !(who.platforms || []).includes('instagram') || unit(`${key}tt${i}`) > 0.26) tiktok.push(reel(`arct-${key}-${i}`, 1.6 + unit(`${key}s${i}`), `original sound - ${who.name}`));
  });
  const highlights = prof.highlights.map((line, i) => {
    const [title, imgs, caps] = line.split(' | ');
    const specs = splitImages(imgs);
    const captions = (caps || '').split('~');
    const slides: StorySeed[] = specs.map((s, j) => ({ id: `hl-${key}-${i}-${j}`, by: key, media: resolveImage(s, who, true), overlay: s.startsWith('t:') ? undefined : captions[j], caption: s.startsWith('t:') ? captions[j] : undefined, ageLabel: `${6 + i * 5 + j}w` }));
    return { id: `hl-${key}-${i}`, title, cover: slides[0].media, slides };
  });
  return { instagram, tiktok, facebook: [], highlights };
}

/** Lighter history for everyone else, reframed from their own shoots so no two tiles match. */
const FILL_CAPTIONS: Array<[Tag[], string[]]> = [
  [['food'], ['leftovers, promoted', 'recipe’s on the last slide, no life story', 'ok but listen to the crunch', 'somebody asked for the messy version', 'salt. more salt. there.']],
  [['fitness', 'glowup'], ['didn’t want to. went anyway.', 'rest day, allegedly', 'form check, be gentle', 'same shoes, 400 miles later']],
  [['travel'], ['this one didn’t make the first dump', 'found my camera roll from June', 'delayed 4 hours, saw this', 'no filter, some sunscreen']],
  [['home', 'fashion', 'beauty', 'luxury'], ['closer look, since you asked', 'details', 'everything here is old or borrowed', 'the corner nobody comments on', 'link’s where it always is']],
  [['news', 'world', 'outrage', 'science'], ['Following up on last week’s post.', 'What we know so far.', 'A correction, and some context.', 'You asked. Here’s the timeline.']],
  [['career', 'ai', 'finance', 'tech'], ['the unglamorous part', 'week in review: 2 wins, 9 emails', 'saving this for whoever needs it', 'numbers in the comments']],
  [['cute'], ['he does this every single day', 'outtake', 'he heard the fridge', 'supervising']],
  [[], ['camera roll, no context', 'forgot I took this', 'posting before I overthink it', 'anyway, hi', 'this week, mostly', 'a small one', 'thinking about this again']],
];

function fill(key: string, own: ContentItem[]): CreatorArchive {
  const who = PEOPLE[key];
  const followers = Math.max(3_000, countOf(who?.followers));
  const pics = [...new Set(own.flatMap((o) => (o.kind === 'reel' ? [o.media, ...(o.slides || [])] : o.media || [])))].slice(0, 5);
  const frames = ['28,34,1.9', '70,62,2.1,w', '50,76,1.7', '36,58,2.4,f', '64,28,1.8,c', '50,45,2.2,b'];
  const instagram: ContentItem[] = [];
  const tiktok: ReelItem[] = [];
  if (!pics.length) return { instagram, tiktok, facebook: [], highlights: [] };
  const tags = own[0].tags;
  const valence: Valence = { ...own[0].valence };
  const pool = [...(FILL_CAPTIONS.find(([t]) => t.some((x) => tags.includes(x)))?.[1] || []), ...FILL_CAPTIONS[FILL_CAPTIONS.length - 1][1]];
  const start = hashSeed(key) % 3;
  for (let i = 0; i < 6; i++) {
    const days = 6 + i * 11 + (hashSeed(`${key}${i}`) % 8);
    const likes = Math.round(followers * 0.03 * (0.4 + unit(`${key}f${i}`)));
    const media = `${pics[i % pics.length].split('#')[0]}#c=${frames[(i + start) % frames.length]}`;
    const shared = { caption: pool[(i + start) % pool.length], tags, valence, daysAgo: days, likes, commentsCount: Math.round(likes * 0.012) + 2, comments: [] };
    instagram.push({ ...shared, kind: 'post', id: `arc-${key}-${i}`, app: 'instagram', author: key, timeLabel: agoDate(days), media: [media], mediaType: 'photo', shares: Math.round(likes * 0.01) });
    tiktok.push({ ...shared, kind: 'reel', id: `arct-${key}-${i}`, creator: key, sound: `original sound - ${who?.name || key}`, likes: likes * 2, saves: Math.round(likes * 0.1), shares: Math.round(likes * 0.04), media, motion: i % 2 ? 'handheld' : 'zoomIn', duration: 12 });
  }
  return { instagram, tiktok, facebook: [], highlights: [] };
}

function timeline(key: string): PostItem[] {
  return (FB_TIMELINES[key]?.posts || []).map(([days, caption, image, reach], i) => {
    const likes = Math.round((reach ?? 1) * (18 + unit(`${key}fb${i}`) * 60));
    return {
      kind: 'post', id: `arcf-${key}-${i}`, app: 'facebook', author: key, timeLabel: agoDate(days), daysAgo: days, caption,
      media: image ? [resolveImage(image, PEOPLE[key])] : undefined, mediaType: image ? 'photo' : 'text',
      likes, commentsCount: Math.round(likes * 0.3) + 1, shares: Math.round(likes * 0.04), tags: ['community', 'family'], valence: { spark: 3, numb: 1 },
      comments: (FB_TIMELINES[key]?.replies?.[i] || []).map(([by, text], j) => ({ by, text, likes: 9 - j * 3, time: agoDate(days, true), replies: 0 })),
    } satisfies PostItem;
  });
}

const cache = new Map<string, CreatorArchive>();
const byId = new Map<string, ContentItem>();

/** Everything a creator has posted before tonight, per app. `own` are their items in the live feeds. */
export function creatorArchive(key: string, own: ContentItem[]): CreatorArchive {
  const hit = cache.get(key);
  if (hit) return hit;
  const arc = build(key) || fill(key, own);
  arc.facebook = timeline(key);
  cache.set(key, arc);
  for (const i of [...arc.instagram, ...arc.tiktok, ...arc.facebook]) byId.set(i.id, i);
  return arc;
}

export function archiveItemById(id: string, ownBy: (key: string) => ContentItem[]): ContentItem | undefined {
  const m = id.match(/^arc[tf]?-(.+)-\d+$/);
  if (!m) return undefined;
  if (!byId.has(id)) creatorArchive(m[1], ownBy(m[1]));
  return byId.get(id);
}

export const DEEP_CREATORS = Object.keys(ARCHIVE);
