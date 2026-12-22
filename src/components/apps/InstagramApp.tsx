import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Search, Plus, Home, Clapperboard, Play, Volume2, VolumeX, ChevronLeft,
  ChevronRight, ChevronDown, X, CheckCircle2, Camera, Grid3x3, Settings, Link2, EyeOff, Flag, Info, Store,
  Loader2, Hash, Repeat2, SquareUserRound, Menu, ArrowUp, Image as ImageIcon,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { getAuthor, authorAvatar, authorKey, instagramItemsBy, creatorsForApp, reelAudioLabel } from '../../game/helpers';
import { START_MIN, formatCount, formatFullCount } from '../../utils/time';
import { PEOPLE, personAvatar, commentsFor, hydrateComment } from '../../game/content/people';
import { POOLS, getItemById } from '../../game/content/config';
import { IG_STORIES } from '../../game/content/instagram';
import { OWN_POSTS, OWN_REELS } from '../../game/content/own';
import { creatorArchive } from '../../game/content/archive';
import { storiesFor } from '../../game/social/tonight';
import { ageLabel, friendOn, isGone, sinceLabel, useLive } from '../../game/social/live';
import { pendingFor } from '../../game/store';
import type { PostItem, ReelItem, InteractionState, ContentItem, StorySeed } from '../../game/types';
import { ReelVideo } from '../shared/ReelVideo';
import { useReelDeck } from '../shared/useReelDeck';
import { CommentSheet, ShareSheet, MoreSheet, type MoreOption } from '../shared/Sheets';
import { AlgorithmSheet } from '../shared/AlgorithmSheet';
import { VerifiedBadge, InstagramGlyph } from '../shared/Icons';
import { StoryViewer } from '../shared/StoryViewer';
import { FakeKeyboard } from '../shared/FakeKeyboard';
import { useEscapeKey } from '../shared/useEscape';
import { copyText, shareLink } from '../../utils/clipboard';
import { GridTile, IGCreatorProfile } from './IGCreatorProfile';
import { IGMessages } from './IGMessages';
import { unreadIn } from '../shared/Direct';
import { Pic } from '../shared/Pic';
import { sound } from '../../utils/sound';

function useSheetStatus(color: 'white' | 'black') {
  const prev = useRef<'white' | 'black'>('black');
  useEffect(() => {
    const st = useGame.getState();
    prev.current = st.statusColor;
    st.setStatusColor(color);
    return () => useGame.getState().setStatusColor(prev.current);
  }, [color]);
}

function IGWordmark({ small = false }: { small?: boolean }) {
  return <span className={`ig-wordmark ${small ? 'small' : ''}`}>Instagram</span>;
}

/** Compact feed-header timestamp: "2 hours ago" → "2h", like the real app. */
function shortIgTime(label: string): string {
  if (!label) return '';
  if (/^\d+[mhd]$/.test(label)) return label;
  if (label === 'Yesterday') return '1d';
  if (label === 'Just now') return 'now';
  const m = label.match(/^(\d+)\s+(minute|hour|day|week)s?\s+ago$/i);
  if (!m) return '';
  return `${m[1]}${m[2].toLowerCase()[0]}`;
}

/* ─────────────────────────  IG bottom nav  ───────────────────────── */

function IGNav({ tab, onTab, dark }: { tab: IGActiveTab; onTab: (t: IGActiveTab) => void; dark: boolean }) {
  const unread = useGame((s) => unreadIn(s.dms, 'ig'));
  const btn = (t: IGActiveTab, icon: ReactNode, label: string) => (
    <button type="button" className={`ig-nav-btn ${tab === t ? 'active' : ''}`} onClick={() => { onTab(t); sound.tap(); }} aria-label={label}>
      {icon}
    </button>
  );
  return (
    <div className={`ig-nav ${dark ? 'ig-nav-dark' : ''}`}>
      {btn('home', <Home size={26} strokeWidth={tab === 'home' ? 2.5 : 1.9} fill={tab === 'home' ? 'currentColor' : 'none'} />, 'Home')}
      {btn('reels', <Clapperboard size={26} strokeWidth={tab === 'reels' ? 2.5 : 1.9} fill={tab === 'reels' ? 'currentColor' : 'none'} />, 'Reels')}
      {btn('messages', <span className="ig-dm-btn"><Send size={25} strokeWidth={tab === 'messages' ? 2.5 : 1.9} fill={tab === 'messages' ? 'currentColor' : 'none'} />{unread > 0 && <span className="ig-dm-badge">{unread}</span>}</span>, 'Messages')}
      {btn('search', <Search size={26} strokeWidth={tab === 'search' ? 2.8 : 1.9} />, 'Search')}
      <button type="button" className={`ig-nav-btn ig-nav-avatar ${tab === 'profile' ? 'active' : ''}`} onClick={() => { onTab('profile'); sound.tap(); }} aria-label="Profile">
        <img src="assets/avatars/m19.jpg" alt="" />
      </button>
    </div>
  );
}

/* ─────────────────────────  IG Home  ───────────────────────── */

// Real apps don't throw away your place in the feed when you check a notification.
// We keep the Home scroll offset across tab switches for the length of the night.
let igHomeScrollTop = 0;
let igHomeNight = -1;

function IGPostCard({
  item,
  onOpenSheet,
  showCaughtUp,
  onOpenCreator,
  onOpenReelPreview,
  showLikesLine,
}: {
  item: PostItem;
  onOpenSheet: (type: 'comments' | 'share' | 'more', itemId: string) => void;
  showCaughtUp?: boolean;
  onOpenCreator?: (key: string) => void;
  onOpenReelPreview?: (item: PostItem) => void;
  /** Post-detail view keeps the classic "X likes" line under the actions. */
  showLikesLine?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const viewItem = useGame((s) => s.viewItem);
  const engage = useGame((s) => s.engage);
  const pushToast = useGame((s) => s.pushToast);
  const inter: InteractionState = useGame((s) => s.interactions[item.id]) || {};
  const followedKeys = useGame((s) => s.followed);
  const mine = useGame((s) => s.userComments[item.id]?.length || 0);
  const ownLikes = useGame((s) => (item.author === 'you' ? s.commentLikes[item.id] || 0 : 0));
  const [visible, setVisible] = useState(false);
  const live = useLive(item, visible);
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const gone = isGone(item, elapsed);
  const when = ageLabel(item, elapsed);
  const [carousel, setCarousel] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [burst, setBurst] = useState(0);
  const [heartKey, setHeartKey] = useState(0);
  const reelClickTimer = useRef<number | null>(null);
  useEffect(() => () => { if (reelClickTimer.current) window.clearTimeout(reelClickTimer.current); }, []);
  const p = getAuthor(item);
  const collabP = item.collabWith ? PEOPLE[item.collabWith] : null;
  const liked = !!inter.liked;
  const saved = !!inter.saved;
  const followed = followedKeys.includes(authorKey(item));
  const openCreator = () => { if (onOpenCreator) { sound.tap(); onOpenCreator(authorKey(item)); } };
  const openCollab = () => { if (collabP && onOpenCreator) { sound.tap(); onOpenCreator(item.collabWith!); } };
  const media = item.media || [];
  const mediaCount = item.carousel || media.length || 1;
  const currentImg = media[carousel % Math.max(1, media.length)] || '';
  const isReelPost = item.mediaType === 'reel';
  const commentCount = live.comments + mine;
  const likeCount = live.likes + ownLikes + (liked ? 1 : 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        if (!e) return;
        setVisible(e.isIntersecting);
        if (e.intersectionRatio >= 0.45) viewItem(item.id, 'instagram', 'home');
      },
      { threshold: [0, 0.45] },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [item.id, viewItem]);

  const topComment = useMemo(() => {
    const seed = item.author === 'you' ? item.comments[0] : commentsFor(item)[0];
    return seed ? hydrateComment(seed, 0) : null;
  }, [item]);

  const doubleLike = () => {
    if (reelClickTimer.current) {
      window.clearTimeout(reelClickTimer.current);
      reelClickTimer.current = null;
    }
    if (!liked) engage(item.id, 'like');
    else sound.like();
    setHeartKey((k) => k + 1);
    setBurst(1);
    window.setTimeout(() => setBurst(0), 820);
  };

  const nextSlide = (dir: 1 | -1) => {
    setCarousel((c) => (c + dir + mediaCount) % mediaCount);
    sound.tap();
  };

  const captionLong = item.caption.length > 105 || item.caption.split('\n').length > 2;

  if (gone) {
    return (
      <article className="ig-post ig-post-gone" ref={ref}><strong>Post unavailable</strong><span>This post was deleted by its author.</span></article>
    );
  }

  return (
    <>
      {showCaughtUp && (
        <div className="ig-caught-up">
          <CheckCircle2 size={34} strokeWidth={1.4} />
          <strong>You’re all caught up</strong>
          <span>You’ve seen all new posts from the past 3 days.</span>
          <div className="ig-caught-divider"><i /><span>Suggested for you</span><i /></div>
        </div>
      )}
      <article className="ig-post" ref={ref}>
        {item.suggested && (
          <div className="ig-suggested">
            <div className="ig-suggested-left" onClick={openCreator} role={onOpenCreator ? 'button' : undefined} tabIndex={onOpenCreator ? 0 : undefined} onKeyDown={(e) => { if (e.key === 'Enter') openCreator(); }}>
              <img src={authorAvatar(item)} alt="" />
              <div><strong>Suggested for you</strong></div>
            </div>
            <button type="button" className={`ig-follow-link ${followed ? 'on' : ''}`} onClick={() => { engage(item.id, 'followAuthor'); pushToast(followed ? `Unfollowed @${p.handle}` : `Following @${p.handle}`, 'userCheck', 'good'); }}>
              {followed ? 'Following' : 'Follow'}
            </button>
          </div>
        )}
        <div className="ig-post-head">
          <div className="ig-post-head-left">
            {collabP ? (
              <span
                className="ig-avatar-ring ig-avatar-collab"
                onClick={openCreator}
                role={onOpenCreator ? 'button' : undefined}
                tabIndex={onOpenCreator ? 0 : undefined}
                aria-label={onOpenCreator ? `Open ${p.handle} profile` : undefined}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openCreator(); }}
              >
                <img src={authorAvatar(item)} alt="" /><img src={personAvatar(collabP)} alt="" />
              </span>
            ) : (
              <span
                className="ig-avatar-ring"
                onClick={openCreator}
                role={onOpenCreator ? 'button' : undefined}
                tabIndex={onOpenCreator ? 0 : undefined}
                aria-label={onOpenCreator ? `Open ${p.handle} profile` : undefined}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openCreator(); }}
              ><img src={authorAvatar(item)} alt="" /></span>
            )}
            <div className="ig-post-user">
              <div className="ig-user-line">
                <strong onClick={openCreator} className={onOpenCreator ? 'ig-clickable' : undefined}>{p.handle}</strong>
                {p.verified && <VerifiedBadge size={12} />}
                {collabP && (
                  <>
                    <span className="ig-collab-and">and</span>
                    <strong onClick={openCollab} className={onOpenCreator ? 'ig-clickable' : undefined}>{collabP.handle}</strong>
                    {collabP.verified && <VerifiedBadge size={12} />}
                  </>
                )}
                {shortIgTime(when) && <span className="ig-post-time">· {shortIgTime(when)}</span>}
                {item.aiGenerated && <span className="ig-ai-tag">AI info</span>}
                {item.sponsored ? <span className="ig-sponsored-tag">Sponsored</span> : (!item.suggested && !collabP && !followed && (
                  <button type="button" className="ig-inline-follow" onClick={() => { engage(item.id, 'followAuthor'); pushToast(`Following @${p.handle}`, 'userCheck', 'good'); }}>· Follow</button>
                ))}
              </div>
              {item.location && <span className="ig-location">{item.location}</span>}
            </div>
          </div>
          <button type="button" className="ig-more-btn" onClick={() => { onOpenSheet('more', item.id); sound.tap(); }} aria-label="More options"><MoreHorizontal size={21} /></button>
        </div>

        <div
          className={`ig-media ${isReelPost ? 'ig-media-reelpost' : ''}`}
          onDoubleClick={doubleLike}
          onClick={(e) => {
            if (!isReelPost || !onOpenReelPreview) return;
            // Let a double-click like a Reel preview in place instead of navigating away on the first click.
            if (e.detail > 1) {
              if (reelClickTimer.current) {
                window.clearTimeout(reelClickTimer.current);
                reelClickTimer.current = null;
              }
              return;
            }
            if (reelClickTimer.current) window.clearTimeout(reelClickTimer.current);
            reelClickTimer.current = window.setTimeout(() => {
              reelClickTimer.current = null;
              onOpenReelPreview(item);
            }, 230);
          }}
        >
          {item.link ? (
            <button type="button" className="ig-linkcard" onClick={() => { engage(item.id, 'ad'); pushToast({ aside: 'It was mostly ads.' }); }}>
              <div className="ig-linkcard-media"><img src={item.link.image || currentImg} alt="" /><div className="ig-linkcard-tag"><span>{item.link.source}</span><em>Read more</em></div></div>
              <div className="ig-linkcard-body"><strong>{item.link.headline}</strong><span>{item.link.dek}</span></div>
            </button>
          ) : (
            <Pic
              key={isReelPost ? item.id : currentImg}
              className={`ig-media-img ${isReelPost ? 'ig-video-anim' : ''}`}
              src={currentImg}
            />
          )}
          {isReelPost && (
            <>
              <span className="ig-reelpost-tag"><Clapperboard size={12} /> Reels</span>
              <span className="ig-reelpost-views"><Play size={12} fill="#fff" /> {item.videoBadge || '124K'}</span>
              <span className="ig-reelpost-mute"><VolumeX size={14} /></span>
            </>
          )}
          {mediaCount > 1 && !isReelPost && (
            <>
              {carousel > 0 && <button type="button" className="ig-car-arrow left" onClick={() => nextSlide(-1)} aria-label="Previous"><ChevronLeft size={18} /></button>}
              {carousel < mediaCount - 1 && <button type="button" className="ig-car-arrow right" onClick={() => nextSlide(1)} aria-label="Next"><ChevronRight size={18} /></button>}
            </>
          )}
          {item.sponsored && (
            <button type="button" className="ig-shop-tag" onClick={() => { engage(item.id, 'ad'); pushToast({ aside: 'It’ll follow you around for a week now.' }); }}>
              <Store size={13} /> {item.ctaLabel || 'Shop now'}
            </button>
          )}
          {burst === 1 && (
            <div className="ig-heart-burst" key={heartKey}>
              <Heart size={96} fill="#fff" color="#fff" />
            </div>
          )}
        </div>

        {mediaCount > 1 && !isReelPost && (
          <div className="ig-dots">
            {Array.from({ length: mediaCount }).map((_, i) => <span key={i} className={i === (carousel % mediaCount) ? 'active' : ''} />)}
          </div>
        )}

        <div className="ig-actions">
          <div className="ig-actions-left">
            <button type="button" className={`ig-act-btn ${liked ? 'liked' : ''}`} onClick={() => { engage(item.id, 'like'); if (!liked) { setHeartKey((k) => k + 1); setBurst(1); window.setTimeout(() => setBurst(0), 800); } }} aria-label="Like">
              <Heart size={24} fill={liked ? '#FF3040' : 'none'} color={liked ? '#FF3040' : '#111'} strokeWidth={1.9} />
              <span className="ig-act-count">{formatCount(likeCount)}</span>
            </button>
            <button type="button" className="ig-act-btn" onClick={() => { onOpenSheet('comments', item.id); sound.tap(); }} aria-label="Comment">
              <MessageCircle size={24} strokeWidth={1.9} />
              <span className="ig-act-count">{formatCount(commentCount)}</span>
            </button>
            <button type="button" className={`ig-act-btn ${inter.reposted ? 'reposted' : ''}`} onClick={() => { engage(item.id, 'repost'); pushToast(inter.reposted ? 'You already reposted this' : 'You reposted this', 'repeat', 'good'); }} aria-label="Repost">
              <Repeat2 size={25} strokeWidth={1.9} />
              <span className="ig-act-count">{formatCount(Math.round(live.likes * 0.04) + (inter.reposted ? 1 : 0))}</span>
            </button>
            <button type="button" className="ig-act-btn" onClick={() => { onOpenSheet('share', item.id); sound.tap(); }} aria-label="Share">
              <Send size={23} strokeWidth={1.9} />
              <span className="ig-act-count">{formatCount((item.shares ? live.shares : Math.round(live.likes * 0.022)) + (inter.shared ? 1 : 0))}</span>
            </button>
          </div>
          <button type="button" className={`ig-act-btn ${saved ? 'saved' : ''}`} onClick={() => { engage(item.id, 'save'); pushToast(saved ? 'Removed from saved' : 'Saved', 'bookmark', 'good'); }} aria-label="Save">
            <Bookmark size={24} fill={saved ? '#111' : 'none'} color="#111" strokeWidth={1.9} />
          </button>
        </div>

        {showLikesLine && (
          <div className="ig-likes">{formatFullCount(likeCount)} likes</div>
        )}

        <div className={`ig-caption ${expanded ? 'expanded' : ''}`}>
          <strong>{p.handle}</strong> {item.sponsored && <span className="ig-caption-ad">Ad </span>}
          <span>{expanded || !captionLong ? item.caption : item.caption.split('\n')[0].slice(0, 100) + '… '}</span>
          {captionLong && (
            <button type="button" className="ig-caption-more" onClick={() => setExpanded((e) => !e)}>{expanded ? ' less' : 'more'}</button>
          )}
        </div>

        {item.sponsored && (
          <button type="button" className="ig-cta-row" onClick={() => { engage(item.id, 'ad'); pushToast({ aside: 'That click was sold before the page loaded.' }); }}>
            <span>{item.ctaLabel || 'Learn more'}</span><ChevronRight size={16} />
          </button>
        )}

        {topComment && (
          <button type="button" className="ig-topcomment" onClick={() => { onOpenSheet('comments', item.id); sound.tap(); }}>
            <strong>{topComment.handle}</strong>{' '}{topComment.text}
          </button>
        )}
        <div className="ig-timestamp">{when}</div>
      </article>
    </>
  );
}

type ActivityRow = {
  img: string;
  name: string;
  text: string;
  time: string;
  type: 'likes' | 'comments' | 'follows';
  thumb?: string;
  followKey?: string;
};

const ACTIVITY_ROWS: ActivityRow[] = [
  { img: 'assets/avatars/w26.jpg', name: 'maya_lin', text: 'liked your comment “the rooftop I showed him three years ago?? 😭”', time: '4m', type: 'likes', thumb: 'assets/media/ai_igp-maya-rooftop_1.jpg' },
  { img: 'assets/avatars/w21.jpg', name: 'claudiasundays', text: 'started following you', time: '11m', type: 'follows', followKey: 'claudia' },
  { img: 'assets/avatars/w36.jpg', name: 'readwithrae', text: 'replied to your story: “which book is this??”', time: '22m', type: 'comments' },
  { img: 'assets/avatars/m86.jpg', name: 'mattsmallwood', text: 'and 14 others liked your comment', time: '1h', type: 'likes', thumb: 'assets/media/ai_igp-runclub-reel_1.jpg' },
  { img: 'assets/avatars/w14.jpg', name: 'interiorsbyines', text: 'started following you', time: '2h', type: 'follows', followKey: 'ines' },
  { img: 'assets/avatars/w68.jpg', name: 'fitwithtara', text: 'mentioned you in a comment: “this is your sign”', time: '3h', type: 'comments', followKey: 'tara' },
  { img: 'assets/avatars/m9.jpg', name: 'dato.drinks', text: 'liked your story', time: '4h', type: 'likes', followKey: 'dato' },
];

function ActivityPanel({ onClose, onOpenItem }: { onClose: () => void; onOpenItem: (id: string) => void }) {
  useSheetStatus('black');
  useEscapeKey(onClose);
  const markNotificationsRead = useGame((s) => s.markNotificationsRead);
  const markActivityRead = useGame((s) => s.markActivityRead);
  useEffect(() => { markNotificationsRead('instagram'); markActivityRead('instagram'); }, [markNotificationsRead, markActivityRead]);
  const [tab, setTab] = useState<'all' | 'likes' | 'comments' | 'follows'>('all');
  const followed = useGame((s) => s.followed);
  const activity = useGame((s) => s.activity);
  const now = useGame((s) => s.timeMin);
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const fresh = activity.filter((a) => a.app === 'instagram' && (tab === 'all' || a.kind === tab));
  const rows = ACTIVITY_ROWS.filter((r) => tab === 'all' || r.type === tab);
  return (
    <div className="ig-overlay-panel" data-no-swipe>
      <div className="ig-sheet-top"><button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={25} /></button><strong>Notifications</strong><span className="ig-top-spacer" /></div>
      <div className="ig-panel-tabs">{([['all', 'All'], ['likes', 'Likes'], ['comments', 'Comments'], ['follows', 'Follows']] as const).map(([k, l]) => <button type="button" key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      <div className="ig-panel-list">
        {fresh.length > 0 && <div className="ig-panel-week">New</div>}
        {fresh.map((a) => (
          <button type="button" className="ig-activity-row" key={a.id} onClick={() => { sound.tap(); if (a.itemId) onOpenItem(a.itemId); }}>
            <img className="ig-activity-avatar" src={personAvatar(PEOPLE[a.by])} alt="" />
            <div className="ig-activity-text"><strong>{PEOPLE[a.by].handle}</strong> {a.text} <span>{sinceLabel(now - a.at, true)}</span></div>
            {a.thumb && <span className="ig-activity-thumb"><Pic src={a.thumb} /></span>}
          </button>
        ))}
        <div className="ig-panel-week">Today</div>
        {rows.map((r) => {
          const isFollowing = !!r.followKey && followed.includes(r.followKey);
          return (
            <div className="ig-activity-row" key={r.name + r.type}>
              <img className="ig-activity-avatar" src={r.img} alt="" />
              <div className="ig-activity-text"><strong>{r.name}</strong> {r.text} <span>{r.time}</span></div>
              {r.followKey ? (
                <button type="button" className={`ig-follow-pill ${isFollowing ? 'on' : ''}`} onClick={() => toggleFollowAuthor(r.followKey!)}>{isFollowing ? 'Following' : r.type === 'follows' ? 'Follow back' : 'Follow'}</button>
              ) : r.thumb ? <img className="ig-activity-thumb" src={r.thumb} alt="" /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function IGHome({
  onOpenCreator,
  onOpenReel,
  onOpenItem,
  onCreate,
}: {
  onOpenCreator: (key: string) => void;
  onOpenReel: (reelId: string) => void;
  onOpenItem: (id: string) => void;
  onCreate: () => void;
}) {
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const showNew = useGame((s) => s.showNew);
  const myStories = useGame((s) => s.myStories);
  const freshActivity = useGame((s) => s.activity.filter((a) => a.app === 'instagram' && a.unread).length);
  const [ownStory, setOwnStory] = useState(false);
  const ids = useGame((s) => s.feeds.igHome?.ids) ?? [];
  const ensureFeed = useGame((s) => s.ensureFeed);
  const loadMore = useGame((s) => s.loadMore);
  const notifications = useGame((s) => s.notifications);
  const nightId = useGame((s) => s.nightId);
  const [sheet, setSheet] = useState<{ type: 'comments' | 'share' | 'more'; itemId: string } | null>(null);
  const [whyItem, setWhyItem] = useState<PostItem | null>(null);
  const [activityOpen, setActivityOpen] = useState(false);
  const [storyIndex, setStoryIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastLoad = useRef(0);
  const [seen, setSeen] = useState<Record<string, boolean>>({});
  const stories = storiesFor('instagram', IG_STORIES, elapsed);
  const bubbles = stories.filter((x, i) => stories.findIndex((y) => y.by === x.by) === i);
  const waiting = pendingFor('igHome', ids, elapsed).length;

  useEffect(() => {
    ensureFeed('igHome', 'igHome', 4);
  }, [ensureFeed]);

  // A new night resets the remembered Instagram Home position; tab switches within a night keep it.
  useEffect(() => {
    if (igHomeNight !== nightId) {
      igHomeNight = nightId;
      igHomeScrollTop = 0;
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    }
  }, [nightId]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && igHomeScrollTop > 0) el.scrollTop = igHomeScrollTop;
  }, []);

  const items = ids.map((id) => getItemById(id)).filter(Boolean) as PostItem[];
  const sheetItem = sheet ? ((getItemById(sheet.itemId) as PostItem | undefined) || null) : null;

  // Direct messages have their own badge on the Messages tab.
  const badge = notifications.filter((n) => n.unread && !n.dm && (n.target === 'instagram' || n.app === 'instagram')).length + freshActivity;

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    igHomeScrollTop = el.scrollTop;
    const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (remaining < el.clientHeight * 0.85) {
      const now = performance.now();
      if (now - lastLoad.current > 380) {
        lastLoad.current = now;
        loadMore('igHome', 'igHome');
      }
    }
  };

  const openStory = (by: string) => {
    sound.tap();
    setStoryIndex(stories.findIndex((x) => x.by === by));
    setSeen((r) => ({ ...r, [stories.filter((x) => x.by === by).map((x) => x.id).join()]: true }));
  };

  const openReelPreview = (item: PostItem) => {
    const reels = instagramItemsBy(item.author).filter((r): r is ReelItem => r.kind === 'reel');
    if (reels.length) {
      sound.tap();
      onOpenReel(reels[0].id);
    } else onOpenItem(item.id);
  };

  const buildMoreOptions = (item: PostItem): MoreOption[] => {
    const inter = useGame.getState().interactions[item.id] || {};
    return [
      { key: 'save', label: inter.saved ? 'Remove from saved' : 'Save', icon: <Bookmark size={19} />, onClick: () => { useGame.getState().engage(item.id, 'save'); useGame.getState().pushToast(inter.saved ? 'Removed from saved' : 'Saved', 'bookmark', 'good'); } },
      { key: 'copy', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('instagram', item.id)); useGame.getState().engage(item.id, 'link'); useGame.getState().pushToast(ok ? 'Link copied' : 'Couldn’t copy link', 'link', ok ? 'good' : 'warn'); } },
      { key: 'why', label: 'Why you’re seeing this', icon: <Info size={19} />, onClick: () => setWhyItem(item) },
      { key: 'not', label: 'Not interested', icon: <EyeOff size={19} />, onClick: () => { useGame.getState().engage(item.id, 'notInterested'); useGame.getState().pushToast('You’ll see fewer posts like this', 'eyeOff'); } },
      { key: 'report', label: 'Report', icon: <Flag size={19} />, danger: true, onClick: () => useGame.getState().pushToast('Thanks for letting us know', 'flag') },
    ];
  };

  return (
    <div className="ig-home">
      <div className="ig-topbar">
        <button type="button" className="ig-plus-btn" onClick={() => { sound.tap(); onCreate(); }} aria-label="Create"><Plus size={28} strokeWidth={1.9} /></button>
        <span className="ig-wordmark-wrap">
          <IGWordmark />
          <ChevronDown size={15} strokeWidth={2.6} aria-hidden />
        </span>
        <div className="ig-topbar-icons">
          <button type="button" className="ig-heart-btn" onClick={() => { setActivityOpen(true); sound.tap(); }} aria-label="Notifications">
            <Heart size={26} strokeWidth={1.9} />
            {badge > 0 && <span className="ig-notif-badge">{badge > 9 ? '9+' : badge}</span>}
          </button>
        </div>
      </div>
      {waiting > 0 && (
        <button type="button" className="new-posts-pill" onClick={() => { sound.tap(); showNew('igHome'); if (scrollRef.current) scrollRef.current.scrollTop = 0; }}><ArrowUp size={14} strokeWidth={2.8} /> New posts</button>
      )}

      <div className="ig-feed-scroll" ref={scrollRef} onScroll={onScroll}>
        <div className="ig-stories">
          <button type="button" className="ig-story-item" onClick={() => { sound.tap(); if (myStories.length) setOwnStory(true); else onCreate(); }}>
            <span className={`ig-story-avatar ${myStories.length ? '' : 'own'}`}>
              <img src="assets/avatars/m19.jpg" alt="" />
              {!myStories.length && <i><Plus size={11} strokeWidth={3.5} color="#fff" /></i>}
            </span>
            <span className="ig-story-name">Your story</span>
          </button>
          {bubbles.map((s) => {
            const p = PEOPLE[s.by];
            const theirs = stories.filter((x) => x.by === s.by);
            const isSeen = seen[theirs.map((x) => x.id).join()];
            return (
              <button type="button" className="ig-story-item" key={s.by} onClick={() => openStory(s.by)}>
                <span className={`ig-story-avatar ${isSeen ? 'seen' : ''} ${theirs.some((x) => x.closeFriends) ? 'close' : ''}`}>
                  <img src={personAvatar(p)} alt="" />
                </span>
                <span className="ig-story-name">{p.handle.length > 11 ? p.handle.slice(0, 10) + '…' : p.handle}</span>
              </button>
            );
          })}
        </div>

        {items.map((item, idx) => (
          <IGPostCard
            key={item.id}
            item={item}
            onOpenSheet={(type, itemId) => setSheet({ type, itemId })}
            showCaughtUp={idx === 4}
            onOpenCreator={onOpenCreator}
            onOpenReelPreview={openReelPreview}
          />
        ))}
        {items.length === 0 && (
          <div className="ig-feed-empty"><Loader2 size={22} className="spin" /><span>Loading feed…</span></div>
        )}
        <div className="ig-feed-loading"><Loader2 size={18} className="spin" /></div>
        <div className="ig-feed-endspace" />
      </div>

      {sheet && sheetItem && sheet.type === 'comments' && (
        <CommentSheet item={sheetItem} variant="instagram" theme="light" onClose={() => setSheet(null)} />
      )}
      {sheet && sheetItem && sheet.type === 'share' && (
        <ShareSheet item={sheetItem} variant="instagram" theme="light" onClose={() => setSheet(null)} onWhy={() => setWhyItem(sheetItem)} />
      )}
      {sheet && sheetItem && sheet.type === 'more' && (
        <MoreSheet title="More options" options={buildMoreOptions(sheetItem)} theme="light" variant="instagram" onClose={() => setSheet(null)} />
      )}
      {whyItem && <AlgorithmSheet item={whyItem} variant="instagram" theme="light" onClose={() => setWhyItem(null)} />}
      {activityOpen && <ActivityPanel onClose={() => setActivityOpen(false)} onOpenItem={(id) => { setActivityOpen(false); onOpenItem(id); }} />}
      {ownStory && <StoryViewer app="instagram" startIndex={0} slides={myStories} onClose={() => setOwnStory(false)} />}
      {storyIndex !== null && <StoryViewer app="instagram" startIndex={storyIndex} onClose={() => setStoryIndex(null)} />}
    </div>
  );
}

/* ─────────────────────────  IG Reels  ───────────────────────── */

const EMPTY_REEL: ReelItem = { kind: 'reel', id: 'none', creator: 'maya', caption: '', sound: '', likes: 0, commentsCount: 0, saves: 0, shares: 0, media: '', tags: [], valence: {}, comments: [] };

function IGReelsView({ onOpenCreator }: { onOpenCreator: (key: string) => void }) {
  const deck = useReelDeck('igReels', 'igReels', 'instagram', 'reels');
  const [sheet, setSheet] = useState<null | 'comments' | 'share' | 'more'>(null);
  const [whyItem, setWhyItem] = useState<ReelItem | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const interactions = useGame((s) => s.interactions);
  const followedKeys = useGame((s) => s.followed);
  const userComments = useGame((s) => s.userComments);
  const engage = useGame((s) => s.engage);
  const pushToast = useGame((s) => s.pushToast);
  const item = deck.item;
  const live = useLive(item || EMPTY_REEL, !!item && !deck.paused);
  const toggleSound = useGame((s) => s.toggleSound);
  const soundOn = useGame((s) => s.soundOn);

  const openMore = () => {
    if (!item) return;
    const inter = useGame.getState().interactions[item.id] || {};
    const options: MoreOption[] = [
      { key: 'save', label: inter.saved ? 'Remove from saved' : 'Save', icon: <Bookmark size={19} />, onClick: () => { engage(item.id, 'save'); pushToast(inter.saved ? 'Removed from saved' : 'Saved', 'bookmark', 'good'); } },
      { key: 'copy', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('instagram', item.id)); engage(item.id, 'link'); pushToast(ok ? 'Link copied' : 'Couldn’t copy link', 'link', ok ? 'good' : 'warn'); } },
      { key: 'why', label: 'Why you’re seeing this', icon: <Info size={19} />, onClick: () => setWhyItem(item) },
      { key: 'not', label: 'Not interested', icon: <EyeOff size={19} />, onClick: () => { engage(item.id, 'notInterested'); pushToast({ text: 'You’ll see fewer reels like this', aside: 'Until you pause on one again.' }, 'eyeOff'); } },
      { key: 'report', label: 'Report', icon: <Flag size={19} />, danger: true, onClick: () => pushToast('Thanks for letting us know', 'flag') },
    ];
    setMoreOptions(options);
    setSheet('more');
  };
  const [moreOptions, setMoreOptions] = useState<MoreOption[]>([]);

  if (!item) {
    return <div className="ig-reels-view"><div className="ig-reels-loading"><Loader2 size={24} className="spin" /><span>Loading Reels…</span></div></div>;
  }

  const inter = interactions[item.id] || {};
  const author = getAuthor(item);
  const authorImg = authorAvatar(item);
  const liked = !!inter.liked;
  const saved = !!inter.saved;
  const followed = followedKeys.includes(authorKey(item));
  const paused = deck.paused;
  const duration = item.duration || 13;
  const commentCount = live.comments + (userComments[item.id]?.length || 0);
  const friend = friendOn(item);
  const captionLong = item.caption.length > 86;

  return (
    <div className="ig-reels-view">
      <div className={`reel-deck ig-deck ${deck.dragging ? 'is-dragging' : ''}`} {...deck.deckProps}>
        <div className="reel-track" style={deck.trackStyle}>
          {[deck.slots.prev, deck.slots.center, deck.slots.next].map((slot, i) =>
            slot ? (
              <div className="reel-slot" key={slot.id}>
                <ReelVideo item={slot} paused={i !== 1 || paused} />
              </div>
            ) : (
              <div className="reel-slot reel-slot-empty" key={`empty-${i}`}><div className="ig-empty-video"><InstagramGlyph size={40} color="rgba(255,255,255,.18)" /></div></div>
            ),
          )}
        </div>
        <div className="reel-tap-layer" onClick={(e) => deck.onTap(e)} aria-label="Reel" />
        {deck.bursts.map((b) => (
          <div className="heart-burst" key={b.id} style={{ left: b.x, top: b.y, ['--rot' as never]: `${b.rot}deg` }}>
            <Heart size={94} fill="#fff" color="#fff" />
            <span /><span /><span />
          </div>
        ))}
        {paused && (
          <div className="reel-paused-indicator">
            <Play size={46} fill="#fff" color="#fff" />
          </div>
        )}

        <div className="ig-reels-head">
          <span className="ig-reels-title">Reels <em>Friends</em></span>
          <button type="button" className="ig-reels-cam" aria-label={soundOn ? 'Mute' : 'Unmute'} onClick={() => toggleSound()}>{soundOn ? <Volume2 size={23} /> : <VolumeX size={23} />}</button>
        </div>

        <div className="ig-rail">
          <button type="button" className={`ig-rail-btn ${liked ? 'liked' : ''}`} onClick={() => engage(item.id, 'like')} aria-label="Like">
            <Heart size={31} fill={liked ? '#FF3040' : 'rgba(0,0,0,0)'} color={liked ? '#FF3040' : '#fff'} strokeWidth={1.9} />
            <span>{formatCount(live.likes + (liked ? 1 : 0))}</span>
          </button>
          <button type="button" className="ig-rail-btn" onClick={() => { setSheet('comments'); sound.tap(); }} aria-label="Comment">
            <MessageCircle size={30} strokeWidth={1.9} />
            <span>{formatCount(commentCount)}</span>
          </button>
          <button type="button" className={`ig-rail-btn ${inter.reposted ? 'reposted' : ''}`} onClick={() => { engage(item.id, 'repost'); pushToast(inter.reposted ? 'You already reposted this' : 'You reposted this', 'repeat', 'good'); }} aria-label="Repost">
            <Repeat2 size={31} strokeWidth={1.9} />
            <span>{formatCount(Math.round(live.likes * 0.045) + (inter.reposted ? 1 : 0))}</span>
          </button>
          <button type="button" className="ig-rail-btn" onClick={() => { setSheet('share'); sound.tap(); }} aria-label="Share">
            <Send size={29} strokeWidth={1.9} />
            <span>{formatCount(live.shares + (inter.shared ? 1 : 0))}</span>
          </button>
          <button type="button" className={`ig-rail-btn ${saved ? 'saved' : ''}`} onClick={() => { engage(item.id, 'save'); pushToast(saved ? 'Removed from saved' : 'Saved', 'bookmark', 'good'); }} aria-label="Save">
            <Bookmark size={29} fill={saved ? '#fff' : 'rgba(0,0,0,0)'} strokeWidth={1.9} />
          </button>
          <button type="button" className="ig-rail-btn" onClick={openMore} aria-label="More"><MoreHorizontal size={29} /></button>
          <button type="button" className={`ig-audio-disc ${paused ? 'paused' : ''}`} onClick={() => pushToast(`♫ ${item.sound}`, 'music')} aria-label="Audio">
            <Pic src={item.media} />
          </button>
        </div>

        <div className="ig-reel-meta">
          {friend && <span className="friend-on"><img src={personAvatar(PEOPLE[friend.key])} alt="" />{PEOPLE[friend.key].name.split(' ')[0]} {friend.verb}</span>}
          <div className="ig-reel-user">
            <button type="button" className="ig-reel-user-link" onClick={() => { sound.tap(); onOpenCreator(authorKey(item)); }} aria-label={`Open @${author.handle} profile`}>
              <img src={authorImg} alt="" />
              <strong>{author.handle}</strong>
              {author.verified && <VerifiedBadge size={12} />}
            </button>
            <button
              type="button"
              className={`ig-reel-follow ${followed ? 'on' : ''}`}
              onClick={() => {
                engage(item.id, 'follow');
                pushToast(followed ? `Unfollowed @${author.handle}` : `Following @${author.handle}`, 'userCheck', 'good');
              }}
            >
              {followed ? 'Following' : 'Follow'}
            </button>
          </div>
          <p className={`ig-reel-caption ${expandedId === item.id ? 'expanded' : ''}`}>
            {expandedId === item.id || !captionLong ? item.caption : item.caption.slice(0, 82) + '…'}
            {captionLong && <button type="button" className="ig-reel-more" onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}>{expandedId === item.id ? ' less' : ' more'}</button>}
          </p>
          <button type="button" className="ig-reel-audio" onClick={() => pushToast(`♫ ${item.sound}`, 'music')}>
            <span className="ig-reel-audio-disc"><Pic src={item.media} /></span>
            <div className="ig-reel-audio-track"><span>{reelAudioLabel(item.sound, author.handle)}</span><span aria-hidden>{reelAudioLabel(item.sound, author.handle)}</span></div>
          </button>
        </div>

        <div className="ig-reels-progress"><span key={item.id} className={paused ? 'paused' : ''} style={{ animationDuration: `${duration}s` }} /></div>
      </div>

      {sheet === 'comments' && <CommentSheet item={item} variant="instagram" theme="dark" onClose={() => setSheet(null)} />}
      {sheet === 'share' && <ShareSheet item={item} variant="instagram" theme="dark" onClose={() => setSheet(null)} onWhy={() => setWhyItem(item)} />}
      {sheet === 'more' && <MoreSheet title="More options" options={moreOptions} theme="dark" variant="instagram" onClose={() => setSheet(null)} />}
      {whyItem && <AlgorithmSheet item={whyItem} variant="instagram" theme="dark" onClose={() => setWhyItem(null)} />}
    </div>
  );
}

/* ─────────────────────────  IG Explore  ───────────────────────── */

interface IGExploreTile {
  key: string;
  img: string;
  kind: 'reel' | 'post';
  id: string;
  likes: number;
  tags: string[];
  caption: string;
  handle: string;
  sound: string;
  carousel: boolean;
}

const IG_EXPLORE_TILES: IGExploreTile[] = (() => {
  const out: IGExploreTile[] = [];
  for (const it of POOLS.igReels as ReelItem[]) {
    out.push({ key: `r-${it.id}`, img: it.media, kind: 'reel', id: it.id, likes: it.likes, tags: it.tags, caption: it.caption, handle: getAuthor(it).handle, sound: it.sound, carousel: false });
  }
  for (const it of POOLS.igHome as PostItem[]) {
    const img = it.media?.[0];
    if (!img) continue;
    out.push({ key: `p-${it.id}`, img, kind: 'post', id: it.id, likes: it.likes, tags: it.tags, caption: it.caption, handle: getAuthor(it).handle, sound: '', carousel: (it.carousel || it.media?.length || 1) > 1 });
  }
  // interleave reels and posts so the grid feels mixed, not grouped by type
  out.sort((a, b) => ((a.id.length * 7 + a.id.charCodeAt(2)) % 11) - ((b.id.length * 7 + b.id.charCodeAt(2)) % 11));
  return out;
})();

const IG_TAG_COUNTS: Array<{ tag: string; count: number }> = (() => {
  const counts: Record<string, number> = {};
  for (const t of IG_EXPLORE_TILES) for (const tag of t.tags) counts[tag] = (counts[tag] || 0) + 1;
  return Object.entries(counts).map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count);
})();

function ExploreTileGlyph({ tile }: { tile: IGExploreTile }) {
  if (tile.kind === 'reel') {
    return <span className="ig-tile-glyph ig-tile-glyph-reel" aria-hidden><Play size={9} fill="currentColor" strokeWidth={0} /></span>;
  }
  if (tile.carousel) {
    return <span className="ig-tile-glyph ig-tile-glyph-carousel" aria-hidden><span /><span /></span>;
  }
  return null;
}

function IGSearch({
  onOpenReel,
  onOpenPost,
  onOpenCreator,
}: {
  onOpenReel: (reelId: string) => void;
  onOpenPost: (postId: string) => void;
  onOpenCreator: (key: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const registerSearch = useGame((s) => s.registerSearch);
  const inputRef = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase().replace(/^#/, '');
  const searching = q.length > 0;
  // Escape first dismisses the keyboard, then clears the query (while there is something to dismiss).
  useEscapeKey(() => {
    if (focused) { setFocused(false); inputRef.current?.blur(); }
    else if (query) setQuery('');
  }, focused || query.length > 0);

  const accounts = useMemo(() => {
    if (!searching) return [];
    return creatorsForApp('instagram')
      .filter((k) => {
        const p = PEOPLE[k];
        if (!p) return false;
        return (
          p.handle.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) || (p.bio || '').toLowerCase().includes(q) ||
          (p.archetype || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 4);
  }, [q, searching]);

  const hashtags = useMemo(() => {
    if (!searching) return [];
    return IG_TAG_COUNTS.filter((t) => t.tag.includes(q)).slice(0, 6);
  }, [q, searching]);

  const resultTiles = useMemo(() => {
    if (!searching) return IG_EXPLORE_TILES;
    return IG_EXPLORE_TILES.filter(
      (t) =>
        t.caption.toLowerCase().includes(q) || t.handle.toLowerCase().includes(q) ||
        t.sound.toLowerCase().includes(q) || t.tags.some((tag) => tag.includes(q)) ||
        // match creators whose display names include the query (e.g. "Camille")
        (PEOPLE[Object.keys(PEOPLE).find((k) => PEOPLE[k].handle === t.handle) || '']?.name || '').toLowerCase().includes(q),
    );
  }, [searching, q]);

  const submit = () => {
    setFocused(false);
    inputRef.current?.blur();
    if (q) registerSearch();
  };

  const dismissKeyboard = () => {
    setFocused(false);
    inputRef.current?.blur();
  };

  const openTile = (t: IGExploreTile) => {
    dismissKeyboard();
    sound.tap();
    if (t.kind === 'reel') onOpenReel(t.id);
    else onOpenPost(t.id);
  };

  return (
    <div className={`ig-explore ${focused ? 'kb-open' : ''}`}>
      <div className="ig-explore-top">
        {searching && (
          <button type="button" className="ig-explore-back" aria-label="Back to Explore" onClick={() => { dismissKeyboard(); setQuery(''); sound.tap(); }}><ChevronLeft size={26} /></button>
        )}
        <div className="ig-explore-search">
          <Search size={17} />
          <input
            ref={inputRef}
            value={query}
            inputMode="none"
            placeholder="Search"
            aria-label="Search Instagram"
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit();
              if (e.key === 'Escape') { setFocused(false); (e.target as HTMLInputElement).blur(); }
            }}
          />
          {query && <button type="button" aria-label="Clear search" onPointerDown={(e) => e.preventDefault()} onClick={() => setQuery('')}><X size={14} /></button>}
        </div>
      </div>
      <div className="ig-explore-scroll">
        {!searching && (
          <div className="ig-explore-grid">
            {resultTiles.map((t) => (
              <button type="button" key={t.key} className="ig-explore-tile" data-item-id={t.id} data-kind={t.kind} onClick={() => openTile(t)} aria-label={t.kind === 'reel' ? `Open reel by ${t.handle}` : `Open post by ${t.handle}`}>
                <Pic src={t.img} loading="lazy" />
                <ExploreTileGlyph tile={t} />
              </button>
            ))}
          </div>
        )}

        {searching && (
          <>
            {accounts.length > 0 && (
              <div className="ig-search-section">
                <div className="ig-search-section-title">Accounts</div>
                {accounts.map((k) => {
                  const p = PEOPLE[k];
                  const items = instagramItemsBy(k);
                  const first = items[0] ? getItemById(items[0].id) : undefined;
                  return (
                    <button type="button" className="ig-search-account" key={k} onClick={() => { dismissKeyboard(); sound.tap(); onOpenCreator(k); }}>
                      <img src={first ? authorAvatar(first) : personAvatar(p)} alt="" />
                      <div className="ig-search-account-body">
                        <strong>{p.handle} {p.verified && <VerifiedBadge size={11} />}</strong>
                        <span>{p.name} · {p.followers || '—'} followers</span>
                        <em>{p.category || 'Creator'}</em>
                      </div>
                      <span className="ig-search-account-cta">View</span>
                    </button>
                  );
                })}
              </div>
            )}

            {hashtags.length > 0 && (
              <div className="ig-search-section">
                <div className="ig-search-section-title">Hashtags</div>
                <div className="ig-search-tags">
                  {hashtags.map((h) => (
                    <button type="button" className="ig-search-hashtag" key={h.tag} onClick={() => { dismissKeyboard(); setQuery(h.tag); sound.tap(); }}>
                      <span className="ig-search-hash-icon"><Hash size={14} /></span>
                      <div><strong>{h.tag}</strong><em>{h.count} posts</em></div>
                      <ChevronRight size={15} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="ig-search-section">
              <div className="ig-search-section-title">Reels &amp; posts for “{query.trim()}”</div>
              {resultTiles.length > 0 ? (
                <div className="ig-search-grid">
                  {resultTiles.slice(0, 18).map((t) => (
                    <button type="button" key={t.key} className="ig-explore-tile" data-item-id={t.id} data-kind={t.kind} onClick={() => openTile(t)} aria-label={t.kind === 'reel' ? `Open reel by ${t.handle}` : `Open post by ${t.handle}`}>
                      <Pic src={t.img} loading="lazy" />
                      <ExploreTileGlyph tile={t} />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="ig-search-noresults">
                  <Search size={18} />
                  <span>No results for “{query.trim()}”</span>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      {focused && (
        <div className="ig-explore-kb">
          <FakeKeyboard
            theme="light"
            value={query}
            onChange={setQuery}
            onSubmit={submit}
            returnLabel="search"
            suggestions={['quiet luxury', 'cortisol', 'sunday reset']}
          />
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────  IG Create  ───────────────────────── */

const ROLL = ['cat2.jpg', 'city_night.jpg', 'bedroom.jpg', 'bowl.jpg', 'rain.jpg', 'latte.jpg', 'groceries.jpg', 'books.jpg', 'city_dusk.jpg', 'pizza.jpg', 'clothes.jpg', 'coffee.jpg', 'dog.jpg', 'forest.jpg', 'workspace.jpg'];

function IGCreate({ onClose, onPosted }: { onClose: () => void; onPosted: () => void }) {
  useSheetStatus('white');
  const pushToast = useGame((s) => s.pushToast);
  const addMyPost = useGame((s) => s.addMyPost);
  const addMyStory = useGame((s) => s.addMyStory);
  const [mode, setMode] = useState<'POST' | 'STORY'>('POST');
  const [pick, setPick] = useState(ROLL[0]);
  const [step, setStep] = useState<'pick' | 'write'>('pick');
  const [text, setText] = useState('');
  const [kb, setKb] = useState(false);
  useEscapeKey(() => { if (kb) setKb(false); else if (step === 'write') setStep('pick'); else onClose(); });
  const src = `assets/media/${pick}`;
  const share = () => {
    if (mode === 'POST') addMyPost('instagram', text.trim(), src);
    else addMyStory({ media: src, overlay: text.trim() || undefined });
    pushToast(mode === 'POST' ? 'Your post has been shared' : 'Added to your story', 'check', 'good');
    onPosted();
  };
  return (
    <div className="ig-create" data-no-swipe>
      <div className="ig-create-top">
        <button type="button" onClick={() => { if (step === 'write') { setStep('pick'); setKb(false); } else onClose(); }} aria-label={step === 'write' ? 'Back' : 'Close create'}>{step === 'write' ? <ChevronLeft size={26} /> : <X size={24} />}</button>
        <strong>{mode === 'POST' ? 'New post' : 'Add to story'}</strong>
        <button type="button" className="ig-create-next" onClick={() => { sound.tap(); if (step === 'pick') setStep('write'); else share(); }}>{step === 'pick' ? 'Next' : 'Share'}</button>
      </div>
      <div className="ig-create-preview">
        <img src={src} alt="" />
        {step === 'write' && mode === 'STORY' && text && <div className="story-overlay">{text}</div>}
      </div>
      {step === 'pick' ? (
        <>
          <div className="ig-create-roll-head"><strong>Recents <ChevronDown size={14} /></strong><span><ImageIcon size={16} /></span></div>
          <div className="ig-create-roll">{ROLL.map((r) => <button type="button" key={r} className={r === pick ? 'on' : ''} aria-label="Choose photo" onClick={() => { setPick(r); sound.tap(); }}><img src={`assets/media/${r}`} alt="" /></button>)}</div>
          <div className="ig-create-modes">{(['POST', 'STORY'] as const).map((m) => <button type="button" key={m} className={mode === m ? 'active' : ''} onClick={() => { setMode(m); sound.tap(); }}>{m}</button>)}</div>
        </>
      ) : (
        <>
          <input className="ig-create-caption" value={text} inputMode="none" placeholder={mode === 'POST' ? 'Write a caption…' : 'Tap to type'} aria-label="Caption" onFocus={() => setKb(true)} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') setKb(false); }} />
          {kb ? <FakeKeyboard theme="dark" value={text} onChange={setText} onSubmit={() => setKb(false)} returnLabel="done" suggestions={['can’t sleep', 'hi', 'tonight']} />
            : <div className="ig-create-rows"><span>Tag people</span><span>Add location</span><span>Audience <em>{mode === 'POST' ? 'Followers' : 'Your story'}</em></span></div>}
        </>
      )}
    </div>
  );
}

/* ─────────────────────────  IG Profile  ───────────────────────── */

function IGProfile({ onClose, onOpenItem, onCreate }: { onClose: () => void; onOpenItem: (id: string, chain?: string[]) => void; onCreate: () => void }) {
  useEscapeKey(onClose);
  const [ptab, setPtab] = useState<'posts' | 'reels' | 'reposts' | 'tagged'>('posts');
  const pushToast = useGame((s) => s.pushToast);
  const setModal = useGame((s) => s.setModal);
  const followed = useGame((s) => s.followed.length);
  const mine = useGame((s) => s.myPosts);
  const interactions = useGame((s) => s.interactions);
  const posts = [...OWN_POSTS.filter((p) => p.pinned), ...mine.filter((p) => p.app === 'instagram' && p.media?.length), ...OWN_POSTS.filter((p) => !p.pinned)];
  const reposts = Object.keys(interactions).filter((id) => interactions[id].reposted).map(getItemById).filter((i): i is ContentItem => !!i && !!(i.kind === 'reel' ? i.media : i.media?.length));
  const tagged = useMemo(() => ['luke', 'sofia'].flatMap((k) => creatorArchive(k, instagramItemsBy(k)).instagram.filter((i) => i.kind === 'post').slice(2, 4)), []);
  const grid: ContentItem[] = ptab === 'posts' ? [...posts] : ptab === 'reels' ? OWN_REELS : ptab === 'reposts' ? reposts : tagged;
  return (
    <div className="ig-profile">
      <div className="ig-profile-top">
        <button type="button" className="ig-plus-btn" aria-label="Create" onClick={onCreate}><Plus size={27} strokeWidth={1.9} /></button>
        <div><strong>night.scroller</strong><ChevronDown size={14} strokeWidth={2.6} /></div>
        <div className="ig-profile-top-icons"><button type="button" aria-label="Settings and customization" onClick={() => setModal('customize')}><Menu size={25} /></button></div>
      </div>
      <div className="ig-profile-scroll">
        <div className="ig-profile-head">
          <span className="ig-profile-avatar plain"><img src="assets/avatars/m19.jpg" alt="" /></span>
          <div className="ig-creator-headline"><strong className="ig-creator-name">You</strong><div className="ig-profile-stats"><div><strong>{posts.length}</strong><span>posts</span></div><div><strong>284</strong><span>followers</span></div><div><strong>{319 + followed}</strong><span>following</span></div></div></div>
        </div>
        <div className="ig-profile-bio"><p>{PEOPLE.you.bio}</p></div>
        <div className="ig-profile-btns">
          <button type="button" onClick={() => setModal('customize')}>Edit profile</button>
          <button type="button" onClick={async () => { const ok = await copyText(shareLink('instagram', 'night.scroller')); pushToast(ok ? 'Link copied' : 'Couldn’t copy link', 'link', ok ? 'good' : 'warn'); }}>Share profile</button>
        </div>
        <div className="ig-profile-tabs">
          <button type="button" aria-label="Posts" className={ptab === 'posts' ? 'active' : ''} onClick={() => setPtab('posts')}><Grid3x3 size={22} /></button>
          <button type="button" aria-label="Reels" className={ptab === 'reels' ? 'active' : ''} onClick={() => setPtab('reels')}><Clapperboard size={22} /></button>
          <button type="button" aria-label="Reposts" className={ptab === 'reposts' ? 'active' : ''} onClick={() => setPtab('reposts')}><Repeat2 size={23} /></button>
          <button type="button" aria-label="Tagged" className={ptab === 'tagged' ? 'active' : ''} onClick={() => setPtab('tagged')}><SquareUserRound size={22} /></button>
        </div>
        {grid.length ? <div className="ig-profile-grid ig-creator-grid">{grid.map((it) => <GridTile key={it.id} item={it} plain={ptab !== 'posts'} onOpen={() => onOpenItem(it.id, ptab === 'posts' ? posts.map((x) => x.id) : undefined)} />)}</div>
          : <div className="ig-creator-empty"><strong>No reposts yet</strong><span>When you repost, it’ll show here.</span></div>}
      </div>
    </div>
  );
}

/* ─────────────────────────  IG root  ───────────────────────── */

type IGActiveTab = 'home' | 'reels' | 'messages' | 'search' | 'create' | 'profile';

function IGPostModal({
  itemId,
  chain,
  onClose,
  onOpenCreator,
  onOpenSheet,
}: {
  itemId: string;
  /** Opened from a profile grid: the rest of that profile continues below, like the real app. */
  chain?: string[];
  onClose: () => void;
  onOpenCreator: (key: string) => void;
  onOpenSheet: (type: 'comments' | 'share' | 'more', itemId: string) => void;
}) {
  const item = getItemById(itemId) as PostItem | undefined;
  useEscapeKey(onClose);
  if (!item) return null;
  const author = getAuthor(item);
  const rest = chain ? chain.slice(chain.indexOf(itemId) + 1, chain.indexOf(itemId) + 7).map(getItemById).filter((i): i is PostItem => i?.kind === 'post') : [];
  return (
    <div className="ig-post-modal" data-no-swipe>
      <div className="ig-post-modal-top">
        <button type="button" onClick={() => { sound.tap(); onClose(); }} aria-label="Back"><ChevronLeft size={25} /></button>
        <div className="ig-post-modal-title"><strong>{chain ? 'Posts' : 'Post'}</strong><span>{author.handle}</span></div>
        <span className="ig-post-modal-spacer" />
      </div>
      <div className="ig-post-modal-scroll">
        {[item, ...rest].map((it) => <IGPostCard key={it.id} item={it} onOpenSheet={onOpenSheet} onOpenCreator={onOpenCreator} showLikesLine />)}
      </div>
    </div>
  );
}

export function InstagramApp() {
  const [tab, setTab] = useState<IGActiveTab>('home');
  const [creatorKey, setCreatorKey] = useState<string | null>(null);
  const [postId, setPostId] = useState<string | null>(null);
  const [chain, setChain] = useState<string[] | undefined>();
  const [chat, setChat] = useState<string | null>(null);
  const deepLink = useGame((s) => s.deepLink);
  const clearDeepLink = useGame((s) => s.clearDeepLink);
  const startDm = useGame((s) => s.startDm);
  const [postSheet, setPostSheet] = useState<{ type: 'comments' | 'share' | 'more'; itemId: string } | null>(null);
  const [postWhy, setPostWhy] = useState<PostItem | null>(null);
  const setStatusColor = useGame((s) => s.setStatusColor);
  const jumpToReel = useGame((s) => s.jumpToReel);
  const pushToast = useGame((s) => s.pushToast);
  const lightStatus = tab === 'reels' && !creatorKey && !postId && !postSheet && !postWhy;

  useEffect(() => {
    setStatusColor(lightStatus ? 'white' : 'black');
  }, [lightStatus, setStatusColor]);

  const openCreator = (key: string) => {
    if (!PEOPLE[key] || instagramItemsBy(key).length === 0) {
      pushToast('This account is private', 'lock');
      return;
    }
    setCreatorKey(key);
  };

  const openPost = (id: string, from?: string[]) => {
    const item = getItemById(id);
    if (!item || item.kind !== 'post') return;
    setPostId(id);
    setChain(from);
    setPostSheet(null);
  };

  const openItem = (id: string, from?: string[]) => {
    const item = getItemById(id);
    if (item?.kind === 'reel') openReel(id);
    else openPost(id, from);
  };

  const openReel = (id: string) => {
    jumpToReel('igReels', 'igReels', id);
    setTab('reels');
    setCreatorKey(null);
    setPostId(null);
    setPostSheet(null);
    setPostWhy(null);
  };

  const openChat = (person: string) => {
    changeTab('messages');
    setChat(startDm('ig', person));
  };

  // A tapped notification lands on the post or conversation it was about.
  useEffect(() => {
    if (deepLink?.app !== 'instagram') return;
    clearDeepLink();
    if (deepLink.dm) { changeTab('messages'); setChat(deepLink.dm); } else if (deepLink.item) { setCreatorKey(null); openItem(deepLink.item); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deepLink]);

  const changeTab = (t: IGActiveTab) => {
    setChat(null);
    setTab(t);
    setCreatorKey(null);
    setPostId(null);
    setPostSheet(null);
    setPostWhy(null);
  };

  const postItem = postSheet ? ((getItemById(postSheet.itemId) as PostItem | undefined) || null) : null;

  const buildPostMore = (item: PostItem): MoreOption[] => {
    const inter = useGame.getState().interactions[item.id] || {};
    return [
      { key: 'save', label: inter.saved ? 'Remove from saved' : 'Save', icon: <Bookmark size={19} />, onClick: () => { useGame.getState().engage(item.id, 'save'); pushToast(inter.saved ? 'Removed from saved' : 'Saved', 'bookmark', 'good'); } },
      { key: 'copy', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('instagram', item.id)); useGame.getState().engage(item.id, 'link'); pushToast(ok ? 'Link copied' : 'Couldn’t copy link', 'link', ok ? 'good' : 'warn'); } },
      { key: 'why', label: 'Why you’re seeing this', icon: <Info size={19} />, onClick: () => setPostWhy(item) },
      { key: 'not', label: 'Not interested', icon: <EyeOff size={19} />, onClick: () => { useGame.getState().engage(item.id, 'notInterested'); pushToast('You’ll see fewer posts like this', 'eyeOff'); } },
      { key: 'report', label: 'Report', icon: <Flag size={19} />, danger: true, onClick: () => pushToast('Thanks for letting us know', 'flag') },
    ];
  };

  return (
    <div className={`ig-app ig-tab-${tab}`}>
      {tab === 'home' && <IGHome onOpenCreator={openCreator} onOpenReel={openReel} onOpenItem={openItem} onCreate={() => changeTab('create')} />}
      {tab === 'search' && <IGSearch onOpenReel={openReel} onOpenPost={openPost} onOpenCreator={openCreator} />}
      {tab === 'create' && <IGCreate onClose={() => changeTab('home')} onPosted={() => { igHomeScrollTop = 0; changeTab('home'); }} />}
      {tab === 'reels' && <IGReelsView onOpenCreator={openCreator} />}
      {tab === 'messages' && <IGMessages chat={chat} onChat={setChat} onOpenCreator={openCreator} onOpenItem={openItem} />}
      {tab === 'profile' && <IGProfile onClose={() => changeTab('home')} onOpenItem={openItem} onCreate={() => changeTab('create')} />}
      {tab !== 'create' && !chat && <IGNav tab={tab} onTab={changeTab} dark={tab === 'reels'} />}

      {creatorKey && PEOPLE[creatorKey] && (
        <IGCreatorProfile
          key={creatorKey}
          creatorKey={creatorKey}
          onClose={() => { setCreatorKey(null); setPostId(null); setPostSheet(null); }}
          onOpenReel={openReel}
          onOpenPost={openPost}
          onOpenCreator={(k) => { setPostId(null); setPostSheet(null); setCreatorKey(k); }}
          onMessage={openChat}
        />
      )}
      {postId && (
        <IGPostModal
          key={postId}
          itemId={postId}
          chain={chain}
          onClose={() => { setPostId(null); setPostSheet(null); }}
          onOpenCreator={(k) => { setPostId(null); setPostSheet(null); setPostWhy(null); openCreator(k); }}
          onOpenSheet={(type, itemId) => setPostSheet({ type, itemId })}
        />
      )}

      {postSheet && postItem && postSheet.type === 'comments' && <CommentSheet item={postItem} variant="instagram" theme="light" onClose={() => setPostSheet(null)} />}
      {postSheet && postItem && postSheet.type === 'share' && (
        <ShareSheet item={postItem} variant="instagram" theme="light" onClose={() => setPostSheet(null)} onWhy={() => { setPostSheet(null); setPostWhy(postItem); }} />
      )}
      {postSheet && postItem && postSheet.type === 'more' && (
        <MoreSheet title="More options" options={buildPostMore(postItem)} theme="light" variant="instagram" onClose={() => setPostSheet(null)} />
      )}
      {postWhy && <AlgorithmSheet item={postWhy} variant="instagram" theme={tab === 'reels' && !postId ? 'dark' : 'light'} onClose={() => setPostWhy(null)} />}
    </div>
  );
}
