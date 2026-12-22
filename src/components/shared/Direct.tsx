import { useEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, Heart, Image as ImageIcon, Mic, Phone, Play, Video } from 'lucide-react';
import { useGame } from '../../game/store';
import { PEOPLE, personAvatar } from '../../game/content/people';
import type { DmThread } from '../../game/types';
import { START_MIN, clockLabel } from '../../utils/time';
import { sound } from '../../utils/sound';
import { getItemById } from '../../game/content/config';
import { getAuthor } from '../../game/helpers';
import { Pic } from './Pic';
import { FakeKeyboard } from './FakeKeyboard';
import { useEscapeKey } from './useEscape';

export type DirectApp = DmThread['app'];

const label = (app: DirectApp, person: string) => (app === 'fb' ? PEOPLE[person]?.name : PEOPLE[person]?.name.split(' ')[0]) || person;

export function agoShort(at: number, now: number): string {
  const m = Math.max(0, Math.round(now - at));
  if (m < 1) return 'now';
  if (m < 60) return `${m}m`;
  if (m < 1440) return `${Math.floor(m / 60)}h`;
  return `${Math.floor(m / 1440)}d`;
}

export const lastLine = (t: DmThread): string => {
  if (t.typing) return 'Typing…';
  const last = t.msgs[t.msgs.length - 1];
  if (!last) return 'Say hi';
  const what = last.t || 'Sent a post';
  return last.me ? `You: ${what}` : what;
};

export const sortedThreads = (dms: Record<string, DmThread>, app: DirectApp): DmThread[] => Object.values(dms).filter((t) => t.app === app && (t.msgs.length > 0 || !t.request)).sort((a, b) => b.lastAt - a.lastAt);

export const unreadIn = (dms: Record<string, DmThread>, app: DirectApp): number => Object.values(dms).reduce((n, t) => n + (t.app === app ? t.unread : 0), 0);

const QUICK: Record<DirectApp, string[]> = { ig: ['omg', 'same', 'going to sleep'], fb: ['Haha', 'Thank you!', 'Goodnight'], tt: ['lol', 'WAIT', 'going to sleep'] };

function SharedCard({ id, me, onOpen }: { id: string; me: boolean; onOpen?: (id: string) => void }) {
  const item = getItemById(id);
  if (!item) return null;
  const author = getAuthor(item);
  const src = item.kind === 'reel' ? item.media : item.media?.[0];
  return (
    <button type="button" className={`dm-card ${me ? 'me' : ''}`} onClick={() => { sound.tap(); onOpen?.(id); }} aria-label={`Open post by ${author.handle}`}>
      {src ? <Pic src={src} /> : <p>{item.caption.slice(0, 120)}</p>}
      <span><img src={personAvatar(author)} alt="" />{author.handle}</span>
      {item.kind === 'reel' && <Play size={26} fill="#fff" color="#fff" />}
    </button>
  );
}

export function DirectThread({ threadKey, onBack, onOpenProfile, onOpenItem }: { threadKey: string; onBack: () => void; onOpenProfile?: (key: string) => void; onOpenItem?: (id: string) => void }) {
  const thread = useGame((s) => s.dms[threadKey]);
  const now = useGame((s) => s.timeMin);
  const sendDm = useGame((s) => s.sendDm);
  const readDm = useGame((s) => s.readDm);
  const heartDm = useGame((s) => s.heartDm);
  const pushToast = useGame((s) => s.pushToast);
  const following = useGame((s) => !!thread && s.followed.includes(thread.person));
  const [text, setText] = useState('');
  const [kbOpen, setKbOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const count = thread?.msgs.length ?? 0;
  const typing = !!thread?.typing;

  useEscapeKey(() => { if (kbOpen) { setKbOpen(false); inputRef.current?.blur(); } else onBack(); });
  useEffect(() => { readDm(threadKey); }, [threadKey, count, readDm]);
  useEffect(() => { const el = listRef.current; if (el) el.scrollTop = el.scrollHeight; }, [count, typing, kbOpen]);

  if (!thread) return null;
  const p = PEOPLE[thread.person];
  const last = thread.msgs[thread.msgs.length - 1];
  const send = () => { if (!text.trim()) return; sendDm(threadKey, text); setText(''); };
  const status = thread.online ? 'Active now' : now - thread.lastAt < 1440 ? `Active ${agoShort(thread.lastAt, now)} ago` : p.handle;

  return (
    <div className={`ig-overlay-panel ig-dm-panel dm-${thread.app} ${kbOpen ? 'kb-open' : ''}`} data-no-swipe>
      <div className="ig-sheet-top">
        <button type="button" aria-label="Back to messages" onClick={() => { sound.tap(); onBack(); }}><ChevronLeft size={25} /></button>
        <button type="button" className="ig-dm-head" onClick={() => onOpenProfile?.(thread.person)}><img src={personAvatar(p)} alt="" /><div><strong>{label(thread.app, thread.person)}</strong><span>{status}</span></div></button>
        <div className="ig-dm-head-icons">
          <button type="button" aria-label="Voice call" onClick={() => pushToast(`${label(thread.app, thread.person)} didn’t answer`, 'phone')}><Phone size={21} /></button>
          <button type="button" aria-label="Video call" onClick={() => pushToast(`${label(thread.app, thread.person)} didn’t answer`, 'video')}><Video size={22} /></button>
        </div>
      </div>
      <div className="ig-dm-thread" ref={listRef}>
        <div className="ig-dm-profile"><img src={personAvatar(p)} alt="" /><strong>{p.name}</strong><span>{thread.app === 'fb' ? 'You’re friends on Facebook' : `${p.handle} · ${p.followers || '1.2K'} followers`}</span><span>{thread.request ? 'They won’t see your message until they accept it' : thread.app === 'fb' ? '' : following ? 'You follow each other' : 'Follows you'}</span></div>
        {thread.msgs.map((m, i) => {
          const prev = thread.msgs[i - 1];
          const next = thread.msgs[i + 1];
          const gap = !prev || m.at - prev.at > 45;
          return (
            <div className="ig-dm-line" key={m.id}>
              {gap && <div className="ig-dm-time">{m.at < START_MIN - 1200 ? `${Math.round((START_MIN - m.at) / 1440)} days ago` : clockLabel(m.at)}</div>}
              {m.item && <SharedCard id={m.item} me={m.me} onOpen={onOpenItem} />}
              {m.t && <div className={`ig-dm-bubble ${m.me ? 'me' : 'them'} ${next && next.me === m.me && next.at - m.at <= 45 ? 'joined' : ''}`} onDoubleClick={() => { heartDm(threadKey, m.id); sound.pop(); }}>
                {m.t}
                {m.heart && <span className="ig-dm-heart">❤️</span>}
              </div>}
            </div>
          );
        })}
        {typing && <div className="ig-dm-typing" aria-label={`${p.name} is typing`}><i /><i /><i /></div>}
        {!typing && last?.me && <div className="ig-dm-seen">{thread.request ? 'Sent' : thread.seen ? 'Seen just now' : 'Delivered'}</div>}
      </div>
      <div className="ig-dm-composer">
        <div className="ig-dm-input-pill">
          <button type="button" className="ig-dm-cam" aria-label="Camera" onClick={() => pushToast('Camera access is off', 'camera')}><Camera size={17} /></button>
          <input
            ref={inputRef} value={text} inputMode="none" placeholder={thread.app === 'fb' ? 'Aa' : 'Message…'} aria-label={`Message ${p.name}`}
            onFocus={() => setKbOpen(true)} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); send(); } if (e.key === 'Escape') { setKbOpen(false); inputRef.current?.blur(); } }}
          />
          {!text && <><Mic size={20} aria-hidden /><ImageIcon size={20} aria-hidden /></>}
        </div>
        {text.trim() ? <button type="button" className="ig-dm-send ready" onPointerDown={(e) => e.preventDefault()} onClick={send}>Send</button>
          : <button type="button" className="ig-dm-send ig-dm-quick" aria-label="Send a heart" onClick={() => sendDm(threadKey, '❤️')}><Heart size={23} /></button>}
      </div>
      {kbOpen && (
        <div className="ig-dm-kb"><FakeKeyboard theme={thread.app === 'tt' ? 'dark' : 'light'} value={text} onChange={setText} onSubmit={send} returnLabel="send" suggestions={QUICK[thread.app]} /></div>
      )}
    </div>
  );
}

export function DirectRow({ thread, onOpen }: { thread: DmThread; onOpen: () => void }) {
  const now = useGame((s) => s.timeMin);
  const p = PEOPLE[thread.person];
  return (
    <button type="button" className={`ig-dm-row ${thread.unread ? 'unread' : ''}`} onClick={() => { sound.tap(); onOpen(); }}>
      <span className="ig-dm-avatar"><img src={personAvatar(p)} alt="" />{thread.online && <i />}</span>
      <div className="ig-dm-row-body"><strong>{label(thread.app, thread.person)}</strong><span><q>{lastLine(thread)}</q> · {agoShort(thread.lastAt, now)}</span></div>
      <div className="ig-dm-row-meta">{thread.unread > 0 ? <b aria-label={`${thread.unread} unread`}>{thread.unread}</b> : <Camera size={21} strokeWidth={1.6} aria-hidden />}</div>
    </button>
  );
}

