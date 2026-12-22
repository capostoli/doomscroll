import { useEffect, useState, type ReactNode } from 'react';
import { Briefcase, ChevronLeft, GraduationCap, Heart, Home, Info, Lock, MapPin, MessageCircle, MoreHorizontal, Pencil, Plus, Search, ShieldCheck, UserCheck, UserPlus, Users, X } from 'lucide-react';
import { useGame } from '../../game/store';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { FB_TIMELINES } from '../../game/content/fb-timelines';
import { FB_FRIENDS, groupByName } from '../../game/content/fb-groups';
import { OWN_FB } from '../../game/content/own';
import { POOLS, getItemById } from '../../game/content/config';
import { hashSeed, resolveImage } from '../../game/content/archive';
import { profileItems } from '../../game/helpers';
import { tonightFor } from '../../game/social/tonight';
import { sinceLabel } from '../../game/social/live';
import type { PostItem } from '../../game/types';
import { START_MIN } from '../../utils/time';
import { sound } from '../../utils/sound';
import { DirectRow, DirectThread, sortedThreads } from '../shared/Direct';
import { MoreSheet } from '../shared/Sheets';
import { Pic } from '../shared/Pic';
import { useEscapeKey } from '../shared/useEscape';

type RenderPosts = (items: PostItem[]) => ReactNode;

const introIcon = (line: string) => {
  const p = { size: 18, color: '#8a8d93' };
  if (/^(Lives|From)/.test(line)) return line.startsWith('From') ? <MapPin {...p} /> : <Home {...p} />;
  if (/^(Married|Engaged|Widowed|Single|In a relationship|It’s complicated)/i.test(line)) return <Heart {...p} />;
  if (/^(Studied|Went to)/.test(line)) return <GraduationCap {...p} />;
  return /admin|creator/i.test(line) ? <Info {...p} /> : <Briefcase {...p} />;
};

export function FBProfile({ person, onClose, onMessage, onPhoto, onPerson, renderPosts, onCompose, embedded }: {
  person: string; onClose: () => void; onMessage: (key: string) => void; onPhoto: (media: string[], i: number) => void; onPerson: (key: string) => void; renderPosts: RenderPosts; onCompose?: () => void; embedded?: boolean;
}) {
  useEscapeKey(onClose, !embedded);
  const p = PEOPLE[person];
  const me = person === 'you';
  const tl = FB_TIMELINES[person];
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const mine = useGame((s) => s.myPosts);
  const followed = useGame((s) => s.followed.includes(person));
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const setProfileOpen = useGame((s) => s.setProfileOpen);
  const [asked, setAsked] = useState(false);
  const [menu, setMenu] = useState(false);
  const pushToast = useGame((s) => s.pushToast);
  useEffect(() => { if (me) return; setProfileOpen(person); return () => setProfileOpen(null); }, [me, person, setProfileOpen]);

  const posts = me ? [...mine.filter((x) => x.app === 'facebook'), ...OWN_FB] : (profileItems(person, 'facebook', elapsed) as PostItem[]);
  const photos = posts.flatMap((x) => x.media || []).filter((m, i, a) => a.indexOf(m) === i);
  const isFriend = FB_FRIENDS.includes(person);
  const isPage = !tl && !me;
  const intro = me ? ['Lives in Brooklyn, New York', 'From Cedar Grove'] : tl?.intro || [p.bio || ''];
  const pool = Object.keys(FB_TIMELINES).filter((k) => k !== person);
  const friends = Array.from({ length: 6 }, (_, i) => pool[(hashSeed(person) + i * 3) % pool.length]).filter((k, i, a) => a.indexOf(k) === i);
  const cover = me ? 'assets/media/city_night.jpg#c=60,50,1.2' : tl ? resolveImage(tl.cover, p) : photos[0] || 'assets/media/city_dusk.jpg';

  return (
    <div className={embedded ? 'fb-page-embed' : 'fb-overlay fb-page'} data-no-swipe>
      {!embedded && <div className="fb-overlay-top"><button type="button" onClick={() => { sound.tap(); onClose(); }} aria-label="Back"><ChevronLeft size={25} /></button><strong>{p.name}</strong><button type="button" aria-label="Profile options" onClick={() => setMenu(true)}><MoreHorizontal size={22} /></button></div>}
      <div className="fb-page-scroll">
        <div className="fb-page-head">
          <div className="fb-cover"><Pic src={cover} /></div>
          <div className="fb-page-photo"><img src={personAvatar(p)} alt="" /></div>
          <h2>{me ? 'You' : p.name}</h2>
          <span className="fb-page-count">{me ? <><b>214</b> friends</> : isPage ? <><b>{p.followers}</b> followers</> : <><b>{tl.friends}</b> friends{!isFriend && <> · <b>{2 + (hashSeed(person) % 9)}</b> mutual</>}</>}</span>
          <div className="fb-page-btns">
            {me ? <><button type="button" className="fb-btn-primary" onClick={onCompose}><Plus size={16} /> Create post</button><button type="button" className="fb-btn-gray" onClick={() => useGame.getState().setModal('customize')}><Pencil size={15} /> Edit profile</button></> : (
              <>
                {isPage ? <button type="button" className={followed ? 'fb-btn-gray' : 'fb-btn-primary'} onClick={() => toggleFollowAuthor(person)}>{followed ? 'Following' : 'Follow'}</button>
                  : isFriend ? <button type="button" className="fb-btn-gray"><UserCheck size={16} /> Friends</button>
                    : <button type="button" className={asked ? 'fb-btn-gray' : 'fb-btn-primary'} onClick={() => { setAsked((a) => !a); sound.pop(); }}><UserPlus size={16} /> {asked ? 'Requested' : 'Add friend'}</button>}
                <button type="button" className={isFriend ? 'fb-btn-primary' : 'fb-btn-gray'} onClick={() => { sound.tap(); onMessage(person); }}><MessageCircle size={16} /> Message</button>
              </>
            )}
          </div>
        </div>
        <div className="fb-section-card">
          <div className="fb-section-title"><strong>{isPage ? 'About' : 'Details'}</strong></div>
          {intro.filter(Boolean).map((l) => <div className="fb-intro-row" key={l}>{introIcon(l)}<span>{l}</span></div>)}
        </div>
        {photos.length > 1 && (
          <div className="fb-section-card">
            <div className="fb-section-title"><strong>Photos</strong></div>
            <div className="fb-page-photos">{photos.slice(0, 6).map((m, i) => <button type="button" key={m} aria-label={`Photo ${i + 1}`} onClick={() => onPhoto(photos, i)}><Pic src={m} /></button>)}</div>
          </div>
        )}
        {!isPage && (
          <div className="fb-section-card">
            <div className="fb-section-title"><strong>Friends</strong></div>
            <div className="fb-page-friends">{friends.map((k) => <button type="button" key={k} onClick={() => { sound.tap(); onPerson(k); }}><img src={personAvatar(PEOPLE[k])} alt="" />{PEOPLE[k].name}</button>)}</div>
          </div>
        )}
        <div className="fb-page-label">Posts</div>
        {renderPosts(posts)}
        {posts.length === 0 && <div className="fb-empty-note" style={{ textAlign: 'center', padding: 30 }}>No posts available</div>}
      </div>
      {menu && <MoreSheet variant="facebook" onClose={() => setMenu(false)} options={[
        { key: 'link', label: 'Copy link to profile', onClick: () => pushToast('Link copied', 'link', 'good') },
        { key: 'block', label: 'Block', danger: true, onClick: () => { pushToast(`You blocked ${p.name}`); onClose(); } },
        { key: 'report', label: 'Report profile', danger: true, onClick: () => pushToast('Thanks for letting us know', 'flag') },
      ]} />}
    </div>
  );
}

export function FBGroupPage({ name, joined, onJoin, onClose, onPerson, onCompose, renderPosts }: { name: string; joined: boolean; onJoin: () => void; onClose: () => void; onPerson: (key: string) => void; onCompose: () => void; renderPosts: RenderPosts }) {
  useEscapeKey(onClose);
  const g = groupByName(name);
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const [tab, setTab] = useState<'posts' | 'about'>('posts');
  if (!g) return null;
  const inGroup = (i: PostItem) => i.group === name;
  const pool = [...(POOLS.fbHome as PostItem[]), ...(POOLS.fbGroups as PostItem[])].filter((i) => i.kind === 'post' && inGroup(i)).filter((i, n, a) => a.findIndex((x) => x.id === i.id) === n);
  const posts = [...tonightFor('facebook', elapsed, 'post').map((t) => t.item as PostItem).filter(inGroup), ...pool];
  return (
    <div className="fb-overlay fb-page fb-group-page" data-no-swipe>
      <div className="fb-overlay-top"><button type="button" onClick={() => { sound.tap(); onClose(); }} aria-label="Back"><ChevronLeft size={25} /></button><strong>{name}</strong><button type="button" aria-label="Search group"><Search size={20} /></button></div>
      <div className="fb-page-scroll">
        <div className="fb-page-head group">
          <div className="fb-cover"><Pic src={g.image} /></div>
          <h2>{name}</h2>
          <span className="fb-page-count">{g.privacy === 'Private group' ? <Lock size={12} /> : <Users size={12} />} {g.privacy} · <b>{g.members}</b> members</span>
          <div className="fb-page-faces">{['linda', 'jerry', 'deb', 'bob', 'patty', 'robert', 'mike'].map((k) => <img key={k} src={personAvatar(PEOPLE[k])} alt="" />)}</div>
          <div className="fb-page-btns"><button type="button" className={joined ? 'fb-btn-gray' : 'fb-btn-primary'} onClick={() => { onJoin(); sound.pop(); }}><Users size={16} /> {joined ? 'Joined' : 'Join group'}</button>{joined && <button type="button" className="fb-btn-primary" onClick={onCompose}><Plus size={16} /> Write something</button>}</div>
        </div>
        <div className="fb-group-tabs"><button type="button" className={tab === 'posts' ? 'active' : ''} onClick={() => setTab('posts')}>Discussion</button><button type="button" className={tab === 'about' ? 'active' : ''} onClick={() => setTab('about')}>About</button></div>
        {tab === 'about' ? (
          <div className="fb-section-card">
            <div className="fb-section-title"><strong>About this group</strong></div>
            <p className="fb-about-text">{g.about}</p>
            <div className="fb-section-title"><strong>Rules from the admins</strong></div>
            {g.rules.map((r, i) => <div className="fb-intro-row" key={r}><b>{i + 1}</b><span>{r}</span></div>)}
            <button type="button" className="fb-intro-row" onClick={() => onPerson(g.admin)}><img src={personAvatar(PEOPLE[g.admin])} alt="" /><span><b>{PEOPLE[g.admin].name}</b> is an admin</span></button>
          </div>
        ) : (
          <>
            <button type="button" className="fb-section-card fb-pinned" onClick={() => onPerson(g.pinned.by)}><span><ShieldCheck size={14} /> Pinned by admin</span><p><b>{PEOPLE[g.pinned.by].name}</b> {g.pinned.text}</p></button>
            {renderPosts(posts)}
          </>
        )}
      </div>
    </div>
  );
}

const OLD_NOTIFS: Array<{ by: string; text: string; time: string; item?: string; person?: string }> = [
  { by: 'linda', text: 'mentioned you in a comment: “ask my friend’s kid, they know computers”', time: '3h', person: 'linda' },
  { by: 'brenda', text: 'posted in Recipes That Never Fail.', time: '3h', person: 'brenda' },
  { by: 'mike', text: 'and 2 others reacted to your comment.', time: '5h', person: 'mike' },
  { by: 'patty', text: 'invited you to like Patty Ann Homes.', time: '1d', person: 'patty' },
  { by: 'gary', text: 'has a birthday next week. Wish him well!', time: '1d', person: 'gary' },
];

export function FBNotifications({ onOpenItem, onOpenChat, onPerson }: { onOpenItem: (id: string) => void; onOpenChat: (key: string) => void; onPerson: (key: string) => void }) {
  const notifications = useGame((s) => s.notifications);
  const activity = useGame((s) => s.activity);
  const now = useGame((s) => s.timeMin);
  const markNotificationsRead = useGame((s) => s.markNotificationsRead);
  const markActivityRead = useGame((s) => s.markActivityRead);
  useEffect(() => { markNotificationsRead('facebook'); markActivityRead('facebook'); }, [markNotificationsRead, markActivityRead, notifications.length]);
  const fresh = [
    ...activity.filter((a) => a.app === 'facebook').map((a) => ({ id: a.id, by: a.by, text: a.text, time: sinceLabel(now - a.at), open: () => a.itemId && onOpenItem(a.itemId) })),
    ...notifications.filter((n) => n.app === 'facebook' && (n.item || n.dm) && !n.id.startsWith('act')).map((n) => {
      const item = n.item ? getItemById(n.item) : undefined;
      const by = n.dm ? n.dm.split(':')[1] : item?.kind === 'post' ? item.author : 'linda';
      return { id: n.id, by, text: n.dm ? `sent you a message: “${n.body}”` : item?.kind === 'post' && item.group ? `posted in ${item.group}.` : 'added a new post.', time: n.timeLabel, open: () => (n.dm ? onOpenChat(n.dm) : n.item && onOpenItem(n.item)) };
    }),
  ];
  const row = (id: string, by: string, text: string, time: string, open: () => void, isNew: boolean) => (
    <button type="button" className={`fb-notif-row ${isNew ? 'new' : ''}`} key={id} onClick={() => { sound.tap(); open(); }}><img src={personAvatar(PEOPLE[by])} alt="" /><span><b>{PEOPLE[by].name}</b> {text}<em>{time}</em></span></button>
  );
  return (
    <div className="fb-content-scroll fb-notifs">
      {fresh.length > 0 && <div className="fb-panel-heading">New</div>}
      {fresh.map((n) => row(n.id, n.by, n.text, n.time, n.open, true))}
      <div className="fb-panel-heading">Earlier</div>
      {OLD_NOTIFS.map((n) => row(n.by + n.time, n.by, n.text, n.time, () => onPerson(n.person || n.by), false))}
    </div>
  );
}

export function FBMessenger({ chat, onChat, onClose, onPerson, onOpenItem }: { chat: string | null; onChat: (k: string | null) => void; onClose: () => void; onPerson: (key: string) => void; onOpenItem: (id: string) => void }) {
  useEscapeKey(onClose);
  const dms = useGame((s) => s.dms);
  const startDm = useGame((s) => s.startDm);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [compose, setCompose] = useState(false);
  const threads = sortedThreads(dms, 'fb').filter((t) => filter === 'all' || t.unread > 0);
  return (
    <div className="fb-overlay fb-msg-overlay" data-no-swipe>
      <div className="fb-overlay-top"><button type="button" onClick={onClose} aria-label="Back"><ChevronLeft size={25} /></button><strong>Messenger</strong><button type="button" aria-label="New message" onClick={() => setCompose(true)}><Pencil size={19} /></button></div>
      <div className="fb-msg-tabs"><button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button><button type="button" className={filter === 'unread' ? 'active' : ''} onClick={() => setFilter('unread')}>Unread</button></div>
      <div className="fb-msg-list">{threads.map((t) => <DirectRow key={t.key} thread={t} onOpen={() => onChat(t.key)} />)}{threads.length === 0 && <div className="fb-msg-empty">No unread chats</div>}</div>
      {chat && <DirectThread key={chat} threadKey={chat} onBack={() => onChat(null)} onOpenProfile={onPerson} onOpenItem={onOpenItem} />}
      {compose && <MoreSheet title="New message" variant="facebook" onClose={() => setCompose(false)} options={FB_FRIENDS.map((k) => ({ key: k, label: PEOPLE[k].name, icon: <img className="more-avatar" src={personAvatar(PEOPLE[k])} alt="" />, onClick: () => onChat(startDm('fb', k)) }))} />}
    </div>
  );
}

export function FBPhotoViewer({ media, start, onClose }: { media: string[]; start: number; onClose: () => void }) {
  useEscapeKey(onClose);
  const [i, setI] = useState(start);
  return (
    <div className="fb-overlay fb-photo-viewer" data-no-swipe>
      <button type="button" className="close" aria-label="Close photo" onClick={onClose}><X size={25} /></button>
      <button type="button" className="stage" aria-label="Next photo" onClick={() => setI((n) => (n + 1) % media.length)}><img src={media[i].split('#')[0]} alt="" /></button>
      {media.length > 1 && <span>{i + 1} of {media.length}</span>}
    </div>
  );
}
