import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Search, Plus, Home, Clapperboard, Play, VolumeX, ChevronLeft,
  ChevronRight, ChevronDown, X, CheckCircle2, Camera, Grid3x3, Tag, Settings, Link2, EyeOff, Flag, PlusSquare, Sparkles, Phone, Video, Info, Store,
  Loader2, UserPlus, Hash, Pin, Repeat2,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { getAuthor, authorAvatar, authorKey, totalComments, instagramItemsBy, creatorsForApp, reelAudioLabel } from '../../game/helpers';
import { formatCount, formatFullCount } from '../../utils/time';
import { PEOPLE, personAvatar, commentsFor, hydrateComment } from '../../game/content/people';
import { POOLS, getItemById } from '../../game/content/config';
import { IG_STORIES } from '../../game/content/instagram';
import type { PostItem, ReelItem, InteractionState, ContentItem } from '../../game/types';
import { ReelVideo } from '../shared/ReelVideo';
import { useReelDeck } from '../shared/useReelDeck';
import { CommentSheet, ShareSheet, MoreSheet, type MoreOption } from '../shared/Sheets';
import { AlgorithmSheet } from '../shared/AlgorithmSheet';
import { VerifiedBadge, InstagramGlyph, OSAppIcon } from '../shared/Icons';
import { StoryViewer } from '../shared/StoryViewer';
import { FakeKeyboard } from '../shared/FakeKeyboard';
import { useEscapeKey } from '../shared/useEscape';
import { copyText, shareLink } from '../../utils/clipboard';
import { IGCreatorProfile } from './IGCreatorProfile';
import { sound } from '../../utils/sound';

const IG_PEOPLE_KEYS = ['claudia', 'maya', 'luke', 'theo', 'sofia', 'june'];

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
  if (label === 'Yesterday') return '1d';
  if (label === 'Just now') return 'now';
  const m = label.match(/^(\d+)\s+(minute|hour|day|week)s?\s+ago$/i);
  if (!m) return '';
  return `${m[1]}${m[2].toLowerCase()[0]}`;
}

/* ─────────────────────────  IG bottom nav  ───────────────────────── */

function IGNav({ tab, onTab, dark }: { tab: IGActiveTab; onTab: (t: IGActiveTab) => void; dark: boolean }) {
  const btn = (t: IGActiveTab, icon: ReactNode, label: string) => (
    <button type="button" className={`ig-nav-btn ${tab === t ? 'active' : ''}`} onClick={() => { onTab(t); sound.tap(); }} aria-label={label}>
      {icon}
    </button>
  );
  return (
    <div className={`ig-nav ${dark ? 'ig-nav-dark' : ''}`}>
      {btn('home', <Home size={25} strokeWidth={tab === 'home' ? 2.5 : 1.9} fill={tab === 'home' ? 'currentColor' : 'none'} />, 'Home')}
      {btn('search', <Search size={25} strokeWidth={tab === 'search' ? 2.5 : 1.9} />, 'Search')}
      {btn('create', <PlusSquare size={25} strokeWidth={tab === 'create' ? 2.5 : 1.9} />, 'Create')}
      {btn('reels', <Clapperboard size={25} strokeWidth={tab === 'reels' ? 2.5 : 1.9} fill={tab === 'reels' ? 'currentColor' : 'none'} />, 'Reels')}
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
  onOpenWhy,
  showLikesLine,
}: {
  item: PostItem;
  onOpenSheet: (type: 'comments' | 'share' | 'more', itemId: string) => void;
  showCaughtUp?: boolean;
  onOpenCreator?: (key: string) => void;
  onOpenReelPreview?: (item: PostItem) => void;
  onOpenWhy?: (itemId: string) => void;
  /** Post-detail view keeps the classic "X likes" line under the actions. */
  showLikesLine?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const viewItem = useGame((s) => s.viewItem);
  const engage = useGame((s) => s.engage);
  const pushToast = useGame((s) => s.pushToast);
  const inter: InteractionState = useGame((s) => s.interactions[item.id]) || {};
  const followedKeys = useGame((s) => s.followed);
  const userComments = useGame((s) => s.userComments[item.id]) || [];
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
  const commentCount = totalComments(item, useGame.getState().userComments);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) viewItem(item.id, 'instagram', 'home');
      },
      { threshold: 0.52 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [item.id, viewItem]);

  const topCommentSeed = useMemo(() => {
    const seeds = commentsFor(item);
    return hydrateComment(seeds[0], 0);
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

  const captionLong = item.caption.length > 105;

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
              <div><strong>Suggested for you</strong><span>Based on posts you’ve interacted with</span></div>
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
                {shortIgTime(item.timeLabel) && <span className="ig-post-time">· {shortIgTime(item.timeLabel)}</span>}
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
            <button type="button" className="ig-linkcard" onClick={() => { engage(item.id, 'ad'); pushToast('You opened the link. It was mostly ads.', 'globe'); }}>
              <div className="ig-linkcard-media"><img src={item.link.image || currentImg} alt="" /><div className="ig-linkcard-tag"><span>{item.link.source}</span><em>Read more</em></div></div>
              <div className="ig-linkcard-body"><strong>{item.link.headline}</strong><span>{item.link.dek}</span></div>
            </button>
          ) : (
            <img
              key={isReelPost ? item.id : currentImg}
              className={`ig-media-img ${isReelPost ? 'ig-video-anim' : ''}`}
              src={currentImg}
              alt=""
              draggable={false}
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
            <button type="button" className="ig-shop-tag" onClick={() => { engage(item.id, 'ad'); pushToast('You tapped the shop tag. The algorithm noticed.', 'bag'); }}>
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
              <span className="ig-act-count">{formatFullCount(item.likes + (liked ? 1 : 0))}</span>
            </button>
            <button type="button" className="ig-act-btn" onClick={() => { onOpenSheet('comments', item.id); sound.tap(); }} aria-label="Comment">
              <MessageCircle size={24} strokeWidth={1.9} />
              <span className="ig-act-count">{formatFullCount(commentCount)}</span>
            </button>
            <button type="button" className={`ig-act-btn ${inter.reposted ? 'reposted' : ''}`} onClick={() => { engage(item.id, 'repost'); pushToast(inter.reposted ? 'Already reposted' : 'Reposted to your profile', 'repeat', 'good'); }} aria-label="Repost">
              <Repeat2 size={25} strokeWidth={1.9} />
              <span className="ig-act-count">{formatFullCount(Math.max(1, Math.round(item.likes * 0.04)) + (inter.reposted ? 1 : 0))}</span>
            </button>
            <button type="button" className="ig-act-btn" onClick={() => { onOpenSheet('share', item.id); sound.tap(); }} aria-label="Share">
              <Send size={23} strokeWidth={1.9} />
              <span className="ig-act-count">{formatFullCount((item.shares ?? Math.round(item.likes * 0.022)) + (inter.shared ? 1 : 0))}</span>
            </button>
          </div>
          <button type="button" className={`ig-act-btn ${saved ? 'saved' : ''}`} onClick={() => { engage(item.id, 'save'); pushToast(saved ? 'Removed from saved' : 'Saved to your collection', 'bookmark', 'good'); }} aria-label="Save">
            <Bookmark size={24} fill={saved ? '#111' : 'none'} color="#111" strokeWidth={1.9} />
          </button>
        </div>

        {showLikesLine && (
          <div className="ig-likes">{formatFullCount(item.likes + (liked ? 1 : 0))} likes</div>
        )}

        <div className={`ig-caption ${expanded ? 'expanded' : ''}`}>
          <strong>{p.handle}</strong> {item.sponsored && <span className="ig-caption-ad">Ad </span>}
          <span>{expanded || !captionLong ? item.caption : item.caption.slice(0, 100) + '… '}</span>
          {captionLong && (
            <button type="button" className="ig-caption-more" onClick={() => setExpanded((e) => !e)}>{expanded ? ' less' : 'more'}</button>
          )}
        </div>

        {item.sponsored && (
          <button type="button" className="ig-cta-row" onClick={() => { engage(item.id, 'ad'); pushToast('You tapped the ad. That click was sold instantly.', 'bag'); }}>
            <span>{item.ctaLabel || 'Learn more'}</span><ChevronRight size={16} />
          </button>
        )}

        <button type="button" className="ig-topcomment" onClick={() => { onOpenSheet('comments', item.id); sound.tap(); }}>
          <strong>{topCommentSeed.handle}</strong>{' '}{topCommentSeed.text}
        </button>
        <button type="button" className="ig-viewcomments" onClick={() => { onOpenSheet('comments', item.id); sound.tap(); }}>
          View all {totalComments(item, useGame.getState().userComments)} comments
        </button>
        <div className="ig-timestamp">
          {item.timeLabel}{item.sponsored ? ' · Sponsored' : ''}
          <button type="button" className="ig-why-inline" onClick={() => { sound.tap(); onOpenWhy && onOpenWhy(item.id); }}>Why am I seeing this?</button>
        </div>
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

function ActivityPanel({ onClose }: { onClose: () => void }) {
  useSheetStatus('black');
  useEscapeKey(onClose);
  const markNotificationsRead = useGame((s) => s.markNotificationsRead);
  useEffect(() => { markNotificationsRead('instagram'); }, [markNotificationsRead]);
  const [tab, setTab] = useState<'all' | 'likes' | 'comments' | 'follows'>('all');
  const followed = useGame((s) => s.followed);
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const pushToast = useGame((s) => s.pushToast);
  const rows = ACTIVITY_ROWS.filter((r) => tab === 'all' || r.type === tab);
  const follow = (r: ActivityRow) => {
    if (!r.followKey) return;
    const on = followed.includes(r.followKey);
    toggleFollowAuthor(r.followKey);
    pushToast(on ? `Unfollowed @${r.name}` : `Following @${r.name}`, 'userCheck', 'good');
  };
  return (
    <div className="ig-overlay-panel" data-no-swipe>
      <div className="ig-sheet-top"><button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={25} /></button><strong>Notifications</strong><span className="ig-top-spacer" /></div>
      <div className="ig-panel-tabs">{([['all', 'All'], ['likes', 'Likes'], ['comments', 'Comments'], ['follows', 'Follows']] as const).map(([k, l]) => <button type="button" key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      <div className="ig-panel-list">
        <div className="ig-panel-week">This week</div>
        {rows.map((r, i) => {
          const isFollowing = !!r.followKey && followed.includes(r.followKey);
          return (
            <div className="ig-activity-row" key={i}>
              <img className="ig-activity-avatar" src={r.img} alt="" />
              <div className="ig-activity-text"><strong>{r.name}</strong> {r.text} <span>{r.time}</span></div>
              {r.followKey ? (
                <button type="button" className={`ig-follow-pill ${isFollowing ? 'on' : ''}`} onClick={() => follow(r)}>{isFollowing ? 'Following' : r.type === 'follows' ? 'Follow back' : 'Follow'}</button>
              ) : r.thumb ? <img className="ig-activity-thumb" src={r.thumb} alt="" /> : null}
            </div>
          );
        })}
        {rows.length === 0 && <div className="ig-empty"><span>No activity here yet. The algorithm is still deciding what you are.</span></div>}
      </div>
    </div>
  );
}

interface DMMsg { me: boolean; t: string; }
const DM_THREADS = [
  {
    key: 'claudia', name: 'Claudia', handle: 'claudiasundays', img: 'assets/avatars/w21.jpg', active: '2h', online: true, unread: 2, followers: '128K followers',
    msgs: [{ me: false, t: 'okay but are you awake' }, { me: false, t: 'I can see you liking posts 👀' }] as DMMsg[],
    replies: ['bestie it’s late 😭 put the phone down', 'ok but the Sunday reset is up now if you need company', 'night 🤍'],
  },
  {
    key: 'luke', name: 'Luke', handle: 'luke.runs', img: 'assets/avatars/m52.jpg', active: '5h', online: false, unread: 1, followers: '67K followers',
    msgs: [{ me: false, t: 'run club tomorrow? 6am' }, { me: false, t: 'you’re not coming are you' }] as DMMsg[],
    replies: ['I’ll take that as a no 😂', 'ok but 6am is going to feel criminal', 'see you at 7? bring water'],
  },
  {
    key: 'theo', name: 'Theo', handle: 'theo.builds', img: 'assets/avatars/m68.jpg', active: '1d', online: false, unread: 0, followers: '58K followers',
    msgs: [{ me: true, t: 'desk looks sick' }, { me: false, t: 'thanks!! cable situation pending' }] as DMMsg[],
    replies: ['the cable situation is still pending tbh', 'new standing desk setup is going to change my life (it won’t)', 'ok going to sleep for real lol'],
  },
  {
    key: 'ines', name: 'Inès', handle: 'interiorsbyines', img: 'assets/avatars/w14.jpg', active: '2d', online: false, unread: 0, followers: '310K followers',
    msgs: [{ me: false, t: 'the apartment tour is up 🏡' }, { me: true, t: 'the dishwasher!!!' }] as DMMsg[],
    replies: ['the dishwasher is still my favorite child', 'I’m doing a part two on “how to make a rental feel like yours”', 'bonne nuit 🤍'],
  },
  {
    key: 'camille', name: 'Camille', handle: 'camille.curated', img: 'assets/avatars/ai_camille.jpg', active: '3h', online: true, unread: 2, followers: '1.4M followers',
    msgs: [{ me: false, t: 'you’re still awake? good. the Gstaad photo dump is up 🤍' }, { me: false, t: 'tell me you saw the fireplace' }] as DMMsg[],
    replies: ['the fireplace is older than my parents, I told you', 'sleep well. tomorrow I’m posting the packing list.', '🤍'],
  },
];

function DMPanel({ onClose }: { onClose: () => void }) {
  useSheetStatus('black');
  const [chat, setChat] = useState<string | null>(null);
  const [threads, setThreads] = useState<Record<string, DMMsg[]>>({});
  const [text, setText] = useState('');
  const [kbOpen, setKbOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const replyCountRef = useRef<Record<string, number>>({});
  const pendingRef = useRef(0);
  const active = DM_THREADS.find((d) => d.key === chat);
  const pushToast = useGame((s) => s.pushToast);
  const dmRead = useGame((s) => s.dmRead);
  const markDmRead = useGame((s) => s.markDmRead);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEscapeKey(() => {
    if (chat) {
      setChat(null);
      setKbOpen(false);
      setText('');
    } else onClose();
  });

  const send = () => {
    if (!active) return;
    const clean = text.trim();
    if (!clean) return;
    const key = active.key;
    const msg: DMMsg = { me: true, t: clean };
    setThreads((t) => ({ ...t, [key]: [...(t[key] || active.msgs), msg] }));
    setText('');
    sound.messageOut();
    pendingRef.current += 1;
    window.setTimeout(() => { if (pendingRef.current > 0) setTyping(true); }, 500);
    window.setTimeout(() => {
      const n = replyCountRef.current[key] || 0;
      replyCountRef.current[key] = n + 1;
      const reply = active.replies[Math.min(n, active.replies.length - 1)];
      setThreads((t) => ({ ...t, [key]: [...(t[key] || active.msgs), { me: false, t: reply }] }));
      pendingRef.current = Math.max(0, pendingRef.current - 1);
      if (pendingRef.current === 0) setTyping(false);
      sound.messageIn();
    }, 1900);
  };

  if (active) {
    const msgs = threads[active.key] || active.msgs;
    const last = msgs[msgs.length - 1];
    return (
      <div className={`ig-overlay-panel ig-dm-panel ${kbOpen ? 'kb-open' : ''}`} data-no-swipe>
        <div className="ig-sheet-top">
          <button type="button" aria-label="Back to messages" onClick={() => { setChat(null); setKbOpen(false); setText(''); }}><ChevronLeft size={25} /></button>
          <div className="ig-dm-head"><img src={active.img} alt="" /><div><strong>{active.name}</strong><span>{active.online ? 'Active now' : `Active ${active.active} ago`}</span></div></div>
          <div className="ig-dm-head-icons">
            <button type="button" aria-label="Voice call" onClick={() => pushToast('Calling is scarier than typing.', 'phone')}><Phone size={21} /></button>
            <button type="button" aria-label="Video call" onClick={() => pushToast('Video call: both of you are lying down.', 'video')}><Video size={22} /></button>
          </div>
        </div>
        <div className="ig-dm-thread" ref={listRef}>
          <div className="ig-dm-profile"><img src={active.img} alt="" /><strong>{active.name}</strong><span>{active.followers} · You both follow each other</span></div>
          {msgs.map((m, i) => (
            <div key={i} className={`ig-dm-bubble ${m.me ? 'me' : 'them'}`}>{m.t}</div>
          ))}
          {typing && <div className="ig-dm-typing"><i /><i /><i /></div>}
          {!typing && last?.me && <div className="ig-dm-seen"><img src="assets/avatars/m19.jpg" alt="" /> Seen</div>}
        </div>
        <div className="ig-dm-composer">
          <div className="ig-dm-input-pill">
            <input
              ref={inputRef}
              value={text}
              inputMode="none"
              placeholder="Message…"
              aria-label={`Message ${active.name}`}
              onFocus={() => setKbOpen(true)}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); send(); } if (e.key === 'Escape') { setKbOpen(false); inputRef.current?.blur(); } }}
            />
            <Camera size={19} />
            <Heart size={19} />
          </div>
          <button type="button" className={`ig-dm-send ${text.trim() ? 'ready' : ''}`} disabled={!text.trim()} onClick={send}>Send</button>
        </div>
        {kbOpen && (
          <div className="ig-dm-kb">
            <FakeKeyboard theme="light" value={text} onChange={setText} onSubmit={send} returnLabel="send" suggestions={['omg', 'same', 'going to sleep']} />
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="ig-overlay-panel ig-dm-panel" data-no-swipe>
      <div className="ig-sheet-top"><button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={25} /></button><div className="ig-dm-title"><strong>You</strong><span><ChevronRight size={14} /></span></div><button type="button" aria-label="New message" onClick={() => pushToast('New message: to whom? At this hour?', 'edit')}><PlusSquare size={24} /></button></div>
      <div className="ig-dm-list">
        <div className="ig-dm-notes">
          <div className="ig-dm-note">
            <span className="ig-dm-note-avatar"><img src="assets/avatars/m19.jpg" alt="" /><i>+</i></span>
            <em>Your note…</em>
          </div>
          <button type="button" className="ig-dm-note" onClick={() => { markDmRead('claudia'); setChat('claudia'); sound.tap(); }}>
            <span className="ig-dm-note-avatar"><img src="assets/avatars/w21.jpg" alt="" /></span>
            <em>sunday reset</em>
          </button>
          <button type="button" className="ig-dm-note" onClick={() => { markDmRead('luke'); setChat('luke'); sound.tap(); }}>
            <span className="ig-dm-note-avatar"><img src="assets/avatars/m52.jpg" alt="" /></span>
            <em>6am run club</em>
          </button>
          <button type="button" className="ig-dm-note" onClick={() => { markDmRead('camille'); setChat('camille'); sound.tap(); }}>
            <span className="ig-dm-note-avatar"><img src="assets/avatars/ai_camille.jpg" alt="" /></span>
            <em>back in Paris</em>
          </button>
        </div>
        <div className="ig-dm-list-label">Messages</div>
        {DM_THREADS.map((d) => {
          const msgs = threads[d.key] || d.msgs;
          const last = msgs[msgs.length - 1];
          const unread = d.unread > 0 && !dmRead.includes(d.key);
          return (
            <button type="button" className="ig-dm-row" key={d.key} onClick={() => { markDmRead(d.key); setChat(d.key); sound.tap(); }}>
              <span className="ig-dm-avatar"><img src={d.img} alt="" />{d.online && <i />}</span>
              <div className="ig-dm-row-body"><strong>{d.name}</strong><span>{last.me ? 'You: ' : ''}{last.t}</span></div>
              <div className="ig-dm-row-meta"><em>{d.active}</em>{unread && <b>{d.unread}</b>}</div>
            </button>
          );
        })}
        <div className="ig-dm-footnote">Messages from people who knew you before the algorithm did.</div>
      </div>
    </div>
  );
}

function IGHome({
  onOpenCreator,
  onOpenReel,
}: {
  onOpenCreator: (key: string) => void;
  onOpenReel: (reelId: string) => void;
}) {
  const ids = useGame((s) => s.feeds.igHome?.ids) ?? [];
  const ensureFeed = useGame((s) => s.ensureFeed);
  const loadMore = useGame((s) => s.loadMore);
  const notifications = useGame((s) => s.notifications);
  const nightId = useGame((s) => s.nightId);
  const [sheet, setSheet] = useState<{ type: 'comments' | 'share' | 'more'; itemId: string } | null>(null);
  const [whyItem, setWhyItem] = useState<PostItem | null>(null);
  const [activityOpen, setActivityOpen] = useState(false);
  const [dmOpen, setDmOpen] = useState(false);
  const [storyIndex, setStoryIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastLoad = useRef(0);
  const viewedStories = useRef<Set<number>>(new Set());
  const [storyRings, setStoryRings] = useState<Record<number, boolean>>({});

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

  const unreadIG = notifications.filter((n) => n.unread && (n.target === 'instagram' || n.app === 'instagram')).length;
  // Real unread count only — clears when Notifications is opened (ActivityPanel marks them read).
  const badge = unreadIG;
  const dmRead = useGame((s) => s.dmRead);
  const dmUnread = DM_THREADS.reduce((sum, d) => sum + (d.unread > 0 && !dmRead.includes(d.key) ? d.unread : 0), 0);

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

  const openStory = (i: number) => {
    sound.tap();
    setStoryIndex(i);
    setStoryRings((r) => ({ ...r, [i]: true }));
    viewedStories.current.add(i);
  };

  const openReelPreview = (item: PostItem) => {
    const reels = instagramItemsBy(item.author).filter((r): r is ReelItem => r.kind === 'reel');
    if (reels.length) {
      sound.tap();
      onOpenReel(reels[0].id);
    } else {
      pushToastSafe('No reels from this account — just the photos. Somehow worse.');
    }
  };

  const buildMoreOptions = (item: PostItem): MoreOption[] => {
    const inter = useGame.getState().interactions[item.id] || {};
    return [
      { key: 'save', label: inter.saved ? 'Remove from saved' : 'Save', icon: <Bookmark size={19} />, onClick: () => { useGame.getState().engage(item.id, 'save'); useGame.getState().pushToast(inter.saved ? 'Removed from saved' : 'Saved', 'bookmark', 'good'); } },
      { key: 'copy', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('instagram', item.id)); useGame.getState().engage(item.id, 'link'); useGame.getState().pushToast(ok ? 'Link copied' : 'Couldn’t copy — clipboard is blocked here', 'link', ok ? 'good' : 'warn'); } },
      { key: 'why', label: 'Why you’re seeing this', sub: 'See what the feed has learned about you — and why this post surfaced.', icon: <Info size={19} />, onClick: () => setWhyItem(item) },
      { key: 'not', label: 'Not interested', icon: <EyeOff size={19} />, onClick: () => { useGame.getState().engage(item.id, 'notInterested'); useGame.getState().pushToast('You’ll see fewer posts like this. (For now.)', 'eyeOff'); } },
      { key: 'report', label: 'Report', icon: <Flag size={19} />, danger: true, onClick: () => useGame.getState().pushToast('Thanks. We’ll take a look. (Probably.)', 'flag') },
    ];
  };

  return (
    <div className="ig-home">
      <div className="ig-topbar">
        <span className="ig-wordmark-wrap">
          <IGWordmark />
          <ChevronDown size={15} strokeWidth={2.6} aria-hidden />
        </span>
        <div className="ig-topbar-icons">
          <button type="button" className="ig-heart-btn" onClick={() => { setActivityOpen(true); sound.tap(); }} aria-label="Notifications">
            <Heart size={24} strokeWidth={1.9} />
            {badge > 0 && <span className="ig-notif-badge">{badge > 9 ? '9+' : badge}</span>}
          </button>
          <button type="button" className="ig-dm-btn" onClick={() => { setDmOpen(true); sound.tap(); }} aria-label="Messages">
            <Send size={23} strokeWidth={1.9} />
            {dmUnread > 0 && <span className="ig-dm-badge">{dmUnread}</span>}
          </button>
        </div>
      </div>

      <div className="ig-feed-scroll" ref={scrollRef} onScroll={onScroll}>
        <div className="ig-stories">
          <button type="button" className="ig-story-item" onClick={() => pushToastSafe('You have nothing to post. Enjoy the silence.')}>
            <span className="ig-story-avatar own">
              <img src="assets/avatars/m19.jpg" alt="" />
              <i><Plus size={11} strokeWidth={3.5} color="#fff" /></i>
            </span>
            <span className="ig-story-name">Your story</span>
          </button>
          {IG_STORIES.map((s, i) => {
            const p = PEOPLE[s.by];
            return (
              <button type="button" className="ig-story-item" key={s.id} onClick={() => openStory(i)}>
                <span className={`ig-story-avatar ${storyRings[i] ? 'seen' : ''}`}>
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
            onOpenWhy={(itemId) => { const it = getItemById(itemId) as PostItem | undefined; if (it) setWhyItem(it); }}
          />
        ))}
        {items.length === 0 && (
          <div className="ig-feed-empty"><Loader2 size={22} className="spin" /><span>Loading feed…</span></div>
        )}
        <div className="ig-feed-loading"><Loader2 size={18} className="spin" /><span>Loading more suggestions…</span></div>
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
      {activityOpen && <ActivityPanel onClose={() => setActivityOpen(false)} />}
      {dmOpen && <DMPanel onClose={() => setDmOpen(false)} />}
      {storyIndex !== null && <StoryViewer app="instagram" startIndex={storyIndex} onClose={() => setStoryIndex(null)} />}
    </div>
  );
}

function pushToastSafe(text: string) {
  useGame.getState().pushToast(text, 'sparkles');
  sound.tap();
}

/* ─────────────────────────  IG Reels  ───────────────────────── */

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

  const openMore = () => {
    if (!item) return;
    const inter = useGame.getState().interactions[item.id] || {};
    const options: MoreOption[] = [
      { key: 'save', label: inter.saved ? 'Remove from saved' : 'Save', icon: <Bookmark size={19} />, onClick: () => { engage(item.id, 'save'); pushToast(inter.saved ? 'Removed from saved' : 'Saved to your collection', 'bookmark', 'good'); } },
      { key: 'copy', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('instagram', item.id)); engage(item.id, 'link'); pushToast(ok ? 'Link copied' : 'Couldn’t copy — clipboard is blocked here', 'link', ok ? 'good' : 'warn'); } },
      { key: 'why', label: 'Why you’re seeing this', sub: 'See what the feed has learned about you — and why this reel surfaced.', icon: <Info size={19} />, onClick: () => setWhyItem(item) },
      { key: 'not', label: 'Not interested', icon: <EyeOff size={19} />, onClick: () => { engage(item.id, 'notInterested'); pushToast('We’ll show you fewer reels like this. (Until you pause on one again.)', 'eyeOff'); } },
      { key: 'report', label: 'Report', icon: <Flag size={19} />, danger: true, onClick: () => pushToast('Thanks. We’ll take a look. (Probably.)', 'flag') },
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
  const commentCount = item.commentsCount + (userComments[item.id]?.length || 0);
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
            <span>Tap to resume</span>
          </div>
        )}

        <div className="ig-reels-head">
          <span className="ig-reels-title">Reels</span>
          <button type="button" className="ig-reels-cam" aria-label="Camera" onClick={() => pushToast('The camera has seen enough of you tonight.', 'camera')}><Camera size={25} /></button>
        </div>

        <div className="ig-rail">
          <button type="button" className={`ig-rail-btn ${liked ? 'liked' : ''}`} onClick={() => engage(item.id, 'like')} aria-label="Like">
            <Heart size={31} fill={liked ? '#FF3040' : 'rgba(0,0,0,0)'} color={liked ? '#FF3040' : '#fff'} strokeWidth={1.9} />
            <span>{formatCount(item.likes + (liked ? 1 : 0))}</span>
          </button>
          <button type="button" className="ig-rail-btn" onClick={() => { setSheet('comments'); sound.tap(); }} aria-label="Comment">
            <MessageCircle size={30} strokeWidth={1.9} />
            <span>{formatCount(commentCount)}</span>
          </button>
          <button type="button" className={`ig-rail-btn ${inter.reposted ? 'reposted' : ''}`} onClick={() => { engage(item.id, 'repost'); pushToast(inter.reposted ? 'Already reposted' : 'Reposted to your profile', 'repeat', 'good'); }} aria-label="Repost">
            <Repeat2 size={31} strokeWidth={1.9} />
            <span>{formatCount(Math.max(1, Math.round(item.likes * 0.045)) + (inter.reposted ? 1 : 0))}</span>
          </button>
          <button type="button" className="ig-rail-btn" onClick={() => { setSheet('share'); sound.tap(); }} aria-label="Share">
            <Send size={29} strokeWidth={1.9} />
            <span>{formatCount(item.shares + (inter.shared ? 1 : 0))}</span>
          </button>
          <button type="button" className={`ig-rail-btn ${saved ? 'saved' : ''}`} onClick={() => { engage(item.id, 'save'); pushToast(saved ? 'Removed from saved' : 'Saved to your collection', 'bookmark', 'good'); }} aria-label="Save">
            <Bookmark size={29} fill={saved ? '#fff' : 'rgba(0,0,0,0)'} strokeWidth={1.9} />
          </button>
          <button type="button" className="ig-rail-btn" onClick={openMore} aria-label="More"><MoreHorizontal size={29} /></button>
          <button type="button" className={`ig-audio-disc ${paused ? 'paused' : ''}`} onClick={() => pushToast(`♫ ${item.sound}`, 'music')} aria-label="Audio">
            <img src={item.media} alt="" />
          </button>
        </div>

        <div className="ig-reel-meta">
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
            <span className="ig-reel-audio-disc"><img src={item.media} alt="" /></span>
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
                <img src={t.img} alt="" loading="lazy" />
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
                      <img src={t.img} alt="" loading="lazy" />
                      <ExploreTileGlyph tile={t} />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="ig-search-noresults">
                  <Search size={18} />
                  <span>No reels or posts match “{query.trim()}”. Try “travel”, “cortisol”, “luxury”, “food”, or an account name.</span>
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

function IGCreate({ onClose }: { onClose: () => void }) {
  useSheetStatus('white');
  useEscapeKey(onClose);
  const pushToast = useGame((s) => s.pushToast);
  const [mode, setMode] = useState<'POST' | 'STORY' | 'REEL' | 'LIVE'>('STORY');
  return (
    <div className="ig-create" data-no-swipe>
      <div className="ig-create-top">
        <button type="button" onClick={onClose} aria-label="Close create"><X size={24} /></button>
        <strong>New {mode.toLowerCase()}</strong>
        <button type="button" className="ig-create-next" onClick={() => { pushToast('Shared to Close Friends. (Your Close Friends list is empty.)', 'check', 'good'); onClose(); }}>Next</button>
      </div>
      <div className="ig-create-preview">
        <img src="assets/media/ai_tt-2016.jpg" alt="" />
        <div className="ig-create-shade" />
        <div className="ig-create-preview-text"><Sparkles size={24} /><strong>Camera Roll · Tonight</strong><span>1 photo · 0 of you looking awake</span></div>
        <span className="ig-create-chip">Close Friends</span>
      </div>
      <div className="ig-create-modes">
        {(['POST', 'STORY', 'REEL', 'LIVE'] as const).map((m) => <button type="button" key={m} className={mode === m ? 'active' : ''} onClick={() => { setMode(m); sound.tap(); }}>{m}</button>)}
      </div>
      <div className="ig-create-controls">
        <button type="button" className="ig-create-side" onClick={() => { sound.tap(); pushToast('Effects: “Golden Hour” and “Slightly Less Tired” are the only two that work.', 'sparkles'); }}>Effects</button>
        <button type="button" className="ig-create-shutter" aria-label="Take photo" onClick={() => { sound.camera(); pushToast('Photo taken. It’s a ceiling.', 'camera'); }}><span /></button>
        <button type="button" className="ig-create-side" onClick={() => { sound.tap(); pushToast('Gallery: 428 ceiling photos and one screenshot of a rent notice.', 'image'); }}>Gallery</button>
      </div>
    </div>
  );
}

/* ─────────────────────────  IG Profile  ───────────────────────── */

function IGProfile({ onClose }: { onClose: () => void }) {
  useEscapeKey(onClose);
  const [ptab, setPtab] = useState<'posts' | 'reels' | 'tagged'>('posts');
  const pushToast = useGame((s) => s.pushToast);
  const setModal = useGame((s) => s.setModal);
  const custom = useGame((s) => s.custom);
  const thumbsByTab = useMemo(() => {
    const posts = ['ai_tt-4000-weeks', 'ai_igp-claudia-slow_1', 'ai_igr-books-ruin', 'ai_igp-pancakes_1', 'ai_igp-nina-400sqft_1', 'ai_igr-manifest', 'ai_tt-cat-rent', 'ai_igr-sunday-reset', 'ai_igp-claudia-slow_2', 'ai_igr-cafe-ranking', 'ai_tt-2016', 'ai_igp-maya-rooftop_1'];
    const reels = (POOLS.igReels as ReelItem[]).slice(0, 12).map((r) => r.media);
    const tagged = (POOLS.igHome as PostItem[]).flatMap((p) => p.media || []).filter((_, i) => i % 4 === 1).slice(0, 12);
    return {
      posts: posts.map((t) => `assets/media/${t}.jpg`),
      reels,
      tagged: tagged.length >= 6 ? tagged : posts.slice(4).map((t) => `assets/media/${t}.jpg`),
    };
  }, []);
  const thumbs = thumbsByTab[ptab];
  const highlights = [['Sleep', 'ai_tt-dani-40min'], ['Books', 'ai_igr-books-ruin'], ['2025', 'ai_igp-claudia-lifeupdate_2'], ['Soft', 'ai_igp-pancakes_1'], ['Travel', 'ai_igp-camille-gstaad_4']];
  return (
    <div className="ig-profile">
      <div className="ig-profile-top">
        <div><strong>night.scroller</strong><span><ChevronRight size={14} /></span></div>
        <div className="ig-profile-top-icons"><button type="button" aria-label="Threads" onClick={() => pushToast('Threads? You have enough thoughts.', 'sparkles')}><Sparkles size={21} /></button><button type="button" aria-label="Settings and customization" onClick={() => setModal('customize')}><Settings size={22} /></button></div>
      </div>
      <div className="ig-profile-scroll">
        <div className="ig-profile-head">
          <span className="ig-profile-avatar"><img src="assets/avatars/m19.jpg" alt="" /></span>
          <div className="ig-profile-stats"><div><strong>{thumbsByTab.posts.length}</strong><span>posts</span></div><div><strong>284</strong><span>followers</span></div><div><strong>319</strong><span>following</span></div></div>
        </div>
        <div className="ig-profile-bio">
          <strong>You</strong>
          <span className="ig-profile-cat">Digital creator (reluctantly)</span>
          <p>just here for the algorithm ✨<br />currently: {custom.hand === 'left' ? 'left' : 'right'} hand, {custom.finish} phone, 0 hours of sleep</p>
          <div className="ig-profile-link"><Link2 size={13} /> note-to-self.doc</div>
        </div>
        <div className="ig-profile-btns">
          <button type="button" onClick={() => pushToast('You look fine. It’s dark.', 'edit')}>Edit profile</button>
          <button type="button" onClick={() => pushToast('Shared to… nobody. It’s 2 AM.', 'share')}>Share profile</button>
          <button type="button" className="ig-profile-plus" aria-label="Add to story" onClick={() => pushToast('You opened the camera roll. All ceiling photos.', 'plus')}><Plus size={16} /></button>
        </div>
        <div className="ig-highlights">
          {highlights.map(([label, img]) => (
            <button type="button" key={label} className="ig-highlight" onClick={() => pushToast(`“${label}” highlight: 3 photos and a screenshot.`, 'sparkles')}>
              <span><img src={`assets/media/${img}.jpg`} alt="" /></span><em>{label}</em>
            </button>
          ))}
        </div>
        <div className="ig-profile-tabs">
          <button type="button" aria-label="Posts" className={ptab === 'posts' ? 'active' : ''} onClick={() => setPtab('posts')}><Grid3x3 size={21} /></button>
          <button type="button" aria-label="Reels" className={ptab === 'reels' ? 'active' : ''} onClick={() => setPtab('reels')}><Clapperboard size={21} /></button>
          <button type="button" aria-label="Tagged" className={ptab === 'tagged' ? 'active' : ''} onClick={() => setPtab('tagged')}><Tag size={21} /></button>
        </div>
        <div className="ig-profile-grid">
          {thumbs.map((src, i) => (
            <button type="button" key={src + i} className="ig-profile-tile" aria-label={`Your ${ptab === 'reels' ? 'reel' : 'post'} ${i + 1}`} onClick={() => pushToast('You’ve already seen your own post. Probably.', 'image')}>
              <img src={src} alt="" loading="lazy" />
              {ptab === 'reels' && <span><Play size={13} fill="#fff" /> {formatCount(1200 + i * 780)}</span>}
              {ptab === 'tagged' && <span className="ig-tile-overlay">Tagged</span>}
              {ptab !== 'tagged' && i < 2 && <em className="ig-pin-badge" aria-label="Pinned"><Pin size={10} fill="currentColor" /></em>}
            </button>
          ))}
        </div>
        {ptab === 'tagged' && <div className="ig-profile-empty"><Tag size={20} /><span>Photos you’re tagged in (mostly memes).</span></div>}
      </div>
    </div>
  );
}

/* ─────────────────────────  IG root  ───────────────────────── */

type IGActiveTab = 'home' | 'search' | 'create' | 'reels' | 'profile';

function IGPostModal({
  itemId,
  onClose,
  onOpenCreator,
  onOpenSheet,
  onOpenWhy,
}: {
  itemId: string;
  onClose: () => void;
  onOpenCreator: (key: string) => void;
  onOpenSheet: (type: 'comments' | 'share' | 'more', itemId: string) => void;
  onOpenWhy: (itemId: string) => void;
}) {
  const item = getItemById(itemId) as PostItem | undefined;
  useEscapeKey(onClose);
  if (!item) return null;
  const author = getAuthor(item);
  return (
    <div className="ig-post-modal" data-no-swipe>
      <div className="ig-post-modal-top">
        <button type="button" onClick={() => { sound.tap(); onClose(); }} aria-label="Back"><ChevronLeft size={25} /></button>
        <div className="ig-post-modal-title"><strong>Post</strong><span>@{author.handle}</span></div>
        <span className="ig-post-modal-spacer" />
      </div>
      <div className="ig-post-modal-scroll">
        <IGPostCard item={item} onOpenSheet={onOpenSheet} onOpenCreator={onOpenCreator} onOpenWhy={onOpenWhy} showLikesLine />
      </div>
    </div>
  );
}

export function InstagramApp() {
  const [tab, setTab] = useState<IGActiveTab>('home');
  const [creatorKey, setCreatorKey] = useState<string | null>(null);
  const [postId, setPostId] = useState<string | null>(null);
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
      pushToast('That account keeps a low profile — no posts to show tonight.', 'user');
      return;
    }
    setCreatorKey(key);
  };

  const openPost = (id: string) => {
    const item = getItemById(id);
    if (!item || item.kind !== 'post') return;
    setPostId(id);
    setPostSheet(null);
  };

  const openReel = (id: string) => {
    jumpToReel('igReels', 'igReels', id);
    setTab('reels');
    setCreatorKey(null);
    setPostId(null);
    setPostSheet(null);
    setPostWhy(null);
  };

  const changeTab = (t: IGActiveTab) => {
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
      { key: 'copy', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('instagram', item.id)); useGame.getState().engage(item.id, 'link'); pushToast(ok ? 'Link copied' : 'Couldn’t copy — clipboard is blocked here', 'link', ok ? 'good' : 'warn'); } },
      { key: 'why', label: 'Why you’re seeing this', sub: 'See what the feed has learned about you — and why this post surfaced.', icon: <Info size={19} />, onClick: () => setPostWhy(item) },
      { key: 'not', label: 'Not interested', icon: <EyeOff size={19} />, onClick: () => { useGame.getState().engage(item.id, 'notInterested'); pushToast('You’ll see fewer posts like this. (For now.)', 'eyeOff'); } },
      { key: 'report', label: 'Report', icon: <Flag size={19} />, danger: true, onClick: () => pushToast('Thanks. We’ll take a look. (Probably.)', 'flag') },
    ];
  };

  return (
    <div className={`ig-app ig-tab-${tab}`}>
      {tab === 'home' && <IGHome onOpenCreator={openCreator} onOpenReel={openReel} />}
      {tab === 'search' && <IGSearch onOpenReel={openReel} onOpenPost={openPost} onOpenCreator={openCreator} />}
      {tab === 'create' && <IGCreate onClose={() => changeTab('home')} />}
      {tab === 'reels' && <IGReelsView onOpenCreator={openCreator} />}
      {tab === 'profile' && <IGProfile onClose={() => changeTab('home')} />}
      {tab !== 'create' && <IGNav tab={tab} onTab={changeTab} dark={tab === 'reels'} />}

      {creatorKey && PEOPLE[creatorKey] && (
        <IGCreatorProfile
          creatorKey={creatorKey}
          onClose={() => { setCreatorKey(null); setPostId(null); setPostSheet(null); }}
          onOpenReel={openReel}
          onOpenPost={openPost}
          onOpenCreator={(k) => { setPostId(null); setPostSheet(null); setCreatorKey(k); }}
        />
      )}
      {postId && (
        <IGPostModal
          itemId={postId}
          onClose={() => { setPostId(null); setPostSheet(null); }}
          onOpenCreator={(k) => { setPostId(null); setPostSheet(null); setPostWhy(null); openCreator(k); }}
          onOpenSheet={(type, itemId) => setPostSheet({ type, itemId })}
          onOpenWhy={(itemId) => { const it = getItemById(itemId) as PostItem | undefined; if (it) setPostWhy(it); }}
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
