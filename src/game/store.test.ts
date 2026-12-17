import { beforeEach, describe, expect, it } from 'vitest';
import { useGame } from './store';
import { ALL_FB_POSTS, ALL_FB_REELS, ALL_IG_POSTS, ALL_IG_REELS, ALL_TT_REELS, POOLS } from './content/config';
import { PEOPLE } from './content/people';
import { REALITY_MILESTONES, computeDoomIndex, computeNightCost, doomBand, computeFeedMix, computeBodyReadout } from './content/danger';
import { computeAlgorithmReasons, computeEndingInsights, computeVerdict, creatorsForApp, instagramItemsBy, tiktokItemsBy } from './helpers';
import { START_MIN, END_MIN } from '../utils/time';
import type { ContentItem, ReelItem, PostItem } from './types';

// Every file shipped under public/ (Vite resolves these glob keys at build/test time).
const PUBLIC_FILES = new Set(Object.keys(import.meta.glob('/public/**/*')).map((p) => p.replace(/^\/public\//, '')));

function resetNight() {
  useGame.getState().restartToTitle();
  useGame.getState().beginNight('home');
}

describe('content integrity (2026 roster + originals)', () => {
  const reels = [...ALL_TT_REELS, ...ALL_FB_REELS] as ReelItem[];
  const all: ContentItem[] = [...ALL_TT_REELS, ...ALL_IG_REELS, ...ALL_IG_POSTS, ...ALL_FB_POSTS, ...ALL_FB_REELS];

  it('ships the expanded content library with unique ids', () => {
    expect(ALL_TT_REELS.length).toBeGreaterThanOrEqual(47);
    expect(ALL_IG_REELS.length).toBeGreaterThanOrEqual(24);
    expect(ALL_IG_POSTS.length).toBeGreaterThanOrEqual(28);
    expect(ALL_FB_POSTS.length).toBeGreaterThanOrEqual(28);
    expect(ALL_FB_REELS.length).toBeGreaterThanOrEqual(12);
    const ids = all.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('references only real people, real media files and valid commenters', () => {
    const missing: string[] = [];
    for (const item of all) {
      const author = item.kind === 'reel' ? item.creator : item.author;
      if (!PEOPLE[author]) missing.push(`${item.id}: author ${author}`);
      const media: string[] = item.kind === 'reel' ? [item.media] : [...(item.media || []), ...(item.link?.image ? [item.link.image] : [])];
      for (const m of media) {
        if (!m) continue;
        if (!PUBLIC_FILES.has(m)) missing.push(`${item.id}: media ${m}`);
      }
      if (item.kind === 'reel' && item.video && !PUBLIC_FILES.has(item.video)) {
        missing.push(`${item.id}: video ${item.video}`);
      }
      for (const cm of item.comments) {
        if (!PEOPLE[cm.by]) missing.push(`${item.id}: commenter ${cm.by}`);
      }
      if (item.kind === 'post' && item.link?.image && !PUBLIC_FILES.has(item.link.image)) {
        missing.push(`${item.id}: link image ${item.link.image}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('every reel has overlays, curated comments and tags; every post has curated comments', () => {
    const bad: string[] = [];
    for (const r of reels) {
      if (!r.overlays || r.overlays.length === 0) bad.push(`${r.id}: overlays`);
      if (!r.comments || r.comments.length < 2) bad.push(`${r.id}: comments`);
      if (!r.tags.length) bad.push(`${r.id}: tags`);
      if (!r.caption.trim()) bad.push(`${r.id}: caption`);
    }
    for (const p of [...ALL_IG_POSTS, ...ALL_FB_POSTS] as PostItem[]) {
      if (!p.comments || p.comments.length < 2) bad.push(`${p.id}: comments`);
      if (!p.tags.length) bad.push(`${p.id}: tags`);
    }
    expect(bad).toEqual([]);
  });

  it('ships local motion videos for flagship 2026 reels, each with a local poster image', () => {
    const videoIds = ['tt-dani-sign', 'tt-dani-40min', 'tt-tradwife-bread', 'tt-kenji-burger', 'igr-camille-gstaad', 'igr-zoe-vanlife'];
    const allReels = [...ALL_TT_REELS, ...ALL_IG_REELS, ...ALL_FB_REELS] as ReelItem[];
    const withVideo = allReels.filter((r) => !!r.video);
    expect(withVideo.length).toBeGreaterThanOrEqual(videoIds.length);
    for (const id of videoIds) {
      const reel = allReels.find((r) => r.id === id);
      expect(reel, id).toBeTruthy();
      expect(reel!.video, id).toMatch(/^assets\/video\/[\w-]+\.mp4$/);
      expect(PUBLIC_FILES.has(reel!.video!), `${id}: ${reel!.video}`).toBe(true);
      // the poster/thumbnail stays a real local image
      expect(reel!.media, id).toMatch(/^assets\/media\/.+\.(jpg|png|webp)$/);
      expect(PUBLIC_FILES.has(reel!.media), `${id}: poster ${reel!.media}`).toBe(true);
    }
  });

  it('creates rich creator profiles for the new roster', () => {
    const newCreators = ['claire', 'marcus', 'hannah', 'mitch', 'yasmin', 'cass', 'sophie', 'owen', 'dani', 'sienna', 'roman', 'kenji', 'camille', 'brooke', 'dev', 'priya', 'zoe', 'ari', 'dylan'];
    for (const key of newCreators) {
      const p = PEOPLE[key];
      expect(p, key).toBeTruthy();
      expect(p.category, key).toBeTruthy();
      expect(p.archetype, key).toBeTruthy();
      expect(p.bio, key).toBeTruthy();
      expect(p.followers, key).toBeTruthy();
    }
    // Every new creator has at least one item they can show on a profile, and helper queries agree.
    for (const key of newCreators) {
      const total = tiktokItemsBy(key).length + instagramItemsBy(key).length;
      expect(total, key).toBeGreaterThan(0);
    }
    expect(creatorsForApp('tiktok')).toContain('claire');
    expect(instagramItemsBy('camille').length).toBeGreaterThanOrEqual(2);
  });
});

describe('adaptive feed & engagement store', () => {
  beforeEach(resetNight);

  it('following an author globally syncs across items and unfollow reverses the count', () => {
    const s = useGame.getState();
    s.toggleFollowAuthor('claire');
    expect(useGame.getState().followed).toContain('claire');
    expect(useGame.getState().counters.follows).toBe(1);

    // Following through a reel's Follow button unfollows (author already followed)
    useGame.getState().engage('tt-cortisol-signs', 'follow');
    expect(useGame.getState().followed).not.toContain('claire');
    expect(useGame.getState().counters.follows).toBe(0);

    // And following again through a different item re-follows the author once.
    useGame.getState().engage('tt-cortisol-face', 'followAuthor');
    expect(useGame.getState().followed.filter((k) => k === 'claire')).toHaveLength(1);
    expect(useGame.getState().counters.follows).toBe(1);
  });

  it('jumpToReel seeds, finds and inserts reels so Search/Explore taps open the exact item', () => {
    useGame.getState().jumpToReel('igReels', 'igReels', 'igr-camille-gstaad');
    let feed = useGame.getState().feeds.igReels;
    expect(feed.ids[feed.index]).toBe('igr-camille-gstaad');

    useGame.getState().jumpToReel('igReels', 'igReels', 'igr-zoe-vanlife');
    feed = useGame.getState().feeds.igReels;
    expect(feed.ids[feed.index]).toBe('igr-zoe-vanlife');

    // jumping back to an existing id just moves the index
    useGame.getState().jumpToReel('igReels', 'igReels', 'igr-camille-gstaad');
    feed = useGame.getState().feeds.igReels;
    expect(feed.ids[feed.index]).toBe('igr-camille-gstaad');
    expect(feed.ids.filter((id) => id === 'igr-camille-gstaad')).toHaveLength(1);
  });

  it('reality checks fire once per milestone and remember breath vs keep-scrolling', () => {
    const s = () => useGame.getState();
    s().advanceMin(REALITY_MILESTONES[0].elapsed + 1);
    expect(s().realityCheck).toBe('rc-hour-one');
    expect(s().realityChecksSeen).toEqual(['rc-hour-one']);
    s().resolveRealityCheck('continue', { breathed: true });
    expect(s().realityCheck).toBeNull();
    expect(s().realityChecksYielded).toEqual([]);

    const nextElapsed = REALITY_MILESTONES[1].elapsed;
    s().advanceMin(nextElapsed - (s().timeMin - START_MIN) + 1);
    expect(s().realityCheck).toBe('rc-spiral');
    s().resolveRealityCheck('continue');
    expect(s().realityChecksYielded).toEqual(['rc-spiral']);

    // ticking is paused while a reality check is open
    s().advanceMin(REALITY_MILESTONES[2].elapsed - (s().timeMin - START_MIN) + 1);
    const before = s().timeMin;
    s().tick();
    expect(s().timeMin).toBe(before);
    s().resolveRealityCheck('putdown');
    expect(s().realityCheck).toBeNull();
    expect(s().modal).toBe('putdown');
  });

  it('finishGame snapshots the night and computeNightCost produces a 4-row invoice', () => {
    const s = () => useGame.getState();
    s().jumpToReel('ttForYou', 'ttForYou', 'tt-cortisol-signs');
    s().viewItem('tt-cortisol-signs', 'tiktok', 'foryou');
    s().engage('tt-cortisol-signs', 'like');
    s().advanceMin(120);
    s().resolveRealityCheck('continue');
    s().advanceMin(60);
    s().finishGame('putdown');
    const ending = s().ending!;
    expect(s().phase).toBe('ending');
    expect(ending.reason).toBe('putdown');
    expect(ending.realityChecksSeen).toBeGreaterThanOrEqual(1);
    expect(ending.lowestFocus).toBeLessThanOrEqual(92);

    const cost = computeNightCost(ending);
    expect(cost.rows).toHaveLength(4);
    expect(cost.doomIndex).toBeGreaterThanOrEqual(0);
    expect(cost.doomIndex).toBeLessThanOrEqual(100);
    expect(cost.trade).toMatch(/pages|episodes|sleep cycle/);
    expect(computeVerdict(ending).title).toBeTruthy();
    expect(computeEndingInsights(ending).length).toBeGreaterThan(2);
  });
});

describe('danger math & algorithm explainer', () => {
  it('doom index starts low, grows with time and bad stats, and bands sensibly', () => {
    const fresh = computeDoomIndex({ dread: 24, envy: 16, numb: 8, focus: 92, spark: 42 }, START_MIN);
    const spent = computeDoomIndex({ dread: 75, envy: 60, numb: 75, focus: 40, spark: 15 }, END_MIN);
    const mild = computeDoomIndex({ dread: 50, envy: 40, numb: 35, focus: 70, spark: 35 }, START_MIN + 150);
    expect(fresh).toBeLessThan(15);
    expect(mild).toBeGreaterThan(fresh);
    expect(spent).toBeGreaterThan(mild);
    expect(spent).toBeLessThanOrEqual(100);
    expect(doomBand(fresh).label).toBe('Low');
    expect(doomBand(spent).label).toBe('Severe');
  });

  it('body readout and feed mix summarize the night', () => {
    const readouts = computeBodyReadout({ dread: 72, envy: 50, numb: 20, focus: 82, spark: 40 }, START_MIN + 60);
    expect(readouts.map((r) => r.key)).toEqual(['sleep', 'stress', 'attention', 'compare']);
    expect(readouts[1].value).toBe('Wired');
    expect(readouts[0].tone).toBe('ok');

    const items = [
      getItem('tt-news-alert'), getItem('tt-private-jet'), getItem('tt-kenji-pancakes'), getItem('tt-cortisol-signs'),
    ].filter(Boolean) as ContentItem[];
    const mix = computeFeedMix(items);
    const pctSum = mix.reduce((sum, m) => sum + m.pct, 0);
    expect(pctSum).toBeGreaterThanOrEqual(98);
    expect(pctSum).toBeLessThanOrEqual(102);
    expect(mix.find((m) => m.key === 'dread')!.pct).toBeGreaterThan(0);
  });

  it('explains why a specific item surfaced based on real signals', () => {
    const item = getItem('igr-camille-gstaad')!;
    const snap = computeAlgorithmReasons(item, {
      interests: { travel: 6, luxury: 4, envy: 2 },
      stats: { dread: 30, envy: 55, numb: 10, focus: 80, spark: 40 },
      timeMin: START_MIN + 150,
      viewedIds: ['a', 'b'],
    });
    expect(snap.topInterests[0].tag).toBe('travel');
    expect(snap.reasons.some((r) => r.kind === 'interest' && r.title.includes('travel'))).toBe(true);
    expect(snap.reasons.some((r) => r.kind === 'mood' && r.title.includes('Envy'))).toBe(true);
    expect(snap.reasons.some((r) => r.kind === 'time')).toBe(true);
    expect(snap.reasons[snap.reasons.length - 1].kind).toBe('noise');

    const numbSnap = computeAlgorithmReasons(getItem('tt-kenji-pancakes')!, {
      interests: {},
      stats: { dread: 30, envy: 20, numb: 60, focus: 55, spark: 20 },
      timeMin: START_MIN + 300,
      viewedIds: [],
    });
    expect(numbSnap.reasons.some((r) => r.kind === 'relief')).toBe(true);
    expect(numbSnap.reasons.some((r) => r.kind === 'explore')).toBe(true);
  });
});

function getItem(id: string): ContentItem | undefined {
  for (const pool of Object.values(POOLS)) {
    const found = (pool as ContentItem[]).find((i) => i.id === id);
    if (found) return found;
  }
  return undefined;
}
