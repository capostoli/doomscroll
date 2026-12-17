import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Heart, MessageCircle, Bookmark, Share, Play, Search, Plus, Home, Users, Tv, Music2, ChevronLeft, ChevronRight, Settings,
  MoreHorizontal, Edit3, UserPlus, UserCheck, Bookmark as BookmarkIcon, Lock, Eye, Volume2, Grid3x3, Repeat2, X, Check, Sparkles,
  ArrowUp, Clock, Film,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { getAuthor, authorAvatar } from '../../game/helpers';
import { formatCount, formatFullCount } from '../../utils/time';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { POOLS } from '../../game/content/config';
import type { ReelItem, ScreenId } from '../../game/types';
import { ReelVideo } from '../shared/ReelVideo';
import { useReelDeck } from '../shared/useReelDeck';
import { CommentSheet, ShareSheet, MoreSheet } from '../shared/Sheets';
import { TikTokGlyph, VerifiedBadge } from '../shared/Icons';
import { FakeKeyboard } from '../shared/FakeKeyboard';
import { sound } from '../../utils/sound';

type TikTokTab = 'feed' | 'friends' | 'inbox' | 'profile' | 'search';

function CaptionText({ text, expanded }: { text: string; expanded: boolean }) {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('#') || p.startsWith('@')) return <span key={i} className="tt-tag">{p}</span>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

function TikTokTopTabs({ active, onChange, onSearch }: { active: 'following' | 'foryou'; onChange: (t: 'following' | 'foryou') => void; onSearch: () => void }) {
  return (
    <div className="tt-top">
      <button type="button" className="tt-live" onClick={() => useGame.getState().pushToast('LIVE is just a feed with worse lighting.', 'live')}>
        <Tv size={18} strokeWidth={2} /><span>LIVE</span>
      </button>
      <div className="tt-tabs">
        <button type="button" className={active === 'following' ? 'active' : ''} onClick={() => { onChange('following'); sound.tap(); }}>Following</button>
        <button type="button" className={active === 'foryou' ? 'active' : ''} onClick={() => { onChange('foryou'); sound.tap(); }}>For You</button>
      </div>
      <button type="button" className="tt-top-icon" onClick={onSearch} aria-label="Search"><Search size={22} /></button>
    </div>
  );
}

function TikTokNav({ tab, onTab, onPlus }: { tab: TikTokTab; onTab: (t: TikTokTab) => void; onPlus: () => void }) {
  const notifications = useGame((s) => s.notifications);
  const inboxCount = 4 + notifications.filter((n) => n.unread && (n.target === 'tiktok' || n.app === 'tiktok')).length;
  const item = (t: TikTokTab, icon: ReactNode, label: string, badge?: number) => (
    <button type="button" className={`tt-nav-btn ${tab === t ? 'active' : ''}`} onClick={() => { onTab(t); sound.tap(); }} aria-label={label}>
      <span className="tt-nav-icon">{icon}{badge ? <i className="tt-nav-badge">{badge > 99 ? '99+' : badge}</i> : null}</span>
      <span className="tt-nav-label">{label}</span>
    </button>
  );
  return (
    <div className="tt-nav">
      {item('feed', <Home size={22} fill={tab === 'feed' ? 'currentColor' : 'none'} strokeWidth={2.2} />, 'Home')}
      {item('friends', <Users size={22} strokeWidth={2.1} />, 'Friends', 1)}
      <button type="button" className="tt-create" onClick={onPlus} aria-label="Create"><span><Plus size={20} strokeWidth={3} color="#111" /></span></button>
      {item('inbox', <MessageCircle size={22} strokeWidth={2.1} />, 'Inbox', inboxCount)}
      {item('profile', <img className="tt-nav-avatar" src="assets/avatars/m19.jpg" alt="" />, 'Profile')}
    </div>
  );
}

function TikTokPages({ tab, setTab }: { tab: TikTokTab; setTab: (t: TikTokTab) => void }) {
  const [inboxFilter, setInboxFilter] = useState<'all' | 'likes' | 'comments' | 'followers'>('all');
  const [query, setQuery] = useState('');
  const [searchFocus, setSearchFocus] = useState(false);
  const [friendFollows, setFriendFollows] = useState<Record<string, boolean>>({});
  const [profileTab, setProfileTab] = useState<'videos' | 'reposts' | 'liked'>('videos');
  const pushToast = useGame((s) => s.pushToast);
  const followed = useGame((s) => s.followed);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = ['why is everyone tired at 3am', 'rent increase 2026', 'is it normal to…', '5am routine', 'quit my job candles', 'emergency alert', 'high protein smash burger'];
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return POOLS.ttForYou.filter((i) => i.kind === 'reel' && (i.caption.toLowerCase().includes(q) || i.tags.some((t) => t.includes(q)) || getAuthor(i).handle.includes(q) || i.creator.includes(q))).slice(0, 9);
  }, [query]);

  const inboxRows = [
    { img: 'assets/avatars/w26.jpg', name: 'maya_lin', text: 'liked your comment “this is so real”', time: '2m', thumb: 'assets/media/santorini.jpg', unread: true, kind: 'likes' },
    { img: 'assets/avatars/m32.jpg', name: 'Daily Brief Now', text: 'replied to your comment: “Source?”', time: '14m', thumb: 'assets/media/city_night.jpg', unread: true, kind: 'comments' },
    { img: 'assets/avatars/w32.jpg', name: 'datingdiary', text: 'started following you', time: '1h', unread: true, kind: 'followers', followBack: true },
    { img: 'assets/avatars/m57.jpg', name: 'deeppill.podcast', text: 'liked your comment “what water bottle”', time: '1h', unread: true, kind: 'likes' },
    { img: 'assets/avatars/w44.jpg', name: 'chloe.talks', text: 'replied to your comment: “2016 was 10 years ago?!”', time: '2h', unread: false, kind: 'comments' },
    { img: 'assets/avatars/m11.jpg', name: '4am.bro', text: 'started following you', time: '3h', unread: false, kind: 'followers', followBack: true },
    { img: 'assets/avatars/w90.jpg', name: 'redflag.radio', text: 'liked your comment “#4 is the one”', time: '4h', unread: false, kind: 'likes' },
  ];
  const filteredInbox = inboxRows.filter((r) => inboxFilter === 'all' || r.kind === inboxFilter);

  const searchSubmit = () => {
    setSearchFocus(false);
    inputRef.current?.blur();
    if (query.trim()) pushToast(`Searching “${query.trim()}”… it’s mostly the same videos.`, 'search');
  };

  if (tab === 'friends') {
    return (
      <div className="tt-page tt-friends-page">
        <div className="tt-page-head"><h1>Friends</h1><button type="button" className="tt-pill-btn" onClick={() => pushToast('You have 0 contacts. Just us.', 'users')}>Find friends</button></div>
        <div className="tt-friend-hero">
          <div className="tfh-icon"><Users size={28} /></div>
          <strong>Videos from friends will show up here</strong>
          <span>When people you follow post or go LIVE, you’ll see it here first.</span>
        </div>
        <div className="tt-section-title">Suggested for you</div>
        {['claudia', 'maya', 'tara', 'rachel'].filter((k) => PEOPLE[k]).map((k) => {
          const p = PEOPLE[k];
          const on = !!friendFollows[k];
          return (
            <div className="tt-suggest-row" key={k}>
              <img src={personAvatar(p)} alt="" />
              <div><strong>{p.name}</strong><span>@{p.handle} · {p.followers} followers</span></div>
              <button type="button" className={`tt-follow-btn ${on ? 'on' : ''}`} onClick={() => { setFriendFollows((f) => ({ ...f, [k]: !f[k] })); sound.pop(); }}>{on ? 'Following' : 'Follow'}</button>
            </div>
          );
        })}
        <div className="tt-page-hint">Following people you actually know is one of the better ways to make this app less weird. Just saying.</div>
      </div>
    );
  }

  if (tab === 'inbox') {
    return (
      <div className="tt-page tt-inbox-page">
        <div className="tt-page-head"><h1>Inbox</h1><button type="button" className="tt-icon-plain" onClick={() => pushToast('New chats are closed. You’re supposed to be sleeping.', 'message')}><Edit3 size={21} /></button></div>
        <div className="tt-inbox-tabs">
          {([['all', 'All'], ['likes', 'Likes'], ['comments', 'Comments'], ['followers', 'Followers']] as const).map(([k, l]) => (
            <button type="button" key={k} className={inboxFilter === k ? 'active' : ''} onClick={() => { setInboxFilter(k); sound.tap(); }}>{l}</button>
          ))}
        </div>
        <div className="tt-inbox-list">
          {filteredInbox.map((r, i) => (
            <div className="tt-inbox-row" key={i}>
              <span className="tt-inbox-avatar">
                <img src={r.img} alt="" />
                {r.unread && <i />}
              </span>
              <div className="tt-inbox-body">
                <div className="tt-inbox-name">{r.name} <span>· {r.time}</span></div>
                <div className="tt-inbox-text">{r.text}</div>
                {r.kind === 'followers' && r.followBack && (
                  <button type="button" className="tt-followback" onClick={() => pushToast('You followed back. Bold at this hour.', 'userCheck')}>Follow back</button>
                )}
              </div>
              {r.thumb ? <img className="tt-inbox-thumb" src={r.thumb} alt="" /> : r.kind === 'followers' ? <button type="button" className="tt-inbox-avatar-btn" onClick={() => pushToast('Followed back.', 'userCheck')}><img src={r.img} alt="" /></button> : null}
            </div>
          ))}
          {!filteredInbox.length && <div className="tt-empty">Nothing here yet. Give it a minute.</div>}
        </div>
        <div className="tt-page-hint">All of these are real people, probably, reacting to things you barely remember typing. You’re doing great.</div>
      </div>
    );
  }

  if (tab === 'search') {
    return (
      <div className={`tt-page tt-search-page ${searchFocus ? 'kb-open' : ''}`}>
        <div className="tt-search-top">
          <button type="button" className="tt-icon-plain" onClick={() => { setSearchFocus(false); setTab('feed'); sound.tap(); }}><ChevronLeft size={26} /></button>
          <div className="tt-search-field">
            <Search size={16} />
            <input
              ref={inputRef}
              value={query}
              inputMode="none"
              placeholder="Search TikTok"
              aria-label="Search TikTok"
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setSearchFocus(true)}
              onKeyDown={(e) => { if (e.key === 'Enter') searchSubmit(); if (e.key === 'Escape') { setSearchFocus(false); inputRef.current?.blur(); } }}
            />
            {query && <button type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => setQuery('')}><X size={15} /></button>}
          </div>
          <button type="button" className="tt-search-cancel" onClick={() => { setSearchFocus(false); setTab('feed'); }}>Cancel</button>
        </div>
        <div className="tt-search-body">
          {!query.trim() ? (
            <>
              <div className="tt-section-title">Trending searches</div>
              <div className="tt-trending">
                {suggestions.map((s, i) => (
                  <button type="button" key={s} onClick={() => setQuery(s)}>
                    <span className="tt-trend-num">{i + 1}</span>
                    <span className="tt-trend-text">{s}</span>
                    <span className="tt-trend-meta">{['2.4M', '884K', '612K', '301K', '98K', '77K', '41K'][i]} videos</span>
                    {i < 3 && <i className="tt-trend-hot">HOT</i>}
                  </button>
                ))}
              </div>
              <div className="tt-section-title" style={{ marginTop: 18 }}>You may like</div>
              <div className="tt-search-grid">
                {POOLS.ttForYou.slice(2, 8).map((it) => it.kind === 'reel' && (
                  <button type="button" key={it.id} className="tt-search-tile" onClick={() => { setTab('feed'); pushToast('Already in your For You. Told you.', 'sparkles'); }}>
                    <img src={it.media} alt="" />
                    <span className="tt-tile-views"><Play size={10} fill="#fff" /> {formatCount(Math.round(it.likes / 9))}</span>
                    <p>{it.caption.split('\n')[0].slice(0, 42)}</p>
                  </button>
                ))}
              </div>
            </>
          ) : searchResults.length ? (
            <>
              <div className="tt-section-title">Results for “{query.trim()}”</div>
              <div className="tt-search-grid">
                {searchResults.map((it) => it.kind === 'reel' && (
                  <button type="button" key={it.id} className="tt-search-tile" onClick={() => { setTab('feed'); }}>
                    <img src={it.media} alt="" />
                    <span className="tt-tile-views"><Play size={10} fill="#fff" /> {formatCount(Math.round(it.likes / 9))}</span>
                    <p>{it.caption.split('\n')[0].slice(0, 46)}</p>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="tt-empty-search">
              <Search size={26} />
              <strong>No results for “{query.trim()}”</strong>
              <span>Try searching for something that makes you feel worse.</span>
            </div>
          )}
        </div>
        {searchFocus && (
          <div className="tt-search-kb">
            <FakeKeyboard theme="dark" value={query} onChange={setQuery} onSubmit={searchSubmit} returnLabel="search" suggestions={['rent', 'why am i awake', '5am routine']} />
          </div>
        )}
      </div>
    );
  }

  // profile
  const thumbs = [...POOLS.ttForYou].sort((a, b) => (b.kind === 'reel' && a.kind === 'reel' ? b.likes - a.likes : 0)).slice(0, 12);
  return (
    <div className="tt-page tt-profile-page">
      <div className="tt-profile-top">
        <button type="button" className="tt-icon-plain" onClick={() => pushToast('Add friends? At 1 AM? Bold.', 'userPlus')}><UserPlus size={22} /></button>
        <span className="tt-profile-handle">@night.scroller</span>
        <button type="button" className="tt-icon-plain" onClick={() => setTab('inbox')}><MoreHorizontal size={24} /></button>
      </div>
      <div className="tt-profile-head">
        <img src="assets/avatars/m19.jpg" alt="" className="tt-profile-avatar" />
        <div className="tt-profile-stats">
          <div><strong>284</strong><span>Following</span></div>
          <div><strong>193</strong><span>Followers</span></div>
          <div><strong>12.4K</strong><span>Likes</span></div>
        </div>
      </div>
      <div className="tt-profile-bio">
        <strong>You <span className="tt-pronoun">· night.scroller</span></strong>
        <p>just here for the algorithm ✨<br />professional 11:47 PM “five more minutes”</p>
        <button type="button" className="tt-bio-link" onClick={() => pushToast('Your link is a Notes app you never open.', 'link')}>note-to-self.doc</button>
      </div>
      <div className="tt-profile-actions">
        <button type="button" className="tt-edit-btn" onClick={() => pushToast('You look fine. It’s dark.', 'edit')}>Edit profile</button>
        <button type="button" className="tt-share-btn" onClick={() => pushToast('Profile link copied (to nowhere).', 'share')}><Share size={15} /></button>
        <button type="button" className="tt-share-btn" onClick={() => { useGame.getState().setModal('customize'); }}><Settings size={15} /></button>
      </div>
      <div className="tt-profile-tabs">
        <button type="button" className={profileTab === 'videos' ? 'active' : ''} onClick={() => setProfileTab('videos')}><Grid3x3 size={19} /></button>
        <button type="button" className={profileTab === 'reposts' ? 'active' : ''} onClick={() => setProfileTab('reposts')}><Repeat2 size={19} /></button>
        <button type="button" className={profileTab === 'liked' ? 'active' : ''} onClick={() => setProfileTab('liked')}><Heart size={19} /></button>
      </div>
      <div className="tt-profile-grid">
        {thumbs.map((it, idx) => it.kind === 'reel' && (
          <button type="button" key={it.id + idx} className="tt-profile-tile" onClick={() => { setTab('feed'); }}>
            <img src={it.media} alt="" />
            <span><Play size={11} fill="#fff" /> {formatCount(Math.round(it.likes / (profileTab === 'videos' ? 4 : 11)))}</span>
          </button>
        ))}
        <div className="tt-profile-empty-tile"><Lock size={16} /><span>Private</span></div>
      </div>
    </div>
  );
}

function CreatorProfile({ creatorKey, onClose }: { creatorKey: string; onClose: () => void }) {
  const p = PEOPLE[creatorKey] || { name: creatorKey, handle: creatorKey, avatar: 'lego1', followers: '1.2M', bio: '' };
  const interactions = useGame((s) => s.interactions);
  const engagedFollow = useGame((s) => s.followed.includes(creatorKey)) || false;
  const [localFollow, setLocalFollow] = useState(engagedFollow);
  const items = POOLS.ttForYou.filter((i) => i.kind === 'reel' && (i.creator === creatorKey || !POOLS.ttForYou.some((x) => x.kind === 'reel' && x.creator === creatorKey))).slice(0, 9);
  void interactions;
  return (
    <div className="tt-creator-page" data-no-swipe>
      <div className="tt-creator-top">
        <button type="button" onClick={onClose}><ChevronLeft size={26} /></button>
        <strong>@{p.handle}</strong>
        <button type="button" onClick={() => useGame.getState().pushToast('Shared. To your imaginary close friends.', 'share')}><Share size={20} /></button>
      </div>
      <div className="tt-creator-head">
        <img src={personAvatar(p)} alt="" className="tt-creator-avatar" />
        <strong className="tt-creator-name">{p.name} {p.verified && <VerifiedBadge size={14} />}</strong>
        <span className="tt-creator-handle">@{p.handle}</span>
        <div className="tt-creator-stats">
          <div><strong>{p.followers || '212K'}</strong><span>Followers</span></div>
          <div><strong>{items.length * 12 + 4}</strong><span>Following</span></div>
          <div><strong>{formatCount(Math.round(p.followers ? parseFloat(p.followers) * 920 : 41000))}</strong><span>Likes</span></div>
        </div>
        <div className="tt-creator-btns">
          <button type="button" className={`tt-follow-btn ${localFollow ? 'on' : ''}`} onClick={() => { setLocalFollow((f) => !f); sound.pop(); useGame.getState().pushToast(localFollow ? `Unfollowed @${p.handle}` : `Following @${p.handle}`, 'userCheck', 'good'); }}>{localFollow ? 'Following' : 'Follow'}</button>
          <button type="button" className="tt-msg-btn" onClick={() => useGame.getState().pushToast('Message sent to the void.', 'message')}>Message</button>
        </div>
        <p className="tt-creator-bio">{p.bio || 'making videos for people who should be asleep'}</p>
      </div>
      <div className="tt-creator-tabs"><button type="button" className="active"><Grid3x3 size={18} /> Videos</button><button type="button"><Heart size={18} /> Liked</button></div>
      <div className="tt-creator-grid">
        {items.map((it, i) => it.kind === 'reel' && (
          <button type="button" key={it.id + i} className="tt-profile-tile" onClick={onClose}>
            <img src={it.media} alt="" />
            <span><Play size={11} fill="#fff" /> {formatCount(Math.round(it.likes / 7))}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function TikTokApp() {
  const [tab, setTab] = useState<TikTokTab>('feed');
  const [feedTab, setFeedTab] = useState<'following' | 'foryou'>('foryou');
  const [sheet, setSheet] = useState<null | 'comments' | 'share' | 'more'>(null);
  const [creatorPage, setCreatorPage] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const deck = useReelDeck('ttForYou', 'ttForYou', 'tiktok', 'foryou');
  const item = deck.item;
  const [localForyouSeed, setLocalForyouSeed] = useState(0);
  void localForyouSeed;

  const interactions = useGame((s) => s.interactions);
  const userComments = useGame((s) => s.userComments);
  const engage = useGame((s) => s.engage);
  const pushToast = useGame((s) => s.pushToast);

  useEffect(() => {
    if (tab === 'feed' && feedTab === 'foryou' && deck.paused) {
      // no-op: pauses only toggle via tap / sheet opening? Real TikTok keeps playing behind comments; we'll keep playing.
    }
  }, [tab, feedTab, deck.paused]);

  const inter = item ? interactions[item.id] || {} : {};
  const author = item ? getAuthor(item) : null;
  const commentCount = item ? item.commentsCount + (userComments[item.id]?.length || 0) : 0;

  if (!item) {
    return <div className="tt-app"><div className="tt-loading"><TikTokGlyph size={40} color="#fff" /><span>Loading For You…</span></div></div>;
  }

  const liked = !!inter.liked;
  const saved = !!inter.saved;
  const followed = !!inter.followedAuthor;
  const paused = deck.paused;
  const duration = item.duration || 13;

  const openSheet = (s: 'comments' | 'share') => {
    setSheet(s);
    sound.tap();
  };

  return (
    <div className="tt-app">
      {tab === 'feed' ? (
        <div className="tt-feed-wrap">
          {feedTab === 'foryou' ? (
            <>
              <div className={`reel-deck tt-deck ${deck.dragging ? 'is-dragging' : ''}`} {...deck.deckProps}>
                <div className="reel-track" style={deck.trackStyle}>
                  {[deck.slots.prev, deck.slots.center, deck.slots.next].map((slot, i) =>
                    slot ? (
                      <div className="reel-slot" key={slot.id}>
                        <ReelVideo item={slot} paused={i !== 1 || paused} />
                      </div>
                    ) : (
                      <div className="reel-slot reel-slot-empty" key={`empty-${i}`}><div className="tt-empty-video"><TikTokGlyph size={36} color="rgba(255,255,255,.18)" /></div></div>
                    ),
                  )}
                </div>

                <div className="reel-tap-layer" onClick={(e) => deck.onTap(e)} aria-label="Video" />

                {deck.bursts.map((b) => (
                  <div className="heart-burst" key={b.id} style={{ left: b.x, top: b.y, ['--rot' as never]: `${b.rot}deg` }}>
                    <Heart size={94} fill="#FE2C55" color="#FE2C55" />
                    <span /><span /><span />
                  </div>
                ))}

                {paused && (
                  <div className="reel-paused-indicator">
                    <Play size={46} fill="#fff" color="#fff" />
                    <span>Tap to resume</span>
                  </div>
                )}

                <div className="tt-progress"><span key={item.id} className={paused ? 'paused' : ''} style={{ animationDuration: `${duration}s` }} /></div>

                <TikTokTopTabs
                  active="foryou"
                  onChange={(t) => setFeedTab(t)}
                  onSearch={() => { setTab('search'); sound.tap(); }}
                />

                <div className="tt-rail">
                  <button type="button" className="tt-rail-avatar" onClick={() => { setCreatorPage(item.creator); sound.tap(); }}>
                    <img src={authorAvatar(item)} alt="" />
                    <span
                      className={`tt-follow-bubble ${followed ? 'followed' : ''}`}
                      onClick={(e) => { e.stopPropagation(); engage(item.id, 'follow'); if (!followed) pushToast(`Following @${author?.handle}`, 'userCheck', 'good'); }}
                    >
                      {followed ? <Check size={11} strokeWidth={3.2} /> : <Plus size={12} strokeWidth={3} />}
                    </span>
                  </button>
                  <button type="button" className={`tt-rail-btn ${liked ? 'liked' : ''}`} onClick={() => { engage(item.id, 'like'); if (liked) setLocalForyouSeed((x) => x); }} aria-label="Like">
                    <Heart size={33} fill={liked ? '#FE2C55' : 'rgba(0,0,0,0)'} color={liked ? '#FE2C55' : '#fff'} strokeWidth={1.9} />
                    <span>{formatCount(item.likes + (liked ? 1 : 0))}</span>
                  </button>
                  <button type="button" className="tt-rail-btn" onClick={() => openSheet('comments')} aria-label="Comments">
                    <MessageCircle size={32} fill="#fff" color="#fff" strokeWidth={1.2} />
                    <span>{formatCount(commentCount)}</span>
                  </button>
                  <button type="button" className={`tt-rail-btn ${saved ? 'saved' : ''}`} onClick={() => { engage(item.id, 'save'); pushToast(saved ? 'Removed from Favorites' : 'Added to Favorites', 'bookmark', 'good'); }} aria-label="Save">
                    <Bookmark size={30} fill={saved ? '#FFC107' : '#fff'} color={saved ? '#FFC107' : '#fff'} strokeWidth={1.4} />
                    <span>{formatCount(item.saves + (saved ? 1 : 0))}</span>
                  </button>
                  <button type="button" className="tt-rail-btn" onClick={() => openSheet('share')} aria-label="Share">
                    <Share size={31} fill="#fff" color="#fff" strokeWidth={1.4} />
                    <span>{formatCount(item.shares)}</span>
                  </button>
                  <button type="button" className={`tt-disc ${paused ? 'paused' : ''}`} onClick={() => pushToast(`♫ ${item.sound}`, 'music')} aria-label="Sound">
                    <img src={item.media} alt="" />
                  </button>
                </div>

                <div className="tt-meta">
                  <div className="tt-meta-user">
                    <strong>@{author?.handle}</strong>
                    <span className="tt-verified-dot">· {item.ad ? 'Sponsored' : 'Follow'}</span>
                  </div>
                  <p className={`tt-caption ${expandedId === item.id ? 'expanded' : ''}`}>
                    <CaptionText text={item.caption} expanded={expandedId === item.id} />
                    {item.caption.length > 72 && (
                      <button type="button" className="tt-more" onClick={(e) => { e.stopPropagation(); setExpandedId(expandedId === item.id ? null : item.id); sound.tap(); }}>
                        {expandedId === item.id ? ' less' : '...more'}
                      </button>
                    )}
                  </p>
                  <div className="tt-sound" onClick={() => pushToast(`♫ ${item.sound}`, 'music')}>
                    <Music2 size={14} />
                    <div className="tt-sound-track"><span>{item.sound} · {item.sound}</span><span aria-hidden>{item.sound} · {item.sound}</span></div>
                  </div>
                </div>
              </div>

              <TikTokNav tab={tab} onTab={(t) => { setTab(t); sound.tap(); }} onPlus={() => { setCreateOpen(true); sound.tap(); }} />
            </>
          ) : (
            <>
              <div className="tt-following-page">
                <TikTokTopTabs active="following" onChange={(t) => setFeedTab(t)} onSearch={() => setTab('search')} />
                <div className="tt-following-head">
                  <h2>Following</h2>
                  <p>You’re not following anyone yet — so here are some accounts that are very good at making you forget the time.</p>
                </div>
                <div className="tt-following-list">
                  {['dailybrief', 'livia', 'tara', 'clara', 'kai'].map((k) => {
                    const p = PEOPLE[k];
                    return (
                      <button type="button" className="tt-following-row" key={k} onClick={() => setFeedTab('foryou')}>
                        <img src={personAvatar(p)} alt="" />
                        <div><strong>{p.name} {p.verified && <VerifiedBadge size={12} />}</strong><span>@{p.handle} · {p.followers} followers</span><em>{p.bio}</em></div>
                        <span className="tt-follow-btn">Follow</span>
                      </button>
                    );
                  })}
                </div>
                <div className="tt-following-cta">
                  <button type="button" className="tt-primary-btn" onClick={() => setFeedTab('foryou')}>Back to For You</button>
                  <span>The algorithm missed you.</span>
                </div>
              </div>
              <TikTokNav tab="feed" onTab={(t) => { setTab(t); sound.tap(); }} onPlus={() => { setCreateOpen(true); sound.tap(); }} />
            </>
          )}
        </div>
      ) : (
        <>
          <TikTokPages tab={tab} setTab={setTab} />
          <TikTokNav tab={tab} onTab={(t) => { setTab(t); sound.tap(); }} onPlus={() => { setCreateOpen(true); sound.tap(); }} />
        </>
      )}

      {creatorPage && <CreatorProfile creatorKey={creatorPage} onClose={() => setCreatorPage(null)} />}

      {sheet === 'comments' && (
        <CommentSheet item={item} variant="tiktok" theme="dark" onClose={() => setSheet(null)} />
      )}
      {sheet === 'share' && (
        <ShareSheet item={item} variant="tiktok" theme="dark" onClose={() => setSheet(null)} />
      )}

      {createOpen && (
        <div className="tt-create-overlay" data-no-swipe>
          <div className="tt-create-top">
            <button type="button" onClick={() => { setCreateOpen(false); sound.tap(); }}><X size={24} /></button>
            <span>Create</span>
            <button type="button" onClick={() => { setCreateOpen(false); pushToast('Posted. (To no one. It’s 1 AM.)', 'check'); }}>Post</button>
          </div>
          <div className="tt-create-preview">
            <div className="tt-create-preview-inner">
              <Sparkles size={26} />
              <strong>You open the camera.</strong>
              <span>Your face says: “why are we still awake?”</span>
            </div>
          </div>
          <div className="tt-create-modes"><button type="button" className="active">Camera</button><button type="button">Upload</button><button type="button">Templates</button><button type="button">LIVE</button></div>
          <div className="tt-create-controls">
            <button type="button" className="tt-create-side">Effects</button>
            <button type="button" className="tt-create-record" onClick={() => { sound.camera(); pushToast('Recorded 0.4 seconds of you blinking. Iconic.', 'camera'); }}><span /></button>
            <button type="button" className="tt-create-side">Flip</button>
          </div>
        </div>
      )}
    </div>
  );
}
