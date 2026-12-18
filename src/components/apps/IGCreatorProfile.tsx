import { useMemo, useState } from 'react';
import {
  ChevronLeft, MoreHorizontal, Grid3x3, Clapperboard, Tag, Link2, Send, UserPlus, Check, MapPin, Sparkles, Users, Pin,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { instagramItemsBy, creatorsForApp, creatorLikesLabel, authorAvatar, parseCount } from '../../game/helpers';
import { getItemById } from '../../game/content/config';
import { formatCount } from '../../utils/time';
import { VerifiedBadge } from '../shared/Icons';
import { useEscapeKey } from '../shared/useEscape';
import { sound } from '../../utils/sound';
import type { ContentItem, PostItem, ReelItem } from '../../game/types';

export function IGCreatorProfile({
  creatorKey,
  onClose,
  onOpenReel,
  onOpenPost,
  onOpenCreator,
}: {
  creatorKey: string;
  onClose: () => void;
  onOpenReel: (reelId: string) => void;
  onOpenPost: (postId: string) => void;
  onOpenCreator: (key: string) => void;
}) {
  useEscapeKey(onClose);
  const p = PEOPLE[creatorKey] || { name: creatorKey, handle: creatorKey, avatar: 'lego1', followers: '12K', bio: '' };
  const [tab, setTab] = useState<'posts' | 'reels' | 'tagged'>('posts');
  const followedList = useGame((s) => s.followed);
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const pushToast = useGame((s) => s.pushToast);
  const isFollowing = followedList.includes(creatorKey);

  const items = useMemo(() => instagramItemsBy(creatorKey), [creatorKey]);
  const reels = items.filter((i): i is ReelItem => i.kind === 'reel');
  const posts = items.filter((i): i is PostItem => i.kind === 'post');
  const sortPinned = (list: ContentItem[]) => [...list].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  const gridItems = tab === 'reels' ? sortPinned(reels) : tab === 'posts' ? sortPinned([...posts, ...reels]) : [];
  const imageItems = items.length ? items : [];

  const topTags = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const it of items) for (const t of it.tags) counts[t] = (counts[t] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t);
  }, [items]);

  const highlightImg = (it: ContentItem | undefined): string => {
    if (!it) return 'assets/media/ai_igr-cafe-ranking.jpg';
    if (it.kind === 'reel') return it.media;
    return it.media?.[0] || 'assets/media/ai_igr-cafe-ranking.jpg';
  };
  const fallbackImgs = ['assets/media/ai_igp-ines-lisbon_4.jpg', 'assets/media/ai_igp-pancakes_1.jpg', 'assets/media/ai_igr-cafe-ranking.jpg'];
  const HIGHLIGHT_LABELS: Record<string, string> = {
    luxury: 'Gstaad', travel: 'Travel', home: 'Home', food: 'Food', beauty: 'Glow', fitness: 'Gym', health: 'Wellness',
    fashion: 'Style', family: 'Family', relationship: 'Dating', dating: 'Dating', comfort: 'Reset', storytime: 'Storytime',
    meta: 'Internet', asmr: 'ASMR', community: 'Local', finance: 'Money', career: 'Work', cute: 'Pets', glowup: 'Glow-up',
    ai: 'AI', inspiration: 'Reset', tech: 'Tech', world: 'News', envy: 'Vision board', relatable: 'Relatable',
  };
  const highlightTags = (topTags.length ? topTags : ['travel', 'reset', 'q&a']).slice(0, 3);
  const highlights = highlightTags.map((t, i) => ({
    label: HIGHLIGHT_LABELS[t] || t.charAt(0).toUpperCase() + t.slice(1),
    img: imageItems.length ? highlightImg(imageItems[i % imageItems.length]) : fallbackImgs[i % fallbackImgs.length],
  }));

  const similar = useMemo(() => {
    const others = creatorsForApp('instagram').filter((k) => k !== creatorKey && PEOPLE[k]);
    const myTags = new Set(topTags);
    return others
      .map((k) => {
        const its = instagramItemsBy(k);
        const shared = its.reduce((acc, it) => acc + it.tags.filter((t) => myTags.has(t)).length, 0);
        return { k, score: shared * 10 + Math.log10(parseCount(PEOPLE[k].followers) + 1) };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.k);
  }, [creatorKey, topTags]);

  const followerLabel = p.followers || '12.4K';
  const followingLabel = p.following || '386';
  const likesLabel = items.length ? creatorLikesLabel(items) : '—';
  const followedByHandles = similar.slice(0, 2).map((k) => `@${PEOPLE[k].handle}`);
  const followedByCount = 8 + (creatorKey.split('').reduce((n, c) => n + c.charCodeAt(0), 0) % 84);
  const tagPool = Array.from(new Set([
    ...imageItems.map(highlightImg),
    'assets/media/ai_igp-camille-gstaad_2.jpg', 'assets/media/ai_igp-sienna-pipeline_5.jpg', 'assets/media/ai_igp-brooke-bali_2.jpg',
    'assets/media/ai_igp-zoe-vantour_3.jpg', 'assets/media/ai_igp-cass-fridge_2.jpg', 'assets/media/ai_igp-claire-cortisol_2.jpg',
    'assets/media/ai_igp-dev-raise_4.jpg', 'assets/media/ai_igr-cafe-ranking.jpg', 'assets/media/ai_igp-hannah-kenji-collab_1.jpg',
  ]));
  const tagSeed = creatorKey.split('').reduce((n, c) => n + c.charCodeAt(0), 0);
  // Walk the pool with a coprime stride (or fall back to +1) so the six tagged tiles are always distinct.
  const tagStep = tagPool.length % 3 === 0 || tagPool.length % 2 === 0 ? 1 : 3;
  const taggedPhotos = Array.from({ length: Math.min(6, tagPool.length) }, (_, i) => tagPool[(tagSeed + i * tagStep) % tagPool.length]);

  const toggleFollow = () => {
    toggleFollowAuthor(creatorKey);
    pushToast(isFollowing ? `Unfollowed @${p.handle}` : `Following @${p.handle}`, 'userCheck', 'good');
  };

  return (
    <div className="ig-creator-page" data-no-swipe>
      <div className="ig-creator-top">
        <button type="button" onClick={() => { sound.tap(); onClose(); }} aria-label="Back"><ChevronLeft size={25} /></button>
        <div className="ig-creator-top-title">
          <strong>{p.handle}</strong>
          {p.verified && <VerifiedBadge size={12} />}
        </div>
        <button type="button" onClick={() => pushToast('More options: Mute, Restrict, Block. All tempting.', 'more')} aria-label="More"><MoreHorizontal size={22} /></button>
      </div>

      <div className="ig-creator-scroll">
        <div className="ig-creator-head">
          <span className="ig-creator-avatar-ring">
            <img src={personAvatar(p)} alt="" />
          </span>
          <div className="ig-creator-stats">
            <div><strong>{Math.max(1, items.length)}</strong><span>{items.length === 1 ? 'post' : 'posts'}</span></div>
            <div><strong>{followerLabel}</strong><span>followers</span></div>
            <div><strong>{followingLabel}</strong><span>following</span></div>
          </div>
        </div>

        <div className="ig-creator-bio">
          <div className="ig-creator-name-row"><strong>{p.name}</strong>{p.verified && <VerifiedBadge size={13} />}</div>
          <span className="ig-creator-cat">{p.category || (p.verified ? 'Public figure' : 'Digital creator')}</span>
          <p>{p.bio || 'making videos for people who should be asleep'}</p>
          {p.location && <div className="ig-creator-meta"><MapPin size={12} /> {p.location}</div>}
          {p.link && (
            <button type="button" className="ig-creator-link" onClick={() => pushToast(`Link opened: ${p.link} — it was a sales page.`, 'link')}>
              <Link2 size={13} /> {p.linkLabel || p.link}
            </button>
          )}
          <div className="ig-creator-likes"><Sparkles size={12} /> {likesLabel} likes across recent posts</div>
        </div>

        <div className="ig-creator-btns">
          <button type="button" className={`ig-creator-follow ${isFollowing ? 'on' : ''}`} onClick={toggleFollow}>
            {isFollowing ? <><Check size={14} /> Following</> : <><UserPlus size={14} /> Follow</>}
          </button>
          <button type="button" className="ig-creator-msg" onClick={() => pushToast(`DM sent to @${p.handle}: “hey loved your last post” — left on read at 1:47 AM.`, 'send')}>
            <Send size={14} /> Message
          </button>
          <button type="button" className="ig-creator-more" aria-label="Similar accounts" onClick={() => pushToast(isFollowing ? `You already follow @${p.handle}. The feed will use that.` : 'Suggested: follow 6 more creators like this.', 'userPlus')}>
            <Users size={15} />
          </button>
        </div>
        {followedByHandles.length > 0 && (
          <div className="ig-creator-followedby">
            <span className="ig-creator-followed-avatars">
              {similar.slice(0, 2).map((k) => <img key={k} src={personAvatar(PEOPLE[k])} alt="" />)}
            </span>
            <span>Followed by <b>{followedByHandles.join(', ')}</b> and {followedByCount} others</span>
          </div>
        )}

        <div className="ig-highlights ig-creator-highlights">
          {highlights.map((h, i) => (
            <button type="button" key={h.label + i} className="ig-highlight" onClick={() => pushToast(`“${h.label}” highlight: ${6 + i * 4} stories, mostly reposts and a coffee.`, 'sparkles')}>
              <span><img src={h.img} alt="" /></span><em>{h.label}</em>
            </button>
          ))}
        </div>

        <div className="ig-profile-tabs ig-creator-tabs">
          <button type="button" className={tab === 'posts' ? 'active' : ''} onClick={() => { setTab('posts'); sound.tap(); }} aria-label="Posts"><Grid3x3 size={21} /></button>
          <button type="button" className={tab === 'reels' ? 'active' : ''} onClick={() => { setTab('reels'); sound.tap(); }} aria-label="Reels"><Clapperboard size={21} /></button>
          <button type="button" className={tab === 'tagged' ? 'active' : ''} onClick={() => { setTab('tagged'); sound.tap(); }} aria-label="Tagged"><Tag size={21} /></button>
        </div>

        {tab === 'tagged' ? (
          <div className="ig-creator-tagged">
            <div className="ig-profile-empty"><Tag size={20} /><span>Photos @{p.handle} is tagged in — mostly brand trips and other people’s flat lays.</span></div>
            <div className="ig-profile-grid">
              {taggedPhotos.map((src, i) => (
                <button type="button" key={src + i} className="ig-profile-tile" onClick={() => pushToast('Tagged photo: a group of influencers you don’t recognize at a dinner you weren’t invited to.', 'image')}>
                  <img src={src} alt="" loading="lazy" />
                  <span className="ig-tile-overlay">Tagged</span>
                </button>
              ))}
            </div>
          </div>
        ) : gridItems.length === 0 ? (
          <div className="ig-creator-empty"><Clapperboard size={22} /><strong>No Reels yet</strong><span>They’re probably filming one right now.</span></div>
        ) : (
          <div className="ig-creator-grid">
            {gridItems.map((it, idx) => {
              const isReel = it.kind === 'reel';
              const img = isReel ? (it as ReelItem).media : ((it as PostItem).media?.[0] || 'assets/media/ai_igr-cafe-ranking.jpg');
              const views = isReel ? `${formatCount(Math.round((it as ReelItem).likes / 6))}` : formatCount((it as PostItem).likes);
              const pinned = !!it.pinned || (idx === 0 && gridItems.length > 1 && !gridItems.some((x) => x.pinned));
              return (
                <button
                  type="button"
                  key={it.id}
                  className="ig-creator-tile"
                  onClick={() => {
                    sound.tap();
                    if (isReel) onOpenReel(it.id);
                    else onOpenPost(it.id);
                  }}
                  aria-label={isReel ? 'Open reel' : 'Open post'}
                >
                  <img src={img} alt="" loading="lazy" />
                  <span className="ig-tile-badge">{isReel ? <Clapperboard size={11} /> : <Grid3x3 size={11} />} {views}</span>
                  {pinned && <em className="ig-pin-badge" aria-label="Pinned"><Pin size={10} fill="currentColor" /></em>}
                  {!isReel && !(it as PostItem).media?.length && <em className="ig-tile-textonly">Text post</em>}
                </button>
              );
            })}
          </div>
        )}

        <div className="ig-creator-file">
          <div className="ig-creator-file-head"><Sparkles size={13} /> WHAT THE FEED THINKS OF @{p.handle}</div>
          <p>
            Filed under <b>“{p.archetype || 'lifestyle creator'}.”</b>{' '}
            {topTags.length > 0
              ? <>Top engagement signals: {topTags.map((t) => `#${t}`).join(', ')}. Every pause on these posts tells the ranking system to bring more of the same — to you, and to everyone else awake right now.</>
              : 'No engagement signals yet. The feed is still deciding what to do with them.'}
          </p>
          <p className="ig-creator-pattern"><b>Posting pattern:</b> {p.postingPattern || 'Most active late at night, when tired brains engage more with simple, emotional, unresolved posts. The account is, statistically, awake when you are.'}</p>
        </div>

        {similar.length > 0 && (
          <div className="ig-creator-similar">
            <div className="ig-creator-similar-head"><strong>You may also like</strong><span>Because people who linger here also linger there</span></div>
            {similar.map((k) => {
              const sp = PEOPLE[k];
              const its = instagramItemsBy(k);
              const av = its.length ? getItemById(its[0].id) : undefined;
              return (
                <button type="button" key={k} className="ig-suggest-row" onClick={() => { sound.tap(); onOpenCreator(k); }}>
                  <img src={av ? authorAvatar(av) : personAvatar(sp)} alt="" />
                  <div><strong>{sp.handle} {sp.verified && <VerifiedBadge size={11} />}</strong><span>{sp.followers} followers · {sp.category || 'Creator'}</span></div>
                  <em>View</em>
                </button>
              );
            })}
          </div>
        )}
        <div className="ig-creator-endspace" />
      </div>
    </div>
  );
}


