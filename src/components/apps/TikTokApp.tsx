import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Bell, Bookmark, Check, ChevronLeft, ChevronRight, Grid3x3, Heart, Home, Link2, Lock, Menu, MessageCircle, Music2, Pin, Play, Plus, Repeat2, Search, Share, ShoppingBag, SquarePen, Tv, UserPlus, Users, X,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { getAuthor, authorAvatar, authorKey, tiktokItemsBy, creatorsForApp, creatorLikesLabel, followersNow, profileItems } from '../../game/helpers';
import { START_MIN, formatCount } from '../../utils/time';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { POOLS, feedItemsBy, getItemById } from '../../game/content/config';
import { creatorArchive, hashSeed } from '../../game/content/archive';
import { friendOn, sinceLabel, useLive } from '../../game/social/live';
import { roomReel, roomsLive } from '../../game/social/live-rooms';
import type { ReelItem, StorySeed } from '../../game/types';
import { DirectRow, DirectThread, sortedThreads, unreadIn } from '../shared/Direct';
import { MoreSheet } from '../shared/Sheets';
import { Pic } from '../shared/Pic';
import { StoryViewer } from '../shared/StoryViewer';
import { gridOrder } from './IGCreatorProfile';
import { TikTokLive } from './TikTokLive';
import { ReelVideo } from '../shared/ReelVideo';
import { useReelDeck } from '../shared/useReelDeck';
import { CommentSheet, ShareSheet } from '../shared/Sheets';
import { AlgorithmSheet } from '../shared/AlgorithmSheet';
import { TikTokGlyph, VerifiedBadge } from '../shared/Icons';
import { FakeKeyboard } from '../shared/FakeKeyboard';
import { useEscapeKey } from '../shared/useEscape';
import { sound } from '../../utils/sound';

type TikTokTab = 'feed' | 'friends' | 'inbox' | 'profile' | 'search';

const EMPTY_REEL: ReelItem = { kind: 'reel', id: 'none', creator: 'dani', caption: '', sound: '', likes: 0, commentsCount: 0, saves: 0, shares: 0, media: '', tags: [], valence: {}, comments: [] };

function CaptionText({ text }: { text: string }) {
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

function TikTokTopTabs({ active, onChange, onSearch, onLive }: { active: 'following' | 'foryou'; onChange: (t: 'following' | 'foryou') => void; onSearch: () => void; onLive: () => void }) {
  return (
    <div className="tt-top">
      <button type="button" className="tt-live" onClick={() => { sound.tap(); onLive(); }} aria-label="LIVE">
        <Tv size={22} strokeWidth={2} /><i>LIVE</i>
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
  const ttInboxRead = useGame((s) => s.ttInboxRead);
  const ttFriendsSeen = useGame((s) => s.ttFriendsSeen);
  const fresh = useGame((s) => s.activity.filter((a) => a.app === 'tiktok' && a.unread).length);
  const dms = useGame((s) => unreadIn(s.dms, 'tt'));
  const inboxCount = (ttInboxRead ? 0 : 4) + fresh + dms + notifications.filter((n) => n.unread && !n.dm && (n.target === 'tiktok' || n.app === 'tiktok')).length;
  const friendsBadge = ttFriendsSeen ? 0 : 1;
  const item = (t: TikTokTab, icon: ReactNode, label: string, badge?: number) => (
    <button type="button" className={`tt-nav-btn ${tab === t ? 'active' : ''}`} onClick={() => { onTab(t); sound.tap(); }} aria-label={label}>
      <span className="tt-nav-icon">{icon}{badge ? <i className="tt-nav-badge">{badge > 99 ? '99+' : badge}</i> : null}</span>
      <span className="tt-nav-label">{label}</span>
    </button>
  );
  return (
    <div className="tt-nav">
      {item('feed', <Home size={22} fill={tab === 'feed' ? 'currentColor' : 'none'} strokeWidth={2.2} />, 'Home')}
      {item('friends', <Users size={22} strokeWidth={2.1} />, 'Friends', friendsBadge)}
      <button type="button" className="tt-create" onClick={onPlus} aria-label="Create"><span><Plus size={20} strokeWidth={3} color="#111" /></span></button>
      {item('inbox', <MessageCircle size={22} strokeWidth={2.1} />, 'Inbox', inboxCount)}
      {item('profile', <img className="tt-nav-avatar" src="assets/avatars/m19.jpg" alt="" />, 'Profile')}
    </div>
  );
}

function TikTokPages({
  tab,
  setTab,
  onOpenCreator,
  onOpenReel,
  onLive,
  chat,
  onChat,
}: {
  tab: TikTokTab;
  setTab: (t: TikTokTab) => void;
  onOpenCreator: (key: string) => void;
  onOpenReel: (id: string) => void;
  onLive: (key: string) => void;
  chat: string | null;
  onChat: (key: string | null) => void;
}) {
  const [activityOpen, setActivityOpen] = useState(false);
  const [compose, setCompose] = useState(false);
  const dms = useGame((s) => s.dms);
  const activity = useGame((s) => s.activity);
  const startDm = useGame((s) => s.startDm);
  const drafts = useGame((s) => s.ttDrafts);
  const now = useGame((s) => s.timeMin);
  const [inboxFilter, setInboxFilter] = useState<'all' | 'likes' | 'comments' | 'followers'>('all');
  const [query, setQuery] = useState('');
  const [searchFocus, setSearchFocus] = useState(false);
  const [profileTab, setProfileTab] = useState<'videos' | 'reposts' | 'liked'>('videos');
  const pushToast = useGame((s) => s.pushToast);
  const followed = useGame((s) => s.followed);
  const interactions = useGame((s) => s.interactions);
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const registerSearch = useGame((s) => s.registerSearch);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = ['why is everyone tired at 3am', 'rent increase 2026', 'cortisol face', '5am routine', 'quiet quitting', 'apology video', 'tradwife sourdough'];
  const q = query.trim().toLowerCase().replace(/^#/, '');
  const searchResults = useMemo(() => {
    if (!q) return [];
    return (POOLS.ttForYou as ReelItem[]).filter((i) => i.kind === 'reel' && (i.caption.toLowerCase().includes(q) || i.tags.some((t) => t.includes(q)) || getAuthor(i).handle.includes(q) || getAuthor(i).name.toLowerCase().includes(q) || i.creator.includes(q) || i.sound.toLowerCase().includes(q))).slice(0, 12);
  }, [q]);
  const searchAccounts = useMemo(() => {
    if (!q) return [];
    return creatorsForApp('tiktok')
      .filter((k) => PEOPLE[k] && (PEOPLE[k].handle.includes(q) || PEOPLE[k].name.toLowerCase().includes(q) || (PEOPLE[k].bio || '').toLowerCase().includes(q) || (PEOPLE[k].category || '').toLowerCase().includes(q) || (PEOPLE[k].archetype || '').toLowerCase().includes(q)))
      .slice(0, 4);
  }, [q]);
  const searchTags = useMemo(() => {
    if (!q) return [];
    const set = new Set<string>();
    for (const it of POOLS.ttForYou as ReelItem[]) for (const tag of it.tags) if (tag.includes(q)) set.add(tag);
    return Array.from(set).slice(0, 6);
  }, [q]);
  const likedReels = Object.entries(interactions).filter(([, v]) => v.liked).map(([id]) => getItemById(id)).filter((i): i is ReelItem => !!i && i.kind === 'reel');
  const repostedReels = Object.entries(interactions).filter(([, v]) => v.reposted).map(([id]) => getItemById(id)).filter((i): i is ReelItem => !!i && i.kind === 'reel');

  const inboxRows = [
    { img: 'assets/avatars/w26.jpg', name: 'maya_lin', text: 'liked your comment “this is so real”', time: '2m', thumb: 'assets/media/ai_igp-maya-rooftop_1.jpg', unread: true, kind: 'likes' },
    { img: 'assets/media/ai_tt-news-alert.jpg', name: 'Daily Brief Now', text: 'replied to your comment: “Source?”', time: '14m', thumb: 'assets/media/ai_tt-news-alert.jpg', unread: true, kind: 'comments' },
    { img: 'assets/avatars/w35.jpg', name: 'datingdiary', text: 'started following you', time: '1h', unread: true, kind: 'followers', followBack: true, followKey: 'nia' },
    { img: 'assets/avatars/m57.jpg', name: 'deeppill.podcast', text: 'liked your comment “what water bottle”', time: '1h', unread: true, kind: 'likes' },
    { img: 'assets/avatars/w33.jpg', name: 'chloe.talks', text: 'replied to your comment: “2016 was 10 years ago?!”', time: '2h', unread: false, kind: 'comments' },
    { img: 'assets/avatars/m11.jpg', name: '4am.bro', text: 'started following you', time: '3h', unread: false, kind: 'followers', followBack: true, followKey: 'cole' },
    { img: 'assets/avatars/w90.jpg', name: 'redflag.radio', text: 'liked your comment “#4 is the one”', time: '4h', unread: false, kind: 'likes' },
  ];
  const filteredInbox = inboxRows.filter((r) => inboxFilter === 'all' || r.kind === inboxFilter);

  const searchSubmit = () => {
    setSearchFocus(false);
    inputRef.current?.blur();
    if (query.trim()) {
      registerSearch();
    }
  };

  if (tab === 'friends') {
    // What your friends reposted, newest first, the way the real Friends tab works.
    const reposts = (POOLS.ttForYou as ReelItem[]).filter((i) => i.kind === 'reel' && !i.ad).map((i) => ({ item: i, friend: friendOn(i) })).filter((x) => x.friend).slice(0, 10);
    return (
      <div className="tt-page tt-friends-page">
        <div className="tt-page-head"><h1>Friends</h1><button type="button" className="tt-icon-plain" aria-label="Find friends" onClick={() => setTab('search')}><UserPlus size={22} /></button></div>
        <div className="tt-friend-cards">
          {reposts.map(({ item: it, friend }, i) => (
            <button type="button" key={it.id} className="tt-friend-card" data-item-id={it.id} onClick={() => onOpenReel(it.id)}>
              <Pic src={it.media} loading="lazy" />
              <span className="tt-friend-who"><img src={personAvatar(PEOPLE[friend!.key])} alt="" /><b>{PEOPLE[friend!.key].name.split(' ')[0]}</b> {friend!.verb} · {i * 2 + 1}h</span>
              <span className="tt-friend-what"><strong>{getAuthor(it).handle}</strong>{it.caption.split('\n')[0].slice(0, 60)}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'inbox') {
    const fresh = activity.filter((a) => a.app === 'tiktok');
    if (chat) return <DirectThread key={chat} threadKey={chat} onBack={() => onChat(null)} onOpenProfile={onOpenCreator} onOpenItem={onOpenReel} />;
    if (activityOpen) {
      return (
        <div className="tt-page tt-inbox-page">
          <div className="tt-page-head"><button type="button" className="tt-icon-plain" aria-label="Back to inbox" onClick={() => { sound.tap(); setActivityOpen(false); }}><ChevronLeft size={25} /></button><h1>Activity</h1><span className="tt-icon-plain" /></div>
          <div className="tt-inbox-tabs">
            {([['all', 'All'], ['likes', 'Likes'], ['comments', 'Comments'], ['followers', 'Followers']] as const).map(([k, l]) => (
              <button type="button" key={k} className={inboxFilter === k ? 'active' : ''} onClick={() => { setInboxFilter(k); sound.tap(); }}>{l}</button>
            ))}
          </div>
          <div className="tt-inbox-list">
            {fresh.filter((a) => inboxFilter === 'all' || a.kind === inboxFilter).map((a) => (
              <button type="button" className="tt-inbox-row" key={a.id} onClick={() => { if (a.itemId) onOpenReel(a.itemId); }}>
                <span className="tt-inbox-avatar"><img src={personAvatar(PEOPLE[a.by])} alt="" /></span>
                <div className="tt-inbox-body"><div className="tt-inbox-name">{PEOPLE[a.by].handle} <span>· {sinceLabel(now - a.at, true)}</span></div><div className="tt-inbox-text">{a.text}</div></div>
                {a.thumb && <span className="tt-inbox-thumb"><Pic src={a.thumb} /></span>}
              </button>
            ))}
            {filteredInbox.map((r) => {
              const on = !!r.followKey && followed.includes(r.followKey);
              return (
                <div className="tt-inbox-row" key={r.name + r.kind}>
                  <span className="tt-inbox-avatar"><img src={r.img} alt="" /></span>
                  <div className="tt-inbox-body"><div className="tt-inbox-name">{r.name} <span>· {r.time}</span></div><div className="tt-inbox-text">{r.text}</div></div>
                  {r.followKey ? <button type="button" className={`tt-followback ${on ? 'on' : ''}`} onClick={() => toggleFollowAuthor(r.followKey!)}>{on ? 'Friends' : 'Follow back'}</button> : r.thumb ? <img className="tt-inbox-thumb" src={r.thumb} alt="" /> : null}
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    const rooms = roomsLive(now - START_MIN);
    const last = fresh[0];
    return (
      <div className="tt-page tt-inbox-page">
        <div className="tt-page-head"><button type="button" className="tt-icon-plain" aria-label="Add friends" onClick={() => setTab('search')}><UserPlus size={22} /></button><h1>Inbox</h1><button type="button" className="tt-icon-plain" aria-label="New chat" onClick={() => { sound.tap(); setCompose(true); }}><SquarePen size={21} /></button></div>
        <div className="tt-inbox-stories">
          {rooms.map((r) => <button type="button" key={r.key} onClick={() => onLive(r.key)}><span className="live"><img src={personAvatar(PEOPLE[r.key])} alt="" /><i>LIVE</i></span>{PEOPLE[r.key].name.split(' ')[0]}</button>)}
          {['sofia', 'rae', 'matt', 'luke'].map((k) => <button type="button" key={k} onClick={() => onChat(startDm('tt', k))}><span><img src={personAvatar(PEOPLE[k])} alt="" /></span>{PEOPLE[k].name.split(' ')[0]}</button>)}
        </div>
        <button type="button" className="tt-inbox-row" onClick={() => { setInboxFilter('followers'); setActivityOpen(true); sound.tap(); }}><span className="tt-inbox-chip" style={{ background: '#20b8f5' }}><Users size={21} /></span><div className="tt-inbox-body"><div className="tt-inbox-name">New followers</div><div className="tt-inbox-text">datingdiary started following you</div></div><ChevronRight size={16} /></button>
        <button type="button" className="tt-inbox-row tt-activity-row" onClick={() => { setInboxFilter('all'); setActivityOpen(true); sound.tap(); }}><span className="tt-inbox-chip" style={{ background: '#fe2c55' }}><Bell size={20} /></span><div className="tt-inbox-body"><div className="tt-inbox-name">Activity</div><div className="tt-inbox-text">{last ? `${PEOPLE[last.by].handle} ${last.text}` : 'maya_lin liked your comment'}</div></div><ChevronRight size={16} /></button>
        <div className="tt-dm-list">{sortedThreads(dms, 'tt').map((t) => <DirectRow key={t.key} thread={t} onOpen={() => onChat(t.key)} />)}</div>
        {compose && <MoreSheet title="New message" theme="dark" variant="tiktok" onClose={() => setCompose(false)} options={['sofia', 'maya', 'rae', 'matt', 'luke'].map((k) => ({ key: k, label: PEOPLE[k].name, sub: `@${PEOPLE[k].handle}`, icon: <img className="more-avatar" src={personAvatar(PEOPLE[k])} alt="" />, onClick: () => onChat(startDm('tt', k)) }))} />}
      </div>
    );
  }

  if (tab === 'search') {
    const hasResults = searchResults.length > 0 || searchAccounts.length > 0 || searchTags.length > 0;
    return (
      <div className={`tt-page tt-search-page ${searchFocus ? 'kb-open' : ''}`}>
        <div className="tt-search-top">
          <button type="button" className="tt-icon-plain" aria-label="Back" onClick={() => { setSearchFocus(false); setTab('feed'); sound.tap(); }}><ChevronLeft size={26} /></button>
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
            {query && <button type="button" aria-label="Clear search" onPointerDown={(e) => e.preventDefault()} onClick={() => setQuery('')}><X size={15} /></button>}
          </div>
          <button type="button" className="tt-search-cancel" onClick={() => { setSearchFocus(false); searchSubmit(); }}>Search</button>
        </div>
        <div className="tt-search-body">
          {!q ? (
            <>
              <div className="tt-section-title">Trending searches</div>
              <div className="tt-trending">
                {suggestions.map((s, i) => (
                  <button type="button" key={s} onClick={() => { setQuery(s); setSearchFocus(false); registerSearch(); }}>
                    <span className="tt-trend-num">{i + 1}</span>
                    <span className="tt-trend-text">{s}</span>
                    <span className="tt-trend-meta">{['2.4M', '884K', '612K', '301K', '98K', '77K', '41K'][i]} videos</span>
                    {i < 3 && <i className="tt-trend-hot">HOT</i>}
                  </button>
                ))}
              </div>
              <div className="tt-section-title" style={{ marginTop: 18 }}>You may like</div>
              <div className="tt-search-grid">
                {(POOLS.ttForYou as ReelItem[]).slice(2, 8).map((it) => it.kind === 'reel' && (
                  <button type="button" key={it.id} className="tt-search-tile" data-item-id={it.id} onClick={() => { sound.tap(); onOpenReel(it.id); }}>
                    <span className="tt-search-thumb">
                      <Pic src={it.media} />
                      <span className="tt-tile-likes"><Heart size={11} fill="#fff" color="#fff" strokeWidth={0} /> {formatCount(it.likes)}</span>
                    </span>
                    <span className="tt-search-info">
                      <strong>{it.caption.split('\n')[0].slice(0, 64)}</strong>
                      <em>@{getAuthor(it).handle}</em>
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : hasResults ? (
            <>
              {searchAccounts.length > 0 && (
                <>
                  <div className="tt-section-title">Accounts</div>
                  <div className="tt-search-accounts">
                    {searchAccounts.map((k) => {
                      const p = PEOPLE[k];
                      const on = followed.includes(k);
                      return (
                        <div className="tt-search-account" key={k}>
                          <button type="button" className="tt-search-account-open" onClick={() => { setSearchFocus(false); inputRef.current?.blur(); sound.tap(); onOpenCreator(k); }}>
                            <img src={personAvatar(p)} alt="" />
                            <div><strong>{p.name} {p.verified && <VerifiedBadge size={11} />}</strong><span>@{p.handle} · {p.followers} followers</span></div>
                          </button>
                          <button type="button" className={`tt-follow-btn ${on ? 'on' : ''}`} onClick={() => { toggleFollowAuthor(k); pushToast(on ? `Unfollowed @${p.handle}` : `Following @${p.handle}`, 'userCheck', 'good'); }}>{on ? 'Following' : 'Follow'}</button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
              {searchTags.length > 0 && (
                <>
                  <div className="tt-section-title" style={{ marginTop: 18 }}>Hashtags</div>
                  <div className="tt-search-tags">
                    {searchTags.map((tag) => (
                      <button type="button" key={tag} className="tt-search-tag" onClick={() => { setQuery(tag); setSearchFocus(false); }}>#{tag}</button>
                    ))}
                  </div>
                </>
              )}
              {searchResults.length > 0 && (
                <>
                  <div className="tt-section-title" style={{ marginTop: 18 }}>Videos</div>
                  <div className="tt-search-grid">
                    {searchResults.map((it) => it.kind === 'reel' && (
                      <button type="button" key={it.id} className="tt-search-tile" data-item-id={it.id} onClick={() => { setSearchFocus(false); inputRef.current?.blur(); sound.tap(); registerSearch(); onOpenReel(it.id); }}>
                        <span className="tt-search-thumb">
                          <Pic src={it.media} />
                          <span className="tt-tile-likes"><Heart size={11} fill="#fff" color="#fff" strokeWidth={0} /> {formatCount(it.likes)}</span>
                        </span>
                        <span className="tt-search-info">
                          <strong>{it.caption.split('\n')[0].slice(0, 64)}</strong>
                          <em>@{getAuthor(it).handle}</em>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="tt-empty-search">
              <Search size={26} />
              <strong>No results for “{query.trim()}”</strong>
              <span>Try a different search</span>
            </div>
          )}
        </div>
        {searchFocus && (
          <div className="tt-search-kb">
            <FakeKeyboard theme="dark" value={query} onChange={setQuery} onSubmit={searchSubmit} returnLabel="search" suggestions={['cortisol', 'tradwife', '5am routine']} />
          </div>
        )}
      </div>
    );
  }

  const shown = profileTab === 'liked' ? likedReels : profileTab === 'reposts' ? repostedReels : [];
  return (
    <div className="tt-page tt-profile-page">
      <div className="tt-profile-top">
        <button type="button" className="tt-icon-plain" aria-label="Add friends" onClick={() => setTab('search')}><UserPlus size={22} /></button>
        <span className="tt-profile-handle">You</span>
        <button type="button" className="tt-icon-plain" aria-label="Settings and customization" onClick={() => useGame.getState().setModal('customize')}><Menu size={24} /></button>
      </div>
      <div className="tt-creator-head">
        <img src="assets/avatars/m19.jpg" alt="" className="tt-creator-avatar" />
        <span className="tt-creator-handle">@night.scroller</span>
        <div className="tt-creator-stats">
          <div><strong>{284 + followed.length}</strong><span>Following</span></div>
          <div><strong>193</strong><span>Followers</span></div>
          <div><strong>0</strong><span>Likes</span></div>
        </div>
        <div className="tt-creator-btns">
          <button type="button" className="tt-msg-btn" onClick={() => useGame.getState().setModal('customize')}>Edit profile</button>
          <button type="button" className="tt-msg-btn" onClick={() => pushToast('Link copied', 'link', 'good')}>Share profile</button>
        </div>
        <p className="tt-creator-bio">mostly here to watch</p>
      </div>
      <div className="tt-profile-tabs">
        <button type="button" aria-label="Videos" className={profileTab === 'videos' ? 'active' : ''} onClick={() => { setProfileTab('videos'); sound.tap(); }}><Grid3x3 size={20} /></button>
        <button type="button" aria-label="Reposts" className={profileTab === 'reposts' ? 'active' : ''} onClick={() => { setProfileTab('reposts'); sound.tap(); }}><Repeat2 size={20} /></button>
        <button type="button" aria-label="Liked" className={profileTab === 'liked' ? 'active' : ''} onClick={() => { setProfileTab('liked'); sound.tap(); }}><Heart size={20} /></button>
      </div>
      {profileTab === 'videos' && drafts > 0 ? (
        <div className="tt-profile-grid"><button type="button" className="tt-profile-tile" onClick={() => pushToast('Only you can see your drafts', 'lock')}><Pic src="assets/media/bedroom.jpg#c=50,60,1.5,c" /><em className="tt-draft">Drafts: {drafts}</em></button></div>
      ) : shown.length === 0 ? (
        <div className="tt-profile-empty">
          <strong>{profileTab === 'videos' ? 'No videos yet' : profileTab === 'liked' ? 'Nothing liked yet' : 'No reposts yet'}</strong>
          <span>{profileTab === 'videos' ? 'Videos you post will appear here.' : profileTab === 'liked' ? 'Videos you liked will appear here.' : 'Videos you repost will appear here.'}</span>
        </div>
      ) : (
        <div className="tt-profile-grid">
          {shown.map((it) => (
            <button type="button" key={it.id} className="tt-profile-tile" onClick={() => { sound.tap(); onOpenReel(it.id); }}>
              <Pic src={it.media} />
              <span><Play size={11} fill="#fff" /> {formatCount(Math.round(it.likes * 9))}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CreatorProfile({ creatorKey, onClose, onOpenReel, onMessage, onLive }: { creatorKey: string; onClose: () => void; onOpenReel: (id: string) => void; onMessage: (key: string) => void; onLive: (key: string) => void }) {
  const p = PEOPLE[creatorKey];
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const isFollowing = useGame((s) => s.followed.includes(creatorKey));
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const setProfileOpen = useGame((s) => s.setProfileOpen);
  const pushToast = useGame((s) => s.pushToast);
  const [tab, setTab] = useState<'videos' | 'reposts' | 'liked'>('videos');
  const [slides, setSlides] = useState<{ slides: StorySeed[]; title: string } | null>(null);
  const [menu, setMenu] = useState(false);
  useEffect(() => { setProfileOpen(creatorKey); return () => setProfileOpen(null); }, [creatorKey, setProfileOpen]);
  const items = gridOrder(profileItems(creatorKey, 'tiktok', elapsed), elapsed) as ReelItem[];
  const highlights = useMemo(() => creatorArchive(creatorKey, feedItemsBy(creatorKey)).highlights, [creatorKey]);
  const reposts = useMemo(() => (POOLS.ttForYou as ReelItem[]).filter((i) => i.kind === 'reel' && !i.ad && i.creator !== creatorKey && hashSeed(creatorKey + i.id) % 6 === 0).slice(0, 9), [creatorKey]);
  const isLive = roomsLive(elapsed).some((r) => r.key === creatorKey);
  const grid = tab === 'videos' ? items : tab === 'reposts' ? reposts : [];
  return (
    <div className="tt-creator-page" data-no-swipe>
      <div className="tt-creator-top">
        <button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={26} /></button>
        <div className="tt-creator-top-actions">
          <button type="button" onClick={() => pushToast(isFollowing ? 'You’ll be notified when they post' : 'Follow them to get notifications', 'bell')} aria-label="Notifications"><Bell size={21} /></button>
          <button type="button" onClick={() => setMenu(true)} aria-label="Share"><Share size={20} /></button>
        </div>
      </div>
      <div className="tt-creator-head">
        <button type="button" className={`tt-creator-photo ${isLive ? 'live' : ''}`} aria-label={isLive ? 'Watch LIVE' : 'Profile photo'} onClick={() => { if (isLive) onLive(creatorKey); }}><img src={personAvatar(p)} alt="" className="tt-creator-avatar" />{isLive && <i>LIVE</i>}</button>
        <strong className="tt-creator-name">{p.name}</strong>
        <span className="tt-creator-handle">@{p.handle} {p.verified && <VerifiedBadge size={12} />}</span>
        <div className="tt-creator-stats">
          <div><strong>{p.following || String(90 + (hashSeed(creatorKey) % 700))}</strong><span>Following</span></div>
          <div><strong>{followersNow(creatorKey, elapsed, isFollowing)}</strong><span>Followers</span></div>
          <div><strong>{creatorLikesLabel(items)}</strong><span>Likes</span></div>
        </div>
        <div className="tt-creator-btns">
          <button type="button" className={`tt-follow-btn ${isFollowing ? 'on' : ''}`} onClick={() => { toggleFollowAuthor(creatorKey); sound.tap(); }}>{isFollowing ? 'Following' : 'Follow'}</button>
          <button type="button" className="tt-msg-btn" onClick={() => onMessage(creatorKey)}>Message</button>
        </div>
        <p className="tt-creator-bio">{p.bio}</p>
        {p.link && <button type="button" className="tt-creator-link" onClick={() => pushToast({ aside: `${p.link}. You closed it in four seconds.` })}><Link2 size={13} /> {p.link}</button>}
      </div>
      {highlights.length > 0 && (
        <div className="tt-highlights">{highlights.slice(0, 5).map((h) => <button type="button" key={h.id} onClick={() => { sound.tap(); setSlides({ slides: h.slides, title: h.title }); }}><span><Pic src={h.cover} /></span>{h.title}</button>)}</div>
      )}
      <div className="tt-creator-tabs">
        <button type="button" aria-label="Videos" className={tab === 'videos' ? 'active' : ''} onClick={() => { setTab('videos'); sound.tap(); }}><Grid3x3 size={20} /></button>
        <button type="button" aria-label="Reposts" className={tab === 'reposts' ? 'active' : ''} onClick={() => { setTab('reposts'); sound.tap(); }}><Repeat2 size={20} /></button>
        <button type="button" aria-label="Liked" className={tab === 'liked' ? 'active' : ''} onClick={() => { setTab('liked'); sound.tap(); }}><Heart size={20} /></button>
      </div>
      {tab === 'liked' ? (
        <div className="tt-profile-empty"><div className="tt-profile-empty-icon"><Lock size={20} /></div><strong>This user’s liked videos are private</strong><span>Videos liked by {p.handle} are currently hidden.</span></div>
      ) : (
        <div className="tt-creator-grid">
          {grid.map((it) => (
            <button type="button" key={it.id} className="tt-profile-tile" data-item-id={it.id} onClick={() => { sound.tap(); onOpenReel(it.id); }} aria-label={`Play video by ${getAuthor(it).handle}`}>
              <Pic src={it.media} loading="lazy" />
              <span><Play size={11} fill="#fff" /> {formatCount(Math.round(it.likes * (8 + (hashSeed(it.id) % 60) / 10)))}</span>
              {tab === 'videos' && it.pinned && <em className="tt-pin-badge"><Pin size={9} fill="currentColor" /> Pinned</em>}
            </button>
          ))}
        </div>
      )}
      {slides && <StoryViewer app="tiktok" startIndex={0} slides={slides.slides} title={slides.title} onClose={() => setSlides(null)} />}
      {menu && <MoreSheet theme="dark" variant="tiktok" onClose={() => setMenu(false)} options={[
        { key: 'copy', label: 'Copy link', onClick: () => pushToast('Link copied', 'link', 'good') },
        { key: 'block', label: 'Block', danger: true, onClick: () => { pushToast(`Blocked ${p.handle}`); onClose(); } },
        { key: 'report', label: 'Report', danger: true, onClick: () => pushToast('Thanks for letting us know', 'flag') },
      ]} />}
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
  const [createMode, setCreateMode] = useState<'10m' | '60s' | '15s' | 'Photo'>('15s');
  const [recording, setRecording] = useState(false);
  const [liveKey, setLiveKey] = useState<string | null | false>(false);
  const [chat, setChat] = useState<string | null>(null);
  const deepLink = useGame((s) => s.deepLink);
  const clearDeepLink = useGame((s) => s.clearDeepLink);
  const startDm = useGame((s) => s.startDm);
  const markActivityRead = useGame((s) => s.markActivityRead);
  const deck = useReelDeck('ttForYou', 'ttForYou', 'tiktok', 'foryou');
  const item = deck.item;
  const counts = useLive(item || EMPTY_REEL, !!item && tab === 'feed' && !deck.paused);

  const markTtInboxRead = useGame((s) => s.markTtInboxRead);
  const markTtFriendsSeen = useGame((s) => s.markTtFriendsSeen);
  const markNotificationsRead = useGame((s) => s.markNotificationsRead);
  useEffect(() => {
    if (tab === 'inbox') {
      markTtInboxRead();
      markNotificationsRead('tiktok');
      markActivityRead('tiktok');
    }
    if (tab === 'friends') markTtFriendsSeen();
  }, [tab, markTtInboxRead, markTtFriendsSeen, markNotificationsRead, markActivityRead]);

  const interactions = useGame((s) => s.interactions);
  const followedKeys = useGame((s) => s.followed);
  const userComments = useGame((s) => s.userComments);
  const engage = useGame((s) => s.engage);
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const jumpToReel = useGame((s) => s.jumpToReel);
  const pushToast = useGame((s) => s.pushToast);
  const [whyItem, setWhyItem] = useState<ReelItem | null>(null);

  const handleOpenCreator = (key: string) => {
    if (!PEOPLE[key] || (tiktokItemsBy(key).length === 0 && profileItems(key, 'tiktok', 0).length === 0)) {
      pushToast('This account is private', 'lock');
      return;
    }
    sound.tap();
    setCreatorPage(key);
  };

  const openLive = (key: string | null) => { setCreatorPage(null); setSheet(null); setLiveKey(key); };
  const openChat = (person: string) => { setCreatorPage(null); setLiveKey(false); setTab('inbox'); setChat(startDm('tt', person)); };

  // A tapped notification lands on the video, chat or LIVE it was about.
  useEffect(() => {
    if (deepLink?.app !== 'tiktok') return;
    clearDeepLink();
    if (deepLink.dm) { setTab('inbox'); setChat(deepLink.dm); } else if (deepLink.item?.startsWith('live:')) openLive(deepLink.item.slice(5)); else if (deepLink.item) handleOpenReel(deepLink.item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deepLink]);

  const handleOpenReel = (id: string) => {
    if (getItemById(id)?.kind !== 'reel') return;
    setChat(null);
    jumpToReel('ttForYou', 'ttForYou', id);
    setTab('feed');
    setFeedTab('foryou');
    setCreatorPage(null);
    setSheet(null);
    setWhyItem(null);
    sound.tap();
  };

  // Escape closes the topmost TikTok surface (sheet → creator → create → non-feed tab).
  useEscapeKey(() => {
    if (whyItem) { setWhyItem(null); return; }
    if (sheet) { setSheet(null); return; }
    if (creatorPage) { setCreatorPage(null); return; }
    if (createOpen) { setCreateOpen(false); setRecording(false); return; }
    if (tab !== 'feed') { setTab('feed'); setFeedTab('foryou'); sound.tap(); }
  });

  const inter = item ? interactions[item.id] || {} : {};
  const author = item ? getAuthor(item) : null;
  const commentCount = item ? counts.comments + (userComments[item.id]?.length || 0) : 0;
  const friend = item ? friendOn(item) : null;

  if (!item) {
    return <div className="tt-app"><div className="tt-loading"><TikTokGlyph size={40} color="#fff" /><span>Loading For You…</span></div></div>;
  }

  const liked = !!inter.liked;
  const saved = !!inter.saved;
  const shared = !!inter.shared;
  const followed = followedKeys.includes(authorKey(item));
  const paused = deck.paused;
  const followedReels = followedKeys.flatMap((k) => (PEOPLE[k] ? (profileItems(k, 'tiktok', useGame.getState().timeMin - START_MIN) as ReelItem[]).slice(0, 4) : []));
  const suggestedCreators = ['dailybrief', 'livia', 'tara', 'clara', 'kai', 'claire', 'marcus', 'hannah', 'kenji'].filter((k) => PEOPLE[k]);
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
                        <ReelVideo item={slot} paused={i !== 1 || paused || liveKey !== false || createOpen} />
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
                  </div>
                )}

                <div className="tt-progress"><span key={item.id} className={paused ? 'paused' : ''} style={{ animationDuration: `${duration}s` }} /></div>

                <TikTokTopTabs
                  active="foryou"
                  onChange={(t) => setFeedTab(t)}
                  onSearch={() => { setTab('search'); sound.tap(); }}
                  onLive={() => openLive(null)}
                />

                <div className="tt-rail">
                  <div className="tt-rail-avatar-wrap">
                    <button type="button" className="tt-rail-avatar" onClick={() => { setCreatorPage(item.creator); sound.tap(); }} aria-label={`Open @${author?.handle} profile`}>
                      <img src={authorAvatar(item)} alt="" />
                    </button>
                    <button
                      type="button"
                      className={`tt-follow-bubble ${followed ? 'followed' : ''}`}
                      aria-label={followed ? `Unfollow @${author?.handle}` : `Follow @${author?.handle}`}
                      onClick={() => { engage(item.id, 'follow'); pushToast(followed ? `Unfollowed @${author?.handle}` : `Following @${author?.handle}`, 'userCheck', 'good'); }}
                    >
                      {followed ? <Check size={11} strokeWidth={3.2} /> : <Plus size={12} strokeWidth={3} />}
                    </button>
                  </div>
                  <button type="button" className={`tt-rail-btn ${liked ? 'liked' : ''}`} onClick={() => engage(item.id, 'like')} aria-label="Like">
                    <Heart size={33} fill={liked ? '#FE2C55' : 'rgba(0,0,0,0)'} color={liked ? '#FE2C55' : '#fff'} strokeWidth={1.9} />
                    <span>{formatCount(counts.likes + (liked ? 1 : 0))}</span>
                  </button>
                  <button type="button" className="tt-rail-btn" onClick={() => openSheet('comments')} aria-label="Comments">
                    <MessageCircle size={32} fill="#fff" color="#fff" strokeWidth={1.2} />
                    <span>{formatCount(commentCount)}</span>
                  </button>
                  <button type="button" className={`tt-rail-btn ${saved ? 'saved' : ''}`} onClick={() => { engage(item.id, 'save'); pushToast(saved ? 'Removed from Favorites' : 'Added to Favorites', 'bookmark', 'good'); }} aria-label="Save">
                    <Bookmark size={30} fill={saved ? '#FFC107' : '#fff'} color={saved ? '#FFC107' : '#fff'} strokeWidth={1.4} />
                    <span>{formatCount(counts.saves + (saved ? 1 : 0))}</span>
                  </button>
                  <button type="button" className="tt-rail-btn" onClick={() => openSheet('share')} aria-label="Share">
                    <Share size={31} fill="#fff" color="#fff" strokeWidth={1.4} />
                    <span>{formatCount(counts.shares + (shared ? 1 : 0))}</span>
                  </button>
                  <button type="button" className={`tt-disc ${paused ? 'paused' : ''}`} onClick={() => pushToast(`♫ ${item.sound}`, 'music')} aria-label="Sound">
                    <img src={item.media} alt="" />
                  </button>
                </div>

                <div className="tt-meta">
                  {friend && <span className="friend-on"><img src={personAvatar(PEOPLE[friend.key])} alt="" />{PEOPLE[friend.key].name.split(' ')[0]} {friend.verb}</span>}
                  {item.product && (
                    <button
                      type="button"
                      className="tt-shop-pill"
                      onClick={() => {
                        engage(item.id, 'ad');
                        pushToast({ text: 'Added to cart', aside: `${item.product!.price} for ${item.product!.name.toLowerCase()}. At this hour.` }, 'bag', 'good');
                      }}
                    >
                      <span className="tt-shop-icon"><ShoppingBag size={13} /></span>
                      <span className="tt-shop-copy"><strong>{item.product.name}</strong><em>{item.product.price}{item.product.sold ? ` · ${item.product.sold}` : ''}</em></span>
                      <ChevronRight size={13} />
                    </button>
                  )}
                  <div className="tt-meta-user">
                    <strong>{author?.name}</strong>{author?.verified && <VerifiedBadge size={13} />}
                    {item.ad ? (
                      <span className="tt-verified-dot">· Sponsored</span>
                    ) : (
                      <button
                        type="button"
                        className={`tt-meta-follow ${followed ? 'on' : ''}`}
                        onClick={() => {
                          engage(item.id, 'follow');
                          pushToast(followed ? `Unfollowed @${author?.handle}` : `Following @${author?.handle}`, 'userCheck', 'good');
                        }}
                      >
                        {followed ? 'Following' : 'Follow'}
                      </button>
                    )}
                  </div>
                  <p className={`tt-caption ${expandedId === item.id ? 'expanded' : ''}`}>
                    <CaptionText text={item.caption} />
                    {item.caption.length > 72 && (
                      <button type="button" className="tt-more" onClick={(e) => { e.stopPropagation(); setExpandedId(expandedId === item.id ? null : item.id); sound.tap(); }}>
                        {expandedId === item.id ? ' less' : '... more'}
                      </button>
                    )}
                  </p>
                  {item.aiGenerated && (
                    <div className="tt-ai-row"><span className="tt-ai-label">Creator labeled as AI-generated</span></div>
                  )}
                  <div className="tt-sound" onClick={() => pushToast(`♫ ${item.sound}`, 'music')}>
                    <Music2 size={14} />
                    <div className="tt-sound-track"><span>{item.sound}</span></div>
                  </div>
                </div>
              </div>

              {!chat && <TikTokNav tab={tab} onTab={(t) => { setTab(t); sound.tap(); }} onPlus={() => { setCreateOpen(true); sound.tap(); }} />}
            </>
          ) : (
            <>
              <div className="tt-following-page">
                <TikTokTopTabs active="following" onChange={(t) => setFeedTab(t)} onSearch={() => setTab('search')} onLive={() => openLive(null)} />
                <div className="tt-following-head">
                  {followedReels.length === 0 && <><h2>Trending creators</h2><p>Follow an account to see their latest videos here.</p></>}
                </div>
                {followedReels.length > 0 && (
                  <div className="tt-following-grid">
                    {followedReels.slice(0, 9).map((r) => (
                      <button type="button" key={r.id} className="tt-following-tile" data-item-id={r.id} onClick={() => handleOpenReel(r.id)}>
                        <img src={r.media} alt="" />
                        <span><Play size={11} fill="#fff" /> {formatCount(Math.round(r.likes / 9))}</span>
                        <em>@{getAuthor(r).handle}</em>
                      </button>
                    ))}
                  </div>
                )}
                <div className="tt-section-title" style={{ padding: '14px 16px 8px' }}>{followedReels.length > 0 ? 'More accounts to follow' : 'Suggested accounts'}</div>
                <div className="tt-following-list">
                  {suggestedCreators.map((k) => {
                    const p = PEOPLE[k];
                    const on = followedKeys.includes(k);
                    return (
                      <div className="tt-following-row" key={k}>
                        <button type="button" className="tt-following-open" onClick={() => handleOpenCreator(k)}>
                          <img src={personAvatar(p)} alt="" />
                          <div><strong>{p.name} {p.verified && <VerifiedBadge size={12} />}</strong><span>@{p.handle} · {p.followers} followers</span><em>{p.bio}</em></div>
                        </button>
                        <button
                          type="button"
                          className={`tt-follow-btn ${on ? 'on' : ''}`}
                          onClick={() => {
                            toggleFollowAuthor(k);
                            pushToast(on ? `Unfollowed @${p.handle}` : `Following @${p.handle}`, 'userCheck', 'good');
                          }}
                        >
                          {on ? 'Following' : 'Follow'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
              <TikTokNav tab="feed" onTab={(t) => { setTab(t); sound.tap(); }} onPlus={() => { setCreateOpen(true); sound.tap(); }} />
            </>
          )}
        </div>
      ) : (
        <>
          <TikTokPages tab={tab} setTab={setTab} onOpenCreator={handleOpenCreator} onOpenReel={handleOpenReel} onLive={openLive} chat={chat} onChat={setChat} />
          <TikTokNav tab={tab} onTab={(t) => { setTab(t); sound.tap(); }} onPlus={() => { setCreateOpen(true); sound.tap(); }} />
        </>
      )}

      {creatorPage && <CreatorProfile creatorKey={creatorPage} onClose={() => setCreatorPage(null)} onOpenReel={handleOpenReel} onMessage={openChat} onLive={openLive} />}
      {liveKey !== false && <TikTokLive start={liveKey} onClose={() => setLiveKey(false)} onOpenCreator={(k) => { setLiveKey(false); handleOpenCreator(k); }} />}

      {sheet === 'comments' && (
        <CommentSheet item={item} variant="tiktok" theme="dark" onClose={() => setSheet(null)} />
      )}
      {sheet === 'share' && (
        <ShareSheet item={item} variant="tiktok" theme="dark" onClose={() => setSheet(null)} onWhy={() => setWhyItem(item)} />
      )}
      {whyItem && <AlgorithmSheet item={whyItem} variant="tiktok" theme="dark" onClose={() => setWhyItem(null)} />}

      {createOpen && (
        <div className="tt-create-overlay" data-no-swipe>
          <img className="tt-cam" src="assets/media/bedroom.jpg" alt="" />
          <div className="tt-create-top">
            <button type="button" aria-label="Close create" onClick={() => { setCreateOpen(false); setRecording(false); sound.tap(); }}><X size={26} /></button>
            <span className="tt-add-sound"><Music2 size={14} /> Add sound</span>
            <span className="tt-top-spacer" />
          </div>
          {recording && <span className="tt-rec"><i /> Recording</span>}
          <div className="tt-create-modes">
            {(['10m', '60s', '15s', 'Photo'] as const).map((m) => (
              <button type="button" key={m} className={createMode === m ? 'active' : ''} onClick={() => { setCreateMode(m); sound.tap(); }}>{m}</button>
            ))}
          </div>
          <div className="tt-create-controls">
            <button type="button" className={`tt-create-record ${recording ? 'on' : ''}`} aria-label={recording ? 'Stop recording' : 'Record'} onClick={() => {
              sound.camera();
              if (!recording && createMode !== 'Photo') { setRecording(true); return; }
              setRecording(false);
              setCreateOpen(false);
              useGame.setState((st) => ({ ttDrafts: st.ttDrafts + 1 }));
              pushToast({ text: 'Saved to drafts', aside: 'It’ll stay there. They all stay there.' }, 'check', 'good');
            }}><span /></button>
          </div>
        </div>
      )}
    </div>
  );
}
