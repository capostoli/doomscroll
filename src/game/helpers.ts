import type { AppId, CommentFull, CommentSeed, ContentItem, EndingSnapshot, Person, PostItem, ReelItem, Stats } from './types';
import { PEOPLE, commentsFor, hydrateComment, personAvatar } from './content/people';
import { getItemById } from './content/config';
import { clockLabel, START_MIN, END_MIN, formatDuration } from '../utils/time';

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
  const n = items.length || 1;
  const countTags = (keys: string[]) => items.filter((i) => i.tags.some((t) => keys.includes(t))).length;
  const dreadPct = Math.round((countTags(['dread', 'world', 'outrage', 'anxiety', 'conspiracy', 'truecrime', 'health', 'news']) / n) * 100);
  const envyPct = Math.round((countTags(['envy', 'luxury', 'travel', 'relationship', 'glowup', 'home', 'fashion']) / n) * 100);
  const comfortPct = Math.round((countTags(['cute', 'comfort', 'food', 'asmr']) / n) * 100);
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
  if (snapshot.reason === 'putdown' && snapshot.timeMin - START_MIN < 70) out.push(`You put the phone down at ${clockLabel(snapshot.timeMin)} — before midnight. Most people don’t.`);
  return out;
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
