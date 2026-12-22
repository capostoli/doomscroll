import type { AppId, CommentFull, CommentSeed, ContentItem, EndingSnapshot, Person, PostItem, ReelItem, Stats } from './types';
import { PEOPLE, commentsFor, hydrateComment, personAvatar } from './content/people';
import { POOLS, feedItemsBy, getItemById } from './content/config';
import { countOf, creatorArchive } from './content/archive';
import { followerDrift, tonightFor } from './social/tonight';
import { computeFeedMix } from './content/danger';
import { clockLabel, START_MIN, END_MIN, formatCount, formatDuration } from '../utils/time';

export function getAuthor(item: ContentItem): Person {
  const key = item.kind === 'reel' ? item.creator : item.author;
  const p = PEOPLE[key];
  if (p) return p;
  return { name: key, handle: key, avatar: 'lego1' };
}

export function authorKey(item: ContentItem): string {
  return item.kind === 'reel' ? item.creator : item.author;
}

export function authorAvatar(item: ContentItem): string {
  return personAvatar(getAuthor(item));
}

export function isReel(item: ContentItem): item is ReelItem {
  return item.kind === 'reel';
}

export function isPost(item: ContentItem): item is PostItem {
  return item.kind === 'post';
}

export function totalComments(item: ContentItem, userComments: Record<string, CommentFull[]>, delta = 0): number {
  return item.commentsCount + (userComments[item.id]?.length || 0) + delta;
}

export function buildComments(item: ContentItem, extra: CommentFull[] = [], max = 12): CommentFull[] {
  const seeds: CommentSeed[] = commentsFor(item);
  const base = seeds.map((s, i) => hydrateComment(s, i));
  const merged: CommentFull[] = [];
  // Pinned & creator comments surface to the top, then user additions, then the rest.
  const pinned = base.filter((c) => c.pinned);
  const authored = base.filter((c) => c.author || c.creatorLiked).slice(0, 5);
  merged.push(...extra, ...pinned, ...authored, ...base);
  const seen = new Set<string>();
  const out: CommentFull[] = [];
  for (const c of merged) {
    const key = c.text + c.handle;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(c);
    if (out.length >= max) break;
  }
  return out;
}

export interface PhaseInfo {
  title: string;
  sub: string;
  dawn: number; // 0..1
  segment: number;
}

export function getPhase(timeMin: number): PhaseInfo {
  const el = timeMin - START_MIN;
  const raw = Math.max(0, Math.min(1, el / (END_MIN - START_MIN)));
  // Dawn begins around 5:00 AM and peaks at 6:00 AM.
  const dawnStart = (24 + 5) * 60 - START_MIN; // 5:00 AM is 313 minutes after 11:47 PM
  const dawn = Math.max(0, Math.min(1, (el - dawnStart) / (END_MIN - START_MIN - dawnStart)));
  if (el < 25) return { title: 'Just checking your phone', sub: '11:47 PM. You told yourself five minutes.', dawn, segment: 0 };
  if (el < 72) return { title: 'One more video', sub: 'The feed is still warming up. So are you.', dawn, segment: 1 };
  if (el < 138) return { title: 'The Spiral', sub: 'Every scroll finds a brand-new thing to worry about.', dawn, segment: 2 };
  if (el < 205) return { title: 'The Numb', sub: 'You stopped reading captions three posts ago.', dawn, segment: 3 };
  if (el < 268) return { title: 'Running on Autopilot', sub: 'Your thumb knows the way. The rest of you checked out.', dawn, segment: 4 };
  if (el < 330) return { title: 'The Hollow', sub: 'You are not even enjoying this. You are just still here.', dawn, segment: 5 };
  if (el < 365) return { title: 'Almost Morning', sub: 'The sky outside is thinking about changing.', dawn, segment: 6 };
  return { title: 'The birds are awake', sub: 'The day is starting without you. Your alarm is next.', dawn, segment: 7 };
}

export function getMonologues(timeMin: number, stats: Stats): string[] {
  const el = timeMin - START_MIN;
  const base: string[] = [];
  if (el < 25) {
    base.push('The room is quiet. Everyone else is asleep.', 'You’ll stop at midnight. Definitely.', 'Just five minutes. Then bed.');
  } else if (el < 72) {
    base.push('One more video. Then sleep.', 'Your alarm is in a while. That’s still “a while.”', 'Wait — what time is it?', 'You don’t remember the last five videos.');
  } else if (el < 138) {
    base.push('You opened the app to relax. Interesting plan.', 'Everything is terrible and you have 14 more videos to prove it.', 'The comments are worse than the post. You read them anyway.', 'Your thumb keeps moving without asking you.');
  } else if (el < 205) {
    base.push('You’re not reading anymore. You’re just looking.', 'You could put the phone down. The feed would still be here tomorrow.', 'Somewhere, a version of you is asleep.', 'You don’t remember the last twenty posts.');
  } else if (el < 268) {
    base.push('The battery is dying. You’re still here.', 'It’s late enough that this isn’t “tonight” anymore.', 'This isn’t fun. It’s just what your hand does.', 'Someone liked your comment 6 hours ago. You check again.');
  } else if (el < 330) {
    base.push('You are tired in a way sleep might not fix.', 'The screen is the brightest thing in the room. It’s the brightest thing in you, too.', 'You keep scrolling like the next post owes you something.', 'Four hours of input. You’d struggle to repeat one sentence.');
  } else if (el < 365) {
    base.push('The window is turning grey.', 'The birds are starting. They didn’t need a phone.', 'Your alarm is very soon now.', 'Somewhere, the day is starting without you.');
  } else {
    base.push('The birds are awake. Your alarm is next.', 'The morning is here, and you never went to sleep.', 'It’s 6:00 AM. The feed is still here. So is the day.');
  }
  if (stats.dread >= 60) base.push('You feel tense and you can’t point to one reason. There were forty reasons.');
  if (stats.envy >= 60) base.push('You’re measuring your real life against everyone’s edited one.');
  if (stats.numb >= 60) base.push('You’re not even sad. You’re just buffering.');
  return base;
}

export interface Verdict {
  title: string;
  kicker: string;
  quote: string;
  dominant: 'dread' | 'envy' | 'numb' | 'focus' | 'balanced';
  tone: string;
}

export function computeVerdict(snapshot: EndingSnapshot): Verdict {
  const { stats, reason, timeMin } = snapshot;
  const elapsed = timeMin - START_MIN;
  const max = Math.max(stats.dread, stats.envy, stats.numb);
  let dominant: Verdict['dominant'] = 'balanced';
  if (max >= 58) {
    if (max === stats.dread) dominant = 'dread';
    else if (max === stats.envy) dominant = 'envy';
    else dominant = 'numb';
  }
  if (reason === 'putdown' && elapsed < 55) {
    return {
      title: 'The Quick Escape', kicker: 'You put the phone down early', dominant,
      quote: 'You noticed the pull and stepped away. It doesn’t have to be midnight to call it a night.',
      tone: '#7CE0C3',
    };
  }
  if (reason === 'putdown' && elapsed < 145) {
    return {
      title: 'The Early Exit', kicker: 'You got out before the spiral got comfortable', dominant,
      quote: 'The feed promised one more thing. You decided you’d heard enough.',
      tone: '#9BE7A8',
    };
  }
  if (reason === 'alarm') {
    if (dominant === 'dread') {
      return {
        title: 'The 6 A.M. Club', kicker: 'The alarm went off. You were already awake.', dominant: 'dread',
        quote: 'You spent the whole night bracing for bad news. Morning arrived anyway — with a full day attached.',
        tone: '#FF8A7A',
      };
    }
    if (dominant === 'envy') {
      return {
        title: 'The 6 A.M. Club', kicker: 'The sun came up on everyone else’s life too.', dominant: 'envy',
        quote: 'You watched a hundred people win. Then your alarm went off, and you still had to be you — tired.',
        tone: '#F6B26B',
      };
    }
    if (dominant === 'numb') {
      return {
        title: 'The 6 A.M. Club', kicker: 'You scrolled all the way into morning.', dominant: 'numb',
        quote: 'The alarm went off. The feed is still here. So is the day — and you haven’t slept for any of it.',
        tone: '#C6B6FF',
      };
    }
    return {
      title: 'The 6 A.M. Club', kicker: 'You scrolled all the way into morning', dominant: 'balanced',
      quote: 'The alarm went off. The feed is still here. So is the day — and you haven’t slept for any of it.',
      tone: '#C6B6FF',
    };
  }
  // You put the phone down after the night had already taken hold.
  if (dominant === 'dread') {
    return {
      title: 'The Spiral', kicker: 'You put the phone down — but the spiral got most of the night.', dominant: 'dread',
      quote: 'You kept scrolling hoping the next post would resolve the last one. It never does. At least you stopped asking.',
      tone: '#FF7D7D',
    };
  }
  if (dominant === 'envy') {
    return {
      title: 'The Comparison Trap', kicker: 'You put the phone down. The highlight reels stayed with you.', dominant: 'envy',
      quote: 'Their edited Tuesday became your 2 A.M. benchmark. You stopped watching — now put down the race that isn’t real too.',
      tone: '#F6B26B',
    };
  }
  if (dominant === 'numb') {
    return {
      title: 'The Numb Scroll', kicker: 'Somewhere around 2 A.M. the thumb took over. Then you did too.', dominant: 'numb',
      quote: 'You weren’t entertained and you weren’t informed. You were buffering — a person on autopilot, lit by a rectangle. Then you stopped.',
      tone: '#B9BDD0',
    };
  }
  return {
    title: 'You Put It Down', kicker: 'The night didn’t get all of you', dominant: 'balanced',
    quote: 'Maybe it took a while. You still chose to stop — and stopping is the one button the app never built.',
    tone: '#F3D28C',
  };
}

export function endingLabel(timeMin: number): string {
  if (timeMin >= END_MIN) return '6:00 AM';
  return clockLabel(timeMin);
}

export function computeEndingInsights(snapshot: EndingSnapshot): string[] {
  const out: string[] = [];
  const items = snapshot.viewedIds.map((id) => getItemById(id)).filter(Boolean) as ContentItem[];
  const mix = computeFeedMix(items);
  const mixPct = (key: string) => mix.find((m) => m.key === key)?.pct || 0;
  const dreadPct = mixPct('dread');
  const envyPct = mixPct('envy');
  const comfortPct = mixPct('comfort');
  const topTags = Object.entries(snapshot.interests)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([t]) => t);
  if (dreadPct >= 30) out.push(`${dreadPct}% of what you saw was dread-coded: breaking news, outrage, health scares and “just asking questions.” You lingered, so the feed brought more.`);
  else if (envyPct >= 30) out.push(`${envyPct}% of what you saw was comparison fuel: travel dumps, home tours, glow-ups and other people’s very good news.`);
  else if (comfortPct >= 40) out.push(`${comfortPct}% of what you saw was comfort content — pets, recipes, soft reminders. Even the nice stuff kept you in the loop.`);
  else out.push(`Your feed mixed dread, envy and comfort just often enough to keep you guessing. That’s the slot machine.`);
  if (topTags.length) out.push(`The algorithm noticed you engage with ${topTags.map((t) => `“${t}”`).join(', ')}. It filed that away for next time.`);
  if (snapshot.switches >= 2) out.push(`You switched between apps ${snapshot.switches} times. A new interface, the same nervous system — and the same loop.`);
  else if (snapshot.switches === 1) out.push('You switched apps once. Different logo, same thumb.');
  const c = snapshot.counters;
  const actions = c.likes + c.comments + c.saves + c.shares + c.reposts + c.claims;
  if (actions > 0) out.push(`${c.likes} like${c.likes === 1 ? '' : 's'}, ${c.comments} comment${c.comments === 1 ? '' : 's'}, ${c.saves} save${c.saves === 1 ? '' : 's'}, ${c.shares} share${c.shares === 1 ? '' : 's'}. Every tap told the machine what to serve next.`);
  if (c.follows > 0) out.push(`You followed ${c.follows} account${c.follows === 1 ? '' : 's'} tonight. The feed will use that.`);
  if (snapshot.repliedTo.length) {
    const names: Record<string, string> = { mom: 'Mom', alex: 'Alex', work: 'Daniel (Work)' };
    out.push(`In between the scroll, you texted back: ${snapshot.repliedTo.map((k) => names[k] || k).join(', ')}. You’re still a person in there.`);
  }
  if (c.adsClicked > 0) out.push(`You tapped an ad ${c.adsClicked} time${c.adsClicked === 1 ? '' : 's'}. That click was sold before you finished reading the caption.`);
  const uniqueCreators = new Set(items.map((i) => (i.kind === 'reel' ? i.creator : i.author)));
  if (uniqueCreators.size >= 6) out.push(`You heard from ${uniqueCreators.size} different accounts tonight — a whole party of strangers, none of whom know you were awake.`);
  if ((snapshot.realityChecksSeen || 0) > 0) {
    const seen = snapshot.realityChecksSeen || 0;
    const yielded = snapshot.realityChecksYielded || 0;
    const breaths = snapshot.breathsTaken || 0;
    if (breaths > 0) out.push(`The game paused ${seen} time${seen === 1 ? '' : 's'} to ask if you wanted to keep going. You took a breath${breaths > 1 ? ` at ${breaths} of them` : ''} — and your attention came back a little.`);
    else if (yielded >= seen && seen > 0) out.push(`The game paused ${seen} time${seen === 1 ? '' : 's'} to ask if you wanted to keep going. You chose “keep scrolling” every time. So does almost everyone — that’s the design.`);
    else out.push(`The game paused ${seen} time${seen === 1 ? '' : 's'} to ask if you wanted to keep going. You kept going ${yielded} of them. Noticing the loop is the first crack in it.`);
  }
  if ((snapshot.algorithmsOpened || 0) > 0) out.push(`You opened “Why am I seeing this?” ${snapshot.algorithmsOpened} time${snapshot.algorithmsOpened === 1 ? '' : 's'}. Seeing the ranking machine clearly doesn’t make it less good at its job.`);
  if (snapshot.reason === 'putdown' && snapshot.timeMin - START_MIN < 70) out.push(`You put the phone down at ${clockLabel(snapshot.timeMin)} — before midnight. Most people don’t.`);
  return out;
}

/* ─────────────────────────  "Why am I seeing this?"  ───────────────────────── */

export interface AlgorithmReason {
  kind: 'ad' | 'interest' | 'explore' | 'time' | 'mood' | 'relief' | 'noise';
  title: string;
  detail: string;
}

export interface AlgorithmSnapshot {
  topInterests: Array<{ tag: string; score: number }>;
  matched: Array<{ tag: string; score: number }>;
  reasons: AlgorithmReason[];
  stageLabel: string;
}

export function computeAlgorithmReasons(
  item: ContentItem,
  st: { interests: Record<string, number>; stats: Stats; timeMin: number; viewedIds: string[] },
): AlgorithmSnapshot {
  const elapsed = st.timeMin - START_MIN;
  const { stats, interests } = st;
  const isAd = (item.kind === 'reel' && !!item.ad) || (item.kind === 'post' && !!item.sponsored);
  const tags = item.tags;
  const has = (...keys: string[]) => keys.some((k) => tags.includes(k as never));
  const topInterests = Object.entries(interests)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag, score]) => ({ tag, score: Math.round(score * 10) / 10 }));
  const matched = [...tags]
    .map((tag) => ({ tag, score: Math.round((interests[tag] || 0) * 10) / 10 }))
    .sort((a, b) => b.score - a.score);
  const reasons: AlgorithmReason[] = [];

  if (isAd) {
    reasons.push({
      kind: 'ad',
      title: 'This one wasn’t picked for you. It was sold to you.',
      detail: 'Sponsored posts enter the auction separately. The feed still learns from whether you stop, tap or buy.',
    });
  }

  const strongest = matched[0];
  if (strongest && strongest.score >= 1.5) {
    reasons.push({
      kind: 'interest',
      title: `Interest match: “${strongest.tag}” (+${strongest.score.toFixed(1)})`,
      detail: `You liked, saved, rewatched, shared or commented on content tagged “${strongest.tag}.” Each of those actions added weight. The feed treats engagement as a request for more.`,
    });
    if (matched[1] && matched[1].score >= 1) {
      reasons.push({
        kind: 'interest',
        title: `Also matches “${matched[1].tag}” (+${matched[1].score.toFixed(1)})`,
        detail: `Multiple matching tags stack. A post that hits two of your signals outranks a post that hits one — even if the second one is only a little related.`,
      });
    }
  } else {
    reasons.push({
      kind: 'explore',
      title: 'Exploration pick',
      detail:
        topInterests.length > 0
          ? `You haven’t engaged much with ${tags.slice(0, 2).map((t) => `“${t}”`).join(' or ')} yet. The feed spends a slice of your attention testing new topics to find another hook that works.`
          : 'The feed doesn’t know you yet. Early on, it samples broadly — relatable, cute, food and storytime posts — to learn what makes you pause. Everything you do from here becomes data.',
    });
  }

  // Window boundaries are derived from the same thresholds the picker uses.
  const warmEnd = clockLabel(START_MIN + 55); // 12:42 AM
  const primeEnd = clockLabel(START_MIN + 150); // 2:17 AM
  const lateEnd = clockLabel(START_MIN + 280); // 4:27 AM
  if (elapsed < 55) {
    reasons.push({
      kind: 'time',
      title: `Early-night warm-up (before ${warmEnd})`,
      detail: 'Relatable, food, cute, storytime and dating posts are weighted up early. The goal is a low-friction first scroll — something easy to like so the habit starts before you’re invested.',
    });
  } else if (elapsed < 150) {
    reasons.push({
      kind: 'time',
      title: `Prime-time escalation (${warmEnd} – ${primeEnd})`,
      detail: 'Once the session is established, the feed starts leaning on what holds attention longest: threat, comparison, unresolved stories and strong opinions.',
    });
  } else if (elapsed < 280) {
    reasons.push({
      kind: 'time',
      title: `Late-night drift (${primeEnd} – ${lateEnd})`,
      detail: 'Late at night, threat-coded, conspiracy, true-crime and high-spark content get extra weight. Tired brains engage more with simple, emotional, unresolved posts.',
    });
  } else {
    reasons.push({
      kind: 'time',
      title: `Last-hours comfort & nostalgia (after ${lateEnd})`,
      detail: 'As the night empties out, comfort, pets, nostalgia and meta “put your phone down” posts are boosted. They feel like relief — and they still count as engagement.',
    });
  }

  if (stats.dread >= 48 && has('dread', 'world', 'outrage', 'anxiety', 'career', 'health', 'finance', 'truecrime', 'conspiracy', 'news')) {
    reasons.push({
      kind: 'mood',
      title: `Threat match — your Dread is ${Math.round(stats.dread)}`,
      detail: 'When you’re already scanning for danger, threat-coded posts score higher. The feed doesn’t calm you down; it notices you’re paying attention to danger and brings more.',
    });
  }
  if (stats.envy >= 40 && has('envy', 'luxury', 'travel', 'relationship', 'glowup', 'home', 'fashion')) {
    reasons.push({
      kind: 'mood',
      title: `Comparison match — your Envy is ${Math.round(stats.envy)}`,
      detail: 'You’ve been lingering on other people’s wins. That makes luxury, travel and glow-up content more likely to surface — and less likely to feel good.',
    });
  }
  if (stats.numb >= 40 && (item.valence.spark || 0) >= 9) {
    reasons.push({
      kind: 'relief',
      title: `Quick-hit boost — your Numbness is ${Math.round(stats.numb)}`,
      detail: 'You’re getting numb, so stronger, faster, more surprising posts get boosted to break through. That is how a feed turns “boring” into “one more.”',
    });
  }
  if (stats.spark < 28 && (item.valence.spark || 0) >= 10) {
    reasons.push({
      kind: 'relief',
      title: `Dopamine rescue — your spark is ${Math.round(stats.spark)}`,
      detail: 'Your short-term reward signal is running low, so high-spark posts surface more often — the algorithm’s version of handing you a snack.',
    });
  }
  reasons.push({
    kind: 'noise',
    title: '+ a small random exploration term',
    detail: 'The picker adds seeded randomness so the feed stays varied and a little unpredictable. Unpredictability is part of what makes a slot machine hard to leave.',
  });

  const phase = getPhase(st.timeMin);
  return { topInterests, matched, reasons, stageLabel: `${phase.title} · ${clockLabel(st.timeMin)}` };
}

export function formatMinutesLost(snapshot: EndingSnapshot): string {
  return formatDuration(Math.max(0, Math.round(snapshot.timeMin - START_MIN)));
}

export function appNameFor(id: AppId): string {
  return id === 'tiktok' ? 'TikTok' : id === 'instagram' ? 'Instagram' : 'Facebook';
}

export function activeId() {
  return '';
}

export function feedKindLabel(surface: string): string {
  return surface === 'reels' ? 'Reels' : 'Home';
}

/* ─────────────────────────  Creator / profile helpers  ───────────────────────── */

export function parseCount(label?: string): number {
  if (!label) return 0;
  const m = label.trim().match(/^([\d.]+)\s*([KMB]?)/i);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  const mult = m[2].toUpperCase() === 'B' ? 1e9 : m[2].toUpperCase() === 'M' ? 1e6 : m[2].toUpperCase() === 'K' ? 1e3 : 1;
  return Math.round(n * mult);
}

/** All TikTok reels by a creator (in pool order). */
export function tiktokItemsBy(creatorKey: string): ReelItem[] {
  return (POOLS.ttForYou as ContentItem[]).filter((i): i is ReelItem => i.kind === 'reel' && i.creator === creatorKey);
}

/** All Instagram content (reels + feed posts + collabs) a creator appears in. */
export function instagramItemsBy(creatorKey: string): ContentItem[] {
  const reels = (POOLS.igReels as ContentItem[]).filter((i) => i.kind === 'reel' && i.creator === creatorKey);
  const posts = (POOLS.igHome as ContentItem[]).filter(
    (i) => i.kind === 'post' && (i.author === creatorKey || i.collabWith === creatorKey),
  );
  return [...reels, ...posts];
}

/** A creator's profile on one app: tonight's posts, then what is in the feeds, then their history. */
export function profileItems(key: string, app: AppId, elapsed: number): ContentItem[] {
  const fresh = tonightFor(app, elapsed).map((t) => t.item).filter((i) => authorKey(i) === key);
  const arc = creatorArchive(key, feedItemsBy(key));
  if (app === 'tiktok') return [...fresh, ...tiktokItemsBy(key), ...arc.tiktok];
  if (app === 'instagram') return [...fresh, ...instagramItemsBy(key), ...arc.instagram];
  const feed = (POOLS.fbHome as ContentItem[]).filter((i) => i.kind === 'post' && i.author === key && !i.group);
  return [...fresh.filter((i) => i.kind === 'post' && !i.group), ...feed, ...arc.facebook];
}

/** Follower count right now, including what tonight's drama is doing to it. */
export function followersNow(key: string, elapsed: number, youFollow = false): string {
  return formatCount(Math.round(countOf(PEOPLE[key]?.followers) * (1 + followerDrift(key, elapsed))) + (youFollow ? 1 : 0));
}

/** Every item across every app by a creator. */
export function allItemsBy(creatorKey: string): ContentItem[] {
  const seen = new Set<string>();
  const out: ContentItem[] = [];
  for (const pool of Object.values(POOLS)) {
    for (const item of pool as ContentItem[]) {
      const key = item.kind === 'reel' ? item.creator : item.author;
      if (key === creatorKey && !seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
    }
  }
  return out;
}

/** Creator keys that post on a given app, with at least one item. */
export function creatorsForApp(app: AppId): string[] {
  const keys = new Set<string>();
  for (const pool of Object.values(POOLS)) {
    for (const item of pool as ContentItem[]) {
      const key = item.kind === 'reel' ? item.creator : item.author;
      const matches = app === 'tiktok'
        ? item.kind === 'reel' && pool === POOLS.ttForYou
        : app === 'instagram'
          ? pool === POOLS.igReels || pool === POOLS.igHome
          : (pool === POOLS.fbHome || pool === POOLS.fbReels) && item.kind === 'post';
      if (matches) keys.add(key);
    }
  }
  return Array.from(keys);
}

/**
 * Display label for a reel's sound row. Some sources already include the creator
 * handle ("original audio · luke.runs"), so never append it twice.
 */
export function reelAudioLabel(sound: string, handle: string): string {
  if (!handle) return sound;
  const parts = sound.split('·').map((p) => p.trim().toLowerCase());
  const tokens = sound.toLowerCase().split(/[\s·]+/);
  if (parts.includes(handle.toLowerCase()) || tokens.includes(handle.toLowerCase())) return sound;
  return `${sound} · ${handle}`;
}

export function creatorLikesLabel(items: ContentItem[]): string {
  const total = items.reduce((sum, i) => sum + (i.kind === 'reel' ? i.likes : i.likes), 0);
  return total >= 1_000_000 ? `${(total / 1_000_000).toFixed(1)}M` : total >= 1000 ? `${(total / 1000).toFixed(1)}K` : String(total);
}
