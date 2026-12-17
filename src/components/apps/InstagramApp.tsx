import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Search, Plus, Home, Clapperboard, Play, Volume2, VolumeX, ChevronLeft,
  ChevronRight, X, Check, CheckCircle2, Camera, Film, Tv, MapPin, Music2, Grid3x3, UserSquare2, Tag, Settings, Share, Repeat2,
  Copy, Link2, EyeOff, Flag, PlusSquare, Sparkles, Phone, Video, Info, Store, Compass, Clock3, Users, ArrowUpRight, Loader2, CheckCheck,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { getAuthor, authorAvatar, authorKey, buildComments, totalComments } from '../../game/helpers';
import { formatCount, formatFullCount, START_MIN } from '../../utils/time';
import { PEOPLE, personAvatar, commentsFor, hydrateComment } from '../../game/content/people';
import { getItemById } from '../../game/content/config';
import { IG_STORIES } from '../../game/content/instagram';
import type { PostItem, ReelItem, InteractionState } from '../../game/types';
import { ReelVideo } from '../shared/ReelVideo';
import { useReelDeck } from '../shared/useReelDeck';
import { CommentSheet, ShareSheet, MoreSheet, type MoreOption } from '../shared/Sheets';
import { VerifiedBadge, InstagramGlyph, OSAppIcon } from '../shared/Icons';
import { StoryViewer } from '../shared/StoryViewer';
import { FakeKeyboard } from '../shared/FakeKeyboard';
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

function IGPostCard({
  item,
  onOpenSheet,
  showCaughtUp,
}: {
  item: PostItem;
  onOpenSheet: (type: 'comments' | 'share' | 'more', itemId: string) => void;
  showCaughtUp?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const viewItem = useGame((s) => s.viewItem);
  const engage = useGame((s) => s.engage);
  const pushToast = useGame((s) => s.pushToast);
  const inter: InteractionState = useGame((s) => s.interactions[item.id]) || {};
  const userComments = useGame((s) => s.userComments[item.id]) || [];
  const [carousel, setCarousel] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [burst, setBurst] = useState(0);
  const [heartKey, setHeartKey] = useState(0);
  const p = getAuthor(item);
  const liked = !!inter.liked;
  const saved = !!inter.saved;
  const followed = !!inter.followedAuthor;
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
    if (!liked) engage(item.id, 'like');
    sound.like();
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
            <div className="ig-suggested-left">
              <img src={authorAvatar(item)} alt="" />
              <div><strong>Suggested for you</strong><span>Based on posts you’ve interacted with</span></div>
            </div>
            <button type="button" className={`ig-follow-link ${followed ? 'on' : ''}`} onClick={() => { engage(item.id, 'followAuthor'); sound.pop(); }}>
              {followed ? 'Following' : 'Follow'}
            </button>
          </div>
        )}
        <div className="ig-post-head">
          <div className="ig-post-head-left">
            <span className="ig-avatar-ring"><img src={authorAvatar(item)} alt="" /></span>
            <div className="ig-post-user">
              <div className="ig-user-line">
                <strong>{p.handle}</strong>
                {p.verified && <VerifiedBadge size={12} />}
                {item.sponsored ? <span className="ig-sponsored-tag">Sponsored</span> : (!item.suggested && !followed && (
                  <button type="button" className="ig-inline-follow" onClick={() => { engage(item.id, 'followAuthor'); sound.pop(); }}>· Follow</button>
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
              <span className="ig-carousel-count">{((carousel % mediaCount) + 1)}/{mediaCount}</span>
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

        <div className="ig-actions">
          <div className="ig-actions-left">
            <button type="button" className={`ig-act-btn ${liked ? 'liked' : ''}`} onClick={() => { engage(item.id, 'like'); if (!liked) { setHeartKey((k) => k + 1); setBurst(1); window.setTimeout(() => setBurst(0), 800); } }} aria-label="Like">
              <Heart size={25} fill={liked ? '#FF3040' : 'none'} color={liked ? '#FF3040' : '#111'} strokeWidth={1.9} />
            </button>
            <button type="button" className="ig-act-btn" onClick={() => { onOpenSheet('comments', item.id); sound.tap(); }} aria-label="Comment"><MessageCircle size={24} strokeWidth={1.9} /></button>
            <button type="button" className="ig-act-btn" onClick={() => { onOpenSheet('share', item.id); sound.tap(); }} aria-label="Share"><Send size={24} strokeWidth={1.9} /></button>
          </div>
          <button type="button" className={`ig-act-btn ${saved ? 'saved' : ''}`} onClick={() => { engage(item.id, 'save'); pushToast(saved ? 'Removed from saved' : 'Saved to your collection', 'bookmark', 'good'); }} aria-label="Save">
            <Bookmark size={24} fill={saved ? '#111' : 'none'} color="#111" strokeWidth={1.9} />
          </button>
        </div>

        {mediaCount > 1 && !isReelPost && (
          <div className="ig-dots">
            {Array.from({ length: mediaCount }).map((_, i) => <span key={i} className={i === (carousel % mediaCount) ? 'active' : ''} />)}
          </div>
        )}

        <div className="ig-likes">{formatFullCount(item.likes + (liked ? 1 : 0))} likes</div>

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
          View all {totalComments(item, useGame.getState().userComments) + (userComments.length ? 0 : 0)} comments
        </button>
        <div className="ig-timestamp">{item.timeLabel}{item.sponsored ? ' · Sponsored' : ''}</div>
      </article>
    </>
  );
}

function ActivityPanel({ onClose }: { onClose: () => void }) {
  useSheetStatus('black');
  const [tab, setTab] = useState<'all' | 'follows' | 'comments'>('all');
  const rows = [
    { img: 'assets/avatars/w26.jpg', name: 'maya_lin', text: 'liked your comment “the rooftop I showed him three years ago?? 😭”', time: '4m', type: 'likes', thumb: 'assets/media/paris.jpg', follow: false },
    { img: 'assets/avatars/w21.jpg', name: 'claudiasundays', text: 'started following you', time: '11m', type: 'follows', follow: true },
    { img: 'assets/avatars/w36.jpg', name: 'readwithrae', text: 'replied to your story: “which book is this??”', time: '22m', type: 'comments' },
    { img: 'assets/avatars/m86.jpg', name: 'mattsmallwood', text: 'and 14 others liked your comment', time: '1h', type: 'likes', thumb: 'assets/media/gym2.jpg' },
    { img: 'assets/avatars/w65.jpg', name: 'interiorsbyines', text: 'started following you', time: '2h', type: 'follows', follow: true },
    { img: 'assets/avatars/w68.jpg', name: 'fitwithtara', text: 'mentioned you in a comment: “this is your sign”', time: '3h', type: 'comments' },
    { img: 'assets/avatars/m9.jpg', name: 'dato.drinks', text: 'liked your story', time: '4h', type: 'likes' },
  ].filter((r) => tab === 'all' || r.type === tab);
  return (
    <div className="ig-overlay-panel" data-no-swipe>
      <div className="ig-sheet-top"><button type="button" onClick={onClose}><ChevronLeft size={25} /></button><strong>Notifications</strong><span className="ig-top-spacer" /></div>
      <div className="ig-panel-tabs">{([['all', 'All'], ['follows', 'Follows'], ['comments', 'Comments']] as const).map(([k, l]) => <button type="button" key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      <div className="ig-panel-list">
        <div className="ig-panel-week">This week</div>
        {rows.map((r, i) => (
          <div className="ig-activity-row" key={i}>
            <img className="ig-activity-avatar" src={r.img} alt="" />
            <div className="ig-activity-text"><strong>{r.name}</strong> {r.text} <span>{r.time}</span></div>
            {r.follow ? <button type="button" className="ig-follow-pill" onClick={() => useGame.getState().pushToast(`Following @${r.name}`, 'userCheck', 'good')}>Follow</button> : r.thumb ? <img className="ig-activity-thumb" src={r.thumb} alt="" /> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function DMPanel({ onClose }: { onClose: () => void }) {
  useSheetStatus('black');
  const [chat, setChat] = useState<string | null>(null);
  const dms = [
    { key: 'claudia', name: 'Claudia', img: 'assets/avatars/w21.jpg', active: '2h', online: true, unread: 2, msgs: [{ me: false, t: 'okay but are you awake' }, { me: false, t: 'I can see you liking posts 👀' }] },
    { key: 'luke', name: 'Luke', img: 'assets/avatars/m52.jpg', active: '5h', online: false, unread: 1, msgs: [{ me: false, t: 'run club tomorrow? 6am' }, { me: false, t: 'you’re not coming are you' }] },
    { key: 'theo', name: 'Theo', img: 'assets/avatars/m68.jpg', active: '1d', online: false, unread: 0, msgs: [{ me: true, t: 'desk looks sick' }, { me: false, t: 'thanks!! cable situation pending' }] },
    { key: 'ines', name: 'Inès', img: 'assets/avatars/w65.jpg', active: '2d', online: false, unread: 0, msgs: [{ me: false, t: 'the apartment tour is up 🏡' }, { me: true, t: 'the dishwasher!!!' }] },
  ];
  const active = dms.find((d) => d.key === chat);
  if (active) {
    return (
      <div className="ig-overlay-panel ig-dm-panel" data-no-swipe>
        <div className="ig-sheet-top"><button type="button" onClick={() => setChat(null)}><ChevronLeft size={25} /></button><div className="ig-dm-head"><img src={active.img} alt="" /><div><strong>{active.name}</strong><span>{active.online ? 'Active now' : `Active ${active.active} ago`}</span></div></div><div className="ig-dm-head-icons"><Phone size={21} /><Video size={22} /></div></div>
        <div className="ig-dm-thread">
          <div className="ig-dm-profile"><img src={active.img} alt="" /><strong>{active.name}</strong><span>{active.key === 'claudia' ? '128K followers' : '112K followers'} · You both follow each other</span></div>
          {active.msgs.map((m, i) => (
            <div key={i} className={`ig-dm-bubble ${m.me ? 'me' : 'them'}`}>{m.t}</div>
          ))}
          <div className="ig-dm-seen"><img src="assets/avatars/m19.jpg" alt="" /> Seen</div>
        </div>
        <button type="button" className="ig-dm-input" onClick={() => useGame.getState().pushToast('You left them on read. Probably for the best.', 'message')}>
          <span>Message…</span><div><Camera size={19} /><Heart size={19} /></div>
        </button>
      </div>
    );
  }
  return (
    <div className="ig-overlay-panel ig-dm-panel" data-no-swipe>
      <div className="ig-sheet-top"><button type="button" onClick={onClose}><ChevronLeft size={25} /></button><div className="ig-dm-title"><strong>You</strong><span><ChevronRight size={14} /></span></div><button type="button" onClick={() => useGame.getState().pushToast('New message: to whom? At this hour?', 'edit')}><PlusSquare size={24} /></button></div>
      <div className="ig-dm-list">
        {dms.map((d) => (
          <button type="button" className="ig-dm-row" key={d.key} onClick={() => { setChat(d.key); sound.tap(); }}>
            <span className="ig-dm-avatar"><img src={d.img} alt="" />{d.online && <i />}</span>
            <div className="ig-dm-row-body"><strong>{d.name}</strong><span>{d.msgs[d.msgs.length - 1].me ? 'You: ' : ''}{d.msgs[d.msgs.length - 1].t}</span></div>
            <div className="ig-dm-row-meta"><em>{d.active}</em>{d.unread > 0 && <b>{d.unread}</b>}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function IGHome() {
  const ids = useGame((s) => s.feeds.igHome?.ids) ?? [];
  const ensureFeed = useGame((s) => s.ensureFeed);
  const loadMore = useGame((s) => s.loadMore);
  const notifications = useGame((s) => s.notifications);
  const [sheet, setSheet] = useState<{ type: 'comments' | 'share' | 'more'; itemId: string } | null>(null);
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

  // reset scroll when coming back to Home? IG usually preserves feed position; keep as is.
  const items = ids.map((id) => getItemById(id)).filter(Boolean) as PostItem[];
  const sheetItem = sheet ? ((getItemById(sheet.itemId) as PostItem | undefined) || null) : null;

  const unreadIG = notifications.filter((n) => n.unread && (n.target === 'instagram' || n.app === 'instagram')).length;
  const badge = 1 + unreadIG;

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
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

  const buildMoreOptions = (item: PostItem): MoreOption[] => {
    const inter = useGame.getState().interactions[item.id] || {};
    return [
      { key: 'save', label: inter.saved ? 'Remove from saved' : 'Save', icon: <Bookmark size={19} />, onClick: () => { useGame.getState().engage(item.id, 'save'); useGame.getState().pushToast(inter.saved ? 'Removed from saved' : 'Saved', 'bookmark', 'good'); } },
      { key: 'copy', label: 'Copy link', icon: <Link2 size={19} />, onClick: () => { useGame.getState().engage(item.id, 'link'); useGame.getState().pushToast('Link copied', 'link', 'good'); } },
      { key: 'why', label: 'Why you’re seeing this', sub: inter.liked ? 'Because you liked similar posts.' : 'Because you paused on similar posts for a few seconds.', icon: <Info size={19} />, onClick: () => useGame.getState().pushToast('You lingered. The algorithm remembers.', 'info') },
      { key: 'not', label: 'Not interested', icon: <EyeOff size={19} />, onClick: () => { useGame.getState().engage(item.id, 'notInterested'); useGame.getState().pushToast('You’ll see fewer posts like this. (For now.)', 'eyeOff'); } },
      { key: 'report', label: 'Report', icon: <Flag size={19} />, danger: true, onClick: () => useGame.getState().pushToast('Thanks. We’ll take a look. (Probably.)', 'flag') },
    ];
  };

  return (
    <div className="ig-home">
      <div className="ig-topbar">
        <IGWordmark />
        <div className="ig-topbar-icons">
          <button type="button" className="ig-heart-btn" onClick={() => { setActivityOpen(true); sound.tap(); }} aria-label="Notifications">
            <Heart size={24} strokeWidth={1.9} />
            {badge > 0 && <span className="ig-notif-badge">{badge > 9 ? '9+' : badge}</span>}
          </button>
          <button type="button" className="ig-dm-btn" onClick={() => { setDmOpen(true); sound.tap(); }} aria-label="Messages">
            <Send size={23} strokeWidth={1.9} />
            <span className="ig-dm-badge">2</span>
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
        <ShareSheet item={sheetItem} variant="instagram" theme="light" onClose={() => setSheet(null)} />
      )}
      {sheet && sheetItem && sheet.type === 'more' && (
        <MoreSheet title="More options" options={buildMoreOptions(sheetItem)} theme="light" variant="instagram" onClose={() => setSheet(null)} />
      )}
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

function IGReelsView() {
  const deck = useReelDeck('igReels', 'igReels', 'instagram', 'reels');
  const [sheet, setSheet] = useState<null | 'comments' | 'share' | 'more'>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const interactions = useGame((s) => s.interactions);
  const userComments = useGame((s) => s.userComments);
  const engage = useGame((s) => s.engage);
  const pushToast = useGame((s) => s.pushToast);
  const item = deck.item;

  const openMore = () => {
    if (!item) return;
    const inter = useGame.getState().interactions[item.id] || {};
    const options: MoreOption[] = [
      { key: 'save', label: inter.saved ? 'Remove from saved' : 'Save', icon: <Bookmark size={19} />, onClick: () => { engage(item.id, 'save'); pushToast(inter.saved ? 'Removed from saved' : 'Saved to your collection', 'bookmark', 'good'); } },
      { key: 'copy', label: 'Copy link', icon: <Copy size={19} />, onClick: () => { engage(item.id, 'link'); pushToast('Link copied', 'link', 'good'); } },
      { key: 'why', label: 'Why you’re seeing this', sub: 'Because you watched a similar reel for 9 seconds.', icon: <Info size={19} />, onClick: () => pushToast('Nine seconds was all it needed.', 'info') },
      { key: 'not', label: 'Not interested', icon: <EyeOff size={19} />, onClick: () => { engage(item.id, 'notInterested'); pushToast('We’ll show you fewer reels like this. (Until you pause on one again.)', 'eyeOff'); } },
      { key: 'report', label: 'Report', icon: <Flag size={19} />, danger: true, onClick: () => pushToast('Thanks. We’ll take a look. (Probably.)', 'flag') },
    ];
    setSheet('more');
    void options;
    setMoreOptions(options);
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
  const followed = !!inter.followedAuthor;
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
          <button type="button" className="ig-reels-cam" onClick={() => pushToast('The camera has seen enough of you tonight.', 'camera')}><Camera size={25} /></button>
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
          <button type="button" className="ig-rail-btn" onClick={() => { setSheet('share'); sound.tap(); }} aria-label="Share">
            <Send size={29} strokeWidth={1.9} />
            <span>{formatCount(item.shares)}</span>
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
            <img src={authorImg} alt="" />
            <strong>{author.handle}</strong>
            {author.verified && <VerifiedBadge size={12} />}
            <button type="button" className={`ig-reel-follow ${followed ? 'on' : ''}`} onClick={() => { engage(item.id, 'follow'); if (!followed) pushToast(`Following @${author.handle}`, 'userCheck', 'good'); }}>
              {followed ? 'Following' : 'Follow'}
            </button>
          </div>
          <p className={`ig-reel-caption ${expandedId === item.id ? 'expanded' : ''}`}>
            {expandedId === item.id || !captionLong ? item.caption : item.caption.slice(0, 82) + '…'}
            {captionLong && <button type="button" className="ig-reel-more" onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}>{expandedId === item.id ? ' less' : ' more'}</button>}
          </p>
          <button type="button" className="ig-reel-audio" onClick={() => pushToast(`♫ ${item.sound}`, 'music')}>
            <span className="ig-reel-audio-disc"><img src={item.media} alt="" /></span>
            <div className="ig-reel-audio-track"><span>{item.sound} · {author.handle}</span><span aria-hidden>{item.sound} · {author.handle}</span></div>
          </button>
        </div>

        <div className="ig-reels-progress"><span key={item.id} className={paused ? 'paused' : ''} style={{ animationDuration: `${duration}s` }} /></div>
      </div>

      {sheet === 'comments' && <CommentSheet item={item} variant="instagram" theme="dark" onClose={() => setSheet(null)} />}
      {sheet === 'share' && <ShareSheet item={item} variant="instagram" theme="dark" onClose={() => setSheet(null)} />}
      {sheet === 'more' && <MoreSheet title="More options" options={moreOptions} theme="dark" variant="instagram" onClose={() => setSheet(null)} />}
    </div>
  );
}

/* ─────────────────────────  IG Explore  ───────────────────────── */

const EXPLORE_TILES = [
  { img: 'santorini', tag: 'travel', likes: '12.4K' }, { img: 'pancakes', tag: 'food', likes: '8,204' }, { img: 'workout', tag: 'fitness', likes: '22.1K' },
  { img: 'livingroom', tag: 'home', likes: '9,482' }, { img: 'japan', tag: 'travel', likes: '31.2K' }, { img: 'bowl', tag: 'food', likes: '5,210' },
  { img: 'gym2', tag: 'fitness', likes: '14.8K' }, { img: 'bedroom', tag: 'home', likes: '7,420' }, { img: 'books', tag: 'books', likes: '18.2K' },
  { img: 'paris', tag: 'travel', likes: '42.8K' }, { img: 'latte', tag: 'food', likes: '4,912' }, { img: 'cat2', tag: 'cute', likes: '112K' },
  { img: 'apartment', tag: 'home', likes: '11.4K' }, { img: 'japan2', tag: 'travel', likes: '28.9K' }, { img: 'salad', tag: 'food', likes: '6,320' },
  { img: 'beach', tag: 'travel', likes: '19.4K' }, { img: 'fashion2', tag: 'books', likes: '7,120' }, { img: 'golden', tag: 'cute', likes: '204K' },
];
const EXPLORE_FILTERS = [['all', 'For you'], ['travel', 'Travel'], ['food', 'Food'], ['home', 'Home'], ['fitness', 'Fitness'], ['cute', 'Pets']] as const;

function IGSearch() {
  const [filter, setFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const pushToast = useGame((s) => s.pushToast);
  const tiles = EXPLORE_TILES.filter((t) => (filter === 'all' || t.tag === filter) && (!query.trim() || t.tag.includes(query.trim().toLowerCase()) || t.img.includes(query.trim().toLowerCase())));
  return (
    <div className={`ig-explore ${focused ? 'kb-open' : ''}`}>
      <div className="ig-explore-top">
        <div className="ig-explore-search">
          <Search size={17} />
          <input
            value={query}
            inputMode="none"
            placeholder="Search"
            aria-label="Search Instagram"
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => { if (e.key === 'Escape') { setFocused(false); (e.target as HTMLInputElement).blur(); } }}
          />
          {query && <button type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => setQuery('')}><X size={14} /></button>}
        </div>
        <img src="assets/avatars/m19.jpg" alt="" />
      </div>
      <div className="ig-explore-filters">
        {EXPLORE_FILTERS.map(([k, l]) => <button type="button" key={k} className={filter === k ? 'active' : ''} onClick={() => { setFilter(k); sound.tap(); }}>{l}</button>)}
      </div>
      <div className="ig-explore-scroll">
        {tiles.length === 0 ? (
          <div className="ig-explore-empty"><Search size={28} /><strong>No results for “{query.trim()}”</strong><span>Try “travel”, “food”, or “home”.</span></div>
        ) : (
          <div className="ig-explore-grid">
            {tiles.map((t, i) => (
              <button type="button" key={t.img + i} className="ig-explore-tile" onClick={() => { pushToast('You tapped it. The algorithm queued 20 more like it.', 'sparkles'); sound.tap(); }}>
                <img src={`assets/media/${t.img}.jpg`} alt="" loading="lazy" />
                <span><Play size={12} fill="#fff" /> {t.likes}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {focused && (
        <div className="ig-explore-kb">
          <FakeKeyboard theme="light" value={query} onChange={setQuery} onSubmit={() => { setFocused(false); pushToast(`Searching “${query.trim() || 'everything'}”…`, 'search'); }} returnLabel="search" suggestions={['travel', 'food', 'home']} />
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────  IG Create  ───────────────────────── */

function IGCreate({ onClose }: { onClose: () => void }) {
  useSheetStatus('white');
  const pushToast = useGame((s) => s.pushToast);
  const [mode, setMode] = useState<'POST' | 'STORY' | 'REEL' | 'LIVE'>('STORY');
  return (
    <div className="ig-create" data-no-swipe>
      <div className="ig-create-top">
        <button type="button" onClick={onClose}><X size={24} /></button>
        <strong>New {mode.toLowerCase()}</strong>
        <button type="button" className="ig-create-next" onClick={() => { pushToast('Shared to Close Friends. (Your Close Friends list is empty.)', 'check', 'good'); onClose(); }}>Next</button>
      </div>
      <div className="ig-create-preview">
        <img src="assets/media/bedroom.jpg" alt="" />
        <div className="ig-create-shade" />
        <div className="ig-create-preview-text"><Sparkles size={24} /><strong>Camera Roll · Tonight</strong><span>1 photo · 0 of you looking awake</span></div>
        <span className="ig-create-chip">Close Friends</span>
      </div>
      <div className="ig-create-modes">
        {(['POST', 'STORY', 'REEL', 'LIVE'] as const).map((m) => <button type="button" key={m} className={mode === m ? 'active' : ''} onClick={() => { setMode(m); sound.tap(); }}>{m}</button>)}
      </div>
      <div className="ig-create-controls">
        <button type="button" className="ig-create-side" onClick={() => useGame.getState().setModal('customize')}>Effects</button>
        <button type="button" className="ig-create-shutter" onClick={() => { sound.camera(); pushToast('Photo taken. It’s a ceiling.', 'camera'); }}><span /></button>
        <button type="button" className="ig-create-side" onClick={() => useGame.getState().goHome()}>Gallery</button>
      </div>
    </div>
  );
}

/* ─────────────────────────  IG Profile  ───────────────────────── */

function IGProfile() {
  const [ptab, setPtab] = useState<'posts' | 'reels' | 'tagged'>('posts');
  const pushToast = useGame((s) => s.pushToast);
  const setModal = useGame((s) => s.setModal);
  const custom = useGame((s) => s.custom);
  const thumbs = useMemo(() => {
    const posts = ['santorini', 'latte', 'books', 'pancakes', 'interior', 'paris', 'cat2', 'beach', 'coffee', 'claudia' in PEOPLE ? 'cafe' : 'cafe', 'fashion2', 'bowl'];
    return posts;
  }, []);
  const highlights = [['Sleep', 'bedroom'], ['Books', 'books'], ['2025', 'beach'], ['Soft', 'pancakes'], ['Travel', 'santorini']];
  return (
    <div className="ig-profile">
      <div className="ig-profile-top">
        <div><strong>night.scroller</strong><span><ChevronRight size={14} /></span></div>
        <div className="ig-profile-top-icons"><button type="button" onClick={() => pushToast('Threads? You have enough thoughts.', 'sparkles')}><Sparkles size={21} /></button><button type="button" onClick={() => setModal('customize')}><Settings size={22} /></button></div>
      </div>
      <div className="ig-profile-scroll">
        <div className="ig-profile-head">
          <span className="ig-profile-avatar"><img src="assets/avatars/m19.jpg" alt="" /></span>
          <div className="ig-profile-stats"><div><strong>12</strong><span>posts</span></div><div><strong>284</strong><span>followers</span></div><div><strong>319</strong><span>following</span></div></div>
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
          <button type="button" className="ig-profile-plus" onClick={() => pushToast('You opened the camera roll. All ceiling photos.', 'plus')}><Plus size={16} /></button>
        </div>
        <div className="ig-highlights">
          {highlights.map(([label, img]) => (
            <button type="button" key={label} className="ig-highlight" onClick={() => pushToast(`“${label}” highlight: 3 photos and a screenshot.`, 'sparkles')}>
              <span><img src={`assets/media/${img}.jpg`} alt="" /></span><em>{label}</em>
            </button>
          ))}
        </div>
        <div className="ig-profile-tabs">
          <button type="button" className={ptab === 'posts' ? 'active' : ''} onClick={() => setPtab('posts')}><Grid3x3 size={21} /></button>
          <button type="button" className={ptab === 'reels' ? 'active' : ''} onClick={() => setPtab('reels')}><Clapperboard size={21} /></button>
          <button type="button" className={ptab === 'tagged' ? 'active' : ''} onClick={() => setPtab('tagged')}><Tag size={21} /></button>
        </div>
        <div className="ig-profile-grid">
          {thumbs.map((t, i) => (
            <button type="button" key={t + i} className="ig-profile-tile" onClick={() => pushToast('You’ve already seen your own post. Probably.', 'image')}>
              <img src={`assets/media/${t}.jpg`} alt="" loading="lazy" />
              {ptab === 'reels' && <span><Play size={13} fill="#fff" /> {formatCount(1200 + i * 780)}</span>}
              {ptab === 'tagged' && i > 5 && <span className="ig-tile-overlay">Tagged</span>}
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

export function InstagramApp() {
  const [tab, setTab] = useState<IGActiveTab>('home');
  const setStatusColor = useGame((s) => s.setStatusColor);
  useEffect(() => {
    setStatusColor(tab === 'reels' ? 'white' : 'black');
  }, [tab, setStatusColor]);
  return (
    <div className={`ig-app ig-tab-${tab}`}>
      {tab === 'home' && <IGHome />}
      {tab === 'search' && <IGSearch />}
      {tab === 'create' && <IGCreate onClose={() => setTab('home')} />}
      {tab === 'reels' && <IGReelsView />}
      {tab === 'profile' && <IGProfile />}
      {tab !== 'create' && <IGNav tab={tab} onTab={setTab} dark={tab === 'reels'} />}
    </div>
  );
}
