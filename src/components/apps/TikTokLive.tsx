import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Gift, Heart, Share, Users, X } from 'lucide-react';
import { useGame } from '../../game/store';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { CROWD, unit } from '../../game/content/archive';
import { linesNow, mitchBalance, roomReel, roomsLive, viewersNow, LIVE_ROOMS } from '../../game/social/live-rooms';
import { nowElapsed } from '../../game/social/live';
import { START_MIN, formatCount } from '../../utils/time';
import { speak } from '../../utils/reelAudio';
import { sound } from '../../utils/sound';
import { FakeKeyboard } from '../shared/FakeKeyboard';
import { Pic } from '../shared/Pic';
import { ReelVideo } from '../shared/ReelVideo';
import { useEscapeKey } from '../shared/useEscape';

interface ChatLine { id: number; by: string; text: string; kind?: 'join' | 'gift' | 'you' }
const GIFTS = [['Rose', '🌹'], ['Finger Heart', '🫰'], ['Ice Cream', '🍦'], ['Perfume', '🌸']] as const;

export function TikTokLive({ start, onClose, onOpenCreator }: { start: string | null; onClose: () => void; onOpenCreator: (key: string) => void }) {
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const live = roomsLive(elapsed);
  const [key, setKey] = useState<string>(() => (start && live.some((r) => r.key === start) ? start : live[0]?.key || LIVE_ROOMS[0].key));
  const room = LIVE_ROOMS.find((r) => r.key === key)!;
  const ended = !live.some((r) => r.key === key);
  const p = PEOPLE[key];
  const [beat, setBeat] = useState(0);
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [line, setLine] = useState('');
  const [text, setText] = useState('');
  const [kb, setKb] = useState(false);
  const [hearts, setHearts] = useState<Array<{ id: number; x: number; hue: number }>>([]);
  const seq = useRef(0);
  const spoken = useRef(0);
  const wheel = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const followed = useGame((s) => s.followed.includes(key));
  const toggleFollowAuthor = useGame((s) => s.toggleFollowAuthor);
  const pushToast = useGame((s) => s.pushToast);
  const active = useGame((s) => !s.locked && !s.displayOff && !s.modal && !s.realityCheck);
  const reel = useMemo(() => roomReel(room), [room]);
  useEscapeKey(() => { if (kb) { setKb(false); inputRef.current?.blur(); } else onClose(); });

  const add = (l: Omit<ChatLine, 'id'>) => setChat((c) => [...c, { ...l, id: ++seq.current }].slice(-30));
  const say = (t: string) => { setLine(t); if (!/^[….*]/.test(t)) speak(t, key); };

  useEffect(() => {
    setChat(Array.from({ length: 5 }, (_, i) => ({ id: ++seq.current, by: CROWD[(i * 7 + key.length) % CROWD.length], text: room.chat[i % room.chat.length] })));
    spoken.current = 0;
    setLine('');
  }, [key, room]);

  // Chat, joins and gifts arrive in uneven bursts, like a real room.
  useEffect(() => {
    if (!active || ended) return;
    let t = 0;
    const next = () => {
      t = window.setTimeout(() => {
        const r = Math.random();
        const by = CROWD[Math.floor(Math.random() * CROWD.length)];
        if (r < 0.16) add({ by, text: 'joined', kind: 'join' });
        else if (r < 0.25) { const [name, icon] = GIFTS[Math.floor(Math.random() * GIFTS.length)]; add({ by, text: `sent ${name} ${icon}${Math.random() > 0.6 ? ` ×${2 + Math.floor(Math.random() * 8)}` : ''}`, kind: 'gift' }); } else setChat((c) => {
          const recent = c.slice(-8).map((x) => x.text);
          const options = room.chat.filter((x) => !recent.includes(x));
          return options.length ? [...c, { id: ++seq.current, by, text: options[Math.floor(Math.random() * options.length)] }].slice(-30) : c;
        });
        setBeat((b) => b + 1);
        next();
      }, 500 + Math.random() * (room.viewers > 5000 ? 1100 : 2300));
    };
    next();
    return () => window.clearTimeout(t);
  }, [active, ended, room]);

  useEffect(() => {
    if (!active || ended) return;
    const talk = () => { const lines = linesNow(room, Math.floor(nowElapsed())); say(lines[spoken.current++ % lines.length]); };
    const first = window.setTimeout(talk, 900);
    const t = window.setInterval(talk, 6800);
    return () => { window.clearTimeout(first); window.clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ended, room]);

  const heart = () => {
    const id = ++seq.current;
    setHearts((h) => [...h.slice(-14), { id, x: Math.random() * 46, hue: Math.floor(Math.random() * 4) }]);
    window.setTimeout(() => setHearts((h) => h.filter((x) => x.id !== id)), 1900);
  };
  const send = () => {
    const t = text.trim();
    if (!t) return;
    add({ by: 'you', text: t, kind: 'you' });
    setText('');
    setKb(false);
    inputRef.current?.blur();
    sound.messageOut();
    useGame.getState().advanceMin(1);
    // Smaller rooms notice you more often.
    if (unit(t + key) < (room.viewers < 4000 ? 0.85 : 0.55)) window.setTimeout(() => say(room.notice[Math.floor(unit(t) * room.notice.length)].replaceAll('{h}', 'night scroller').replaceAll('{t}', t)), 2600);
  };
  const move = (dir: 1 | -1) => {
    if (live.length < 2) return;
    const i = Math.max(0, live.findIndex((r) => r.key === key));
    setKey(live[(i + dir + live.length) % live.length].key);
    sound.swipe();
  };

  return (
    <div className="tt-live-room tt-create-overlay" data-no-swipe onWheel={(e) => { if (Math.abs(e.deltaY) < 20 || performance.now() - wheel.current < 600) return; wheel.current = performance.now(); move(e.deltaY > 0 ? 1 : -1); }}>
      <div className="tt-live-video" onClick={() => { if (kb) setKb(false); else heart(); }}><ReelVideo key={key} item={reel} paused={ended || !active} showChrome={false} /></div>
      <div className="tt-live-shade" />
      <div className="tt-live-top">
        <button type="button" className="tt-live-host" onClick={() => onOpenCreator(key)}><img src={personAvatar(p)} alt="" /><span><strong>{p.name}</strong><em><Heart size={9} fill="currentColor" /> {formatCount(room.viewers * 9 + beat * 31)}</em></span></button>
        <button type="button" className={`tt-follow-btn ${followed ? 'on' : ''}`} onClick={() => { toggleFollowAuthor(key); }}>{followed ? 'Following' : '+ Follow'}</button>
        <span className="tt-live-watchers">{CROWD.slice(beat % 9, (beat % 9) + 2).map((k) => <img key={k} src={personAvatar(PEOPLE[k])} alt="" />)}<b><Users size={11} /> {formatCount(viewersNow(room, elapsed, beat))}</b></span>
        <button type="button" aria-label="Leave LIVE" onClick={() => { sound.tap(); onClose(); }}><X size={23} /></button>
      </div>
      <div className="tt-live-tags"><span className="hot">LIVE</span><span>{room.title}</span></div>
      {key === 'mitch' && !ended && (
        <div className={`tt-live-pnl ${mitchBalance(elapsed, beat) > 40_000 ? 'up' : ''}`}><small>ACCOUNT</small><strong>${mitchBalance(elapsed, beat).toLocaleString('en-US')}</strong><em>{((mitchBalance(elapsed, beat) / 40_000 - 1) * 100).toFixed(1)}%</em></div>
      )}
      {ended ? (
        <div className="tt-live-ended"><img src={personAvatar(p)} alt="" /><strong>LIVE has ended</strong><span>{p.name} · {room.title}</span>{live.length > 0 && <button type="button" onClick={() => setKey(live[0].key)}>Watch another LIVE</button>}</div>
      ) : (
        <>
          {line && <div className="tt-live-line" key={line}>{line}</div>}
          <div className={`tt-live-chat ${kb ? 'kb' : ''}`}>
            {chat.slice(-9).map((c) => (
              <div key={c.id} className={c.kind || ''}>
                <img src={c.by === 'you' ? 'assets/avatars/m19.jpg' : personAvatar(PEOPLE[c.by])} alt="" />
                <p><b>{c.by === 'you' ? 'night.scroller' : PEOPLE[c.by].handle}</b> {c.text}</p>
              </div>
            ))}
          </div>
          <div className="tt-live-hearts" aria-hidden>{hearts.map((h) => <i key={h.id} style={{ right: h.x, color: ['#fe2c55', '#ff7ab8', '#25f4ee', '#ffd34e'][h.hue] }}><Heart size={24} fill="currentColor" /></i>)}</div>
          <div className={`tt-live-bar ${kb ? 'kb' : ''}`}>
            <input ref={inputRef} value={text} inputMode="none" placeholder="Type…" aria-label="Comment on LIVE" onFocus={() => setKb(true)} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send(); if (e.key === 'Escape') { setKb(false); inputRef.current?.blur(); } }} />
            {text.trim() ? <button type="button" className="send" onPointerDown={(e) => e.preventDefault()} onClick={send}>Send</button> : (
              <>
                <button type="button" aria-label="Send a rose" onClick={() => { add({ by: 'you', text: 'sent Rose 🌹', kind: 'gift' }); sound.pop(); pushToast({ aside: 'You just sent a stranger a cartoon flower.' }); }}><Gift size={22} /></button>
                <button type="button" aria-label="Share LIVE" onClick={() => pushToast('Link copied', 'link', 'good')}><Share size={21} /></button>
                <button type="button" aria-label="Send hearts" onClick={() => { heart(); heart(); sound.pop(); }}><Heart size={23} fill="#fe2c55" color="#fe2c55" /></button>
              </>
            )}
          </div>
          {kb && <div className="tt-live-kb"><FakeKeyboard theme="dark" value={text} onChange={setText} onSubmit={send} returnLabel="send" suggestions={['hi', 'LFG', 'go to bed']} /></div>}
        </>
      )}
      {live.length > 1 && !kb && (
        <div className="tt-live-more">{live.filter((r) => r.key !== key).slice(0, 4).map((r) => <button type="button" key={r.key} aria-label={`Watch ${PEOPLE[r.key].name} LIVE`} onClick={() => { sound.swipe(); setKey(r.key); }}><Pic src={roomReel(r).media} /><span><Eye size={9} /> {formatCount(viewersNow(r, elapsed, 0))}</span></button>)}</div>
      )}
    </div>
  );
}
