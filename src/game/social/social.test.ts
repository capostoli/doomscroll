// @ts-expect-error node typings are not installed; vitest runs in node
import { existsSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ARCHIVE } from '../content/archive-data';
import { creatorArchive, CROWD } from '../content/archive';
import { FB_TIMELINES } from '../content/fb-timelines';
import { INITIAL_DMS } from '../content/dms';
import { OWN_POSTS, OWN_REELS } from '../content/own';
import { PEOPLE } from '../content/people';
import { feedItemsBy, getItemById, POOLS } from '../content/config';
import { gridOrder } from '../../components/apps/IGCreatorProfile';
import { followersNow, profileItems } from '../helpers';
import { pendingFor, useGame } from '../store';
import type { CommentSeed, ContentItem } from '../types';
import { isGone, liveCounts, ageLabel } from './live';
import { arrivalFor, DM_EVENTS, dmReply, planReplies, readIntent, threadFor } from './replies';
import { linesNow, LIVE_ROOMS, mitchBalance, roomReel, roomsLive } from './live-rooms';
import { storiesFor, TONIGHT, TONIGHT_STORIES, tonightById } from './tonight';

const s = () => useGame.getState();
const files = (i: ContentItem) => (i.kind === 'reel' ? [i.media, ...(i.slides || [])] : i.media || []);
const goodImage = (src: string) => src.startsWith('data:image/svg+xml') || existsSync(`public/${src.split('#')[0]}`);
const people = (list: CommentSeed[]) => list.every((c) => !!PEOPLE[c.by] && c.text.trim().length > 0);

describe('creator archives', () => {
  it('gives 25 creators a deep, valid history', () => {
    const keys = Object.keys(ARCHIVE);
    expect(keys).toHaveLength(25);
    for (const key of keys) {
      const arc = creatorArchive(key, feedItemsBy(key));
      const sizes = (['instagram', 'tiktok'] as const).map((app) => gridOrder(profileItems(key, app, 0), 0).length);
      expect(Math.max(...sizes), `${key} ${sizes}`).toBeGreaterThanOrEqual(12);
      expect(Math.min(...sizes), `${key} ${sizes}`).toBeGreaterThanOrEqual(6);
      expect(arc.highlights.length, key).toBeGreaterThanOrEqual(2);
      for (const i of [...arc.instagram, ...arc.tiktok]) {
        expect(i.caption, i.id).toBeTruthy();
        expect(i.caption, i.id).not.toMatch(/^\||\s\|\s/);
        expect(i.location || '', i.id).not.toContain('|');
        expect(Number.isFinite(i.likes) && i.likes > 0, i.id).toBe(true);
        expect(files(i).every(goodImage), `${i.id}: ${files(i).filter((f) => !goodImage(f))}`).toBe(true);
        expect(people(i.comments), i.id).toBe(true);
        expect(getItemById(i.id)).toBe(i);
      }
      for (const h of arc.highlights) for (const sl of h.slides) expect(goodImage(sl.media), `${key} ${h.title} ${sl.media}`).toBe(true);
      expect(ARCHIVE[key].friends.every(([k]) => !!PEOPLE[k]), key).toBe(true);
    }
  });

  it('gives everyone else in the feeds at least a light history', () => {
    for (const item of POOLS.ttForYou as ContentItem[]) {
      const key = item.kind === 'reel' ? item.creator : item.author;
      const list = profileItems(key, 'tiktok', 0);
      expect(list.length, key).toBeGreaterThanOrEqual(6);
      expect(new Set(list.map((i) => i.id)).size, key).toBe(list.length);
    }
  });

  it('has valid Facebook timelines, DM people and own posts', () => {
    for (const key of Object.keys(FB_TIMELINES)) {
      expect(PEOPLE[key], key).toBeTruthy();
      const { facebook } = creatorArchive(key, feedItemsBy(key));
      expect(facebook.length, key).toBeGreaterThanOrEqual(2);
      for (const i of facebook) { expect(files(i).every(goodImage), `${i.id} ${files(i)}`).toBe(true); expect(people(i.comments), i.id).toBe(true); }
    }
    for (const t of Object.values(INITIAL_DMS)) expect(PEOPLE[t.person], t.key).toBeTruthy();
    for (const i of [...OWN_POSTS, ...OWN_REELS]) expect(files(i).every(goodImage), i.id).toBe(true);
    expect(CROWD.every((k) => PEOPLE[k])).toBe(true);
  });
});

describe('tonight', () => {
  it('references only real people, images and threads', () => {
    for (const t of TONIGHT) {
      expect(files(t.item).every(goodImage), `${t.item.id} ${files(t.item)}`).toBe(true);
      expect(people(t.item.comments), t.item.id).toBe(true);
      expect(getItemById(t.item.id)).toBe(t.item);
      expect(t.item.liveAt).toBe(t.at);
    }
    for (const list of Object.values(TONIGHT_STORIES)) for (const x of list) { expect(PEOPLE[x.by]).toBeTruthy(); expect(goodImage(x.media), `${x.id} ${x.media}`).toBe(true); }
    for (const e of DM_EVENTS) expect(INITIAL_DMS[e.thread], e.thread).toBeTruthy();
  });

  it('keeps each person’s stories together and only shows what has been posted', () => {
    const base = [{ id: 'a', by: 'maya', media: 'x' }, { id: 'b', by: 'luke', media: 'x' }];
    expect(storiesFor('instagram', base, 0)).toEqual(base);
    const later = storiesFor('instagram', base, 130).map((x) => x.by);
    expect(later.filter((k, i) => k === 'luke' && later[i - 1] !== 'luke')).toHaveLength(1);
    expect(later[0]).toBe('luke');
  });

  it('counts climb after posting, never fall, and a deleted post is gone', () => {
    const { item, at, gone } = tonightById('tn-camille-notes')!;
    let prev = -1;
    for (let m = at; m < at + 200; m += 3) { const n = liveCounts(item, m).likes; expect(n).toBeGreaterThanOrEqual(prev); prev = n; }
    expect(prev).toBeLessThanOrEqual(item.likes);
    expect(isGone(item, gone! - 1)).toBe(false);
    expect(isGone(item, gone!)).toBe(true);
    expect(ageLabel(item, at)).toBe('Just now');
    expect(ageLabel(item, at + 12)).toBe('12m');
  });

  it('moves follower counts with the story', () => {
    expect(followersNow('camille', 0)).toBe('1.4M');
    expect(parseFloat(followersNow('camille', 200))).toBeLessThan(1.4);
    expect(parseFloat(followersNow('camille', 340))).toBeGreaterThan(1.4);
  });
});

describe('people answering', () => {
  it('reads intent', () => {
    expect(readIntent('goodnight everyone')).toBe('sleep');
    expect(readIntent('can’t sleep. you?')).toBe('awake');
    expect(readIntent('where is this')).toBe('question');
    expect(readIntent('this is so fake')).toBe('negative');
    expect(readIntent('I’m so lonely tonight')).toBe('sad');
    expect(readIntent('omg congrats')).toBe('love');
  });

  it('plans replies and threads with real people, deterministically', () => {
    const item = getItemById('tt-cortisol-signs')!;
    for (const text of ['lol', 'fake', 'where is this?', 'zucchini conspiracy theories', 'I feel so alone']) {
      const plan = planReplies(item, text, 0);
      expect(plan.length).toBeGreaterThan(0);
      expect(people(plan.map((p) => p.comment))).toBe(true);
      expect(planReplies(item, text, 0)).toEqual(plan);
    }
    const parent = { ...arrivalFor(item, 0), replies: 5 };
    const thread = threadFor(parent, item);
    expect(thread.length).toBeGreaterThan(1);
    expect(thread.every((r) => r.replyTo === parent.id)).toBe(true);
    expect(threadFor(parent, item)).toEqual(thread);
  });

  it('friends do not repeat themselves, big accounts answer once, Camille changes after her post', () => {
    const said: string[] = [];
    for (const t of ['hey', 'what are you doing?', 'lol', 'I can’t sleep', 'ok']) { const r = dmReply('claudia', t, said, 10)!; expect(said).not.toContain(r); said.push(r); }
    expect(dmReply('livia', 'hi', [], 10)).toBeTruthy();
    expect(dmReply('livia', 'hi', ['x'], 10)).toBeNull();
    expect(dmReply('camille', 'what do you do?', [], 220)).not.toBe(dmReply('camille', 'what do you do?', [], 20));
  });
});

describe('the night in the store', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('window', globalThis); s().restartToTitle(); s().beginNight('home'); return () => { vi.useRealTimers(); vi.unstubAllGlobals(); }; });

  it('publishes posts, notifications and DMs as time passes, exactly once', () => {
    s().ensureFeed('igHome', 'igHome', 4);
    expect(pendingFor('igHome', s().feeds.igHome.ids, 0)).toEqual([]);
    s().advanceMin(100);
    expect(pendingFor('igHome', s().feeds.igHome.ids, 100)).toContain('tn-camille-notes');
    s().showNew('igHome');
    expect(s().feeds.igHome.ids[0]).toBe('tn-camille-notes');
    expect(pendingFor('igHome', s().feeds.igHome.ids, 100)).toEqual([]);
    s().advanceMin(1);
    const ids = s().notifications.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(s().dms['ig:claudia'].msgs.filter((m) => m.id === 'dmev-63')).toHaveLength(1);
  });

  it('puts a fresh reel just ahead of you, not behind', () => {
    s().ensureFeed('ttForYou', 'ttForYou', 3);
    s().advanceMin(12);
    const f = s().feeds.ttForYou;
    expect(f.ids.indexOf('tn-sienna-chalet')).toBeGreaterThan(f.index);
  });

  it('answers comments under the right one and tells you about it', () => {
    s().openApp('tiktok');
    s().addComment('tt-cortisol-signs', 'this is so fake');
    const mine = s().userComments['tt-cortisol-signs'][0];
    vi.advanceTimersByTime(50_000);
    expect(s().commentReplies[mine.id].length).toBeGreaterThan(0);
    expect(s().commentLikes[mine.id]).toBeGreaterThan(0);
    expect(s().activity.some((a) => a.kind === 'comments' && a.itemId === 'tt-cortisol-signs')).toBe(true);
  });

  it('never carries an answer into the next night', () => {
    s().openApp('tiktok');
    s().addComment('tt-cortisol-signs', 'hello?');
    s().sendDm('ig:claudia', 'hey');
    s().restartToTitle();
    s().beginNight('home');
    vi.advanceTimersByTime(60_000);
    expect(s().commentReplies).toEqual({});
    expect(s().activity).toEqual([]);
    expect(s().dms['ig:claudia'].msgs.some((m) => m.me && m.t === 'hey')).toBe(false);
  });

  it('delivers a DM, shows typing, then the reply', () => {
    s().sendDm('ig:luke', 'I’m coming tomorrow');
    vi.advanceTimersByTime(1500);
    expect(s().dms['ig:luke'].typing).toBe(true);
    vi.advanceTimersByTime(5000);
    const t = s().dms['ig:luke'];
    expect(t.typing).toBe(false);
    expect(t.msgs[t.msgs.length - 1].me).toBe(false);
  });

  it('lets you post and people respond', () => {
    s().openApp('instagram');
    s().ensureFeed('igHome', 'igHome', 4);
    s().addMyPost('instagram', 'can’t sleep', 'assets/media/cat.jpg');
    const post = s().myPosts[0];
    expect(s().feeds.igHome.ids[0]).toBe(post.id);
    expect(getItemById(post.id)).toBe(post);
    vi.advanceTimersByTime(50_000);
    expect(s().userComments[post.id].length).toBeGreaterThan(0);
  });

  it('routes a notification to its post and sends jokes outside the phone', () => {
    s().advanceMin(100);
    s().openNotification(s().notifications.find((n) => n.item === 'tn-camille-notes')!);
    expect(s().screen).toBe('instagram');
    expect(s().deepLink).toMatchObject({ app: 'instagram', item: 'tn-camille-notes' });
    const before = s().toasts.length;
    s().pushToast({ aside: 'only you hear this' });
    expect(s().toasts.length).toBe(before);
    expect(s().aside?.text).toBe('only you hear this');
  });
});


describe('LIVE rooms', () => {
  it('always has someone live, with real hosts and images', () => {
    for (let m = 0; m < 373; m += 3) expect(roomsLive(m).length, `minute ${m}`).toBeGreaterThan(0);
    for (const r of LIVE_ROOMS) {
      expect(PEOPLE[r.key]).toBeTruthy();
      expect(goodImage(roomReel(r).media), roomReel(r).media).toBe(true);
      expect(linesNow(r, r.from).length).toBeGreaterThan(0);
    }
    expect(mitchBalance(90, 1)).toBeGreaterThan(39_000);
    expect(mitchBalance(215, 1)).toBe(412);
  });

  it('never produces negative ages or reply counts', () => {
    for (const key of Object.keys(ARCHIVE)) for (const i of creatorArchive(key, []).instagram) for (const c of i.comments) {
      expect(c.time).not.toContain('-');
      expect(c.replies || 0).toBeGreaterThanOrEqual(0);
    }
  });
});
