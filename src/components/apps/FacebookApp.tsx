import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Plus, Search, Menu, Send, MessageCircle, Share, MoreHorizontal, X, ChevronLeft, ChevronRight, Globe, Users, Store, Clapperboard, Phone,
  Play, ThumbsUp, Bookmark, Link2, EyeOff, Flag, Info, Home, Bell, Settings, LogOut, HelpCircle, Clock, MapPin, Check, Image as ImageIcon,
  Video, Smile, Camera, ChevronDown, Loader2, VolumeX, UserPlus, UserCheck, Lock, Gift, CalendarDays, Bookmark as BookmarkIcon, ShoppingBag,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { getAuthor, authorAvatar, authorKey, buildComments, totalComments } from '../../game/helpers';
import { formatCount, formatFullCount, formatDuration, clockParts, START_MIN } from '../../utils/time';
import { PEOPLE, personAvatar, commentsFor, hydrateComment } from '../../game/content/people';
import { getItemById, POOLS } from '../../game/content/config';
import { FB_STORIES } from '../../game/content/facebook';
import type { InteractionState, PostItem, ReelItem } from '../../game/types';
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

type FBTab = 'home' | 'friends' | 'groups' | 'reels' | 'marketplace';

function useFbPrevStatus(color: 'white' | 'black') {
  const prev = useRef<'white' | 'black'>('black');
  useEffect(() => {
    const st = useGame.getState();
    prev.current = st.statusColor;
    st.setStatusColor(color);
    return () => useGame.getState().setStatusColor(prev.current);
  }, [color]);
}

const FB_TABS: Array<{ key: FBTab; label: string; icon: ReactNode }> = [
  { key: 'home', label: 'For you', icon: <Home size={16} /> },
  { key: 'friends', label: 'Friends', icon: <Users size={16} /> },
  { key: 'groups', label: 'Groups', icon: <Users size={16} /> },
  { key: 'reels', label: 'Reels', icon: <Clapperboard size={16} /> },
  { key: 'marketplace', label: 'Marketplace', icon: <Store size={16} /> },
];

function toast(text: string, icon?: string, tone?: 'default' | 'warn' | 'good') {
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
  const userComments = useGame((s) => s.userComments[item.id]) || [];
  const p = getAuthor(item);
  const [expanded, setExpanded] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [burst, setBurst] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [carousel, setCarousel] = useState(0);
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
      (entries) => { if (entries[0]?.isIntersecting) viewItem(item.id, 'facebook', 'home'); },
      { threshold: 0.5 },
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

  const likeCount = item.likes + (reacted ? 1 : 0);
  const commentCount = totalComments(item, useGame.getState().userComments);
  const shareCount = (item.shares || 0) + (inter.shared ? 1 : 0);

  const doubleLike = () => {
    if (!reacted) {
      useGame.getState().setReaction(item.id, 'like');
      setPickerOpen(false);
    }
    setBurstKey((k) => k + 1);
    setBurst(1);
    window.setTimeout(() => setBurst(0), 850);
  };

  const mediaCount = media.length;
  const currentImg = media[carousel % Math.max(1, mediaCount)];

  return (
    <article className="fb-post" ref={ref}>
      {item.group && (
        <div className="fb-group-line">
          <span className="fb-group-thumb"><Users size={15} /></span>
          <div><strong>{item.group}</strong><span>Suggested for you · Public group</span></div>
          <MoreHorizontal size={18} />
        </div>
      )}
      <div className="fb-post-head">
        <div className="fb-post-head-left">
          <img className="fb-post-avatar" src={authorAvatar(item)} alt="" />
          <div className="fb-post-who">
            <div className="fb-who-line">
              <strong>{p.name}</strong>
              {p.verified && <VerifiedBadge size={12} />}
              {item.suggested && !item.sponsored && !item.group && <span className="fb-muted-inline">· Suggested for you</span>}
            </div>
            <div className="fb-meta-line">
              {item.memory ? (
                <><Clock size={11} /><span>{item.memory}</span><span>·</span><Globe size={11} /></>
              ) : item.sponsored ? (
                <><span>Sponsored</span><span>·</span><Globe size={11} /></>
              ) : (
                <><span>{item.timeLabel}</span><span>·</span><Globe size={11} /></>
              )}
              {item.aiGenerated && (
                <button type="button" className="fb-ai-tag" onClick={() => toast('AI info: this account labeled the post as AI-generated. Treat the “photo” as a drawing.', 'info')}>AI info</button>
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
        <button type="button" className="fb-linkcard" onClick={() => { engage(item.id, 'ad'); toast('You opened the link. It was mostly ads and a newsletter pop-up.', 'globe'); }}>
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
            <button type="button" className="fb-mp-btn" onClick={() => { engage(item.id, 'ad'); toast('Message sent: “Is this still available?”', 'send', 'good'); }}>{item.ctaLabel || 'Message seller'}</button>
          </div>
          <div className="fb-mp-meta">Listed {item.timeLabel} ago · <span>Condition: “like new” (it is not)</span></div>
        </div>
      )}

      {!item.link && item.mediaType !== 'link' && item.mediaType !== 'marketplace' && media.length > 0 && (
        <div
          className={`fb-media ${media.length > 1 ? 'fb-media-grid' : 'fb-media-single'} ${item.mediaType === 'reel' ? 'fb-media-reel' : ''}`}
          onDoubleClick={doubleLike}
        >
          {media.length > 1 ? (
            media.slice(0, 2).map((m, i) => (
              <button type="button" key={m + i} className="fb-media-cell" aria-label={`Photo ${i + 1} of ${media.length}`} onClick={() => toast(`Photo ${i + 1} of ${media.length}. You tapped it. It’s still a photo.`, 'image')}>
                <img src={m} alt="" draggable={false} />
              </button>
            ))
          ) : (
            <img className={item.mediaType === 'reel' ? 'fb-video-anim' : ''} src={currentImg} alt="" draggable={false} />
          )}
          {item.mediaType === 'reel' && (
            <>
              <button type="button" className="fb-reel-play" onClick={() => toast('Playing directly in the feed. Facebook heard you like videos.', 'play')}><Play size={26} fill="#fff" color="#fff" /></button>
              <span className="fb-reel-duration">{item.videoBadge || '2:14'}</span>
              <span className="fb-reel-tag"><Clapperboard size={12} /> Reel</span>
            </>
          )}
          {item.sponsored && (
            <button type="button" className="fb-shop-tag" onClick={() => { engage(item.id, 'ad'); toast('You tapped the shop button. The algorithm noticed.', 'bag'); }}><Store size={13} /> {item.ctaLabel || 'Shop now'}</button>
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
          <button type="button" onClick={() => { engage(item.id, 'ad'); toast('You tapped the ad. The click was sold before you finished reading.', 'bag'); }}>{item.ctaLabel || 'Learn more'}</button>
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
          <button type="button" onClick={() => { onSheet('comments', item.id); sound.tap(); }}>{formatFullCount(commentCount)} comments</button>
          <span>·</span>
          <button type="button" onClick={() => { onSheet('share', item.id); sound.tap(); }}>{formatFullCount(shareCount)} shares</button>
        </div>
      </div>

      <div className="fb-action-bar">
        <LikeButton item={item} reaction={reaction} pickerOpen={pickerOpen} onOpenPicker={() => setPickerOpen((p) => !p)} onReacted={() => setPickerOpen(false)} />
        <button type="button" className="fb-action-btn" onClick={() => { onSheet('comments', item.id); sound.tap(); }}><MessageCircle size={19} strokeWidth={1.9} /><span>Comment</span></button>
        <button type="button" className="fb-action-btn" onClick={() => { onSheet('share', item.id); sound.tap(); }}><Send size={19} strokeWidth={1.9} /><span>Send</span></button>
        <button type="button" className="fb-action-btn" onClick={() => { const already = !!inter.shared; engage(item.id, 'share'); toast(already ? 'Already shared to your timeline.' : 'Shared to your timeline. Nobody was online to see it.', 'share', 'good'); }}><Share size={19} strokeWidth={1.9} /><span>Share</span></button>
      </div>

      {featured && (
        <div className="fb-featured-comment">
          <img src={featured.avatarUrl} alt="" />
          <div className="fb-featured-bubble">
            <div className="fb-featured-name">{featured.author ? p.name : featured.handle} {featured.author && <span>Author</span>}</div>
            <div>{featured.text}</div>
          </div>
          <div className="fb-featured-like"><ThumbsUp size={12} /> {formatFullCount(featured.likes || 0)}</div>
        </div>
      )}
      <div className="fb-comment-meta">
        <button type="button" onClick={() => { onSheet('comments', item.id); sound.tap(); }}>View more comments</button>
        <span>·</span>
        <span>Top comments chosen by Facebook</span>
      </div>
    </article>
  );
}

/* ─────────────────────────  FB feed engine  ───────────────────────── */

// Preserve each feed's scroll offset across tab switches (like the real app).
const FB_FEED_SCROLL: Record<string, number> = {};
const FB_FEED_NIGHT: Record<string, number> = {};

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

  const moreOptions = (item: PostItem): MoreOption[] => {
    const inter = useGame.getState().interactions[item.id] || {};
    return [
      { key: 'save', label: inter.saved ? 'Unsave post' : 'Save post', sub: inter.saved ? undefined : 'Add this to your saved items.', icon: <Bookmark size={19} />, onClick: () => { useGame.getState().engage(item.id, 'save'); toast(inter.saved ? 'Removed from saved' : 'Saved. You will not look at it again.', 'bookmark', 'good'); } },
      { key: 'hide', label: 'Hide post', sub: 'See fewer posts like this.', icon: <EyeOff size={19} />, onClick: () => { useGame.getState().engage(item.id, 'notInterested'); toast('Post hidden. We’ll show you something similar in a minute.', 'eyeOff'); } },
      { key: 'why', label: 'Why am I seeing this?', sub: 'See what the feed has learned about you — and why this post surfaced.', icon: <Info size={19} />, onClick: () => setWhyItem(item) },
      { key: 'link', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('facebook', item.id)); useGame.getState().engage(item.id, 'link'); toast(ok ? 'Link copied' : 'Couldn’t copy — clipboard is blocked here', 'link', ok ? 'good' : 'warn'); } },
      { key: 'report', label: 'Report post', icon: <Flag size={19} />, danger: true, onClick: () => toast('Thanks. We’ll take a look. (Probably.)', 'flag') },
    ];
  };

  return (
    <div className="fb-content-scroll" onScroll={onScroll} ref={scrollRef}>
      {header}
      {items.length === 0 && (
        <div className="fb-feed-loading"><Loader2 size={20} className="spin" /><span>{emptyHint || 'Loading feed…'}</span></div>
      )}
      {items.map((item) => (
        <FBPostCard key={item.id} item={item} onSheet={(type, itemId) => setSheet({ type, itemId })} />
      ))}
      <div className="fb-feed-loading"><Loader2 size={18} className="spin" /><span>Loading more posts…</span></div>
      <div className="fb-feed-end">You’re all caught up on the posts we chose for you. There are more. There are always more.</div>
      {sheet && sheetItem && sheet.type === 'comments' && <CommentSheet item={sheetItem} variant="facebook" theme="light" onClose={() => setSheet(null)} />}
      {sheet && sheetItem && sheet.type === 'share' && <ShareSheet item={sheetItem} variant="facebook" theme="light" onClose={() => setSheet(null)} onWhy={() => setWhyItem(sheetItem)} />}
      {sheet && sheetItem && sheet.type === 'more' && <MoreSheet title="Post options" options={moreOptions(sheetItem)} theme="light" variant="facebook" onClose={() => setSheet(null)} />}
      {whyItem && <AlgorithmSheet item={whyItem} variant="facebook" theme="light" onClose={() => setWhyItem(null)} />}
    </div>
  );
}

/* ─────────────────────────  FB Home  ───────────────────────── */

function FBHomeHeader({ onCreate, onOpenStory }: { onCreate: () => void; onOpenStory: (i: number) => void }) {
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
          <img src="assets/media/ai_igp-nina-400sqft_1.jpg" alt="" />
          <div className="fb-story-create-shade" />
          <span className="fb-story-avatar"><img src="assets/avatars/m19.jpg" alt="" /><i><Plus size={13} color="#fff" strokeWidth={3} /></i></span>
          <em>Create story</em>
        </button>
        {FB_STORIES.map((s, i) => {
          const p = PEOPLE[s.by];
          return (
            <button type="button" className="fb-story-card" key={s.id} onClick={() => onOpenStory(i)}>
              <img src={s.media} alt="" />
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
        <div className="fb-section-title"><strong>Friend requests</strong><button type="button" onClick={() => toast('All 2 requests are already right here.', 'users')}>See all</button></div>
        {reqs.map((r) => (
          <div className="fb-request-row" key={r.key}>
            <img src={r.img} alt="" />
            <div><strong>{r.name}</strong><span>{r.mutual}</span><div className="fb-req-btns"><button type="button" className="fb-btn-primary" onClick={() => { setReqs((x) => x.filter((y) => y.key !== r.key)); toast(`You and ${r.name.split(' ')[0]} are now friends.`, 'userCheck', 'good'); }}>Confirm</button><button type="button" className="fb-btn-gray" onClick={() => setReqs((x) => x.filter((y) => y.key !== r.key))}>Delete</button></div></div>
          </div>
        ))}
        {reqs.length === 0 && <div className="fb-empty-note">No more requests. Your other 247 pending requests will wait.</div>}
      </div>
      <div className="fb-section-card">
        <div className="fb-section-title"><strong>People you may know</strong><button type="button" onClick={() => toast('People you may know: 247. You know 4.', 'users')}>See all</button></div>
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

function FBGroupsTab() {
  const [joined, setJoined] = useState<Record<string, boolean>>({});
  const groups = [
    { name: 'Oak Street Neighborhood Watch', img: 'ai_fb-deb-helicopters', members: '2.4K members', freq: '3 posts a day' },
    { name: 'Recipes That Never Fail', img: 'ai_igp-pancakes_1', members: '148K members', freq: '12 posts a day' },
    { name: 'Cedar Grove Weather Spotters', img: 'ai_fbr-dam-news', members: '8.1K members', freq: '5 posts a day' },
    { name: 'Truth & Health Uncensored', img: 'ai_tt-marcus-ingredient', members: '61K members', freq: '27 posts a day' },
    { name: 'Cedar Grove Lost Pets', img: 'ai_tt-rain-dog', members: '4.8K members', freq: '2 posts a day' },
  ];
  const header = (
    <div className="fb-groups-strip-wrap">
      <div className="fb-section-title fb-groups-title"><strong>Your groups</strong><span>Groups you’ve joined or might like</span></div>
      <div className="fb-groups-strip">
        {groups.map((g) => (
          <div className="fb-group-card" key={g.name}>
            <img src={`assets/media/${g.img}.jpg`} alt="" />
            <strong>{g.name}</strong>
            <span>{g.members} · {g.freq}</span>
            <button type="button" className={joined[g.name] ? 'fb-btn-gray' : 'fb-btn-primary'} onClick={() => { setJoined((j) => ({ ...j, [g.name]: !j[g.name] })); if (!joined[g.name]) toast(`Joined ${g.name}. Your feed will hear about this.`, 'users', 'good'); }}>{joined[g.name] ? 'Joined' : 'Join group'}</button>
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

function FBMarketplaceTab() {
  const [filter, setFilter] = useState<string>('all');
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const items = filterListings(filter);
  return (
    <div className="fb-mp-page">
      <div className="fb-mp-top">
        <h2>Marketplace</h2>
        <button type="button" aria-label="Create listing" onClick={() => toast('Create listing: “One (1) exhausted person, free to good home.”', 'bag')}><Plus size={20} /></button>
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
            onClick={() => toast(`Message sent: “Is this still available?”`, 'send', 'good')}
            onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toast(`Message sent: “Is this still available?”`, 'send', 'good'); } }}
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
      <div className="fb-mp-foot">“Is this still available?” — everyone, forever.</div>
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
        ) : results.length ? (
          <>
            <div className="fb-panel-heading">Results for “{query.trim()}”</div>
            {results.map((p) => (
              <button type="button" className="fb-search-result" key={p.id} onClick={() => { useGame.getState().registerSearch(); onOpenPost(p.id); }}>
                <img src={authorAvatar(p)} alt="" />
                <div><strong>{getAuthor(p).name}</strong><span>{p.caption.slice(0, 72)}…</span><em>{p.group || 'Public post'} · {p.timeLabel}</em></div>
                {p.media?.[0] && <img className="fb-search-res-thumb" src={p.media[0]} alt="" />}
              </button>
            ))}
          </>
        ) : (
          <div className="fb-search-empty"><Search size={26} /><strong>No results for “{query.trim()}”</strong><span>Try “rent”, “recipe”, or “free”.</span></div>
        )}
      </div>
      {focused && (
        <div className="fb-search-kb">
          <FakeKeyboard theme="light" value={query} onChange={setQuery} onSubmit={() => { setFocused(false); toast(`Searching “${query.trim() || 'Facebook'}”…`, 'search'); }} returnLabel="search" suggestions={['rent', 'free', 'recipe']} />
        </div>
      )}
    </div>
  );
}

type FBMsg = { me: boolean; text: string };
interface FBChatSeed { key: string; name: string; img: string; time: string; online: boolean; unread: boolean; msgs: FBMsg[]; replies: string[] }
const FB_CHATS: FBChatSeed[] = [
  {
    key: 'ashley', name: 'Ashley Nicole', img: 'assets/avatars/w44.jpg', time: '4m', online: true, unread: true,
    msgs: [{ me: false, text: 'Did you see the engagement pics?! 💍' }, { me: false, text: 'Also why are you still online lol' }],
    replies: ['ok but you’re coming to the wedding right??', 'no pressure but the seating chart is already made', 'also why are YOU still awake lol'],
  },
  {
    key: 'trevor', name: 'Trevor Miller', img: 'assets/avatars/m32.jpg', time: '1h', online: false, unread: true,
    msgs: [{ me: false, text: 'Hey is this still available?' }, { me: false, text: 'My wife says I have to sell the Peloton' }],
    replies: ['Sweet. Can you do $600? Cash. Tonight?', 'I can be there in 20. I’ll bring my brother for the stairs.', 'Actually is the seat comfortable? Asking for me.'],
  },
  {
    key: 'brenda', name: 'Brenda Sue', img: 'assets/avatars/w79.jpg', time: '2h', online: true, unread: true,
    msgs: [{ me: false, text: 'Did you try my pancake recipe yet?? 🥞' }],
    replies: ['Well?? Don’t leave me hanging!!', 'The secret is a whole stick of butter. Don’t tell my doctor.', 'Are you still up? I’m making cinnamon rolls at 6.'],
  },
];

function FBMessengerOverlay({ onClose, readChats, onReadChat }: { onClose: () => void; readChats: string[]; onReadChat: (key: string) => void }) {
  useFbPrevStatus('black');
  const [chat, setChat] = useState<string | null>(null);
  const [threads, setThreads] = useState<Record<string, FBMsg[]>>({});
  const [text, setText] = useState('');
  const [kbOpen, setKbOpen] = useState(false);
  const [typingChat, setTypingChat] = useState<string | null>(null);
  const replyIdxRef = useRef<Record<string, number>>({});
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const inputRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const active = FB_CHATS.find((c) => c.key === chat);

  useEscapeKey(() => {
    if (chat) {
      setChat(null);
      setKbOpen(false);
      setText('');
      setTypingChat(null);
    } else onClose();
  });

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [active?.key, typingChat, threads, kbOpen]);

  const openChat = (key: string) => {
    setChat(key);
    onReadChat(key);
    setKbOpen(false);
    setText('');
    sound.tap();
  };

  const send = (raw?: string) => {
    if (!active) return;
    const clean = (raw ?? text).trim();
    if (!clean) return;
    const key = active.key;
    setThreads((t) => ({ ...t, [key]: [...(t[key] || active.msgs), { me: true, text: clean }] }));
    setText('');
    setKbOpen(false);
    inputRef.current?.blur();
    sound.messageOut();
    window.setTimeout(() => setTypingChat(key), 500);
    window.setTimeout(() => {
      setTypingChat((cur) => (cur === key ? null : cur));
      const n = replyIdxRef.current[key] || 0;
      replyIdxRef.current[key] = n + 1;
      const reply = active.replies[Math.min(n, active.replies.length - 1)];
      setThreads((t) => ({ ...t, [key]: [...(t[key] || active.msgs), { me: false, text: reply }] }));
      sound.messageIn();
    }, 1900);
  };

  if (active) {
    const msgs = threads[active.key] || active.msgs;
    const last = msgs[msgs.length - 1];
    const typing = typingChat === active.key;
    return (
      <div className={`fb-overlay fb-msg-overlay ${kbOpen ? 'kb-open' : ''}`} data-no-swipe>
        <div className="fb-overlay-top fb-msg-chat-head">
          <button type="button" onClick={() => { setChat(null); setKbOpen(false); setText(''); setTypingChat(null); }} aria-label="Back to chats"><ChevronLeft size={25} /></button>
          <img src={active.img} alt="" />
          <div><strong>{active.name}</strong><span>{typing ? 'typing…' : active.online ? 'Active now' : 'Active 1h ago'}</span></div>
          <button type="button" className="fb-chat-icon" onClick={() => toast('Calling is scarier than typing.', 'phone')} aria-label="Voice call"><Phone size={20} /></button>
          <button type="button" className="fb-chat-icon" onClick={() => toast('Video call: both of you are lying down.', 'video')} aria-label="Video call"><Video size={21} /></button>
          <button type="button" className="fb-chat-icon" onClick={() => toast('Chat info: you have been friends since 2019.', 'info')} aria-label="Chat info"><Info size={20} /></button>
        </div>
        <div className="fb-msg-thread" ref={threadRef}>
          <div className="fb-msg-profile"><img src={active.img} alt="" /><strong>{active.name}</strong><span>Messenger · You’re both friends</span></div>
          {msgs.map((m, i) => <div key={i} className={`fb-msg-bubble ${m.me ? 'me' : 'them'}`}>{m.text}</div>)}
          {typing && <div className="fb-msg-bubble them fb-msg-typing"><i /><i /><i /></div>}
          {!typing && last?.me && <div className="fb-msg-seen">Seen · just now</div>}
        </div>
        <div className="fb-msg-quick">
          {['😂', '❤️', 'Same!', 'Can’t sleep', 'Going to sleep (lie)'].map((q) => (
            <button type="button" key={q} onClick={() => send(q)}>{q}</button>
          ))}
        </div>
        <div className="fb-msg-input">
          <button type="button" onClick={() => toast('Photos: you have 428 ceiling pictures.', 'image')} aria-label="Send photo"><ImageIcon size={20} color="#1877F2" /></button>
          <input
            ref={inputRef}
            value={text}
            inputMode="none"
            placeholder="Message…"
            aria-label={`Message ${active.name}`}
            onFocus={() => setKbOpen(true)}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); send(); }
              if (e.key === 'Escape') { setKbOpen(false); inputRef.current?.blur(); }
            }}
          />
          <button type="button" className={`fb-msg-send ${text.trim() ? 'ready' : ''}`} disabled={!text.trim()} onClick={() => send()} aria-label="Send message">
            {text.trim() ? <Send size={17} /> : <Smile size={20} color="#1877F2" />}
          </button>
        </div>
        {kbOpen && (
          <div className="fb-msg-kb">
            <FakeKeyboard theme="light" value={text} onChange={setText} onSubmit={() => send()} returnLabel="send" suggestions={['omg', 'same', 'goodnight']} />
          </div>
        )}
      </div>
    );
  }

  const visibleChats = FB_CHATS.filter((c) => filter === 'all' || (c.unread && !readChats.includes(c.key)));
  return (
    <div className="fb-overlay fb-msg-overlay" data-no-swipe>
      <div className="fb-overlay-top"><button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={25} /></button><strong>Chats</strong><div className="fb-top-right">
        <button type="button" aria-label="New message" onClick={() => toast('New message: everyone you know is asleep.', 'edit')}><Plus size={20} /></button>
        <button type="button" aria-label="Chat settings" onClick={() => toast('Chat settings: Active status on. Unfortunately.', 'settings')}><SquarePenIcon /></button>
      </div></div>
      <div className="fb-msg-tabs">
        <button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
        <button type="button" className={filter === 'unread' ? 'active' : ''} onClick={() => setFilter('unread')}>Unread</button>
        <button type="button" onClick={() => toast('Group chats: 3 muted, 2 you forgot you were in.', 'users')}>Groups</button>
      </div>
      <div className="fb-msg-list">
        {visibleChats.map((c) => {
          const msgs = threads[c.key] || c.msgs;
          const last = msgs[msgs.length - 1];
          const unread = c.unread && !readChats.includes(c.key);
          return (
            <button type="button" className="fb-msg-row" key={c.key} onClick={() => openChat(c.key)}>
              <span className="fb-msg-avatar"><img src={c.img} alt="" />{c.online && <i />}</span>
              <div className="fb-msg-row-body"><strong>{c.name}</strong><span>{last.me ? 'You: ' : ''}{last.text}</span></div>
              <em>{c.time}</em>
              {unread && <b />}
            </button>
          );
        })}
        {visibleChats.length === 0 && <div className="fb-msg-empty">No unread chats. Everyone you know is asleep. (Except the people who aren’t.)</div>}
        <div className="fb-msg-foot">Messages are end-to-end encrypted. So is the fact that you’re still awake.</div>
      </div>
    </div>
  );
}

function SquarePenIcon() {
  return <Send size={18} />;
}

function FBMenuOverlay({ onClose, onNavigate, onCustomize }: { onClose: () => void; onNavigate: (tab: FBTab) => void; onCustomize: () => void }) {
  useFbPrevStatus('black');
  useEscapeKey(onClose);
  const custom = useGame((s) => s.custom);
  const timeMin = useGame((s) => s.timeMin);
  const rows: Array<{ label: string; sub?: string; icon: ReactNode; onClick: () => void; color?: string }> = [
    { label: 'Your profile', icon: <img src="assets/avatars/m19.jpg" alt="" />, sub: 'You · night.scroller', onClick: () => toast('Your profile: 14 friends, 2 tagged photos, 1 embarrassing 2019 post.', 'user') },
    { label: 'Friends', icon: <Users size={21} color="#1877F2" />, onClick: () => { onClose(); onNavigate('friends'); } },
    { label: 'Groups', icon: <Users size={21} color="#1877F2" />, onClick: () => { onClose(); onNavigate('groups'); } },
    { label: 'Marketplace', icon: <Store size={21} color="#45BD62" />, onClick: () => { onClose(); onNavigate('marketplace'); } },
    { label: 'Reels', icon: <Clapperboard size={21} color="#F3425F" />, onClick: () => { onClose(); onNavigate('reels'); } },
    { label: 'Memories', icon: <Clock size={21} color="#9360F7" />, sub: 'Look back on who you were before this night.', onClick: () => toast('Memories: 2019 you, asleep by 10:30 PM.', 'clock') },
    { label: 'Saved', icon: <Bookmark size={21} color="#9360F7" />, onClick: () => toast('Saved items: 412. You have revisited 0.', 'bookmark') },
    { label: 'Settings & privacy', icon: <Settings size={21} color="#65676B" />, onClick: () => { toast('Settings: Privacy Shortcuts · Screen Time · Your Time on Facebook.', 'settings'); } },
    { label: 'Help & support', icon: <HelpCircle size={21} color="#65676B" />, onClick: () => toast('Help Center: “How to log off.” (Article not found.)', 'help') },
    { label: 'Customize hand & phone', icon: <Smile size={21} color="#F7B125" />, sub: `${custom.hand === 'left' ? 'Left' : 'Right'} hand · ${custom.finish.charAt(0).toUpperCase() + custom.finish.slice(1)} finish`, onClick: onCustomize },
  ];
  return (
    <div className="fb-overlay fb-menu-overlay" data-no-swipe>
      <div className="fb-overlay-top"><button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={25} /></button><strong>Menu</strong><span /></div>
      <div className="fb-menu-scroll">
        <div className="fb-menu-profile"><img src="assets/avatars/m19.jpg" alt="" /><div><strong>You</strong><span>See your profile</span></div><ChevronRight size={18} /></div>
        <div className="fb-menu-time"><Clock size={15} /><span>Your time on Facebook today: {formatDuration(74 + Math.max(0, timeMin - START_MIN) * 3)}</span></div>
        {rows.map((r) => (
          <button type="button" className="fb-menu-row" key={r.label} onClick={r.onClick}>
            <span className="fb-menu-icon">{r.icon}</span>
            <div><strong>{r.label}</strong>{r.sub && <span>{r.sub}</span>}</div>
          </button>
        ))}
        <div className="fb-menu-version">Facebook · DOOMSCROLL edition · Night mode: off</div>
      </div>
    </div>
  );
}

function FBComposer({ onClose }: { onClose: () => void }) {
  useFbPrevStatus('black');
  useEscapeKey(onClose);
  const [text, setText] = useState('');
  const [audience, setAudience] = useState('Friends');
  const canPost = text.trim().length > 0;
  return (
    <div className="fb-overlay fb-composer-overlay" data-no-swipe>
      <div className="fb-overlay-top"><button type="button" onClick={onClose} aria-label="Close composer"><X size={24} /></button><strong>Create post</strong><button type="button" disabled={!canPost} className={`fb-post-btn ${canPost ? 'ready' : ''}`} onClick={() => { if (!canPost) return; onClose(); toast('Posted. Your uncle will reply “Interesting…” in 4 minutes.', 'check', 'good'); }}>Post</button></div>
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
        {!text && (
          <div className="fb-composer-prompts">
            <span>Ideas for your post:</span>
            <button type="button" onClick={() => setText('is it just me or is everyone up right now')}>“is it just me or…”</button>
            <button type="button" onClick={() => setText('Day 1 of going to bed early. Starting tomorrow.')}>“Day 1 of going to bed early…”</button>
            <button type="button" onClick={() => setText('Does anyone else remember when we used to call each other?')}>“Does anyone else remember…”</button>
          </div>
        )}
        <div className="fb-composer-add"><span>Add to your post</span><div><button type="button" aria-label="Add photo" onClick={() => toast('Photo picker: 428 ceiling pictures.', 'image')}><ImageIcon size={20} color="#45BD62" /></button><button type="button" aria-label="Tag friends" onClick={() => toast('Tag friends: none of them are awake.', 'user')}><UserPlus size={20} color="#1877F2" /></button><button type="button" aria-label="Add feeling" onClick={() => toast('Feeling: “awake” and “perceived”.', 'smile')}><Smile size={20} color="#F7B125" /></button></div></div>
      </div>
    </div>
  );
}

function fbAllPosts(): PostItem[] {
  return (POOLS.fbHome as PostItem[]) || [];
}

/* ─────────────────────────  FB Reels  ───────────────────────── */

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

  const openMore = () => {
    if (!item) return;
    const cur = item;
    const inter = useGame.getState().interactions[cur.id] || {};
    setMoreOptions([
      { key: 'save', label: inter.saved ? 'Unsave reel' : 'Save reel', icon: <Bookmark size={19} />, onClick: () => { engage(cur.id, 'save'); toast(inter.saved ? 'Removed from saved' : 'Saved. You’ll forget by morning.', 'bookmark', 'good'); } },
      { key: 'copy', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('facebook', cur.id)); engage(cur.id, 'link'); toast(ok ? 'Link copied' : 'Couldn’t copy — clipboard is blocked here', 'link', ok ? 'good' : 'warn'); } },
      { key: 'why', label: 'Why am I seeing this?', sub: 'See what the feed has learned about you — and why this reel surfaced.', icon: <Info size={19} />, onClick: () => setWhyItem(cur) },
      { key: 'not', label: 'Not interested', icon: <EyeOff size={19} />, onClick: () => { engage(cur.id, 'notInterested'); toast('You’ll see fewer reels like this. (Until you watch one.)', 'eyeOff'); } },
      { key: 'report', label: 'Report reel', icon: <Flag size={19} />, danger: true, onClick: () => toast('Thanks. We’ll take a look. (Probably.)', 'flag') },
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
  const commentCount = item.commentsCount + (userComments[item.id]?.length || 0);
  const shares = item.shares + (inter.shared ? 1 : 0);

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
            <span>Tap to resume</span>
          </div>
        )}

        <div className="fb-reels-head">
          <button type="button" className="fb-reels-back" onClick={onExit} aria-label="Back"><ChevronLeft size={27} /></button>
          <span className="fb-reels-title">Reels</span>
          <div className="fb-reels-head-icons">
            <button type="button" aria-label="Camera" onClick={() => toast('Camera: point at the ceiling. That’s the shot.', 'camera')}><Camera size={22} /></button>
            <button type="button" aria-label="Search reels" onClick={() => toast('Search reels: more of exactly this.', 'search')}><Search size={22} /></button>
          </div>
        </div>

        <div className="fb-rail">
          <button type="button" className={`fb-rail-btn ${liked ? 'liked' : ''}`} onClick={() => engage(item.id, 'like')} aria-label="Like">
            <span className="fb-rail-circle"><ThumbsUp size={23} fill={liked ? '#fff' : 'none'} color="#fff" strokeWidth={2} /></span>
            <span>{formatCount(item.likes + (liked ? 1 : 0))}</span>
          </button>
          <button type="button" className="fb-rail-btn" onClick={() => { setSheet('comments'); sound.tap(); }} aria-label="Comment">
            <span className="fb-rail-circle"><MessageCircle size={22} color="#fff" fill="#fff" strokeWidth={1.6} /></span>
            <span>{formatCount(commentCount)}</span>
          </button>
          <button type="button" className="fb-rail-btn" onClick={() => { setSheet('share'); sound.tap(); }} aria-label="Send">
            <span className="fb-rail-circle"><Send size={22} color="#fff" strokeWidth={2} /></span>
            <span>{formatCount(shares)}</span>
          </button>
          <button type="button" className="fb-rail-btn" onClick={() => { engage(item.id, 'share'); toast('Shared to your timeline. Nobody saw it.', 'share', 'good'); }} aria-label="Share">
            <span className="fb-rail-circle"><Share size={22} color="#fff" strokeWidth={2} /></span>
            <span>Share</span>
          </button>
          <button type="button" className="fb-rail-btn" onClick={openMore} aria-label="More">
            <span className="fb-rail-circle"><MoreHorizontal size={24} color="#fff" /></span>
          </button>
          <button type="button" className={`fb-audio-disc ${paused ? 'paused' : ''}`} onClick={() => toast(`♫ ${item.sound}`, 'music')} aria-label="Audio">
            <img src={item.media} alt="" />
          </button>
        </div>

        <div className="fb-reel-meta">
          <div className="fb-reel-user">
            <img src={authorImg} alt="" />
            <strong>{p.name}</strong>
            <button type="button" className={`fb-reel-follow ${followed ? 'on' : ''}`} onClick={() => { engage(item.id, 'follow'); toast(followed ? `Unfollowed ${p.name}` : `Following ${p.name}`, 'userCheck', 'good'); }}>{followed ? 'Following' : 'Follow'}</button>
          </div>
          <p className={`fb-reel-caption ${expandedId === item.id ? 'expanded' : ''}`}>
            {expandedId === item.id || !captionLong ? item.caption : item.caption.slice(0, 86) + '…'}
            {captionLong && <button type="button" onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}>{expandedId === item.id ? ' See less' : ' See more'}</button>}
          </p>
          <div className="fb-reel-audio"><span><img src={item.media} alt="" /></span><em>{item.sound}</em></div>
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
  const buildMore = (): MoreOption[] => {
    const inter = useGame.getState().interactions[item.id] || {};
    return [
      { key: 'save', label: inter.saved ? 'Unsave post' : 'Save post', sub: 'Add this to your saved items.', icon: <Bookmark size={19} />, onClick: () => { useGame.getState().engage(item.id, 'save'); toast(inter.saved ? 'Removed from saved' : 'Saved. You will not look at it again.', 'bookmark', 'good'); } },
      { key: 'hide', label: 'Hide post', sub: 'See fewer posts like this.', icon: <EyeOff size={19} />, onClick: () => { useGame.getState().engage(item.id, 'notInterested'); toast('Post hidden. We’ll show you something similar in a minute.', 'eyeOff'); } },
      { key: 'why', label: 'Why am I seeing this?', sub: 'See what the feed has learned about you — and why this post surfaced.', icon: <Info size={19} />, onClick: () => setWhyItem(item) },
      { key: 'link', label: 'Copy link', icon: <Link2 size={19} />, onClick: async () => { const ok = await copyText(shareLink('facebook', item.id)); useGame.getState().engage(item.id, 'link'); toast(ok ? 'Link copied' : 'Couldn’t copy — clipboard is blocked here', 'link', ok ? 'good' : 'warn'); } },
      { key: 'report', label: 'Report post', icon: <Flag size={19} />, danger: true, onClick: () => toast('Thanks. We’ll take a look. (Probably.)', 'flag') },
    ];
  };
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
  const setStatusColor = useGame((s) => s.setStatusColor);
  const setModal = useGame((s) => s.setModal);
  const notifications = useGame((s) => s.notifications);
  const unread = notifications.filter((n) => n.unread && (n.target === 'facebook' || n.app === 'facebook')).length;
  const fbChatsRead = useGame((s) => s.fbChatsRead);
  const markFbChatRead = useGame((s) => s.markFbChatRead);
  const msgUnread = FB_CHATS.filter((c) => c.unread && !fbChatsRead.includes(c.key)).length;

  useEffect(() => {
    setStatusColor(tab === 'reels' && !focusPostId ? 'white' : 'black');
  }, [tab, focusPostId, setStatusColor]);

  // close overlays when tab changes via menu
  const goTab = (t: FBTab) => {
    setOverlay(null);
    setTab(t);
    sound.tap();
  };

  return (
    <div className={`fb-app fb-tab-${tab}`}>
      {tab !== 'reels' && (
        <>
          <div className="fb-header">
            <FacebookWordmark height={24} />
            <div className="fb-header-icons">
              <button type="button" onClick={() => { setOverlay('composer'); sound.tap(); }} aria-label="Create"><Plus size={21} strokeWidth={2.4} /></button>
              <button type="button" onClick={() => { setOverlay('search'); sound.tap(); }} aria-label="Search"><Search size={21} strokeWidth={2.2} /></button>
              <button type="button" className="fb-msg-icon" onClick={() => { setOverlay('messages'); sound.tap(); }} aria-label="Messenger">
                <Send size={20} strokeWidth={2} />
                {msgUnread > 0 && <span className="fb-header-badge">{msgUnread}</span>}
              </button>
              <button type="button" className="fb-menu-icon" onClick={() => { setOverlay('menu'); useGame.getState().markNotificationsRead('facebook'); }} aria-label="Menu">
                <Menu size={22} strokeWidth={2.2} />
                {unread > 0 && <span className="fb-menu-dot" />}
              </button>
            </div>
          </div>
          <div className="fb-tabs">
            {FB_TABS.map((t) => (
              <button type="button" key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => goTab(t.key)}>
                {t.icon}<span>{t.label}</span>
                {tab === t.key && <i />}
              </button>
            ))}
          </div>
        </>
      )}

      {tab === 'home' && <FBHome onCreate={() => { setOverlay('composer'); sound.tap(); }} />}
      {tab === 'friends' && <FBFriendsTab />}
      {tab === 'groups' && <FBGroupsTab />}
      {tab === 'marketplace' && <FBMarketplaceTab />}
      {tab === 'reels' && <FBReelsView onExit={() => { setTab('home'); sound.tap(); }} />}

      {overlay === 'search' && <FBSearchOverlay onClose={() => setOverlay(null)} onOpenPost={(postId) => { setOverlay(null); setFocusPostId(postId); }} />}
      {overlay === 'messages' && <FBMessengerOverlay onClose={() => setOverlay(null)} readChats={fbChatsRead} onReadChat={markFbChatRead} />}
      {overlay === 'menu' && <FBMenuOverlay onClose={() => setOverlay(null)} onNavigate={goTab} onCustomize={() => { setOverlay(null); setModal('customize'); }} />}
      {overlay === 'composer' && <FBComposer onClose={() => setOverlay(null)} />}
      {focusPostId && <FBPostModal itemId={focusPostId} onClose={() => setFocusPostId(null)} />}
    </div>
  );
}
