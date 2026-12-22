import { useEffect, useMemo, useState } from 'react';
import { Bell, ChevronDown, ChevronLeft, Clapperboard, Grid3x3, Images, Link2, MoreHorizontal, Pin, Repeat2, SquareUserRound, UserPlus } from 'lucide-react';
import { useGame } from '../../game/store';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { ARCHIVE } from '../../game/content/archive-data';
import { creatorArchive, hashSeed } from '../../game/content/archive';
import { STORIES, feedItemsBy } from '../../game/content/config';
import { authorKey, creatorsForApp, followersNow, instagramItemsBy, parseCount, profileItems } from '../../game/helpers';
import { storiesFor } from '../../game/social/tonight';
import { isGone } from '../../game/social/live';
import { START_MIN, formatCount } from '../../utils/time';
import { VerifiedBadge } from '../shared/Icons';
import { MoreSheet } from '../shared/Sheets';
import { Pic } from '../shared/Pic';
import { StoryViewer } from '../shared/StoryViewer';
import { useEscapeKey } from '../shared/useEscape';
import { sound } from '../../utils/sound';
import type { ContentItem, StorySeed } from '../../game/types';

export const cover = (it: ContentItem) => (it.kind === 'reel' ? it.media : it.media?.[0]);

/** Pinned first, then newest to oldest; anything the author deleted is gone. */
export function gridOrder(items: ContentItem[], elapsed: number): ContentItem[] {
  const live = items.filter((i) => cover(i) && !isGone(i, elapsed));
  const pinned = live.filter((i) => i.pinned).slice(0, 3);
  const recent: string[] = [];
  return [...pinned, ...live.filter((i) => !pinned.includes(i))].filter((i) => {
    const src = cover(i)!;
    if (src.startsWith('data:')) return true;
    // Never two frames of the same shoot next to each other.
    const base = src.split('#')[0];
    if (recent.slice(-3).includes(base)) return false;
    recent.push(base);
    return true;
  });
}

export function GridTile({ item, onOpen, plain }: { item: ContentItem; onOpen: () => void; plain?: boolean }) {
  const reel = item.kind === 'reel';
  const many = item.kind === 'post' && (item.carousel || item.media?.length || 1) > 1;
  return (
    <button type="button" className="ig-creator-tile" onClick={() => { sound.tap(); onOpen(); }} aria-label={reel ? 'Open reel' : 'Open post'}>
      <Pic src={cover(item)!} loading="lazy" />
      {item.pinned && !plain ? <em className="ig-pin-badge" aria-label="Pinned"><Pin size={14} fill="currentColor" /></em>
        : reel ? <em className="ig-pin-badge" aria-hidden><Clapperboard size={15} /></em> : many ? <em className="ig-pin-badge" aria-hidden><Images size={15} /></em> : null}
      {reel && <span className="ig-tile-badge"><Clapperboard size={11} /> {formatCount(Math.round(item.likes * (9 + (hashSeed(item.id) % 70) / 10)))}</span>}
    </button>
  );
}

export function IGCreatorProfile({
  creatorKey,
  onClose,
  onOpenReel,
  onOpenPost,
  onOpenCreator,
  onMessage,
}: {
  creatorKey: string;
  onClose: () => void;
  onOpenReel: (reelId: string) => void;
  onOpenPost: (postId: string, chain?: string[]) => void;
  onOpenCreator: (key: string) => void;
  onMessage: (key: string) => void;
}) {
  useEscapeKey(onClose);
  const p = PEOPLE[creatorKey];
  const deep = ARCHIVE[creatorKey];
  const [tab, setTab] = useState<'posts' | 'reels' | 'reposts' | 'tagged'>('posts');
  const [slides, setSlides] = useState<{ slides: StorySeed[]; title?: string } | null>(null);
  const [menu, setMenu] = useState(false);
  const [suggest, setSuggest] = useState(false);
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const followedList = useGame((s) => s.followed);
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const pushToast = useGame((s) => s.pushToast);
  const setProfileOpen = useGame((s) => s.setProfileOpen);
  const isFollowing = followedList.includes(creatorKey);

  useEffect(() => { setProfileOpen(creatorKey); return () => setProfileOpen(null); }, [creatorKey, setProfileOpen]);

  // The set of posts only changes when something is published or deleted, not every minute.
  const all = gridOrder(profileItems(creatorKey, 'instagram', elapsed), elapsed);
  const arc = useMemo(() => creatorArchive(creatorKey, feedItemsBy(creatorKey)), [creatorKey]);
  const friends = useMemo(() => (deep?.friends || []).map(([k]) => k).filter((k) => PEOPLE[k] && k !== creatorKey), [deep, creatorKey]);

  const similar = useMemo(() => {
    const mine = new Set(instagramItemsBy(creatorKey).flatMap((i) => i.tags as string[]));
    const scored = creatorsForApp('instagram').filter((k) => k !== creatorKey && PEOPLE[k] && !k.startsWith('brand_') && !friends.includes(k))
      .map((k) => ({ k, score: instagramItemsBy(k).reduce((n, it) => n + it.tags.filter((t) => mine.has(t)).length, 0) * 10 + Math.log10(parseCount(PEOPLE[k].followers) + 1) }))
      .sort((a, b) => b.score - a.score).map((x) => x.k);
    return [...friends.filter((k) => instagramItemsBy(k).length), ...scored].slice(0, 8);
  }, [creatorKey, friends]);

  // Tagged and reposted posts come from the people they actually know, and open for real.
  const fromFriends = useMemo(() => {
    const seed = hashSeed(creatorKey);
    return similar.flatMap((k, i) => {
      const items = profileItems(k, 'instagram', 0).filter((it) => cover(it) && it.liveAt === undefined);
      return items.length ? [0, 1, 2].map((n) => items[(seed + i * 3 + n * 4) % items.length]) : [];
    }).filter((it, i, list) => list.findIndex((x) => x.id === it.id) === i);
  }, [creatorKey, similar]);
  const tagged = fromFriends.filter((i) => i.kind === 'post').slice(0, 12);
  const reposts = fromFriends.filter((i) => i.kind === 'reel').slice(0, 9);

  const grid = tab === 'posts' ? all : tab === 'reels' ? all.filter((i) => i.kind === 'reel') : tab === 'tagged' ? tagged : reposts;
  const active = storiesFor('instagram', STORIES.instagram as StorySeed[], elapsed).filter((s) => s.by === creatorKey);
  const followedBy = [...followedList.filter((k) => similar.includes(k)), ...similar.filter((k) => !followedList.includes(k))].slice(0, 2);

  const open = (it: ContentItem) => {
    if (it.kind === 'reel') onOpenReel(it.id);
    else onOpenPost(it.id, tab === 'posts' ? all.filter((x) => x.kind === 'post').map((x) => x.id) : undefined);
  };
  const toggleFollow = () => {
    toggleFollowAuthor(creatorKey);
    if (!isFollowing) setSuggest(true);
  };

  return (
    <div className="ig-creator-page" data-no-swipe>
      <div className="ig-creator-top">
        <button type="button" onClick={() => { sound.tap(); onClose(); }} aria-label="Back"><ChevronLeft size={25} /></button>
        <div className="ig-creator-top-title"><strong>{p.handle}</strong>{p.verified && <VerifiedBadge size={13} />}</div>
        <div className="ig-creator-top-actions">
          <button type="button" onClick={() => pushToast(isFollowing ? 'You’ll be notified when they post' : 'Follow them to get notifications', 'bell')} aria-label="Post notifications"><Bell size={22} /></button>
          <button type="button" onClick={() => setMenu(true)} aria-label="More"><MoreHorizontal size={22} /></button>
        </div>
      </div>

      <div className="ig-creator-scroll">
        <div className="ig-creator-head">
          <button type="button" className={`ig-creator-avatar-ring ${active.length ? '' : 'quiet'}`} aria-label={active.length ? 'Open story' : 'Profile photo'} onClick={() => { if (active.length) { sound.tap(); setSlides({ slides: active }); } }}>
            <img src={personAvatar(p)} alt="" />
          </button>
          <div className="ig-creator-headline">
            <strong className="ig-creator-name">{p.name}</strong>
            <div className="ig-creator-stats">
              <div><strong>{all.length}</strong><span>posts</span></div>
              <div><strong>{followersNow(creatorKey, elapsed, isFollowing)}</strong><span>followers</span></div>
              <div><strong>{p.following || String(180 + (hashSeed(creatorKey) % 700))}</strong><span>following</span></div>
            </div>
          </div>
        </div>

        <div className="ig-creator-bio">
          {p.category && <span className="ig-creator-cat">{p.category}</span>}
          <p>{p.bio}</p>
          {p.location && <p className="ig-creator-loc">📍 {p.location}</p>}
          {p.link && <button type="button" className="ig-creator-link" onClick={() => pushToast({ aside: `${p.link}. It was a sales page.` })}><Link2 size={14} /> {p.link}</button>}
        </div>
        {followedBy.length > 1 && (
          <div className="ig-creator-followedby">
            <span className="ig-creator-followed-avatars">{followedBy.map((k) => <img key={k} src={personAvatar(PEOPLE[k])} alt="" />)}</span>
            <span>Followed by <b>{PEOPLE[followedBy[0]].handle}</b>, <b>{PEOPLE[followedBy[1]].handle}</b> and {8 + (hashSeed(creatorKey) % 60)} others</span>
          </div>
        )}

        <div className="ig-creator-btns">
          <button type="button" className={`ig-creator-follow ${isFollowing ? 'on' : ''}`} onClick={toggleFollow}>{isFollowing ? <>Following <ChevronDown size={14} /></> : 'Follow'}</button>
          <button type="button" className="ig-creator-msg" onClick={() => { sound.tap(); onMessage(creatorKey); }}>Message</button>
          <button type="button" className="ig-creator-more" aria-label="Similar accounts" aria-pressed={suggest} onClick={() => { sound.tap(); setSuggest((v) => !v); }}><UserPlus size={16} /></button>
        </div>

        {suggest && (
          <div className="ig-creator-similar">
            <div className="ig-creator-similar-head"><strong>Suggested for you</strong><button type="button" onClick={() => setSuggest(false)}>Hide</button></div>
            <div className="ig-suggest-cards">
              {similar.map((k) => (
                <div className="ig-suggest-card" key={k}>
                  <button type="button" onClick={() => { sound.tap(); onOpenCreator(k); }}><img src={personAvatar(PEOPLE[k])} alt="" /><strong>{PEOPLE[k].handle}</strong><span>{PEOPLE[k].category || PEOPLE[k].name}</span></button>
                  <button type="button" className={`ig-follow-pill ${followedList.includes(k) ? 'on' : ''}`} onClick={() => toggleFollowAuthor(k)}>{followedList.includes(k) ? 'Following' : 'Follow'}</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {arc.highlights.length > 0 && (
          <div className="ig-highlights ig-creator-highlights">
            {arc.highlights.map((h) => (
              <button type="button" key={h.id} className="ig-highlight" onClick={() => { sound.tap(); setSlides({ slides: h.slides, title: h.title }); }}>
                <span><b><Pic src={h.cover} /></b></span><em>{h.title}</em>
              </button>
            ))}
          </div>
        )}

        <div className="ig-profile-tabs ig-creator-tabs">
          <button type="button" className={tab === 'posts' ? 'active' : ''} onClick={() => { setTab('posts'); sound.tap(); }} aria-label="Posts"><Grid3x3 size={22} /></button>
          <button type="button" className={tab === 'reels' ? 'active' : ''} onClick={() => { setTab('reels'); sound.tap(); }} aria-label="Reels"><Clapperboard size={22} /></button>
          <button type="button" className={tab === 'reposts' ? 'active' : ''} onClick={() => { setTab('reposts'); sound.tap(); }} aria-label="Reposts"><Repeat2 size={23} /></button>
          <button type="button" className={tab === 'tagged' ? 'active' : ''} onClick={() => { setTab('tagged'); sound.tap(); }} aria-label="Tagged"><SquareUserRound size={22} /></button>
        </div>

        {grid.length === 0 ? (
          <div className="ig-creator-empty"><strong>{tab === 'tagged' ? 'No photos' : tab === 'reposts' ? 'No reposts yet' : tab === 'reels' ? 'No reels yet' : 'No posts yet'}</strong></div>
        ) : (
          <div className="ig-creator-grid">{grid.map((it) => <GridTile key={it.id} item={it} plain={authorKey(it) !== creatorKey} onOpen={() => open(it)} />)}</div>
        )}
        <div className="ig-creator-endspace" />
      </div>

      {slides && <StoryViewer app="instagram" startIndex={0} slides={slides.slides} title={slides.title} onClose={() => setSlides(null)} />}
      {menu && (
        <MoreSheet variant="instagram" onClose={() => setMenu(false)} options={[
          { key: 'share', label: 'Share this profile', onClick: () => pushToast('Link copied', 'link', 'good') },
          { key: 'mute', label: 'Mute', onClick: () => pushToast(`Muted ${p.handle}`) },
          { key: 'restrict', label: 'Restrict', onClick: () => pushToast(`Restricted ${p.handle}`) },
          { key: 'block', label: 'Block', danger: true, onClick: () => { pushToast(`Blocked ${p.handle}`); onClose(); } },
          { key: 'report', label: 'Report', danger: true, onClick: () => pushToast('Thanks for letting us know', 'flag') },
        ]} />
      )}
    </div>
  );
}
