import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useGame } from './store';
import { ALL_FB_POSTS, ALL_FB_REELS, ALL_IG_POSTS, ALL_IG_REELS, ALL_TT_REELS, POOLS, WALLPAPER_PHOTOS } from './content/config';
import { PEOPLE, personAvatar } from './content/people';
import { REALITY_MILESTONES, computeDoomIndex, computeNightCost, doomBand, computeFeedMix, computeBodyReadout, feedMixBucket } from './content/danger';
import { VOICES } from './social/replies';
import { STORY_EVENTS } from './content/story';
import { computeAlgorithmReasons, computeEndingInsights, computeVerdict, creatorsForApp, instagramItemsBy, reelAudioLabel, tiktokItemsBy } from './helpers';
import { START_MIN, END_MIN } from '../utils/time';
import { PHOTO_LIBRARY } from '../components/os/MiniApps';
import { filterListings } from '../components/apps/FacebookApp';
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
        if (!PUBLIC_FILES.has(m.split('#')[0])) missing.push(`${item.id}: media ${m}`);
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

  it('gives every 2026 creator a distinct posting pattern', () => {
    const newCreators = ['claire', 'marcus', 'hannah', 'mitch', 'yasmin', 'cass', 'sophie', 'owen', 'dani', 'sienna', 'roman', 'kenji', 'camille', 'brooke', 'dev', 'priya', 'zoe', 'ari', 'dylan'];
    for (const key of newCreators) {
      expect(PEOPLE[key].postingPattern, key).toBeTruthy();
      expect((PEOPLE[key].postingPattern || '').length, key).toBeGreaterThan(40);
    }
    const patterns = new Set(newCreators.map((k) => PEOPLE[k].postingPattern));
    expect(patterns.size).toBe(newCreators.length);
  });

  it('never claims a creator posts on an app where they have no content', () => {
    const fbKeys = new Set([...ALL_FB_POSTS, ...ALL_FB_REELS].map((i) => (i.kind === 'reel' ? i.creator : i.author)));
    const missing: string[] = [];
    for (const [key, person] of Object.entries(PEOPLE)) {
      for (const app of person.platforms || []) {
        const has = app === 'tiktok' ? tiktokItemsBy(key).length > 0
          : app === 'instagram' ? instagramItemsBy(key).length > 0
            : fbKeys.has(key);
        if (!has) missing.push(`${key}: ${app}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('ships the cross-posted 2026 additions, collabs, pinned posts, shop anchors and AI labels', () => {
    const byId = new Map(all.map((i) => [i.id, i]));
    for (const id of ['tt-brooke-glucose', 'tt-brooke-bali', 'tt-priya-spend', 'tt-priya-desk', 'tt-dylan-75hard', 'tt-dylan-checkin', 'igp-mitch-loss', 'igp-cass-fridge', 'igp-sophie-59', 'igp-hannah-kenji-collab']) {
      expect(byId.get(id), id).toBeTruthy();
    }
    expect(tiktokItemsBy('brooke').length).toBeGreaterThanOrEqual(2);
    expect(tiktokItemsBy('priya').length).toBeGreaterThanOrEqual(2);
    expect(tiktokItemsBy('dylan').length).toBeGreaterThanOrEqual(2);
    expect(instagramItemsBy('mitch').length).toBeGreaterThanOrEqual(1);
    expect(instagramItemsBy('cass').length).toBeGreaterThanOrEqual(1);
    expect(instagramItemsBy('sophie').length).toBeGreaterThanOrEqual(1);

    const collab = byId.get('igp-hannah-kenji-collab') as PostItem;
    expect(collab.collabWith).toBe('kenji');
    expect(PEOPLE[collab.collabWith!]).toBeTruthy();
    const cortisol = byId.get('tt-cortisol-signs') as ReelItem;
    expect(cortisol.pinned).toBe(true);
    expect(cortisol.product?.price).toBe('$197');
    expect((byId.get('fb-tammy-parasite') as PostItem).aiGenerated).toBe(true);
    expect((byId.get('fb-buzz-slop') as PostItem).aiGenerated).toBe(true);
  });

  it('ships local assets for every photo in the Photos app library', () => {
    const missing = PHOTO_LIBRARY.filter((name) => !PUBLIC_FILES.has(`assets/media/${name}.jpg`));
    expect(missing).toEqual([]);
    expect(PHOTO_LIBRARY.length).toBeGreaterThanOrEqual(24);
    expect(new Set(PHOTO_LIBRARY).size).toBe(PHOTO_LIBRARY.length);
  });

  it('uses a bespoke local AI editorial still for every reel and every Instagram post slide', () => {
    const allReels = [...ALL_TT_REELS, ...ALL_IG_REELS, ...ALL_FB_REELS] as ReelItem[];
    expect(allReels.length).toBeGreaterThanOrEqual(89);
    expect(allReels.filter((r) => !/^assets\/media\/ai_[\w-]+\.jpg$/.test(r.media)).map((r) => r.id)).toEqual([]);
    for (const post of ALL_IG_POSTS as PostItem[]) {
      expect(post.media?.length, post.id).toBeGreaterThan(0);
      for (const m of post.media || []) {
        expect(m, post.id).toMatch(/^assets\/media\/ai_[\w-]+\.jpg$/);
        expect(PUBLIC_FILES.has(m), `${post.id}: ${m}`).toBe(true);
      }
      if (post.carousel) expect(post.media?.length, `${post.id} carousel`).toBe(post.carousel);
    }
  });

  it('ships cross-posted TikTok photo-mode carousels and native text-on-video overlays', () => {
    const photoReels = (ALL_TT_REELS as ReelItem[]).filter((r) => (r.slides?.length || 0) > 0);
    expect(photoReels.length).toBeGreaterThanOrEqual(3);
    for (const r of photoReels) {
      expect(r.slides!.length, r.id).toBeGreaterThanOrEqual(2);
      expect(r.slides![0], r.id).toBe(r.media);
      for (const s of r.slides!) expect(PUBLIC_FILES.has(s), `${r.id}: ${s}`).toBe(true);
    }
    const styles = new Set(([...ALL_TT_REELS, ...ALL_IG_REELS, ...ALL_FB_REELS] as ReelItem[]).flatMap((r) => (r.overlays || []).map((o) => o.style as string)));
    expect([...styles]).toEqual(expect.arrayContaining(['caption', 'sticker', 'redbox', 'banner', 'autocap']));
  });

  it('gives every main creator and account a unique, non-placeholder portrait', () => {
    const main = Object.entries(PEOPLE).filter(([, p]) => !!p.followers);
    const avatars = main.map(([key, p]) => [key, personAvatar(p)] as const);
    expect(avatars.filter(([, a]) => !PUBLIC_FILES.has(a))).toEqual([]);
    const seen = new Set<string>();
    const duplicates: string[] = [];
    for (const [key, a] of avatars) {
      if (seen.has(a)) duplicates.push(`${key}:${a}`);
      seen.add(a);
    }
    expect(duplicates).toEqual([]);
    for (const [key, p] of Object.entries(PEOPLE)) {
      expect(personAvatar(p), key).not.toMatch(/lego/i);
      expect(PUBLIC_FILES.has(personAvatar(p)), `${key}: ${personAvatar(p)}`).toBe(true);
    }
  });

  it('ships a real photographic wallpaper for every lock-screen choice', () => {
    for (const [id, wp] of Object.entries(WALLPAPER_PHOTOS)) {
      expect(wp.image, id).toMatch(/^assets\/media\/ai_[\w-]+\.jpg$/);
      expect(PUBLIC_FILES.has(wp.image), `${id}: ${wp.image}`).toBe(true);
    }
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

  it('tracks read mail, Instagram DMs and Facebook chats once each, and counts a share once per item', () => {
    const s = () => useGame.getState();
    s().markMailRead(0);
    s().markMailRead(0);
    s().markMailRead(1);
    expect(s().readMailIds).toEqual([0, 1]);
    s().readDm('ig:claudia');
    s().readDm('ig:claudia');
    expect(s().dms['ig:claudia'].unread).toBe(0);
    s().readDm('fb:ashley');
    s().readDm('fb:ashley');
    expect(s().dms['fb:ashley'].unread).toBe(0);

    s().engage('tt-cortisol-signs', 'share');
    s().engage('tt-cortisol-signs', 'share');
    expect(s().counters.shares).toBe(1);
    expect(s().interactions['tt-cortisol-signs']?.shared).toBe(true);
    const timeAfterFirstShare = s().timeMin;
    s().engage('tt-cortisol-signs', 'share');
    expect(s().timeMin).toBe(timeAfterFirstShare);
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

describe('2026 audit fixes — consistency, engagement guards, notifications & profiles', () => {
  beforeEach(resetNight);

  it('uses an exclusive feed mix that sums to exactly 100 and matches the written recap insight', () => {
    const items = ALL_TT_REELS.slice(0, 17).filter((_, i) => i % 2 === 0) as ContentItem[];
    const mix = computeFeedMix(items);
    expect(mix).toHaveLength(4);
    expect(mix.reduce((sum, m) => sum + m.pct, 0)).toBe(100);
    // Every item belongs to exactly one bucket.
    const counts = { dread: 0, envy: 0, comfort: 0, meta: 0 };
    for (const it of items) counts[feedMixBucket(it)] += 1;
    expect(counts.dread + counts.envy + counts.comfort + counts.meta).toBe(items.length);
    expect(computeFeedMix([]).every((m) => m.pct === 0)).toBe(true);

    // A dread-heavy night: the recap sentence quotes the same percentage as the chart.
    const dreadItems = (ALL_TT_REELS as ContentItem[]).filter((i) => feedMixBucket(i) === 'dread');
    const s = useGame.getState();
    for (const it of dreadItems) {
      s.jumpToReel('ttForYou', 'ttForYou', it.id);
      const id = useGame.getState().feeds.ttForYou.ids[useGame.getState().feeds.ttForYou.index];
      s.viewItem(id, 'tiktok', 'foryou');
    }
    s.finishGame('putdown');
    const endingMix = computeFeedMix((useGame.getState().ending!.viewedIds.map((id) => getItem(id)).filter(Boolean) as ContentItem[]));
    const dreadPct = endingMix.find((m) => m.key === 'dread')!.pct;
    const insights = computeEndingInsights(useGame.getState().ending!);
    expect(dreadPct).toBeGreaterThanOrEqual(30);
    expect(insights.some((line) => line.startsWith(`${dreadPct}% of what you saw was dread-coded`))).toBe(true);
  });

  it('derives algorithm time-window labels from the picker thresholds (12:42 / 2:17 / 4:27)', () => {
    const item = getItem('tt-cortisol-signs')!;
    const reasonAt = (elapsed: number) => computeAlgorithmReasons(item, {
      interests: {}, stats: { dread: 30, envy: 20, numb: 10, focus: 80, spark: 40 }, timeMin: START_MIN + elapsed, viewedIds: [],
    }).reasons.find((r) => r.kind === 'time')!.title;
    expect(reasonAt(10)).toContain('before 12:42 AM');
    expect(reasonAt(60)).toContain('12:42 AM – 2:17 AM');
    expect(reasonAt(160)).toContain('2:17 AM – 4:27 AM');
    expect(reasonAt(300)).toContain('after 4:27 AM');
    // and the fixed comma typo in the interest explanation
    const snap = computeAlgorithmReasons(item, {
      interests: { health: 5 }, stats: { dread: 30, envy: 20, numb: 10, focus: 80, spark: 40 }, timeMin: START_MIN + 10, viewedIds: [],
    });
    expect(snap.reasons.find((r) => r.kind === 'interest')!.detail).toContain('rewatched, shared');
  });

  it('counts repeated Not interested / ad / link taps once per item (no infinite clock farming)', () => {
    const s = () => useGame.getState();
    const id = 'tt-cortisol-signs';
    const before = s().timeMin;
    s().engage(id, 'notInterested');
    const afterFirst = s().interests.health || 0;
    const timeAfterNot = s().timeMin;
    s().engage(id, 'notInterested');
    expect(s().interests.health).toBe(afterFirst);
    expect(s().timeMin).toBe(timeAfterNot);

    s().engage(id, 'ad');
    const timeAfterAd = s().timeMin;
    expect(s().counters.adsClicked).toBe(1);
    s().engage(id, 'ad');
    expect(s().counters.adsClicked).toBe(1);
    expect(s().timeMin).toBe(timeAfterAd);

    s().engage(id, 'link');
    const timeAfterLink = s().timeMin;
    expect(s().counters.linksCopied).toBe(1);
    s().engage(id, 'link');
    expect(s().counters.linksCopied).toBe(1);
    expect(s().timeMin).toBe(timeAfterLink);
    expect(before).toBeLessThanOrEqual(s().timeMin);
  });

  it('does not advance time or spark when removing or swapping a Facebook reaction', () => {
    const s = () => useGame.getState();
    const id = 'fb-lost-dog';
    s().setReaction(id, 'like');
    const t1 = s().timeMin;
    const spark1 = s().stats.spark;
    s().setReaction(id, 'love'); // swap: no extra hit, no extra minute
    expect(s().timeMin).toBe(t1);
    expect(s().stats.spark).toBeCloseTo(spark1, 5);
    expect(s().counters.likes).toBe(1);
    s().setReaction(id, 'love'); // remove
    expect(s().timeMin).toBe(t1);
    expect(s().stats.spark).toBeCloseTo(spark1, 5);
    expect(s().counters.likes).toBe(0);
    expect(s().interactions[id]?.reaction).toBeUndefined();
  });

  it('counts a breath at each reality check (not only the first one)', () => {
    const s = () => useGame.getState();
    s().advanceMin(REALITY_MILESTONES[0].elapsed + 1);
    expect(s().realityCheck).toBe('rc-hour-one');
    s().markBreath();
    s().resolveRealityCheck('continue', { breathed: true });
    expect(s().breathsTaken).toBe(1);
    const next = REALITY_MILESTONES[1].elapsed - (s().timeMin - START_MIN) + 1;
    s().advanceMin(next);
    expect(s().realityCheck).toBe('rc-spiral');
    s().markBreath();
    s().resolveRealityCheck('continue', { breathed: true });
    expect(s().breathsTaken).toBe(2);
    s().finishGame('putdown');
    const insights = computeEndingInsights(s().ending!);
    expect(insights.some((line) => line.includes('at 2 of them'))).toBe(true);
  });

  it('stacks sub-screens opened from the pause menu and returns to pause when they close', () => {
    const s = () => useGame.getState();
    s().setModal('pause');
    s().setModal('help');
    expect(s().modal).toBe('help');
    s().setModal(null);
    expect(s().modal).toBe('pause');
    s().setModal('research');
    expect(s().modalReturn).toBe('pause');
    s().setModal('pause');
    expect(s().modal).toBe('pause');
    s().setModal(null);
    expect(s().modal).toBeNull();
    // Opening research directly from the HUD closes back to the game, not the pause card.
    s().setModal('research');
    s().setModal(null);
    expect(s().modal).toBeNull();
  });

  it('keeps notifications unread when an app opens and clears them only via read actions', () => {
    const s = () => useGame.getState();
    const unread = (target: string) => s().notifications.filter((n) => n.unread && (n.target === target || n.app === target));
    expect(unread('tiktok').length).toBe(2);
    expect(unread('instagram').length).toBe(2);
    expect(unread('facebook').length).toBe(1);
    s().openApp('instagram');
    expect(unread('instagram').length).toBe(2);
    s().markNotificationsRead('instagram');
    expect(unread('instagram').length).toBe(0);
    expect(unread('tiktok').length).toBe(2);
    const first = unread('tiktok')[0];
    s().markNotificationRead(first.id);
    expect(unread('tiktok').length).toBe(1);
    // TikTok's own tab badges clear once each surface has been seen.
    expect(s().ttInboxRead).toBe(false);
    s().markTtInboxRead();
    s().markTtInboxRead();
    expect(s().ttInboxRead).toBe(true);
    expect(s().ttFriendsSeen).toBe(false);
    s().markTtFriendsSeen();
    expect(s().ttFriendsSeen).toBe(true);
  });

  it('queues cross-midnight story banners chronologically even though battery-20 is declared before maya-post', () => {
    const order = [...STORY_EVENTS].sort((a, b) => a.elapsed - b.elapsed).map((e) => e.id);
    expect(order.indexOf('ev-maya-post')).toBeLessThan(order.indexOf('ev-battery-20'));
    const s = () => useGame.getState();
    s().advanceMin(254);
    const fired = s().firedEvents;
    expect(fired).toContain('ev-maya-post');
    expect(fired).toContain('ev-battery-20');
    // Notification list is newest-first: 4:00 low battery appears above 3:40 maya post.
    const ids = s().notifications.map((n) => n.id);
    expect(ids.indexOf('ev-battery-20')).toBeLessThan(ids.indexOf('ev-maya-post'));
    // Banner queue shows the 3:40 one first, then the 4:00 one.
    const bannerIds = s().banners.map((b) => b.id);
    expect(bannerIds.indexOf('ev-maya-post')).toBeLessThan(bannerIds.indexOf('ev-battery-20'));
  });

  it('gives rapid texts two different auto-replies instead of repeating the first reply', () => {
    const g = globalThis as unknown as { window?: typeof globalThis };
    const prevWindow = g.window;
    g.window = globalThis;
    vi.useFakeTimers();
    try {
      const s = () => useGame.getState();
      s().beginNight('home');
      s().sendMessage('alex', 'one');
      s().sendMessage('alex', 'two');
      vi.advanceTimersByTime(2500);
      const botMsgs = s().chats.find((c) => c.id === 'alex')!.messages.filter((m) => m.id.startsWith('bot-'));
      expect(botMsgs).toHaveLength(2);
      expect(Object.values(VOICES.alex).flat()).toContain(botMsgs[0].text);
      expect(Object.values(VOICES.alex).flat()).toContain(botMsgs[1].text);
      expect(botMsgs[0].text).not.toBe(botMsgs[1].text);

      // A reply queued in one night must not land in the next night's fresh chats.
      const oldNight = s().nightId;
      s().sendMessage('alex', 'see you');
      s().restartToTitle();
      s().beginNight('home');
      expect(s().nightId).not.toBe(oldNight);
      vi.advanceTimersByTime(2500);
      expect(s().chats.find((c) => c.id === 'alex')!.messages.some((m) => m.id.startsWith('bot-'))).toBe(false);
    } finally {
      vi.useRealTimers();
      if (prevWindow === undefined) delete g.window; else g.window = prevWindow;
    }
  });

  it('dedupes reel audio labels, includes collab posts on the collaborator profile and keeps Facebook creators to Facebook', () => {
    for (const reel of ALL_IG_REELS as ReelItem[]) {
      const handle = PEOPLE[reel.creator].handle;
      const label = reelAudioLabel(reel.sound, handle);
      expect(label.split(handle).length - 1, `${reel.id}: ${label}`).toBe(1);
    }
    expect(reelAudioLabel('original sound', 'someone')).toBe('original sound · someone');
    expect(instagramItemsBy('kenji').some((i) => i.id === 'igp-hannah-kenji-collab')).toBe(true);
    expect(instagramItemsBy('hannah').some((i) => i.id === 'igp-hannah-kenji-collab')).toBe(true);

    const fbAuthors = new Set([...ALL_FB_POSTS, ...ALL_FB_REELS].map((i) => (i.kind === 'reel' ? i.creator : i.author)));
    for (const key of creatorsForApp('facebook')) expect(fbAuthors.has(key), key).toBe(true);
    expect(creatorsForApp('facebook')).not.toContain('camille');
  });

  it('gives every TikTok/Instagram-reachable creator a complete profile and keeps marketplace price filters honest', () => {
    const reachable = new Set([...creatorsForApp('tiktok'), ...creatorsForApp('instagram')]);
    const gaps: string[] = [];
    for (const key of reachable) {
      const p = PEOPLE[key];
      for (const field of ['category', 'location', 'bio', 'following', 'link', 'linkLabel', 'archetype', 'postingPattern'] as const) {
        if (!p[field]) gaps.push(`${key}.${field}`);
      }
    }
    expect(gaps).toEqual([]);

    expect(filterListings('all')).toHaveLength(8);
    expect(filterListings('under100').map((l) => l.price)).not.toContain('$120');
    expect(filterListings('under100').every((l) => l.price === 'Free' || parseFloat(l.price.replace(/[^0-9.]/g, '')) < 100)).toBe(true);
    expect(filterListings('free').every((l) => l.price === 'Free')).toBe(true);
    expect(filterListings('local').every((l) => l.place.includes('Cedar Grove'))).toBe(true);
  });
});

function getItem(id: string): ContentItem | undefined {
  for (const pool of Object.values(POOLS)) {
    const found = (pool as ContentItem[]).find((i) => i.id === id);
    if (found) return found;
  }
  return undefined;
}
