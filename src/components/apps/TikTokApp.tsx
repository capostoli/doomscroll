import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Heart, MessageCircle, Bookmark, Share, Play, Search, Plus, Home, Users, Tv, Music2, ChevronLeft, Settings,
  MoreHorizontal, Edit3, UserPlus, Lock, Eye, Grid3x3, Repeat2, X, Check, Sparkles,
  Clock, Link2, MapPin, Flame, ShoppingBag, Pin, ChevronRight,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { getAuthor, authorAvatar, authorKey, tiktokItemsBy, creatorsForApp, creatorLikesLabel, isReel } from '../../game/helpers';
import { formatCount } from '../../utils/time';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { POOLS, getItemById } from '../../game/content/config';
import type { ReelItem } from '../../game/types';
import { ReelVideo } from '../shared/ReelVideo';
import { useReelDeck } from '../shared/useReelDeck';
import { CommentSheet, ShareSheet } from '../shared/Sheets';
import { AlgorithmSheet } from '../shared/AlgorithmSheet';
import { TikTokGlyph, VerifiedBadge } from '../shared/Icons';
import { FakeKeyboard } from '../shared/FakeKeyboard';
import { useEscapeKey } from '../shared/useEscape';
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
  const ttInboxRead = useGame((s) => s.ttInboxRead);
  const ttFriendsSeen = useGame((s) => s.ttFriendsSeen);
  const inboxCount = (ttInboxRead ? 0 : 4) + notifications.filter((n) => n.unread && (n.target === 'tiktok' || n.app === 'tiktok')).length;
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
}: {
  tab: TikTokTab;
  setTab: (t: TikTokTab) => void;
  onOpenCreator: (key: string) => void;
  onOpenReel: (id: string) => void;
}) {
  const [inboxFilter, setInboxFilter] = useState<'all' | 'likes' | 'comments' | 'followers'>('all');
  const [query, setQuery] = useState('');
  const [searchFocus, setSearchFocus] = useState(false);
  const [profileTab, setProfileTab] = useState<'videos' | 'reposts' | 'liked'>('videos');
  const pushToast = useGame((s) => s.pushToast);
  const followed = useGame((s) => s.followed);
  const interactions = useGame((s) => s.interactions);
  const inboxRead = useGame((s) => s.ttInboxRead);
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
  const suggestedCreators = ['dailybrief', 'livia', 'tara', 'clara', 'kai', 'claire', 'marcus', 'hannah', 'kenji'].filter((k) => PEOPLE[k]);
  const followedReels = (POOLS.ttForYou as ReelItem[]).filter((i) => i.kind === 'reel' && followed.includes(i.creator));
  const likedReels = Object.entries(interactions).filter(([, v]) => v.liked).map(([id]) => getItemById(id)).filter((i): i is ReelItem => !!i && i.kind === 'reel');
  const repostedReels = Object.entries(interactions).filter(([, v]) => v.reposted).map(([id]) => getItemById(id)).filter((i): i is ReelItem => !!i && i.kind === 'reel');
  const savedReels = Object.entries(interactions).filter(([, v]) => v.saved).map(([id]) => getItemById(id)).filter((i): i is ReelItem => !!i && i.kind === 'reel');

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
      pushToast(`Searching “${query.trim()}”… it’s mostly the same videos.`, 'search');
    }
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
        {suggestedCreators.slice(0, 6).map((k) => {
          const p = PEOPLE[k];
          const on = followed.includes(k);
          return (
            <div className="tt-suggest-row" key={k}>
              <button type="button" className="tt-suggest-open" onClick={() => onOpenCreator(k)}>
                <img src={personAvatar(p)} alt="" />
                <div><strong>{p.name} {p.verified && <VerifiedBadge size={12} />}</strong><span>@{p.handle} · {p.followers} followers</span></div>
              </button>
              <button type="button" className={`tt-follow-btn ${on ? 'on' : ''}`} onClick={() => { toggleFollowAuthor(k); pushToast(on ? `Unfollowed @${p.handle}` : `Following @${p.handle}`, 'userCheck', 'good'); }}>{on ? 'Following' : 'Follow'}</button>
            </div>
          );
        })}
        <div className="tt-page-hint">Following people you actually know is one of the better ways to make this app less weird. Just saying. (Tapping a name opens their profile.)</div>
      </div>
    );
  }

  if (tab === 'inbox') {
    return (
      <div className="tt-page tt-inbox-page">
        <div className="tt-page-head"><h1>Inbox</h1><button type="button" className="tt-icon-plain" aria-label="New chat" onClick={() => pushToast('New chats are closed. You’re supposed to be sleeping.', 'message')}><Edit3 size={21} /></button></div>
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
                {r.unread && !inboxRead && <i />}
              </span>
              <div className="tt-inbox-body">
                <div className="tt-inbox-name">{r.name} <span>· {r.time}</span></div>
                <div className="tt-inbox-text">{r.text}</div>
                {r.kind === 'followers' && r.followBack && (
                  (() => {
                    const on = !!r.followKey && followed.includes(r.followKey);
                    return (
                      <button
                        type="button"
                        className={`tt-followback ${on ? 'on' : ''}`}
                        onClick={() => {
                          if (!r.followKey) return;
                          toggleFollowAuthor(r.followKey);
                          pushToast(on ? `Unfollowed @${r.name}` : `Followed back @${r.name}. Bold at this hour.`, 'userCheck', on ? 'default' : 'good');
                        }}
                      >
                        {on ? 'Following' : 'Follow back'}
                      </button>
                    );
                  })()
                )}
              </div>
              {r.thumb ? <img className="tt-inbox-thumb" src={r.thumb} alt="" /> : r.kind === 'followers' ? <button type="button" className="tt-inbox-avatar-btn" aria-label={`Open @${r.name} profile`} onClick={() => r.followKey && onOpenCreator(r.followKey)}><img src={r.img} alt="" /></button> : null}
            </div>
          ))}
          {!filteredInbox.length && <div className="tt-empty">Nothing here yet. Give it a minute.</div>}
        </div>
        <div className="tt-page-hint">All of these are real people, probably, reacting to things you barely remember typing. You’re doing great.</div>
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
                      <img src={it.media} alt="" />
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
                  <div className="tt-section-title">Accounts for “{query.trim()}”</div>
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
                  <div className="tt-section-title" style={{ marginTop: 18 }}>Videos for “{query.trim()}” · tap to watch</div>
                  <div className="tt-search-grid">
                    {searchResults.map((it) => it.kind === 'reel' && (
                      <button type="button" key={it.id} className="tt-search-tile" data-item-id={it.id} onClick={() => { setSearchFocus(false); inputRef.current?.blur(); sound.tap(); registerSearch(); onOpenReel(it.id); }}>
                        <span className="tt-search-thumb">
                          <img src={it.media} alt="" />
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
              <span>Try “rent”, “cortisol”, “tradwife”, or “true crime” — something that makes you feel worse.</span>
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

  // profile — data-driven: videos (none yet), reposts and liked videos come from your real activity.
  const profileItems = profileTab === 'liked' ? likedReels : profileTab === 'reposts' ? repostedReels : [];
  void savedReels;
  return (
    <div className="tt-page tt-profile-page">
      <div className="tt-profile-top">
        <button type="button" className="tt-icon-plain" aria-label="Add friends" onClick={() => pushToast('Add friends? At 1 AM? Bold.', 'userPlus')}><UserPlus size={22} /></button>
        <span className="tt-profile-handle">@night.scroller</span>
        <button type="button" className="tt-icon-plain" aria-label="More options" onClick={() => setTab('inbox')}><MoreHorizontal size={24} /></button>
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
        <button type="button" className="tt-share-btn" aria-label="Share profile" onClick={() => pushToast('Profile link copied (to nowhere).', 'share')}><Share size={15} /></button>
        <button type="button" className="tt-share-btn" aria-label="Settings and customization" onClick={() => { useGame.getState().setModal('customize'); }}><Settings size={15} /></button>
      </div>
      <div className="tt-profile-tabs">
        <button type="button" aria-label="Videos" className={profileTab === 'videos' ? 'active' : ''} onClick={() => { setProfileTab('videos'); sound.tap(); }}><Grid3x3 size={19} /></button>
        <button type="button" aria-label="Reposts" className={profileTab === 'reposts' ? 'active' : ''} onClick={() => { setProfileTab('reposts'); sound.tap(); }}><Repeat2 size={19} /></button>
        <button type="button" aria-label="Liked" className={profileTab === 'liked' ? 'active' : ''} onClick={() => { setProfileTab('liked'); sound.tap(); }}><Heart size={19} /></button>
      </div>
      {profileTab === 'videos' ? (
        <div className="tt-profile-empty">
          <div className="tt-profile-empty-icon"><Lock size={20} /></div>
          <strong>No videos yet</strong>
          <span>You haven’t posted anything. Your camera roll is 428 ceiling photos and one screenshot of a rent notice.</span>
        </div>
      ) : profileItems.length === 0 ? (
        <div className="tt-profile-empty">
          <div className="tt-profile-empty-icon">{profileTab === 'liked' ? <Heart size={20} /> : <Repeat2 size={20} />}</div>
          <strong>{profileTab === 'liked' ? 'Nothing liked yet' : 'Nothing reposted yet'}</strong>
          <span>{profileTab === 'liked' ? 'Double-tap a video you’ll definitely remember tomorrow, and it’ll show up here.' : 'Repost something from a share sheet. Your friends will not see it. You’re welcome.'}</span>
        </div>
      ) : (
        <div className="tt-profile-grid">
          {profileItems.map((it, idx) => (
            <button type="button" key={it.id + idx} className="tt-profile-tile" onClick={() => { sound.tap(); onOpenReel(it.id); }}>
              <img src={it.media} alt="" />
              <span><Play size={11} fill="#fff" /> {formatCount(Math.round(it.likes / 11))}</span>
            </button>
          ))}
          <div className="tt-profile-empty-tile"><Lock size={16} /><span>Private</span></div>
        </div>
      )}
    </div>
  );
}

function CreatorProfile({ creatorKey, onClose, onOpenReel }: { creatorKey: string; onClose: () => void; onOpenReel: (id: string) => void }) {
  const p = PEOPLE[creatorKey] || { name: creatorKey, handle: creatorKey, avatar: 'lego1', followers: '1.2M', bio: '' };
  const followedKeys = useGame((s) => s.followed);
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const pushToast = useGame((s) => s.pushToast);
  const [tab, setTab] = useState<'videos' | 'about'>('videos');
  const items = useMemo(() => {
    const raw = tiktokItemsBy(creatorKey);
    return [...raw].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  }, [creatorKey]);
  const hasExplicitPin = items.some((it) => it.pinned);
  const isFollowing = followedKeys.includes(creatorKey);
  const likesLabel = items.length ? creatorLikesLabel(items) : '—';
  const followingLabel = p.following || '286';
  const topTags = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const it of items) for (const t of it.tags) counts[t] = (counts[t] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t]) => t);
  }, [items]);
  return (
    <div className="tt-creator-page" data-no-swipe>
      <div className="tt-creator-top">
        <button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={26} /></button>
        <strong>@{p.handle}</strong>
        <button type="button" onClick={() => pushToast('Shared. To your imaginary close friends.', 'share')} aria-label="Share"><Share size={20} /></button>
      </div>
      <div className="tt-creator-head">
        <img src={personAvatar(p)} alt="" className="tt-creator-avatar" />
        <strong className="tt-creator-name">{p.name} {p.verified && <VerifiedBadge size={14} />}</strong>
        <span className="tt-creator-handle">@{p.handle}</span>
        <div className="tt-creator-stats">
          <div><strong>{followingLabel}</strong><span>Following</span></div>
          <div><strong>{p.followers || '212K'}</strong><span>Followers</span></div>
          <div><strong>{likesLabel}</strong><span>Likes</span></div>
        </div>
        <div className="tt-creator-btns">
          <button
            type="button"
            className={`tt-follow-btn ${isFollowing ? 'on' : ''}`}
            onClick={() => {
              toggleFollowAuthor(creatorKey);
              pushToast(isFollowing ? `Unfollowed @${p.handle}` : `Following @${p.handle}`, 'userCheck', 'good');
            }}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </button>
          <button type="button" className="tt-msg-btn" onClick={() => pushToast(`DM sent to @${p.handle}: “loved this one” — delivered into the void.`, 'message')}>Message</button>
        </div>
        <p className="tt-creator-bio">{p.bio || 'making videos for people who should be asleep'}</p>
        {(p.category || p.location) && (
          <div className="tt-creator-meta">
            {p.category && <span>{p.category}</span>}
            {p.location && <em><MapPin size={11} /> {p.location}</em>}
          </div>
        )}
        {p.link && (
          <button type="button" className="tt-creator-link" onClick={() => pushToast(`Link opened: ${p.link} — “${p.linkLabel || 'tap here'}”.`, 'link')}>
            <Link2 size={13} /> {p.linkLabel || p.link}
          </button>
        )}
      </div>
      <div className="tt-creator-tabs">
        <button type="button" className={tab === 'videos' ? 'active' : ''} onClick={() => { setTab('videos'); sound.tap(); }}><Grid3x3 size={18} /> Videos</button>
        <button type="button" className={tab === 'about' ? 'active' : ''} onClick={() => { setTab('about'); sound.tap(); }}><Sparkles size={18} /> The feed’s file</button>
      </div>
      {tab === 'videos' ? (
        items.length ? (
          <div className="tt-creator-grid">
            {items.map((it, i) => (
              <button type="button" key={it.id + i} className="tt-profile-tile" data-item-id={it.id} onClick={() => { sound.tap(); onOpenReel(it.id); }} aria-label={`Play video by ${p.handle}`}>
                <img src={it.media} alt="" />
                <span><Play size={11} fill="#fff" /> {formatCount(Math.round(it.likes / 7))}</span>
                {(it.pinned || (i === 0 && items.length > 1 && !hasExplicitPin)) && <em className="tt-pin-badge"><Pin size={9} fill="currentColor" /> Pinned</em>}
              </button>
            ))}
          </div>
        ) : (
          <div className="tt-creator-empty">No videos on this profile tonight.</div>
        )
      ) : (
        <div className="tt-creator-about">
          <div className="tt-creator-file">
            <div className="tt-creator-file-head"><Flame size={13} /> WHAT THE FEED THINKS OF @{p.handle}</div>
            <p>Filed under <b>“{p.archetype || 'lifestyle creator'}.”</b> {topTags.length ? <>Top engagement signals: {topTags.map((t) => `#${t}`).join(', ')}. Every pause tells the ranking system to bring more of the same.</> : 'No signals yet.'}</p>
          </div>
          <div className="tt-creator-file">
            <div className="tt-creator-file-head"><Eye size={13} /> WHY THIS PROFILE KEEPS SURFACING</div>
            <p>{items.length} videos in tonight’s pool. Each one is tagged by mood — {topTags.length ? topTags.join(', ') : 'relatable'} — and weighted against your Dread, Envy, Numbness and the hour of the night. Following this account raises its weight even more.</p>
          </div>
          <div className="tt-creator-file">
            <div className="tt-creator-file-head"><Clock size={13} /> POSTING PATTERN</div>
            <p>{p.postingPattern || 'Most active late at night, when tired brains engage more with simple, emotional, unresolved posts. The account is, statistically, awake when you are.'}</p>
          </div>
        </div>
      )}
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
  const [createMode, setCreateMode] = useState<'Camera' | 'Upload' | 'Templates' | 'LIVE'>('Camera');
  const deck = useReelDeck('ttForYou', 'ttForYou', 'tiktok', 'foryou');
  const item = deck.item;

  const markTtInboxRead = useGame((s) => s.markTtInboxRead);
  const markTtFriendsSeen = useGame((s) => s.markTtFriendsSeen);
  const markNotificationsRead = useGame((s) => s.markNotificationsRead);
  useEffect(() => {
    if (tab === 'inbox') {
      markTtInboxRead();
      markNotificationsRead('tiktok');
    }
    if (tab === 'friends') markTtFriendsSeen();
  }, [tab, markTtInboxRead, markTtFriendsSeen, markNotificationsRead]);

  const interactions = useGame((s) => s.interactions);
  const followedKeys = useGame((s) => s.followed);
  const userComments = useGame((s) => s.userComments);
  const engage = useGame((s) => s.engage);
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const jumpToReel = useGame((s) => s.jumpToReel);
  const pushToast = useGame((s) => s.pushToast);
  const [whyItem, setWhyItem] = useState<ReelItem | null>(null);

  const handleOpenCreator = (key: string) => {
    if (!PEOPLE[key] || tiktokItemsBy(key).length === 0) {
      pushToast('That account is keeping a low profile tonight.', 'user');
      return;
    }
    sound.tap();
    setCreatorPage(key);
  };

  const handleOpenReel = (id: string) => {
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
    if (createOpen) { setCreateOpen(false); return; }
    if (tab !== 'feed') { setTab('feed'); setFeedTab('foryou'); sound.tap(); }
  });

  const inter = item ? interactions[item.id] || {} : {};
  const author = item ? getAuthor(item) : null;
  const commentCount = item ? item.commentsCount + (userComments[item.id]?.length || 0) : 0;

  if (!item) {
    return <div className="tt-app"><div className="tt-loading"><TikTokGlyph size={40} color="#fff" /><span>Loading For You…</span></div></div>;
  }

  const liked = !!inter.liked;
  const saved = !!inter.saved;
  const shared = !!inter.shared;
  const followed = followedKeys.includes(authorKey(item));
  const paused = deck.paused;
  const followedReels = (POOLS.ttForYou as ReelItem[]).filter((i) => i.kind === 'reel' && followedKeys.includes(i.creator));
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
                    <span>{formatCount(item.shares + (shared ? 1 : 0))}</span>
                  </button>
                  <button type="button" className={`tt-disc ${paused ? 'paused' : ''}`} onClick={() => pushToast(`♫ ${item.sound}`, 'music')} aria-label="Sound">
                    <img src={item.media} alt="" />
                  </button>
                </div>

                <div className="tt-meta">
                  {item.product && (
                    <button
                      type="button"
                      className="tt-shop-pill"
                      onClick={() => {
                        engage(item.id, 'ad');
                        pushToast(`Opening TikTok Shop: ${item.product!.name} · ${item.product!.price}${item.product!.sold ? ` · ${item.product!.sold}` : ''}`, 'bag', 'good');
                      }}
                    >
                      <span className="tt-shop-icon"><ShoppingBag size={13} /></span>
                      <span className="tt-shop-copy"><strong>{item.product.name}</strong><em>{item.product.price}{item.product.sold ? ` · ${item.product.sold}` : ''}</em></span>
                      <ChevronRight size={13} />
                    </button>
                  )}
                  <div className="tt-meta-user">
                    <strong>@{author?.handle}</strong>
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
                    <CaptionText text={item.caption} expanded={expandedId === item.id} />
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

              <TikTokNav tab={tab} onTab={(t) => { setTab(t); sound.tap(); }} onPlus={() => { setCreateOpen(true); sound.tap(); }} />
            </>
          ) : (
            <>
              <div className="tt-following-page">
                <TikTokTopTabs active="following" onChange={(t) => setFeedTab(t)} onSearch={() => setTab('search')} />
                <div className="tt-following-head">
                  <h2>Following</h2>
                  <p>
                    {followedReels.length > 0
                      ? `Videos from ${Array.from(new Set(followedReels.map((r) => getAuthor(r).handle))).slice(0, 3).join(', ')}${followedReels.length > 3 ? ' and others you follow' : ''}. Tap any video to watch it in For You.`
                      : 'You’re not following anyone yet — so here are some accounts that are very good at making you forget the time.'}
                  </p>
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
          <TikTokPages tab={tab} setTab={setTab} onOpenCreator={handleOpenCreator} onOpenReel={handleOpenReel} />
          <TikTokNav tab={tab} onTab={(t) => { setTab(t); sound.tap(); }} onPlus={() => { setCreateOpen(true); sound.tap(); }} />
        </>
      )}

      {creatorPage && <CreatorProfile creatorKey={creatorPage} onClose={() => setCreatorPage(null)} onOpenReel={handleOpenReel} />}

      {sheet === 'comments' && (
        <CommentSheet item={item} variant="tiktok" theme="dark" onClose={() => setSheet(null)} />
      )}
      {sheet === 'share' && (
        <ShareSheet item={item} variant="tiktok" theme="dark" onClose={() => setSheet(null)} onWhy={() => setWhyItem(item)} />
      )}
      {whyItem && <AlgorithmSheet item={whyItem} variant="tiktok" theme="dark" onClose={() => setWhyItem(null)} />}

      {createOpen && (
        <div className="tt-create-overlay" data-no-swipe>
          <div className="tt-create-top">
            <button type="button" aria-label="Close create" onClick={() => { setCreateOpen(false); sound.tap(); }}><X size={24} /></button>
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
          <div className="tt-create-modes">
            {(['Camera', 'Upload', 'Templates', 'LIVE'] as const).map((m) => (
              <button type="button" key={m} className={createMode === m ? 'active' : ''} onClick={() => { setCreateMode(m); sound.tap(); }}>{m}</button>
            ))}
          </div>
          <div className="tt-create-controls">
            <button type="button" className="tt-create-side" onClick={() => { sound.tap(); pushToast(createMode === 'Upload' ? 'Upload: 428 ceiling photos and one screenshot of a rent notice.' : 'Effects: you tried seven filters and chose none. Very 1 AM.', 'sparkles'); }}>{createMode === 'Upload' ? 'Gallery' : 'Effects'}</button>
            <button type="button" className="tt-create-record" aria-label="Record" onClick={() => {
              sound.camera();
              if (createMode === 'LIVE') pushToast('LIVE started. 0 viewers. Your mother joins in 3… 2…', 'live');
              else if (createMode === 'Templates') pushToast('Template applied: “day in my life (crying edition)”.', 'sparkles');
              else pushToast('Recorded 0.4 seconds of you blinking. Iconic.', 'camera');
            }}><span /></button>
            <button type="button" className="tt-create-side" onClick={() => { sound.tap(); pushToast('Flip camera: still you. Still 1 AM.', 'camera'); }}>Flip</button>
          </div>
        </div>
      )}
    </div>
  );
}
