import { createPortal } from 'react-dom';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowUp, Bell, Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, Clapperboard, Clock, EyeOff, Flag, Globe, HelpCircle, Home, Image as ImageIcon, Info, Link2, Loader2,
  MapPin, Menu, MessageCircle, MoreHorizontal, Play, Plus, Search, Send, Settings, Share, Smile, Store, ThumbsUp, UserPlus, Users, Video, Volume2, VolumeX, X,
} from 'lucide-react';
import { pendingFor, useGame } from '../../game/store';
import { getAuthor, authorAvatar, authorKey } from '../../game/helpers';
import { formatCount, formatFullCount, formatDuration, START_MIN } from '../../utils/time';
import { PEOPLE, personAvatar, hydrateComment } from '../../game/content/people';
import { getItemById, POOLS } from '../../game/content/config';
import { FB_STORIES } from '../../game/content/facebook';
import { FB_TIMELINES } from '../../game/content/fb-timelines';
import { FB_GROUPS, groupByName } from '../../game/content/fb-groups';
import { storiesFor } from '../../game/social/tonight';
import { ageLabel, isGone, useLive } from '../../game/social/live';
import { unreadIn } from '../shared/Direct';
import { Pic } from '../shared/Pic';
import { FBGroupPage, FBMessenger, FBNotifications, FBPhotoViewer, FBProfile } from './FacebookPages';
import type { InteractionState, PostItem, ReelItem, ToastText } from '../../game/types';
import { ReelVideo } from '../shared/ReelVideo';
import { useReelDeck } from '../shared/useReelDeck';
import { CommentSheet, ShareSheet, MoreSheet, type MoreOption } from '../shared/Sheets';
import { AlgorithmSheet } from '../shared/AlgorithmSheet';
import { ReactionIcon, REACTION_META, type ReactionType, FacebookWordmark, VerifiedBadge } from '../shared/Icons';
import { StoryViewer } from '../shared/StoryViewer';
import { FakeKeyboard } from '../shared/FakeKeyboard';
import { useEscapeKey } from '../shared/useEscape';
import { copyText, shareLink } from '../../utils/clipboard';
import { sound } from '../../utils/sound';

type FBTab = 'home' | 'reels' | 'friends' | 'marketplace' | 'notifications' | 'profile' | 'groups';

/** Where taps on names, groups and photos lead, shared by every post card. */
interface FbNav { person: (key: string) => void; group: (name: string) => void; photo: (media: string[], i: number) => void; reel: (author: string) => void; }
const NavContext = createContext<FbNav>({ person: () => {}, group: () => {}, photo: () => {}, reel: () => {} });

function useFbPrevStatus(color: 'white' | 'black') {
  const prev = useRef<'white' | 'black'>('black');
  useEffect(() => {
    const st = useGame.getState();
    prev.current = st.statusColor;
    st.setStatusColor(color);
    return () => useGame.getState().setStatusColor(prev.current);
  }, [color]);
}

const FB_TABS: Array<{ key: FBTab; label: string; icon: (on: boolean) => ReactNode }> = [
  { key: 'home', label: 'Home', icon: (on) => <Home size={24} fill={on ? 'currentColor' : 'none'} strokeWidth={1.9} /> },
  { key: 'reels', label: 'Reels', icon: () => <Clapperboard size={24} strokeWidth={1.9} /> },
  { key: 'friends', label: 'Friends', icon: (on) => <Users size={24} fill={on ? 'currentColor' : 'none'} strokeWidth={1.9} /> },
  { key: 'marketplace', label: 'Marketplace', icon: () => <Store size={24} strokeWidth={1.9} /> },
  { key: 'notifications', label: 'Notifications', icon: (on) => <Bell size={24} fill={on ? 'currentColor' : 'none'} strokeWidth={1.9} /> },
  { key: 'profile', label: 'Profile', icon: () => <img src="assets/avatars/m19.jpg" alt="" /> },
];

function toast(text: ToastText, icon?: string, tone?: 'default' | 'warn' | 'good') {
  useGame.getState().pushToast(text, icon, tone);
}

/* ─────────────────────────  Reaction picker  ───────────────────────── */

function LikeButton({ item, reaction, onReacted, onOpenPicker, pickerOpen }: { item: PostItem; reaction?: ReactionType; onReacted: () => void; onOpenPicker: () => void; pickerOpen: boolean }) {
  const meta = reaction ? REACTION_META.find((r) => r.type === reaction) : null;
  return (
    <div className="fb-like-wrap">
      {pickerOpen && (
        <div className="fb-reaction-picker" role="menu">
          {REACTION_META.map((r) => (
            <button type="button" key={r.type} className="fb-reaction-option" role="menuitem" onClick={() => { useGame.getState().setReaction(item.id, r.type); onReacted(); }} aria-label={r.label}>
              <ReactionIcon type={r.type} size={30} />
              <span>{r.label}</span>
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        className={`fb-action-btn fb-like-btn ${reaction ? 'reacted' : ''}`}
        style={meta ? { color: meta.color } : undefined}
        onClick={() => { onOpenPicker(); sound.tap(); }}
      >
        {reaction ? <ReactionIcon type={reaction} size={20} /> : <ThumbsUp size={19} strokeWidth={1.9} />}
        <span>{meta ? meta.label : 'Like'}</span>
      </button>
    </div>
  );
}

/* ─────────────────────────  FB post card  ───────────────────────── */

function FBPostCard({
  item,
  onSheet,
}: {
  item: PostItem;
  onSheet: (type: 'comments' | 'share' | 'more', itemId: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const viewItem = useGame((s) => s.viewItem);
  const engage = useGame((s) => s.engage);
  const inter: InteractionState = useGame((s) => s.interactions[item.id]) || {};
  const mine = useGame((s) => s.userComments[item.id]?.length || 0);
  const ownLikes = useGame((s) => (item.author === 'you' ? s.commentLikes[item.id] || 0 : 0));
  const [visible, setVisible] = useState(false);
  const live = useLive(item, visible);
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const nav = useContext(NavContext);
  const openPerson = () => { sound.tap(); nav.person(authorKey(item)); };
  const p = getAuthor(item);
  const [expanded, setExpanded] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [burst, setBurst] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const liked = !!inter.liked;
  const reaction: ReactionType | undefined = inter.reaction || (liked ? 'like' : undefined);
  const reacted = !!reaction || liked;
  const followedKeys = useGame((s) => s.followed);
  const followed = followedKeys.includes(authorKey(item));
  const media = item.media || [];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => { const e = entries[0]; if (!e) return; setVisible(e.isIntersecting); if (e.intersectionRatio >= 0.45) viewItem(item.id, 'facebook', 'home'); },
      { threshold: [0, 0.45] },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [item.id, viewItem]);

  useEffect(() => {
    if (!pickerOpen) return;
    const t = window.setTimeout(() => setPickerOpen(false), 4200);
    return () => window.clearTimeout(t);
  }, [pickerOpen]);

  const featured = useMemo(() => {
    if (!item.featured) return null;
    return hydrateComment(item.featured, 0);
  }, [item]);

  const captionLong = item.caption.length > 270;
  const shownCaption = expanded || !captionLong ? item.caption : item.caption.slice(0, 250).replace(/\s+\S*$/, '') + '…';

  const likeCount = live.likes + ownLikes + (reacted ? 1 : 0);
  const commentCount = live.comments + mine;
  const shareCount = live.shares + (inter.shared ? 1 : 0);

  const doubleLike = () => {
    if (!reacted) {
      useGame.getState().setReaction(item.id, 'like');
      setPickerOpen(false);
    }
    setBurstKey((k) => k + 1);
    setBurst(1);
    window.setTimeout(() => setBurst(0), 850);
  };

  const currentImg = media[0];
  const group = item.group ? groupByName(item.group) : undefined;
  if (isGone(item, elapsed)) return <article className="fb-post fb-post-gone" ref={ref}>This content isn’t available right now</article>;

  return (
    <article className="fb-post" ref={ref}>
      <div className="fb-post-head">
        <div className="fb-post-head-left">
          <button type="button" className={`fb-head-photo ${item.group ? 'in-group' : ''}`} onClick={() => { if (item.group) { sound.tap(); nav.group(item.group); } else openPerson(); }} aria-label={item.group ? `Open ${item.group}` : `Open ${p.name}’s profile`}>
            {item.group && <Pic src={group?.image || 'assets/media/house.jpg'} />}
            <img className="fb-post-avatar" src={authorAvatar(item)} alt="" />
          </button>
          <div className="fb-post-who">
            <div className="fb-who-line">
              <button type="button" onClick={() => { if (item.group) { sound.tap(); nav.group(item.group); } else openPerson(); }}><strong>{item.group || (item.author === 'you' ? 'You' : p.name)}</strong></button>
              {!item.group && p.verified && <VerifiedBadge size={12} />}
              {item.suggested && !item.sponsored && !item.group && <span className="fb-muted-inline">· Suggested for you</span>}
            </div>
            <div className="fb-meta-line">
              {item.group && <><button type="button" className="fb-meta-name" onClick={openPerson}>{p.name}</button><span>·</span></>}
              {item.memory ? (
                <><Clock size={11} /><span>{item.memory}</span><span>·</span><Globe size={11} /></>
              ) : item.sponsored ? (
                <><span>Sponsored</span><span>·</span><Globe size={11} /></>
              ) : (
                <><span>{ageLabel(item, elapsed)}</span><span>·</span><Globe size={11} /></>
              )}
              {item.aiGenerated && (
                <button type="button" className="fb-ai-tag" onClick={() => toast('AI info: the creator labeled this content as AI-generated', 'info')}>AI info</button>
              )}
            </div>
          </div>
        </div>
        <div className="fb-post-head-right">
          {item.suggested && !item.group && (
            <button type="button" className={`fb-follow-link ${followed ? 'on' : ''}`} onClick={() => { engage(item.id, 'followAuthor'); sound.pop(); }}>{followed ? 'Following' : 'Follow'}</button>
          )}
          <button type="button" className="fb-x-btn" onClick={() => { onSheet('more', item.id); sound.tap(); }} aria-label="Post options"><X size={19} /></button>
        </div>
      </div>

      <div className="fb-post-text">
        {item.sponsored && <span className="fb-ad-label">Sponsored · </span>}
        {shownCaption.split('\n').map((line, i) => <span key={i}>{line}{i < shownCaption.split('\n').length - 1 && <br />}</span>)}
        {captionLong && (
          <button type="button" className="fb-see-more" onClick={() => setExpanded((e) => !e)}>{expanded ? ' See less' : ' See more'}</button>
        )}
      </div>

      {item.mediaType === 'link' && item.link && (
        <button type="button" className="fb-linkcard" onClick={() => { engage(item.id, 'ad'); toast({ aside: 'It was mostly ads and a newsletter pop-up.' }); }}>
          <div className="fb-linkcard-img"><img src={item.link.image || currentImg} alt="" /></div>
          <div className="fb-linkcard-body">
            <span className="fb-link-domain">{item.link.domain}</span>
            <strong>{item.link.headline}</strong>
            <p>{item.link.dek}</p>
          </div>
          <div className="fb-linkcard-foot"><span>{item.link.source}</span><ChevronRight size={15} /></div>
        </button>
      )}

      {item.mediaType === 'marketplace' && media[0] && (
        <div className="fb-mp-wrap">
          <div className="fb-mp-img">
            <img src={media[0]} alt="" />
            <span className="fb-mp-price">{item.price}</span>
          </div>
          <div className="fb-mp-info">
            <div><MapPin size={13} /><span>{item.location || 'Cedar Grove · 12 mi away'}</span></div>
            <button type="button" className="fb-mp-btn" onClick={() => { engage(item.id, 'ad'); toast({ text: 'Message sent to seller', aside: '“Is this still available?” Everyone, forever.' }, 'send', 'good'); }}>{item.ctaLabel || 'Message seller'}</button>
          </div>
          <div className="fb-mp-meta">Listed {item.timeLabel} ago · <span>Used, like new</span></div>
        </div>
      )}

      {!item.link && item.mediaType !== 'link' && item.mediaType !== 'marketplace' && media.length > 0 && (
        <div
          className={`fb-media ${media.length > 1 ? `fb-media-grid n${Math.min(5, media.length)}` : 'fb-media-single'} ${item.mediaType === 'reel' ? 'fb-media-reel' : ''}`}
          onDoubleClick={doubleLike}
        >
          {media.length > 1 ? (
            media.slice(0, 5).map((m, i) => (
              <button type="button" key={m + i} className="fb-media-cell" aria-label={`Photo ${i + 1} of ${media.length}`} onClick={() => { sound.tap(); nav.photo(media, i); }}>
                <Pic src={m} />
                {i === 4 && media.length > 5 && <b>+{media.length - 5}</b>}
              </button>
            ))
          ) : (
            <Pic className={item.mediaType === 'reel' ? 'fb-video-anim' : ''} src={currentImg} onClick={() => { if (item.mediaType !== 'reel') nav.photo(media, 0); }} />
          )}
          {item.mediaType === 'reel' && (
            <>
              <button type="button" className="fb-reel-play" aria-label="Play reel" onClick={() => { sound.tap(); nav.reel(authorKey(item)); }}><Play size={26} fill="#fff" color="#fff" /></button>
              <span className="fb-reel-duration">{item.videoBadge || '2:14'}</span>
              <span className="fb-reel-tag"><Clapperboard size={12} /> Reel</span>
            </>
          )}
          {item.sponsored && (
            <button type="button" className="fb-shop-tag" onClick={() => { engage(item.id, 'ad'); toast({ aside: 'It’ll follow you around for a week now.' }); }}><Store size={13} /> {item.ctaLabel || 'Shop now'}</button>
          )}
          {burst === 1 && (
            <div className="fb-thumb-burst" key={burstKey}>
              <ReactionIcon type="like" size={92} />
            </div>
          )}
        </div>
      )}

      {item.sponsored && item.mediaType !== 'marketplace' && (
        <div className="fb-ad-cta">
          <div><strong>{p.name}</strong><span>Sponsored · {item.ctaLabel || 'Learn more'}</span></div>
          <button type="button" onClick={() => { engage(item.id, 'ad'); toast({ aside: 'That click was sold before the page loaded.' }); }}>{item.ctaLabel || 'Learn more'}</button>
        </div>
      )}

      <div className="fb-reaction-summary">
        <div className="fb-reaction-left">
          {reacted && reaction ? (
            <>
              <ReactionIcon type={reaction} size={20} />
              <span>You{likeCount > 1 ? ` and ${formatFullCount(likeCount - 1)} others` : ''}</span>
            </>
          ) : likeCount > 0 ? (
            <>
              <span className="fb-react-cluster">
                <ReactionIcon type="like" size={19} /><ReactionIcon type="love" size={19} /><ReactionIcon type="haha" size={19} />
              </span>
              <span>{formatFullCount(likeCount)}</span>
            </>
          ) : (
            <span className="fb-be-first">Be the first to react</span>
          )}
        </div>
        <div className="fb-reaction-right">
          <button type="button" onClick={() => { onSheet('comments', item.id); sound.tap(); }}>{formatFullCount(commentCount)} {commentCount === 1 ? 'comment' : 'comments'}</button>
          <span>·</span>
          <button type="button" onClick={() => { onSheet('share', item.id); sound.tap(); }}>{formatFullCount(shareCount)} shares</button>
        </div>
      </div>

      <div className="fb-action-bar">
        <LikeButton item={item} reaction={reaction} pickerOpen={pickerOpen} onOpenPicker={() => setPickerOpen((p) => !p)} onReacted={() => setPickerOpen(false)} />
        <button type="button" className="fb-action-btn" onClick={() => { onSheet('comments', item.id); sound.tap(); }}><MessageCircle size={19} strokeWidth={1.9} /><span>Comment</span></button>
        <button type="button" className="fb-action-btn" onClick={() => { onSheet('share', item.id); sound.tap(); }}><Send size={19} strokeWidth={1.9} /><span>Send</span></button>
        <button type="button" className="fb-action-btn" onClick={() => { const already = !!inter.shared; engage(item.id, 'share'); toast(already ? 'You already shared this' : 'Shared to your profile', 'share', 'good'); }}><Share size={19} strokeWidth={1.9} /><span>Share</span></button>
      </div>

      {featured && (
        <div className="fb-featured-comment">
          <img src={featured.avatarUrl} alt="" />
          <div className="fb-featured-bubble">
            <div className="fb-featured-name">{featured.author ? p.name : featured.name} {featured.author && <span>Author</span>}</div>
            <div>{featured.text}</div>
          </div>
          <div className="fb-featured-like"><ThumbsUp size={12} /> {formatFullCount(featured.likes || 0)}</div>
        </div>
      )}
      <div className="fb-comment-meta">
        {item.liveAt !== undefined && item.author !== 'you' && elapsed - item.liveAt < 45
          ? <span className="fb-typing-now"><i /><i /><i /> {2 + (elapsed % 3)} people are typing a comment…</span>
          : commentCount > 0 && <button type="button" onClick={() => { onSheet('comments', item.id); sound.tap(); }}>View more comments</button>}
      </div>
    </article>
  );
}

/* ─────────────────────────  FB feed engine  ───────────────────────── */

// Preserve each feed's scroll offset across tab switches (like the real app).
const FB_FEED_SCROLL: Record<string, number> = {};
const FB_FEED_NIGHT: Record<string, number> = {};

function postOptions(item: PostItem, onWhy: () => void): MoreOption[] {
  const inter = useGame.getState().interactions[item.id] || {};
  return [
    { key: 'save', label: inter.saved ? 'Unsave post' : 'Save post', sub: inter.saved ? undefined : 'Add this to your saved items.', icon: <Bookmark size={19} />, onClick: () => { useGame.getState().engage(item.id, 'save'); toast(inter.saved ? 'Removed from saved' : { text: 'Saved', aside: 'You won’t look at it again.' }, 'bookmark', 'good'); } },
    { key: 'hide', label: 'Hide post', sub: 'See fewer posts like this.', icon: <EyeOff size={19} />, onClick: () => { useGame.getState().engage(item.id, 'notInterested'); toast('Post hidden', 'eyeOff'); } },
    { key: 'why', label: 'Why am I seeing this post?', icon: <Info size={19} />, onClick: onWhy },
    { key: 'link', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('facebook', item.id)); useGame.getState().engage(item.id, 'link'); toast(ok ? 'Link copied' : 'Couldn’t copy link', 'link', ok ? 'good' : 'warn'); } },
    { key: 'report', label: 'Report post', icon: <Flag size={19} />, danger: true, onClick: () => toast('Thanks for letting us know', 'flag') },
  ];
}

/** A plain list of posts (profiles, groups) with its own comment and share sheets. */
function FBPostList({ items }: { items: PostItem[] }) {
  const [sheet, setSheet] = useState<{ type: 'comments' | 'share' | 'more'; item: PostItem } | null>(null);
  const [whyItem, setWhyItem] = useState<PostItem | null>(null);
  return (
    <>
      {items.map((it) => <FBPostCard key={it.id} item={it} onSheet={(type) => setSheet({ type, item: it })} />)}
      {/* Lists sit inside scrolling pages; sheets have to cover the whole app. */}
      {(sheet || whyItem) && createPortal(<>
        {sheet?.type === 'comments' && <CommentSheet item={sheet.item} variant="facebook" theme="light" onClose={() => setSheet(null)} />}
        {sheet?.type === 'share' && <ShareSheet item={sheet.item} variant="facebook" theme="light" onClose={() => setSheet(null)} onWhy={() => setWhyItem(sheet.item)} />}
        {sheet?.type === 'more' && <MoreSheet title="Post options" options={postOptions(sheet.item, () => setWhyItem(sheet.item))} theme="light" variant="facebook" onClose={() => setSheet(null)} />}
        {whyItem && <AlgorithmSheet item={whyItem} variant="facebook" theme="light" onClose={() => setWhyItem(null)} />}
      </>, document.querySelector('.fb-app')!)}
    </>
  );
}

function FBFeed({
  feedKey,
  poolId,
  initial,
  header,
  emptyHint,
}: {
  feedKey: string;
  poolId: string;
  initial: number;
  header?: ReactNode;
  emptyHint?: string;
}) {
  const ids = useGame((s) => s.feeds[feedKey]?.ids) ?? [];
  const nightId = useGame((s) => s.nightId);
  const ensureFeed = useGame((s) => s.ensureFeed);
  const loadMore = useGame((s) => s.loadMore);
  const [sheet, setSheet] = useState<{ type: 'comments' | 'share' | 'more'; itemId: string } | null>(null);
  const [whyItem, setWhyItem] = useState<PostItem | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastLoad = useRef(0);

  useEffect(() => {
    ensureFeed(feedKey, poolId, initial);
  }, [feedKey, poolId, initial, ensureFeed]);

  // New night = top of the feed again; tab switches within a night keep their offset.
  useEffect(() => {
    if (FB_FEED_NIGHT[feedKey] !== nightId) {
      FB_FEED_NIGHT[feedKey] = nightId;
      FB_FEED_SCROLL[feedKey] = 0;
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    }
  }, [nightId, feedKey]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && FB_FEED_SCROLL[feedKey]) el.scrollTop = FB_FEED_SCROLL[feedKey];
  }, [feedKey]);

  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const showNew = useGame((s) => s.showNew);
  const waiting = pendingFor(feedKey, ids, elapsed).length;
  const items = ids.map((id) => getItemById(id)).filter(Boolean) as PostItem[];
  const sheetItem = sheet ? (getItemById(sheet.itemId) as PostItem | undefined) : null;

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    FB_FEED_SCROLL[feedKey] = el.scrollTop;
    const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (remaining < el.clientHeight * 1.0) {
      const now = performance.now();
      if (now - lastLoad.current > 300) {
        lastLoad.current = now;
        loadMore(feedKey, poolId);
      }
    }
  };

  const moreOptions = (item: PostItem) => postOptions(item, () => setWhyItem(item));

  return (
    <>
    {waiting > 0 && <button type="button" className="new-posts-pill fb-pill" onClick={() => { sound.tap(); showNew(feedKey); if (scrollRef.current) scrollRef.current.scrollTop = 0; }}><ArrowUp size={14} strokeWidth={2.8} /> New posts</button>}
    <div className="fb-content-scroll" onScroll={onScroll} ref={scrollRef}>
      {header}
      {items.length === 0 && (
        <div className="fb-feed-loading"><Loader2 size={20} className="spin" /><span>{emptyHint || 'Loading feed…'}</span></div>
      )}
      {items.map((item) => (
        <FBPostCard key={item.id} item={item} onSheet={(type, itemId) => setSheet({ type, itemId })} />
      ))}
      <div className="fb-feed-loading"><Loader2 size={18} className="spin" /></div>
    </div>
      {sheet && sheetItem && sheet.type === 'comments' && <CommentSheet item={sheetItem} variant="facebook" theme="light" onClose={() => setSheet(null)} />}
      {sheet && sheetItem && sheet.type === 'share' && <ShareSheet item={sheetItem} variant="facebook" theme="light" onClose={() => setSheet(null)} onWhy={() => setWhyItem(sheetItem)} />}
      {sheet && sheetItem && sheet.type === 'more' && <MoreSheet title="Post options" options={moreOptions(sheetItem)} theme="light" variant="facebook" onClose={() => setSheet(null)} />}
      {whyItem && <AlgorithmSheet item={whyItem} variant="facebook" theme="light" onClose={() => setWhyItem(null)} />}
    </>
  );
}

/* ─────────────────────────  FB Home  ───────────────────────── */

function FBHomeHeader({ onCreate, onOpenStory }: { onCreate: () => void; onOpenStory: (i: number) => void }) {
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const stories = storiesFor('facebook', FB_STORIES, elapsed);
  const bubbles = stories.map((s, i) => ({ s, i })).filter(({ s }, n) => stories.findIndex((y) => y.by === s.by) === n);
  return (
    <>
      <div className="fb-composer">
        <img src="assets/avatars/m19.jpg" alt="" />
        <button type="button" className="fb-composer-input" onClick={onCreate}>What’s on your mind?</button>
        <div className="fb-composer-icons">
          <button type="button" onClick={onCreate} aria-label="Photo"><ImageIcon size={21} color="#45BD62" /></button>
          <button type="button" onClick={onCreate} aria-label="Video"><Video size={21} color="#F3425F" /></button>
        </div>
      </div>
      <div className="fb-stories">
        <button type="button" className="fb-story-card fb-story-create" onClick={onCreate}>
          <img src="assets/avatars/m19.jpg" alt="" />
          <div className="fb-story-create-shade" />
          <span className="fb-story-avatar"><img src="assets/avatars/m19.jpg" alt="" /><i><Plus size={13} color="#fff" strokeWidth={3} /></i></span>
          <em>Create story</em>
        </button>
        {bubbles.map(({ s, i }) => {
          const p = PEOPLE[s.by];
          return (
            <button type="button" className="fb-story-card" key={s.id} onClick={() => onOpenStory(i)}>
              <Pic src={s.media} />
              <div className="fb-story-card-shade" />
              <span className="fb-story-ring"><img src={personAvatar(p)} alt="" /></span>
              <em>{p.name.split(' ')[0]}</em>
            </button>
          );
        })}
      </div>
    </>
  );
}

function FBHome({ onCreate }: { onCreate: () => void }) {
  const [storyIndex, setStoryIndex] = useState<number | null>(null);
  return (
    <>
      <FBFeed
        feedKey="fbHome"
        poolId="fbHome"
        initial={4}
        header={<FBHomeHeader onCreate={onCreate} onOpenStory={(i) => setStoryIndex(i)} />}
      />
      {storyIndex !== null && <StoryViewer app="facebook" startIndex={storyIndex} onClose={() => setStoryIndex(null)} />}
    </>
  );
}

/* ─────────────────────────  Friends / Groups / Marketplace  ───────────────────────── */

function FBFriendsTab() {
  const [reqs, setReqs] = useState([
    { key: 'w55', name: 'Megan Hall', mutual: '12 mutual friends', img: 'assets/avatars/w55.jpg' },
    { key: 'm17', name: 'Jason Pike', mutual: '4 mutual friends', img: 'assets/avatars/m17.jpg' },
  ]);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const header = (
    <>
      <div className="fb-section-card">
        <div className="fb-section-title"><strong>Friend requests</strong>{reqs.length > 0 && <b className="fb-req-count">{reqs.length}</b>}</div>
        {reqs.map((r) => (
          <div className="fb-request-row" key={r.key}>
            <img src={r.img} alt="" />
            <div><strong>{r.name}</strong><span>{r.mutual}</span><div className="fb-req-btns"><button type="button" className="fb-btn-primary" onClick={() => { setReqs((x) => x.filter((y) => y.key !== r.key)); toast(`You and ${r.name.split(' ')[0]} are now friends.`, 'userCheck', 'good'); }}>Confirm</button><button type="button" className="fb-btn-gray" onClick={() => setReqs((x) => x.filter((y) => y.key !== r.key))}>Delete</button></div></div>
          </div>
        ))}
        {reqs.length === 0 && <div className="fb-empty-note">No new requests</div>}
      </div>
      <div className="fb-section-card">
        <div className="fb-section-title"><strong>People you may know</strong></div>
        <div className="fb-pymk-row">
          {['w50', 'm60', 'w9', 'm88', 'w85', 'm6'].map((img, i) => (
            <div className="fb-pymk-card" key={img}>
              <img src={`assets/avatars/${img}.jpg`} alt="" />
              <strong>{['Dana R.', 'Chris P.', 'Lily M.', 'Sam K.', 'Nora T.', 'Ben W.'][i]}</strong>
              <span>{2 + i} mutual friends</span>
              <button type="button" className={added[img] ? 'fb-btn-gray' : 'fb-btn-primary'} onClick={() => { setAdded((a) => ({ ...a, [img]: !a[img] })); if (!added[img]) toast(`Friend request sent to ${['Dana', 'Chris', 'Lily', 'Sam', 'Nora', 'Ben'][i]}.`, 'userPlus', 'good'); }}>{added[img] ? 'Requested' : 'Add friend'}</button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
  return <FBFeed feedKey="fbFriends" poolId="fbFriends" initial={3} header={header} />;
}

function FBGroupsTab({ joined, onJoin }: { joined: Record<string, boolean>; onJoin: (name: string) => void }) {
  const nav = useContext(NavContext);
  const header = (
    <div className="fb-groups-strip-wrap">
      <div className="fb-section-title fb-groups-title"><strong>Your groups</strong></div>
      <div className="fb-groups-strip">
        {FB_GROUPS.map((g) => (
          <div className="fb-group-card" key={g.name}>
            <button type="button" className="fb-group-open" onClick={() => { sound.tap(); nav.group(g.name); }}><Pic src={g.image} /><strong>{g.name}</strong></button>
            <span>{g.members} members</span>
            <button type="button" className={joined[g.name] ? 'fb-btn-gray' : 'fb-btn-primary'} onClick={() => { if (joined[g.name]) nav.group(g.name); else onJoin(g.name); }}>{joined[g.name] ? 'Visit' : 'Join group'}</button>
          </div>
        ))}
      </div>
    </div>
  );
  return <FBFeed feedKey="fbGroups" poolId="fbGroups" initial={3} header={header} />;
}

const LISTINGS = [
  { img: 'ai_fbr-peloton', price: '$900', title: '2019 Peloton — barely used', place: 'Cedar Grove · 12 mi', note: 'No lowballers. I know what I have.' },
  { img: 'ai_igp-theo-desk_2', price: '$40', title: 'Standing desk (IKEA tabletop + rage)', place: 'Oak St · 2 mi', note: 'Cable situation not included.' },
  { img: 'ai_igp-hannah-home_2', price: 'Free', title: 'Sourdough starter — “Brenda Jr.”', place: 'Maple Ave · 3 mi', note: 'Must feed daily. She bites.' },
  { img: 'ai_igp-nina-400sqft_1', price: '$120', title: 'IKEA couch — moving out Sunday', place: 'Cedar Grove · 6 mi', note: 'Some cat scratches. Adds character.' },
  { img: 'ai_igp-zoe-vantour_5', price: 'Free', title: 'Kayak with a small leak', place: 'Lake Norman · 18 mi', note: 'Bring a friend and a truck.' },
  { img: 'ai_igp-rae-books_1', price: '$15', title: 'Book lot — “self help” (unread)', place: 'Elm St · 4 mi', note: 'Includes 7 copies of Atomic Habits.' },
  { img: 'ai_igp-cass-fridge_2', price: '$25', title: 'Everything in my fridge (moving)', place: 'Cedar Grove · 7 mi', note: 'Includes half a jar of pickles.' },
  { img: 'ai_tt-zara', price: '$60', title: 'Zara sale haul — 7 of 9 items', place: 'Downtown · 9 mi', note: 'Keeping 2. Selling the rest.' },
];
const MP_FILTERS = [['all', 'All'], ['free', 'Free'], ['under100', 'Under $100'], ['local', 'Local pickup']] as const;

function listingPrice(price: string): number {
  if (/^free$/i.test(price.trim())) return 0;
  const n = parseFloat(price.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : Infinity;
}

/** Pure filter helper so the price math is unit-tested. */
export function filterListings(filter: string, listings = LISTINGS) {
  return listings.filter((l) => {
    const amount = listingPrice(l.price);
    if (filter === 'free') return amount === 0;
    if (filter === 'under100') return amount < 100;
    if (filter === 'local') return l.place.includes('Cedar Grove');
    return true;
  });
}

/** Trevor sells most of what is for sale in Cedar Grove. */
const SELLERS: Record<string, string> = { 'ai_fbr-peloton': 'trevor', 'ai_igp-zoe-vantour_5': 'trevor', 'ai_igp-hannah-home_2': 'brenda' };

function FBListing({ listing, saved, onSave, onClose, onChat }: { listing: (typeof LISTINGS)[number]; saved: boolean; onSave: () => void; onClose: () => void; onChat: (person: string, text: string) => void }) {
  useEscapeKey(onClose);
  const nav = useContext(NavContext);
  const seller = SELLERS[listing.img] || ['patty', 'mike', 'crystal', 'tina'][listing.title.length % 4];
  const [text, setText] = useState('Hi, is this still available?');
  return (
    <div className="fb-overlay fb-listing-page" data-no-swipe>
      <div className="fb-overlay-top"><button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={25} /></button><strong>Listing</strong><button type="button" aria-label={saved ? 'Unsave' : 'Save'} onClick={onSave}><Bookmark size={21} fill={saved ? '#1877f2' : 'none'} color={saved ? '#1877f2' : 'currentColor'} /></button></div>
      <div className="fb-page-scroll">
        <img className="fb-listing-hero" src={`assets/media/${listing.img}.jpg`} alt="" />
        <div className="fb-section-card">
          <h2>{listing.title}</h2><b className="price">{listing.price}</b><span className="fb-page-count">Listed {1 + (listing.title.length % 6)} days ago in {listing.place.split(' · ')[0]}</span>
          <div className="fb-send-seller"><strong><MessageCircle size={15} /> Send seller a message</strong><div><input value={text} aria-label="Message to seller" onChange={(e) => setText(e.target.value)} /><button type="button" className="fb-btn-primary" disabled={!text.trim()} onClick={() => onChat(seller, text)}>Send</button></div></div>
        </div>
        <div className="fb-section-card"><div className="fb-section-title"><strong>Description</strong></div><p className="fb-about-text">{listing.note}</p><div className="fb-intro-row"><MapPin size={18} color="#8a8d93" /><span>{listing.place}</span></div></div>
        <button type="button" className="fb-section-card fb-intro-row" onClick={() => nav.person(seller)}><img src={personAvatar(PEOPLE[seller])} alt="" /><span><b>{PEOPLE[seller].name}</b><br />Joined Facebook in 2009</span></button>
      </div>
    </div>
  );
}

function FBMarketplaceTab({ onChat }: { onChat: (person: string, text: string) => void }) {
  const [open, setOpen] = useState<(typeof LISTINGS)[number] | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const items = filterListings(filter);
  return (
    <div className="fb-mp-page">
      <div className="fb-mp-top">
        <h2>Marketplace</h2>
      </div>
      <div className="fb-mp-filters">{MP_FILTERS.map(([k, l]) => <button type="button" key={k} className={filter === k ? 'active' : ''} onClick={() => setFilter(k)}>{l}</button>)}</div>
      <div className="fb-mp-banner"><Store size={16} /><span>Free local pickup this week · <b>Cedar Grove</b></span><ChevronDown size={15} /></div>
      <div className="fb-mp-grid">
        {items.map((l) => (
          <div
            className="fb-listing"
            key={l.title}
            role="button"
            tabIndex={0}
            onClick={() => { sound.tap(); setOpen(l); }}
            onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(l); } }}
          >
            <span className="fb-listing-img">
              <img src={`assets/media/${l.img}.jpg`} alt="" loading="lazy" />
              <button
                type="button"
                className={`fb-listing-save ${saved[l.title] ? 'saved' : ''}`}
                aria-label={saved[l.title] ? `Remove ${l.title} from saved` : `Save ${l.title}`}
                aria-pressed={!!saved[l.title]}
                onClick={(e) => { e.stopPropagation(); setSaved((s) => ({ ...s, [l.title]: !s[l.title] })); sound.pop(); }}
              >
                <Bookmark size={17} fill={saved[l.title] ? '#1877F2' : 'rgba(0,0,0,.55)'} color="#fff" />
              </button>
            </span>
            <strong className="fb-listing-price">{l.price}</strong>
            <span className="fb-listing-title">{l.title}</span>
            <span className="fb-listing-place">{l.place}</span>
            <span className="fb-listing-note">{l.note}</span>
          </div>
        ))}
      </div>
      {open && <FBListing listing={open} saved={!!saved[open.title]} onSave={() => setSaved((m) => ({ ...m, [open.title]: !m[open.title] }))} onClose={() => setOpen(null)} onChat={onChat} />}
    </div>
  );
}

/* ─────────────────────────  FB overlays: search, messenger, menu, composer  ───────────────────────── */

function FBSearchOverlay({ onClose, onOpenPost }: { onClose: () => void; onOpenPost: (postId: string) => void }) {
  useFbPrevStatus('black');
  useEscapeKey(onClose);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(true);
  const recent = ['Oak Street Neighborhood Watch', 'rent increase', 'potluck casserole', 'Peloton $900', 'weather tonight'];
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return fbAllPosts().filter((p) => p.caption.toLowerCase().includes(q) || p.tags.some((t) => t.includes(q)) || getAuthor(p).name.toLowerCase().includes(q) || (p.group || '').toLowerCase().includes(q)).slice(0, 8);
  }, [query]);
  const nav = useContext(NavContext);
  const q = query.trim().toLowerCase();
  const people = q ? Object.keys(FB_TIMELINES).filter((k) => PEOPLE[k].name.toLowerCase().includes(q)).slice(0, 4) : [];
  const groups = q ? FB_GROUPS.filter((g) => g.name.toLowerCase().includes(q)).slice(0, 3) : [];
  return (
    <div className="fb-overlay fb-search-overlay" data-no-swipe>
      <div className="fb-overlay-top">
        <button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={25} /></button>
        <div className="fb-search-field">
          <Search size={16} />
          <input
            autoFocus
            value={query}
            inputMode="none"
            placeholder="Search Facebook"
            aria-label="Search Facebook"
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => { if (e.key === 'Escape') { setFocused(false); (e.target as HTMLInputElement).blur(); } }}
          />
          {query && <button type="button" aria-label="Clear search" onPointerDown={(e) => e.preventDefault()} onClick={() => setQuery('')}><X size={15} /></button>}
        </div>
      </div>
      <div className="fb-search-body">
        {!query.trim() ? (
          <>
            <div className="fb-panel-heading">Recent searches</div>
            {recent.map((r) => (
              <button type="button" className="fb-recent-row" key={r} onClick={() => { setQuery(r); setFocused(false); }}><Clock size={16} /><span>{r}</span><X size={15} /></button>
            ))}
            <div className="fb-panel-heading">You might also like</div>
            <div className="fb-search-sugg"><span>Groups</span><button type="button" onClick={() => setQuery('group')}>Groups for you</button><span>Marketplace</span><button type="button" onClick={() => setQuery('free')}>Free stuff near you</button><span>People</span><button type="button" onClick={() => setQuery('mike')}>People named Mike</button></div>
          </>
        ) : results.length || people.length || groups.length ? (
          <>
            {people.map((k) => <button type="button" className="fb-search-person" key={k} onClick={() => { useGame.getState().registerSearch(); nav.person(k); }}><img src={personAvatar(PEOPLE[k])} alt="" /><div><strong>{PEOPLE[k].name}</strong><span>{FB_TIMELINES[k].intro.find((l) => l.startsWith('Lives')) || FB_TIMELINES[k].intro[0]}</span></div></button>)}
            {groups.map((g) => <button type="button" className="fb-search-person" key={g.name} onClick={() => { useGame.getState().registerSearch(); nav.group(g.name); }}><span className="sq"><Pic src={g.image} /></span><div><strong>{g.name}</strong><span>{g.privacy} · {g.members} members</span></div></button>)}
            <div className="fb-panel-heading">Posts</div>
            {results.map((p) => (
              <button type="button" className="fb-search-result" key={p.id} onClick={() => { useGame.getState().registerSearch(); onOpenPost(p.id); }}>
                <img src={authorAvatar(p)} alt="" />
                <div><strong>{getAuthor(p).name}</strong><span>{p.caption.slice(0, 72)}…</span><em>{p.group || 'Public post'} · {p.timeLabel}</em></div>
                {p.media?.[0] && <img className="fb-search-res-thumb" src={p.media[0]} alt="" />}
              </button>
            ))}
          </>
        ) : (
          <div className="fb-search-empty"><Search size={26} /><strong>No results for “{query.trim()}”</strong><span>Check the spelling or try another word.</span></div>
        )}
      </div>
      {focused && (
        <div className="fb-search-kb">
          <FakeKeyboard theme="light" value={query} onChange={setQuery} onSubmit={() => { setFocused(false); }} returnLabel="search" suggestions={['rent', 'free', 'recipe']} />
        </div>
      )}
    </div>
  );
}

function FBMenuOverlay({ onClose, onNavigate, onCustomize }: { onClose: () => void; onNavigate: (tab: FBTab) => void; onCustomize: () => void }) {
  useFbPrevStatus('black');
  useEscapeKey(onClose);
  const custom = useGame((s) => s.custom);
  const timeMin = useGame((s) => s.timeMin);
  const saved = useGame((s) => Object.values(s.interactions).filter((i) => i.saved).length);
  const rows: Array<{ label: string; sub?: string; icon: ReactNode; onClick: () => void; color?: string }> = [
    { label: 'Your profile', icon: <img src="assets/avatars/m19.jpg" alt="" />, onClick: () => { onClose(); onNavigate('profile'); } },
    { label: 'Friends', icon: <Users size={21} color="#1877F2" />, onClick: () => { onClose(); onNavigate('friends'); } },
    { label: 'Groups', icon: <Users size={21} color="#1877F2" />, onClick: () => { onClose(); onNavigate('groups'); } },
    { label: 'Marketplace', icon: <Store size={21} color="#45BD62" />, onClick: () => { onClose(); onNavigate('marketplace'); } },
    { label: 'Reels', icon: <Clapperboard size={21} color="#F3425F" />, onClick: () => { onClose(); onNavigate('reels'); } },
    { label: 'Memories', icon: <Clock size={21} color="#9360F7" />, onClick: () => toast({ text: 'No memories today', aside: 'Five years ago tonight you were asleep.' }, 'clock') },
    { label: 'Saved', icon: <Bookmark size={21} color="#9360F7" />, sub: `${saved} item${saved === 1 ? '' : 's'}`, onClick: () => toast(saved ? `${saved} saved item${saved === 1 ? '' : 's'}` : 'Nothing saved yet', 'bookmark') },
    { label: 'Settings & privacy', icon: <Settings size={21} color="#65676B" />, onClick: () => useGame.getState().openApp('settings') },
    { label: 'Customize hand & phone', icon: <Smile size={21} color="#F7B125" />, sub: `${custom.hand === 'left' ? 'Left' : 'Right'} hand · ${custom.finish.charAt(0).toUpperCase() + custom.finish.slice(1)} finish`, onClick: onCustomize },
  ];
  return (
    <div className="fb-overlay fb-menu-overlay" data-no-swipe>
      <div className="fb-overlay-top"><button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={25} /></button><strong>Menu</strong><span /></div>
      <div className="fb-menu-scroll">
        <button type="button" className="fb-menu-profile" onClick={() => { onClose(); onNavigate('profile'); }}><img src="assets/avatars/m19.jpg" alt="" /><div><strong>You</strong><span>See your profile</span></div><ChevronRight size={18} /></button>
        <div className="fb-menu-time"><Clock size={15} /><span>Your time on Facebook today: {formatDuration(74 + Math.max(0, timeMin - START_MIN) * 3)}</span></div>
        {rows.map((r) => (
          <button type="button" className="fb-menu-row" key={r.label} onClick={r.onClick}>
            <span className="fb-menu-icon">{r.icon}</span>
            <div><strong>{r.label}</strong>{r.sub && <span>{r.sub}</span>}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

const FB_ROLL = ['cat2.jpg', 'pizza.jpg', 'city_night.jpg', 'dog.jpg', 'coffee.jpg'];

function FBComposer({ onClose }: { onClose: () => void }) {
  const addMyPost = useGame((s) => s.addMyPost);
  const [photo, setPhoto] = useState<number | null>(null);
  useFbPrevStatus('black');
  useEscapeKey(onClose);
  const [text, setText] = useState('');
  const [audience, setAudience] = useState('Friends');
  const canPost = text.trim().length > 0 || photo !== null;
  return (
    <div className="fb-overlay fb-composer-overlay" data-no-swipe>
      <div className="fb-overlay-top"><button type="button" onClick={onClose} aria-label="Close composer"><X size={24} /></button><strong>Create post</strong><button type="button" disabled={!canPost} className={`fb-post-btn ${canPost ? 'ready' : ''}`} onClick={() => { if (!canPost) return; addMyPost('facebook', text.trim(), photo === null ? undefined : `assets/media/${FB_ROLL[photo]}`); FB_FEED_SCROLL.fbHome = 0; onClose(); toast({ text: 'Your post is now live', aside: 'Somebody’s uncle is already typing.' }, 'check', 'good'); }}>Post</button></div>
      <div className="fb-composer-body">
        <div className="fb-composer-who"><img src="assets/avatars/m19.jpg" alt="" /><div><strong>You</strong><button type="button" onClick={() => setAudience((a) => (a === 'Friends' ? 'Public' : 'Friends'))}><Globe size={11} /> {audience} <ChevronDown size={11} /></button></div></div>
        <textarea
          className="fb-composer-text"
          placeholder="What’s on your mind?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') (e.target as HTMLTextAreaElement).blur(); }}
          rows={5}
          aria-label="Post text"
        />
        {photo !== null && <div className="fb-composer-photo"><img src={`assets/media/${FB_ROLL[photo]}`} alt="" /><button type="button" aria-label="Remove photo" onClick={() => setPhoto(null)}><X size={16} /></button></div>}
        <div className="fb-composer-add"><span>Add to your post</span><div><button type="button" aria-label="Add photo" onClick={() => { sound.tap(); setPhoto((n) => (n === null ? 0 : (n + 1) % FB_ROLL.length)); }}><ImageIcon size={20} color="#45BD62" /></button><button type="button" aria-label="Add feeling" onClick={() => setText((t) => `${t}${t ? ' ' : ''}😴`)}><Smile size={20} color="#F7B125" /></button></div></div>
      </div>
    </div>
  );
}

function fbAllPosts(): PostItem[] {
  return (POOLS.fbHome as PostItem[]) || [];
}

/* ─────────────────────────  FB Reels  ───────────────────────── */

const EMPTY_REEL: ReelItem = { kind: 'reel', id: 'none', creator: 'linda', caption: '', sound: '', likes: 0, commentsCount: 0, saves: 0, shares: 0, media: '', tags: [], valence: {}, comments: [] };

function FBReelsView({ onExit }: { onExit: () => void }) {
  const deck = useReelDeck('fbReels', 'fbReels', 'facebook', 'reels');
  const [sheet, setSheet] = useState<null | 'comments' | 'share' | 'more'>(null);
  const [moreOptions, setMoreOptions] = useState<MoreOption[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [whyItem, setWhyItem] = useState<ReelItem | null>(null);
  const interactions = useGame((s) => s.interactions);
  const followedKeys = useGame((s) => s.followed);
  const userComments = useGame((s) => s.userComments);
  const engage = useGame((s) => s.engage);
  const item = deck.item;
  const nav = useContext(NavContext);
  const live = useLive(item || EMPTY_REEL, !!item && !deck.paused);
  const soundOn = useGame((s) => s.soundOn);
  const toggleSound = useGame((s) => s.toggleSound);

  const openMore = () => {
    if (!item) return;
    const cur = item;
    const inter = useGame.getState().interactions[cur.id] || {};
    setMoreOptions([
      { key: 'save', label: inter.saved ? 'Unsave reel' : 'Save reel', icon: <Bookmark size={19} />, onClick: () => { engage(cur.id, 'save'); toast(inter.saved ? 'Removed from saved' : 'Saved', 'bookmark', 'good'); } },
      { key: 'copy', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('facebook', cur.id)); engage(cur.id, 'link'); toast(ok ? 'Link copied' : 'Couldn’t copy link', 'link', ok ? 'good' : 'warn'); } },
      { key: 'why', label: 'Why am I seeing this?', icon: <Info size={19} />, onClick: () => setWhyItem(cur) },
      { key: 'not', label: 'Not interested', icon: <EyeOff size={19} />, onClick: () => { engage(cur.id, 'notInterested'); toast('You’ll see fewer reels like this', 'eyeOff'); } },
      { key: 'report', label: 'Report reel', icon: <Flag size={19} />, danger: true, onClick: () => toast('Thanks for letting us know', 'flag') },
    ]);
    setSheet('more');
  };

  if (!item) {
    return <div className="fb-reels-view"><div className="fb-reels-loading"><Loader2 size={24} className="spin" /><span>Loading Reels…</span></div></div>;
  }

  const inter = interactions[item.id] || {};
  const p = getAuthor(item);
  const authorImg = authorAvatar(item);
  const liked = !!inter.liked;
  const followed = followedKeys.includes(authorKey(item));
  const paused = deck.paused;
  const duration = item.duration || 12;
  const captionLong = item.caption.length > 90;
  const commentCount = live.comments + (userComments[item.id]?.length || 0);
  const shares = live.shares + (inter.shared ? 1 : 0);

  return (
    <div className="fb-reels-view">
      <div className={`reel-deck fb-deck ${deck.dragging ? 'is-dragging' : ''}`} {...deck.deckProps}>
        <div className="reel-track" style={deck.trackStyle}>
          {[deck.slots.prev, deck.slots.center, deck.slots.next].map((slot, i) =>
            slot ? (
              <div className="reel-slot" key={slot.id}>
                <ReelVideo item={slot} paused={i !== 1 || paused} />
              </div>
            ) : (
              <div className="reel-slot reel-slot-empty" key={`empty-${i}`}><div className="fb-empty-video"><FacebookWordmark height={26} color="rgba(255,255,255,.22)" /></div></div>
            ),
          )}
        </div>
        <div className="reel-tap-layer" onClick={(e) => deck.onTap(e)} aria-label="Reel" />
        {deck.bursts.map((b) => (
          <div className="heart-burst" key={b.id} style={{ left: b.x, top: b.y, ['--rot' as never]: `${b.rot}deg` }}>
            <ThumbsUp size={86} fill="#1877F2" color="#1877F2" />
            <span /><span /><span />
          </div>
        ))}
        {paused && (
          <div className="reel-paused-indicator">
            <Play size={46} fill="#fff" color="#fff" />
          </div>
        )}

        <div className="fb-reels-head">
          <button type="button" className="fb-reels-back" onClick={onExit} aria-label="Back"><ChevronLeft size={27} /></button>
          <span className="fb-reels-title">Reels</span>
          <div className="fb-reels-head-icons">
            <button type="button" aria-label={soundOn ? 'Mute' : 'Unmute'} onClick={() => toggleSound()}>{soundOn ? <Volume2 size={22} /> : <VolumeX size={22} />}</button>
          </div>
        </div>

        <div className="fb-rail">
          <button type="button" className={`fb-rail-btn ${liked ? 'liked' : ''}`} onClick={() => engage(item.id, 'like')} aria-label="Like">
            <span className="fb-rail-circle"><ThumbsUp size={23} fill={liked ? '#fff' : 'none'} color="#fff" strokeWidth={2} /></span>
            <span>{formatCount(live.likes + (liked ? 1 : 0))}</span>
          </button>
          <button type="button" className="fb-rail-btn" onClick={() => { setSheet('comments'); sound.tap(); }} aria-label="Comment">
            <span className="fb-rail-circle"><MessageCircle size={22} color="#fff" fill="#fff" strokeWidth={1.6} /></span>
            <span>{formatCount(commentCount)}</span>
          </button>
          <button type="button" className="fb-rail-btn" onClick={() => { setSheet('share'); sound.tap(); }} aria-label="Send">
            <span className="fb-rail-circle"><Send size={22} color="#fff" strokeWidth={2} /></span>
            <span>{formatCount(shares)}</span>
          </button>
          <button type="button" className="fb-rail-btn" onClick={() => { engage(item.id, 'share'); toast('Shared to your profile', 'share', 'good'); }} aria-label="Share">
            <span className="fb-rail-circle"><Share size={22} color="#fff" strokeWidth={2} /></span>
            <span>Share</span>
          </button>
          <button type="button" className="fb-rail-btn" onClick={openMore} aria-label="More">
            <span className="fb-rail-circle"><MoreHorizontal size={24} color="#fff" /></span>
          </button>
          <button type="button" className={`fb-audio-disc ${paused ? 'paused' : ''}`} onClick={() => toast(`♫ ${item.sound}`, 'music')} aria-label="Audio">
            <Pic src={item.media} />
          </button>
        </div>

        <div className="fb-reel-meta">
          <div className="fb-reel-user">
            <button type="button" className="fb-reel-who" onClick={() => { sound.tap(); nav.person(authorKey(item)); }}><img src={authorImg} alt="" /><strong>{p.name}</strong></button>
            <button type="button" className={`fb-reel-follow ${followed ? 'on' : ''}`} onClick={() => { engage(item.id, 'follow'); toast(followed ? `Unfollowed ${p.name}` : `Following ${p.name}`, 'userCheck', 'good'); }}>{followed ? 'Following' : 'Follow'}</button>
          </div>
          <p className={`fb-reel-caption ${expandedId === item.id ? 'expanded' : ''}`}>
            {expandedId === item.id || !captionLong ? item.caption : item.caption.slice(0, 86) + '…'}
            {captionLong && <button type="button" onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}>{expandedId === item.id ? ' See less' : ' See more'}</button>}
          </p>
          <div className="fb-reel-audio"><span><Pic src={item.media} /></span><em>{item.sound}</em></div>
        </div>

        <div className="fb-reels-progress"><span key={item.id} className={paused ? 'paused' : ''} style={{ animationDuration: `${duration}s` }} /></div>
      </div>

      {sheet === 'comments' && <CommentSheet item={item} variant="facebook" theme="dark" onClose={() => setSheet(null)} />}
      {sheet === 'share' && <ShareSheet item={item} variant="facebook" theme="dark" onClose={() => setSheet(null)} onWhy={() => setWhyItem(item)} />}
      {sheet === 'more' && <MoreSheet title="Reel options" options={moreOptions} theme="dark" variant="facebook" onClose={() => setSheet(null)} />}
      {whyItem && <AlgorithmSheet item={whyItem} variant="facebook" theme="dark" onClose={() => setWhyItem(null)} />}
    </div>
  );
}

/* ─────────────────────────  FB post modal (from Search / creator links)  ───────────────────────── */

function FBPostModal({ itemId, onClose }: { itemId: string; onClose: () => void }) {
  useFbPrevStatus('black');
  useEscapeKey(onClose);
  const item = getItemById(itemId) as PostItem | undefined;
  const [sheet, setSheet] = useState<{ type: 'comments' | 'share' | 'more'; itemId: string } | null>(null);
  const [whyItem, setWhyItem] = useState<PostItem | null>(null);
  if (!item) return null;
  const buildMore = () => postOptions(item, () => setWhyItem(item));
  return (
    <div className="fb-overlay fb-post-modal" data-no-swipe>
      <div className="fb-overlay-top">
        <button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={25} /></button>
        <strong>Post</strong>
        <span />
      </div>
      <div className="fb-post-modal-scroll">
        <FBPostCard item={item} onSheet={(type, id) => setSheet({ type, itemId: id })} />
      </div>
      {sheet && sheet.type === 'comments' && <CommentSheet item={item} variant="facebook" theme="light" onClose={() => setSheet(null)} />}
      {sheet && sheet.type === 'share' && <ShareSheet item={item} variant="facebook" theme="light" onClose={() => setSheet(null)} onWhy={() => setWhyItem(item)} />}
      {sheet && sheet.type === 'more' && <MoreSheet title="Post options" options={buildMore()} theme="light" variant="facebook" onClose={() => setSheet(null)} />}
      {whyItem && <AlgorithmSheet item={whyItem} variant="facebook" theme="light" onClose={() => setWhyItem(null)} />}
    </div>
  );
}

/* ─────────────────────────  FB root  ───────────────────────── */

export function FacebookApp() {
  const [tab, setTab] = useState<FBTab>('home');
  const [overlay, setOverlay] = useState<null | 'search' | 'messages' | 'menu' | 'composer'>(null);
  const [focusPostId, setFocusPostId] = useState<string | null>(null);
  const [person, setPerson] = useState<string | null>(null);
  const [group, setGroup] = useState<string | null>(null);
  const [photo, setPhoto] = useState<{ media: string[]; i: number } | null>(null);
  const [chat, setChat] = useState<string | null>(null);
  const [joined, setJoined] = useState<Record<string, boolean>>(() => Object.fromEntries(FB_GROUPS.map((g) => [g.name, g.joined])));
  const setStatusColor = useGame((s) => s.setStatusColor);
  const setModal = useGame((s) => s.setModal);
  const notifications = useGame((s) => s.notifications);
  const freshActivity = useGame((s) => s.activity.filter((a) => a.app === 'facebook' && a.unread).length);
  const unread = notifications.filter((n) => n.unread && !n.dm && (n.target === 'facebook' || n.app === 'facebook')).length + freshActivity;
  const msgUnread = useGame((s) => Object.values(s.dms).filter((t) => t.app === 'fb' && t.unread > 0).length);
  const deepLink = useGame((s) => s.deepLink);
  const clearDeepLink = useGame((s) => s.clearDeepLink);
  const startDm = useGame((s) => s.startDm);
  const sendDm = useGame((s) => s.sendDm);
  const jumpToReel = useGame((s) => s.jumpToReel);

  useEffect(() => {
    setStatusColor(tab === 'reels' && !focusPostId && !person ? 'white' : 'black');
  }, [tab, focusPostId, person, setStatusColor]);

  const clearPages = () => { setOverlay(null); setPerson(null); setGroup(null); setPhoto(null); setFocusPostId(null); setChat(null); };
  const goTab = (t: FBTab) => { clearPages(); setTab(t); sound.tap(); };
  const openReel = (id: string) => { clearPages(); jumpToReel('fbReels', 'fbReels', id); setTab('reels'); };
  const openItem = (id: string) => {
    const item = getItemById(id);
    if (!item) return;
    if (item.kind === 'reel') openReel(id);
    else { setOverlay(null); setChat(null); setFocusPostId(id); }
  };
  const openPerson = (key: string) => { if (!PEOPLE[key]) return; if (key === 'you') { goTab('profile'); return; } setOverlay(null); setChat(null); setFocusPostId(null); setPhoto(null); setGroup(null); setPerson(key); };
  const openChat = (key: string) => { setPerson(null); setOverlay('messages'); setChat(key); };

  useEffect(() => {
    if (deepLink?.app !== 'facebook') return;
    clearDeepLink();
    clearPages();
    if (deepLink.dm) openChat(deepLink.dm); else if (deepLink.item) openItem(deepLink.item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deepLink]);

  const nav: FbNav = {
    person: openPerson,
    group: (name) => { setOverlay(null); setFocusPostId(null); setPerson(null); setGroup(name); },
    photo: (media, i) => setPhoto({ media, i }),
    reel: (author) => { const own = (POOLS.fbReels as ReelItem[]).find((r) => r.creator === author); openReel((own || (POOLS.fbReels as ReelItem[])[0]).id); },
  };
  const renderPosts = (items: PostItem[]) => <FBPostList items={items} />;
  const title: Record<string, string> = { friends: 'Friends', marketplace: 'Marketplace', notifications: 'Notifications', profile: 'Profile', groups: 'Groups' };

  return (
    <NavContext.Provider value={nav}>
      <div className={`fb-app fb-tab-${tab}`}>
        {tab !== 'reels' && (
          <div className="fb-header">
            {tab === 'home' ? <FacebookWordmark height={24} /> : <h1>{title[tab]}</h1>}
            <div className="fb-header-icons">
              {tab === 'home' && <button type="button" onClick={() => { setOverlay('composer'); sound.tap(); }} aria-label="Create"><Plus size={21} strokeWidth={2.4} /></button>}
              <button type="button" onClick={() => { setOverlay('search'); sound.tap(); }} aria-label="Search"><Search size={21} strokeWidth={2.2} /></button>
              <button type="button" className="fb-msg-icon" onClick={() => { setOverlay('messages'); sound.tap(); }} aria-label="Messenger">
                <MessageCircle size={21} strokeWidth={2.1} />
                {msgUnread > 0 && <span className="fb-header-badge">{msgUnread}</span>}
              </button>
              <button type="button" className="fb-menu-icon" onClick={() => { setOverlay('menu'); sound.tap(); }} aria-label="Menu"><Menu size={22} strokeWidth={2.2} /></button>
            </div>
          </div>
        )}

        {tab === 'home' && <FBHome onCreate={() => { setOverlay('composer'); sound.tap(); }} />}
        {tab === 'friends' && <FBFriendsTab />}
        {tab === 'groups' && <FBGroupsTab joined={joined} onJoin={(n) => setJoined((j) => ({ ...j, [n]: true }))} />}
        {tab === 'marketplace' && <FBMarketplaceTab onChat={(k, text) => { const key = startDm('fb', k); sendDm(key, text); openChat(key); }} />}
        {tab === 'notifications' && <FBNotifications onOpenItem={openItem} onOpenChat={openChat} onPerson={openPerson} />}
        {tab === 'profile' && <FBProfile embedded person="you" onClose={() => goTab('home')} onMessage={() => {}} onPhoto={nav.photo} onPerson={openPerson} renderPosts={renderPosts} onCompose={() => setOverlay('composer')} />}
        {tab === 'reels' && <FBReelsView onExit={() => { setTab('home'); sound.tap(); }} />}

        <div className={`fb-tabs ${tab === 'reels' ? 'dark' : ''}`}>
          {FB_TABS.map((t) => (
            <button type="button" key={t.key} className={tab === t.key ? 'active' : ''} aria-label={t.label} onClick={() => goTab(t.key)}>
              <span>{t.icon(tab === t.key)}{t.key === 'notifications' && unread > 0 && <b>{unread > 9 ? '9+' : unread}</b>}</span><em>{t.label}</em>
            </button>
          ))}
        </div>

        {group && <FBGroupPage name={group} joined={!!joined[group]} onJoin={() => setJoined((j) => ({ ...j, [group]: !j[group] }))} onClose={() => setGroup(null)} onPerson={openPerson} onCompose={() => setOverlay('composer')} renderPosts={renderPosts} />}
        {person && <FBProfile key={person} person={person} onClose={() => setPerson(null)} onMessage={(k) => openChat(startDm('fb', k))} onPhoto={nav.photo} onPerson={openPerson} renderPosts={renderPosts} />}
        {overlay === 'search' && <FBSearchOverlay onClose={() => setOverlay(null)} onOpenPost={(postId) => { setOverlay(null); setFocusPostId(postId); }} />}
        {overlay === 'messages' && <FBMessenger chat={chat} onChat={setChat} onClose={() => { setChat(null); setOverlay(null); }} onPerson={openPerson} onOpenItem={openItem} />}
        {overlay === 'menu' && <FBMenuOverlay onClose={() => setOverlay(null)} onNavigate={goTab} onCustomize={() => { setOverlay(null); setModal('customize'); }} />}
        {overlay === 'composer' && <FBComposer onClose={() => setOverlay(null)} />}
        {focusPostId && <FBPostModal itemId={focusPostId} onClose={() => setFocusPostId(null)} />}
        {photo && <FBPhotoViewer media={photo.media} start={photo.i} onClose={() => setPhoto(null)} />}
      </div>
    </NavContext.Provider>
  );
}
