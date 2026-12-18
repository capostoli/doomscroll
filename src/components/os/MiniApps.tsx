import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ChevronLeft, ChevronRight, Search, SquarePen, Phone, Video, Info, Plus, Check, Wifi, Bluetooth, Moon, Bell, BatteryMedium,
  Volume2, Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Heart, Share, Trash2, MapPin, Navigation, Sun, Sunrise, Sunset,
  Wind, Droplets, Cloud, CloudSun, CloudRain, Flashlight, Grid3x3, List, Camera, Image as ImageIcon, Edit3, Star, Archive,
  Send, Paperclip, Mic, CirclePlus, X, Lock, CreditCard, Radio, Mic2, Clock, AlarmClock, Timer, Hourglass, RotateCw, Folder, FileText,
  Download, MoreHorizontal, Eye, MessageCircle, Users, ThumbsUp, Smile, Delete, Home,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { PEOPLE, MEDIA, personAvatar } from '../../game/content/people';
import { clockLabel, clockParts, dateInfo, formatDuration, hoursUntilAlarm, START_MIN } from '../../utils/time';
import { INITIAL_MAIL_UNREAD } from '../../game/content/config';
import { FakeKeyboard } from '../shared/FakeKeyboard';
import { OSAppIcon } from '../shared/Icons';
import { sound } from '../../utils/sound';
import type { ChatThread, MiniAppId } from '../../game/types';

function useTone(tone: 'white' | 'black') {
  useEffect(() => {
    useGame.getState().setStatusColor(tone);
  }, [tone]);
}

function SubHeader({ title, back, onBack, right, dark, large = true }: { title: string; back?: string; onBack?: () => void; right?: ReactNode; dark?: boolean; large?: boolean }) {
  return (
    <div className={`mini-subhead ${dark ? 'dark' : ''} ${large ? 'large' : ''}`}>
      <div className="msh-left">
        {back && (
          <button type="button" className="mini-back" onClick={onBack}>
            <ChevronLeft size={20} /> <span>{back}</span>
          </button>
        )}
      </div>
      <div className="msh-center">{title}</div>
      <div className="msh-right">{right}</div>
    </div>
  );
}

/* ─────────────────────────  MESSAGES  ───────────────────────── */

const CHAT_COLORS: Record<string, string> = { mom: '#FF9500', alex: '#34C759', work: '#5856D6' };

export function MessagesMini() {
  useTone('black');
  const chats = useGame((s) => s.chats);
  const targetThread = useGame((s) => s.targetThread);
  const threadRequestId = useGame((s) => s.threadRequestId);
  const markThreadRead = useGame((s) => s.markThreadRead);
  const sendMessage = useGame((s) => s.sendMessage);
  const [activeId, setActiveId] = useState<string | null>(targetThread);
  const [text, setText] = useState('');
  const [kbOpen, setKbOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastReq = useRef(threadRequestId);

  useEffect(() => {
    if (targetThread) markThreadRead(targetThread);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (threadRequestId !== lastReq.current) {
      lastReq.current = threadRequestId;
      if (targetThread) {
        setActiveId(targetThread);
        markThreadRead(targetThread);
        setKbOpen(false);
        setText('');
      }
    }
  }, [threadRequestId, targetThread, markThreadRead]);

  const active = chats.find((c) => c.id === activeId) || null;

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [active?.messages.length, activeId, typing, kbOpen]);

  const openChat = (id: string) => {
    sound.tap();
    setActiveId(id);
    markThreadRead(id);
    setKbOpen(false);
    setText('');
  };

  const submit = () => {
    if (!active || !text.trim()) return;
    sendMessage(active.id, text);
    setText('');
    setTyping(true);
    window.setTimeout(() => setTyping(false), 2500);
  };

  if (active) {
    const color = CHAT_COLORS[active.id] || '#007AFF';
    return (
      <div className="mini-app mini-messages-light mini-thread-wrap">
        <div className="thread-head">
          <button type="button" className="thread-back" onClick={() => { setActiveId(null); setKbOpen(false); setTyping(false); sound.tap(); }}>
            <ChevronLeft size={26} />
            <span className="thread-head-avatar" style={{ background: color }}><img src={active.avatarUrl} alt="" /></span>
            <span className="thread-back-label">Back</span>
          </button>
          <div className="thread-head-center"><strong>{active.name}</strong><ChevronRight size={13} /></div>
          <button type="button" className="thread-video" aria-label="Video call" onClick={() => useGame.getState().pushToast('FaceTime: you look exactly like this at 2 AM.', 'video')}><Video size={24} /></button>
        </div>
        <div className="thread-messages" ref={scrollRef}>
          <div className="thread-top-contact">
            <img src={active.avatarUrl} alt="" />
            <strong>{active.name}</strong>
            <span>{active.id === 'work' ? 'Work · mobile' : 'iMessage · mobile'}</span>
          </div>
          {active.messages.map((m, i) => {
            const showTime = i === 0 || i === active.messages.length - 1;
            return (
              <div key={m.id} className="msg-block">
                {showTime && <div className="msg-time">{m.time}</div>}
                <div className={`im-bubble ${m.from === 'me' ? 'me' : 'them'}`}>{m.text}</div>
              </div>
            );
          })}
          {typing && (
            <div className="msg-block">
              <div className="im-bubble them typing"><span /><span /><span /></div>
            </div>
          )}
        </div>
        <div className="im-input-bar">
          <button type="button" className="im-plus" aria-label="Add attachment" onClick={() => { sound.tap(); useGame.getState().pushToast('Attachments: 428 ceiling photos and one rent notice.', 'image'); }}><Plus size={22} /></button>
          <div className="im-field">
            <input
              ref={inputRef}
              value={text}
              inputMode="none"
              placeholder="iMessage"
              aria-label="Message"
              onFocus={() => setKbOpen(true)}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); submit(); }
                if (e.key === 'Escape') { setKbOpen(false); inputRef.current?.blur(); }
              }}
            />
          </div>
          <button type="button" className={`im-send ${text.trim() ? 'ready' : ''}`} disabled={!text.trim()} onPointerDown={(e) => e.preventDefault()} onClick={submit} aria-label="Send">
            {text.trim() ? <ChevronRight size={18} strokeWidth={3} /> : <Mic size={19} />}
          </button>
        </div>
        {kbOpen && <FakeKeyboard theme="light" value={text} onChange={setText} onSubmit={submit} returnLabel="send" suggestions={['I’m okay', 'Still up', 'Going to sleep']} />}
      </div>
    );
  }

  return (
    <div className="mini-app mini-messages-light mini-messages-list">
      <div className="mini-pad">
        <div className="messages-head">
          <h1>Messages</h1>
          <div className="messages-head-icons">
            <button type="button" className="blue-txt" onClick={() => { sound.tap(); useGame.getState().pushToast('Edit: you cannot unsend the last three hours.', 'edit'); }}>Edit</button>
            <button type="button" aria-label="New message" onClick={() => { sound.tap(); useGame.getState().pushToast('New message: to whom? Everyone is asleep.', 'edit'); }}><SquarePen size={22} /></button>
          </div>
        </div>
        <div className="mini-search"><Search size={15} /><span>Search</span><Mic size={15} /></div>
        <div className="chat-list">
          {chats.map((c) => {
            const last = c.messages[c.messages.length - 1];
            return (
              <button type="button" key={c.id} className="chat-row" onClick={() => openChat(c.id)}>
                <span className="chat-avatar" style={{ background: CHAT_COLORS[c.id] || '#999' }}><img src={c.avatarUrl} alt="" /></span>
                <div className="chat-row-body">
                  <div className="chat-row-top"><strong>{c.name}</strong><span className="chat-time">{last?.time || ''} <ChevronRight size={12} /></span></div>
                  <div className="chat-preview">{last?.from === 'me' ? 'You: ' : ''}{last?.text}</div>
                </div>
                <span className="chat-chevron"><ChevronRight size={15} /></span>
                {c.unread > 0 && <span className="chat-unread-dot">{c.unread}</span>}
              </button>
            );
          })}
        </div>
        <div className="messages-footnote"><Lock size={11} /> iMessage · End-to-end encrypted. So is the fact that you’re still awake.</div>
      </div>
    </div>
  );
}

/* ─────────────────────────  PHOTOS  ───────────────────────── */

export const PHOTO_LIBRARY = [
  'ai_tt-4000-weeks', 'ai_tt-cat-rent', 'ai_igp-claudia-slow_1', 'ai_tt-rain-dog', 'ai_igp-maya-rooftop_3', 'ai_igr-sunday-reset',
  'ai_igp-claudia-slow_2', 'ai_igp-pancakes_1', 'ai_igp-claudia-lifeupdate_1', 'ai_tt-dani-40min', 'ai_igp-patagonia_3', 'ai_igr-books-ruin',
  'ai_igr-what-i-eat', 'ai_igp-hannah-home_3', 'ai_igr-japan-dump', 'ai_igp-brooke-bali_2', 'ai_tt-news-alert', 'ai_igr-manifest',
  'ai_igp-camille-gstaad_4', 'ai_igp-patagonia_2', 'ai_tt-zara', 'ai_igr-cafe-ranking', 'ai_igr-dylan-75hard', 'ai_igp-patagonia_5',
];

export function PhotosMini() {
  useTone('black');
  const timeMin = useGame((s) => s.timeMin);
  const pushToast = useGame((s) => s.pushToast);
  const [selected, setSelected] = useState<string | null>(null);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const gridRef = useRef<HTMLDivElement>(null);
  return (
    <div className="mini-app mini-photos">
      {selected ? (
        <div className="photo-lightbox">
          <div className="photo-lb-top">
            <button type="button" onClick={() => { setSelected(null); sound.tap(); }}><ChevronLeft size={24} /><span>Recents</span></button>
            <div className="photo-lb-actions">
              <button type="button" aria-label={liked[selected] ? 'Unlike photo' : 'Like photo'} aria-pressed={!!liked[selected]} onClick={() => { setLiked((l) => ({ ...l, [selected]: !l[selected] })); if (!liked[selected]) sound.like(); else sound.unliked(); }}><Heart size={21} fill={liked[selected] ? '#FF3B30' : 'none'} color={liked[selected] ? '#FF3B30' : 'currentColor'} /></button>
              <button type="button" aria-label="Share photo" onClick={() => pushToast('Shared with… nobody. Everyone is asleep.', 'share')}><Share size={20} /></button>
              <button type="button" aria-label="Photo options" onClick={() => pushToast('Photo options: Hide, Duplicate, and “why did you take this?”', 'more')}><MoreHorizontal size={22} /></button>
            </div>
          </div>
          <div className="photo-lb-img"><img src={MEDIA(selected)} alt="Photo from your library" /></div>
          <div className="photo-lb-foot">
            <div><strong>Today</strong><span>{clockLabel(timeMin)} · Brooklyn, NY</span></div>
            <div className="photo-lb-info"><Info size={16} /></div>
          </div>
        </div>
      ) : (
        <>
          <div className="mini-pad">
            <div className="photos-head">
              <div><h1>Library</h1><button type="button" className="photos-filter">Recents <ChevronRight size={12} /></button></div>
              <div className="photos-head-icons"><button type="button" aria-label="Grid view"><Grid3x3 size={20} /></button><button type="button" aria-label="More photos"><MoreHorizontal size={22} /></button></div>
            </div>
          </div>
          <div className="photos-grid" ref={gridRef}>
            {PHOTO_LIBRARY.map((name, i) => (
              <button type="button" key={name + i} className="photo-cell" aria-label={`Open photo ${i + 1}`} onClick={() => { sound.tap(); setSelected(name); }}>
                <img src={MEDIA(name)} alt={`Photo ${i + 1}`} loading="lazy" />
                {i === 0 && <span className="photo-live">LIVE</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ─────────────────────────  SETTINGS  ───────────────────────── */

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" className={`ios-toggle ${on ? 'on' : ''}`} onClick={() => { onChange(!on); sound.tap(); }} aria-pressed={on} aria-label={label}>
      <span />
    </button>
  );
}

export function SettingsMini() {
  useTone('black');
  const settings = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  const battery = useGame((s) => s.battery);
  const setModal = useGame((s) => s.setModal);
  const pushToast = useGame((s) => s.pushToast);
  const timeMin = useGame((s) => s.timeMin);
  const elapsed = Math.max(0, timeMin - START_MIN);
  const toggleLowPower = (v: boolean) => {
    if (!v && battery <= 20) {
      pushToast('Low Power Mode switches back on below 20%.', 'battery', 'warn');
      sound.error();
      return;
    }
    setSettings({ lowPower: v });
  };
  return (
    <div className="mini-app mini-settings">
      <div className="mini-pad">
        <h1 className="settings-h1">Settings</h1>
        <div className="mini-search"><Search size={15} /><span>Search</span><Mic size={15} /></div>
        <div className="settings-profile">
          <img src="assets/avatars/m19.jpg" alt="" />
          <div><strong>You</strong><span>Apple Account, iCloud+, Media &amp; Purchases</span></div>
          <ChevronRight size={16} />
        </div>
        <div className="settings-group">
          <button type="button" className="settings-row settings-row-btn" aria-pressed={settings.wifi} onClick={() => { setSettings({ wifi: !settings.wifi }); sound.tap(); }}><span className="sr-icon orange"><Wifi size={15} /></span><span className="sr-label">Wi-Fi</span><span className="sr-value">{settings.wifi ? 'Home 5G' : 'Off'}</span><ChevronRight size={15} /></button>
          <button type="button" className="settings-row settings-row-btn" aria-pressed={settings.bluetooth} onClick={() => { setSettings({ bluetooth: !settings.bluetooth }); sound.tap(); }}><span className="sr-icon blue"><Bluetooth size={15} /></span><span className="sr-label">Bluetooth</span><span className="sr-value">{settings.bluetooth ? 'On' : 'Off'}</span><ChevronRight size={15} /></button>
          <button type="button" className="settings-row settings-row-btn" aria-pressed={settings.focusMode} onClick={() => { setSettings({ focusMode: !settings.focusMode }); sound.tap(); pushToast(settings.focusMode ? 'Focus off. The feeds can reach you again.' : 'Focus · Sleep on. The feeds will still be here.', 'moon'); }}><span className="sr-icon indigo"><Moon size={15} /></span><span className="sr-label">Focus</span><span className="sr-value">{settings.focusMode ? 'Sleep' : 'Off'}</span><ChevronRight size={15} /></button>
        </div>
        <div className="settings-group">
          <div className="settings-row"><span className="sr-icon green"><BatteryMedium size={16} /></span><span className="sr-label">Battery</span><span className="sr-value">{battery}%{settings.lowPower ? ' · Low Power' : ''}</span><ChevronRight size={15} /></div>
          <div className="settings-row"><span className="sr-icon purple"><Moon size={15} /></span><span className="sr-label">Low Power Mode</span><Toggle on={settings.lowPower} onChange={toggleLowPower} label="Low Power Mode" /></div>
          <div className="settings-row"><span className="sr-icon yellow"><Bell size={15} /></span><span className="sr-label">Bedtime Alarm</span><Toggle on={settings.bedtimeAlarm} onChange={(v) => setSettings({ bedtimeAlarm: v })} label="Bedtime Alarm" /></div>
        </div>
        <div className="settings-group">
          <div className="settings-section-label">DOOMSCROLL</div>
          <button type="button" className="settings-row settings-linkrow" onClick={() => { sound.tap(); setModal('customize'); }}>
            <span className="sr-icon pink"><Smile size={15} /></span>
            <span className="sr-label">Customize hand &amp; phone</span>
            <span className="sr-value">Open</span><ChevronRight size={15} />
          </button>
          <div className="settings-row"><span className="sr-icon cyan"><Clock size={15} /></span><span className="sr-label">Screen Time</span><span className="sr-value">{formatDuration(2 * 60 + 18 + elapsed)} today</span></div>
          <div className="settings-row"><span className="sr-icon gray"><Lock size={15} /></span><span className="sr-label">Screen Time Passcode</span><span className="sr-value">Off</span><ChevronRight size={15} /></div>
        </div>
        <div className="settings-version">DOOMSCROLL OS 26.1 · The algorithm is fine. Are you?</div>
      </div>
    </div>
  );
}

/* ─────────────────────────  CLOCK  ───────────────────────── */

export function ClockMini() {
  useTone('white');
  const timeMin = useGame((s) => s.timeMin);
  const dateBase = useGame((s) => s.dateBase);
  const settings = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  const [tab, setTab] = useState<'alarms' | 'world' | 'stopwatch'>('alarms');
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const swRef = useRef(0);
  useEffect(() => {
    if (!swRunning) return;
    const start = performance.now() - swRef.current;
    const t = window.setInterval(() => {
      const v = performance.now() - start;
      swRef.current = v;
      setSwMs(v);
    }, 33);
    return () => window.clearInterval(t);
  }, [swRunning]);
  const parts = clockParts(timeMin);
  const until = hoursUntilAlarm(timeMin);
  const dayOffset = timeMin >= 1440 ? 1 : 0;
  const swCs = Math.floor((swMs % 1000) / 10);
  const swSec = Math.floor(swMs / 1000) % 60;
  const swMin = Math.floor(swMs / 60000);
  return (
    <div className="mini-app mini-clock-dark">
      <div className="mini-pad">
        <div className="clock-tabs">
          {(['world', 'alarms', 'stopwatch'] as const).map((t) => (
            <button type="button" key={t} className={tab === t ? 'active' : ''} onClick={() => { setTab(t); sound.tap(); }}>
              {t === 'world' ? 'World Clock' : t === 'alarms' ? 'Alarms' : 'Stopwatch'}
            </button>
          ))}
        </div>
        {tab === 'alarms' ? (
          <>
            <div className="alarm-hero">
              <span>Next wake-up in</span>
              <strong>{until}</strong>
            </div>
            <div className="alarm-list">
              <div className={`alarm-row ${settings.bedtimeAlarm ? '' : 'off'}`}>
                <div><strong>12:00 AM</strong><span>Bedtime · Wind down</span></div>
                <Toggle on={settings.bedtimeAlarm} onChange={(v) => setSettings({ bedtimeAlarm: v })} label="Bedtime wind-down alarm" />
              </div>
              <div className="alarm-row">
                <div><strong>6:00 AM</strong><span>Wake Up · Early shift at 9</span></div>
                <Toggle on={true} onChange={() => useGame.getState().pushToast('Nice try. The morning is still coming.', 'clock')} label="6 AM wake-up alarm" />
              </div>
              <div className="alarm-row off">
                <div><strong>8:30 AM</strong><span>Backup alarm</span></div>
                <Toggle on={false} onChange={() => useGame.getState().pushToast('Backup alarm? You have to sleep first.', 'clock')} label="8:30 backup alarm" />
              </div>
            </div>
            <div className="alarm-note">Alarms are suggestions. The sunrise isn’t.</div>
          </>
        ) : tab === 'world' ? (
          <div className="world-clock-grid">
            {([['Cupertino', -3], ['London', 5], ['Tokyo', 14], ['Sydney', 16]] as Array<[string, number]>).map(([city, off]) => {
              const rawH = parts.h24 + off;
              const dayShift = rawH < 0 ? -1 : rawH >= 24 ? 1 : 0;
              const h = ((rawH % 24) + 24) % 24;
              const h12 = h % 12 || 12;
              const cityDay = dateInfo(dateBase, dayOffset + dayShift).weekday.slice(0, 3);
              return (
                <div key={city} className="world-clock-card">
                  <span>{city}</span>
                  <strong>{h12}:{String(parts.m).padStart(2, '0')}</strong>
                  <em>{cityDay} · {h >= 12 ? 'PM' : 'AM'}</em>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="stopwatch-wrap">
            <div className="stopwatch-time">{String(swMin).padStart(2, '0')}:{String(swSec).padStart(2, '0')}.{String(swCs).padStart(2, '0')}</div>
            <div className="stopwatch-btns">
              <button type="button" className={`stopwatch-btn ${swRunning ? 'stop' : 'start'}`} onClick={() => { setSwRunning((r) => !r); sound.tap(); }}>{swRunning ? 'Stop' : swMs > 0 ? 'Resume' : 'Start'}</button>
              <button type="button" className="stopwatch-btn" onClick={() => { setSwRunning(false); swRef.current = 0; setSwMs(0); sound.tap(); }}>Reset</button>
            </div>
            <div className="stopwatch-note">However long it feels like. It’s longer.</div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────  CALENDAR  ───────────────────────── */

export function CalendarMini() {
  useTone('black');
  const dateBase = useGame((s) => s.dateBase);
  const timeMin = useGame((s) => s.timeMin);
  const dayOffset = timeMin >= 1440 ? 1 : 0;
  const todayDate = useMemo(() => new Date(dateBase.getFullYear(), dateBase.getMonth(), dateBase.getDate() + dayOffset), [dateBase, dayOffset]);
  const viewYear = todayDate.getFullYear();
  const viewMonth = todayDate.getMonth();
  const todayDay = todayDate.getDate();
  const [selectedDay, setSelectedDay] = useState(todayDay);
  const prevTodayRef = useRef(todayDay);
  useEffect(() => {
    // If midnight passes while Calendar is open, keep "today" selected instead of a stale date.
    if (prevTodayRef.current !== todayDay && selectedDay === prevTodayRef.current) setSelectedDay(todayDay);
    prevTodayRef.current = todayDay;
  }, [todayDay, selectedDay]);
  const monthName = todayDate.toLocaleString('en-US', { month: 'long' });
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: Array<number | null> = [...Array.from({ length: firstDow }, () => null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const diffDays = Math.round((new Date(viewYear, viewMonth, selectedDay).getTime() - todayDate.getTime()) / 86400000);
  const wakeEvents = [
    { time: '6:00 AM', title: 'Wake up', color: '#AF52DE' },
    { time: '9:00 AM', title: 'Opening shift · Work', color: '#FF3B30' },
  ];
  const events = diffDays === 0
    ? dayOffset === 0
      ? [{ time: '11:47 PM', title: 'Bedtime? (ignored)', color: '#FF9500' }, { time: '12:00 AM', title: 'Wind-down alarm', color: '#FF3B30' }]
      : wakeEvents
    : diffDays === 1
      ? wakeEvents
      : [];
  const goToday = () => { setSelectedDay(todayDay); sound.tap(); };
  return (
    <div className="mini-app mini-calendar">
      <div className="mini-pad">
        <div className="cal-head"><div><h1>{monthName} <span>{viewYear}</span></h1><p>Today is {dateInfo(dateBase, dayOffset).full}</p></div><div className="cal-head-icons"><button type="button" className="blue-txt" onClick={goToday}>Today</button><button type="button" aria-label="New event" onClick={() => { useGame.getState().pushToast('New event: “Sleep (tentative)” — tomorrow at 12:01 AM.', 'calendar'); }}><Plus size={22} /></button></div></div>
        <div className="cal-dow">{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
        <div className="cal-grid">
          {cells.map((d, i) => {
            const offset = d === null ? null : d - todayDay;
            return (
              <button type="button" key={i} disabled={d === null} tabIndex={d === null ? -1 : 0} aria-hidden={d === null || undefined} className={`cal-cell ${d === null ? 'empty' : ''} ${d === selectedDay ? 'selected' : ''} ${d === todayDay ? 'today' : ''}`} onClick={() => d && setSelectedDay(d)}>
                {d && <span>{d}</span>}
                {offset === 0 && <i style={{ background: '#FF9500' }} />}
                {offset === 1 && <i style={{ background: '#FF3B30' }} />}
              </button>
            );
          })}
        </div>
        <div className="cal-events">
          <div className="cal-events-date">{monthName} {selectedDay}</div>
          {events.length ? events.map((e) => (
            <div key={e.title} className="cal-event"><span className="cal-event-bar" style={{ background: e.color }} /><div><strong>{e.title}</strong><span>{e.time}</span></div></div>
          )) : <div className="cal-empty">Nothing scheduled. Enjoy the nothing.</div>}
          <div className="cal-event cal-event-guilt"><span className="cal-event-bar" style={{ background: '#34C759' }} /><div><strong>Call Mom back</strong><span>She asked. Twice.</span></div></div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────  WEATHER  ───────────────────────── */

export function WeatherMini() {
  useTone('white');
  const timeMin = useGame((s) => s.timeMin);
  const dateBase = useGame((s) => s.dateBase);
  const elapsed = timeMin - START_MIN;
  const dayOffset = timeMin >= 1440 ? 1 : 0;
  const isDawn = elapsed >= 313;
  const temp = elapsed >= 313 ? 6 : elapsed >= 150 ? 9 : 12;
  const hours = Array.from({ length: 7 }, (_, i) => {
    const abs = timeMin + i * 60;
    const cp = clockParts(abs);
    const hourFloat = cp.h24 + cp.m / 60;
    return {
      label: i === 0 ? 'Now' : `${cp.hourLabel.replace(' ', '')}`,
      t: Math.round(temp - i * 0.7 + (elapsed > 240 ? 1 : 0)),
      // Sunrise is 5:42 AM — the icon switches to the sun only once the hour reaches it.
      icon: hourFloat >= 5.7 && hourFloat < 19 ? 'sun' : 'moon',
    };
  });
  // A real 10-day forecast: today + nine weekday rows, all on the same winter temperature scale.
  const restPattern: Array<[string, number, number]> = [
    ['sun', 10, 4], ['rain', 8, 3], ['cloud', 11, 5], ['sun', 13, 6], ['cloud', 12, 6], ['rain', 9, 5],
    ['sun', 11, 5], ['cloud', 9, 4], ['rain', 7, 3],
  ];
  const days: Array<[string, string, number, number]> = [
    ['Today', isDawn ? 'sun' : 'moon', 12, 4],
    ...restPattern.map(([icon, hi, lo], i): [string, string, number, number] => [dateInfo(dateBase, dayOffset + 1 + i).weekday.slice(0, 3), icon, hi, lo]),
  ];
  const rangeMin = Math.min(...days.map((d) => d[3]));
  const rangeMax = Math.max(...days.map((d) => d[2]));
  const rangeSpan = Math.max(1, rangeMax - rangeMin);
  const wi = (k: string, size = 18) => k === 'sun' ? <Sun size={size} /> : k === 'rain' ? <CloudRain size={size} /> : k === 'cloud' ? <Cloud size={size} /> : <Moon size={size} />;
  return (
    <div className="mini-app mini-weather">
      <div className="mini-pad weather-inner">
        <div className="weather-top">
          <span className="weather-loc"><MapPin size={13} /> Brooklyn</span>
          <span className="weather-time">{clockParts(timeMin).label}</span>
        </div>
        <div className="weather-hero">
          <div className="weather-temp">{temp}°</div>
          <div className="weather-cond">{isDawn ? 'Clear · Dawn' : 'Clear'}</div>
          <div className="weather-hl">H:12° L:4°</div>
        </div>
        <div className="weather-card">
          <div className="weather-card-q">Clear skies will continue all night. Sunrise at 5:42 AM.</div>
          <div className="weather-hourly">
            {hours.map((h, i) => (
              <div key={i} className={`wh-item ${i === 0 ? 'is-now' : ''}`}><span>{h.label}</span>{wi(h.icon, 16)}<strong>{Math.round(h.t)}°</strong></div>
            ))}
          </div>
        </div>
        <div className="weather-card">
          <div className="wc-title"><Clock size={13} /> 10-DAY FORECAST</div>
          {days.map(([d, ic, hi, lo], i) => (
            <div key={`${d}-${i}`} className="wd-row"><span>{d}</span>{wi(ic, 17)}<em>{lo}°</em><div className="wd-bar"><i style={{ width: `${((hi - lo) / rangeSpan) * 100}%`, left: `${((lo - rangeMin) / rangeSpan) * 100}%` }} /></div><strong>{hi}°</strong></div>
          ))}
        </div>
        <div className="weather-stats">
          <div><span>UV Index</span><strong>0</strong><em>Low</em></div>
          <div><span>Sunrise</span><strong>5:42</strong><em>AM</em></div>
          <div><span>Wind</span><strong>6</strong><em>mph</em></div>
          <div><span>Humidity</span><strong>71%</strong><em>Dew 38°</em></div>
        </div>
        <div className="weather-card weather-sunrise"><div className="wc-title">SUNRISE</div><div className="sun-arc"><Sunset size={16} /><div className="sun-track"><i style={{ left: `${Math.max(4, Math.min(94, ((elapsed - 220) / 240) * 100))}%` }}>{isDawn ? <Sunrise size={17} /> : <Moon size={17} />}</i></div><Sun size={16} /></div><div className="sun-times"><span>Sunset 8:42 PM</span><span>Sunrise 5:42 AM</span></div></div>
      </div>
    </div>
  );
}

/* ─────────────────────────  CAMERA  ───────────────────────── */

export function CameraMini() {
  useTone('white');
  const timeMin = useGame((s) => s.timeMin);
  const elapsed = timeMin - START_MIN;
  const camClock = clockParts(timeMin);
  const [mode, setMode] = useState<'PHOTO' | 'VIDEO' | 'PORTRAIT'>('PHOTO');
  const [flash, setFlash] = useState(false);
  const [count, setCount] = useState(0);
  const pushToast = useGame((s) => s.pushToast);
  const shoot = () => {
    sound.camera();
    setFlash(true);
    setCount((c) => c + 1);
    window.setTimeout(() => setFlash(false), 140);
    const saved = mode === 'VIDEO' ? 'Recording stopped: 0:03 of the ceiling.' : mode === 'PORTRAIT' ? 'Portrait saved · f/1.8, you blinked.' : 'Saved to Photos';
    window.setTimeout(() => pushToast(saved, 'image', 'good'), 160);
  };
  return (
    <div className={`mini-app mini-camera ${flash ? 'shutter-flash' : ''}`}>
      <div className="cam-top"><span className="cam-pill"><Flashlight size={12} /> AUTO</span><span className="cam-live"><i /> LIVE</span><span className="cam-pill">9:16</span></div>
      <div className="cam-viewfinder">
        <img src={MEDIA('ai_igp-nina-400sqft_1')} alt="" />
        <div className="cam-viewfinder-dark" />
        <div className="cam-grid-lines"><i /><i /><i /><i /></div>
        <div className="cam-focus-box" />
        <div className="cam-caption">YOU · {camClock.label} · {elapsed >= 180 ? 'STILL AWAKE' : 'STILL IN BED'}</div>
      </div>
      <div className="cam-modes">{(['VIDEO', 'PHOTO', 'PORTRAIT'] as const).map((m) => <button type="button" key={m} className={mode === m ? 'active' : ''} onClick={() => { setMode(m); sound.tap(); }}>{m}</button>)}</div>
      <div className="cam-controls">
        <button type="button" className="cam-thumb" aria-label="Open last photo" onClick={() => pushToast(count > 0 ? `Last shot: the ceiling (${count} taken tonight).` : 'Last photo: the ceiling. Still the ceiling.', 'image')}><img src={MEDIA('ai_igp-nina-400sqft_1')} alt="" /><span>{count > 0 ? count : ''}</span></button>
        <button type="button" className="cam-shutter" onClick={shoot} aria-label={mode === 'VIDEO' ? 'Start recording' : 'Take photo'}><span /></button>
        <button type="button" className="cam-flip" aria-label="Flip camera" onClick={() => { useGame.getState().pushToast('Front camera: would you like to see your face right now?', 'camera'); }}><RotateCw size={22} /></button>
      </div>
    </div>
  );
}

/* ─────────────────────────  MUSIC  ───────────────────────── */

export function MusicMini() {
  useTone('white');
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(112);
  const [shuffleOn, setShuffleOn] = useState(false);
  const [repeatOn, setRepeatOn] = useState(false);
  const pushToast = useGame((s) => s.pushToast);
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setProgress((p) => (p >= 232 ? 0 : p + 1)), 1000);
    return () => window.clearInterval(t);
  }, [playing]);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return (
    <div className="mini-app mini-music">
      <div className="music-top"><button type="button" aria-label="Back" onClick={() => useGame.getState().goHome()}><ChevronLeft size={22} /></button><span>NOW PLAYING</span><button type="button" aria-label="Queue" onClick={() => pushToast('Queue: one song, looping, forever.', 'music')}><MoreHorizontal size={22} /></button></div>
      <div className="music-art"><img src={MEDIA('ai_igr-ari-nightlife')} alt="" /><div className="music-art-grad" /><div className="music-art-meta"><small>LATE NIGHT LOOP</small><strong>One More</strong><span>The Feeds</span></div></div>
      <div className={`music-wave ${playing ? 'playing' : ''}`}>{Array.from({ length: 28 }).map((_, i) => <i key={i} style={{ animationDelay: `${i * 0.07}s`, height: `${20 + ((i * 37) % 70)}%` }} />)}</div>
      <div className="music-progress"><div className="music-bar"><span style={{ width: `${(progress / 232) * 100}%` }} /></div><div className="music-times"><span>{fmt(progress)}</span><span>-{fmt(232 - progress)}</span></div></div>
      <div className="music-controls">
        <button type="button" aria-label="Shuffle" aria-pressed={shuffleOn} className={shuffleOn ? 'active' : ''} onClick={() => { setShuffleOn((v) => !v); sound.tap(); pushToast(shuffleOn ? 'Shuffle off. One song in order.' : 'Shuffle on: it’s still the same song.', 'music'); }}><Shuffle size={19} /></button>
        <button type="button" aria-label="Previous track" onClick={() => { setProgress(0); sound.tap(); }}><SkipBack size={28} fill="currentColor" /></button>
        <button type="button" aria-label={playing ? 'Pause' : 'Play'} className="music-play" onClick={() => { setPlaying((p) => !p); sound.tap(); }}>{playing ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" />}</button>
        <button type="button" aria-label="Next track" onClick={() => { setProgress(232); pushToast('There is no next track. Just the loop.', 'music'); }}><SkipForward size={28} fill="currentColor" /></button>
        <button type="button" aria-label="Repeat" aria-pressed={repeatOn} className={repeatOn ? 'active' : ''} onClick={() => { setRepeatOn((v) => !v); sound.tap(); pushToast(repeatOn ? 'Repeat off. You can still replay it.' : 'Repeat on. The loop is the point.', 'music'); }}><Repeat size={19} /></button>
      </div>
      <div className="music-lyric">{playing ? '“and the night keeps loading…”' : 'Tap play. The loop is free.'}</div>
      <div className="music-foot"><Volume2 size={14} /><div className="music-vol"><span /></div><button type="button" aria-label="AirPlay" onClick={() => pushToast('AirPlay: Bedroom speaker (probably unplugged)', 'music')}><Radio size={16} /></button></div>
    </div>
  );
}

/* ─────────────────────────  NOTES  ───────────────────────── */

export function NotesMini() {
  useTone('black');
  const [title, setTitle] = useState('things to do tomorrow (today?)');
  const [body, setBody] = useState(`• reply to Mom\n• sleep before 12 (lol)\n• actually charge phone\n• be a person at 9:00 AM\n• stop opening the app “just to check”\n\n11:46 PM — okay. five minutes. then bed.`);
  const toast = (text: string, icon = 'edit') => useGame.getState().pushToast(text, icon);
  return (
    <div className="mini-app mini-notes">
      <div className="notes-nav"><button type="button" onClick={() => { sound.tap(); toast('Folders: Notes, Notes (2), and “do not open”.', 'file'); }}><ChevronLeft size={20} /> Folders</button><button type="button" className="blue-txt" onClick={() => { sound.tap(); toast('Saved. Tomorrow-you will ignore it.', 'check'); useGame.getState().goHome(); }}>Done</button></div>
      <div className="notes-meta">Today · 11:46 PM</div>
      <input className="notes-title" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Note title" />
      <textarea className="notes-body" value={body} onChange={(e) => setBody(e.target.value)} aria-label="Note body" />
      <div className="notes-toolbar">
        <button type="button" aria-label="Checklist" onClick={() => { sound.tap(); setBody((b) => `${b}${b.endsWith('\n') ? '' : '\n'}☐ `); }}><List size={19} /></button>
        <button type="button" aria-label="Attach photo" onClick={() => { sound.tap(); toast('Attach photo: 428 ceiling photos to choose from.', 'image'); }}><Camera size={19} /></button>
        <button type="button" aria-label="Markup" onClick={() => { sound.tap(); toast('Markup: draw a circle around “sleep before 12”.', 'edit'); }}><Edit3 size={19} /></button>
        <button type="button" aria-label="New note" onClick={() => { sound.tap(); setTitle('new note'); setBody(''); }}><SquarePen size={19} /></button>
      </div>
    </div>
  );
}

/* ─────────────────────────  CALCULATOR  ───────────────────────── */

export function CalculatorMini() {
  useTone('white');
  const [display, setDisplay] = useState('0');
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);
  const fmt = (n: number) => (Number.isFinite(n) ? String(Math.round(n * 1e10) / 1e10) : 'Error');
  const apply = (a: number, b: number, o: string) => (o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : o === '÷' ? (b === 0 ? NaN : a / b) : b);
  const digit = (d: string) => {
    sound.tap();
    if (fresh) { setDisplay(d === '.' ? '0.' : d); setFresh(false); }
    else setDisplay((v) => (d === '.' && v.includes('.') ? v : v === '0' && d !== '.' ? d : v.length < 9 ? v + d : v));
  };
  const operator = (o: string) => {
    sound.tap();
    const cur = parseFloat(display) || 0;
    if (acc !== null && op && !fresh) { const r = apply(acc, cur, op); setAcc(r); setDisplay(fmt(r)); }
    else setAcc(cur);
    setOp(o); setFresh(true);
  };
  const equals = () => {
    sound.tap();
    const cur = parseFloat(display) || 0;
    if (acc !== null && op) { const r = apply(acc, cur, op); setDisplay(fmt(r)); setAcc(null); setOp(null); setFresh(true); }
  };
  const clear = () => { sound.tap(); setDisplay('0'); setAcc(null); setOp(null); setFresh(true); };
  const keys: Array<{ k: string; cls: string; fn: () => void }> = [
    { k: 'AC', cls: 'calc-fn', fn: clear }, { k: '+/−', cls: 'calc-fn', fn: () => { sound.tap(); setDisplay((v) => (v.startsWith('-') ? v.slice(1) : v === '0' ? v : '-' + v)); } }, { k: '%', cls: 'calc-fn', fn: () => { sound.tap(); setDisplay((v) => fmt((parseFloat(v) || 0) / 100)); } }, { k: '÷', cls: 'calc-op', fn: () => operator('÷') },
    { k: '7', cls: '', fn: () => digit('7') }, { k: '8', cls: '', fn: () => digit('8') }, { k: '9', cls: '', fn: () => digit('9') }, { k: '×', cls: 'calc-op', fn: () => operator('×') },
    { k: '4', cls: '', fn: () => digit('4') }, { k: '5', cls: '', fn: () => digit('5') }, { k: '6', cls: '', fn: () => digit('6') }, { k: '−', cls: 'calc-op', fn: () => operator('−') },
    { k: '1', cls: '', fn: () => digit('1') }, { k: '2', cls: '', fn: () => digit('2') }, { k: '3', cls: '', fn: () => digit('3') }, { k: '+', cls: 'calc-op', fn: () => operator('+') },
    { k: '0', cls: 'calc-zero', fn: () => digit('0') }, { k: '.', cls: '', fn: () => digit('.') }, { k: '=', cls: 'calc-op', fn: equals },
  ];
  return (
    <div className="mini-app mini-calculator">
      <div className="calc-display">{display}</div>
      <div className="calc-hint">Tonight’s sleep: 9h − {Math.max(0, Math.round((parseFloat(display) || 0)))}m = {Number.isFinite(9 - (parseFloat(display) || 0) / 60) ? (9 - (parseFloat(display) || 0) / 60).toFixed(1) : '—'}h</div>
      <div className="calc-grid">{keys.map((b) => <button type="button" key={b.k} className={`calc-btn ${b.cls}`} onClick={b.fn}>{b.k}</button>)}</div>
    </div>
  );
}

/* ─────────────────────────  REMINDERS  ───────────────────────── */

export function RemindersMini() {
  useTone('black');
  const [items, setItems] = useState([
    { t: 'Text Mom back', done: false, color: '#FF3B30' },
    { t: 'Charge phone', done: false, color: '#FF9500' },
    { t: 'Sleep 8 hours', done: false, color: '#5856D6' },
    { t: 'Be a person at 9:00 AM', done: false, color: '#34C759' },
    { t: 'Cancel free trial (you will forget)', done: false, color: '#FF2D55' },
  ]);
  return (
    <div className="mini-app mini-reminders">
      <div className="mini-pad">
        <h1 className="rem-h1"><span className="rem-circle" /> Reminders</h1>
        <div className="rem-section">Tomorrow · {items.length}</div>
        <div className="rem-list">
          {items.map((it, i) => (
            <button type="button" key={`${it.t}-${i}`} aria-pressed={it.done} className={`rem-row ${it.done ? 'done' : ''}`} onClick={() => { setItems((arr) => arr.map((x, j) => (j === i ? { ...x, done: !x.done } : x))); sound.tap(); }}>
              <span className="rem-check" style={{ borderColor: it.color, background: it.done ? it.color : 'transparent' }}>{it.done && <Check size={12} color="#fff" strokeWidth={3} />}</span>
              <span>{it.t}</span>
            </button>
          ))}
        </div>
        <button type="button" className="rem-add" onClick={() => { setItems((a) => { const n = a.filter((x) => x.t.startsWith('New reminder')).length + 1; return [...a, { t: `New reminder${n > 1 ? ` #${n}` : ''} (tomorrow-you will handle it)`, done: false, color: '#8E8E93' }]; }); sound.tap(); }}><Plus size={16} color="#FF3B30" /> New Reminder</button>
      </div>
    </div>
  );
}

/* ─────────────────────────  MAIL  ───────────────────────── */

const EMAILS = [
  { from: 'Daniel (Work)', subject: 'Opening shift checklist — tomorrow 9:00 AM', preview: 'Hi, just confirming you’re opening tomorrow. The checklist is attached. Please arrive 10 minutes early.', time: '8:41 PM', unread: true, color: '#5856D6', body: 'Hi,\n\nJust confirming you’re opening tomorrow at 9:00 AM. The checklist is attached. Please arrive 10 minutes early so we can do the handover.\n\nThanks again for covering.\n\nDaniel' },
  { from: 'Mom', subject: 'Call me when you’re free xx', preview: 'Hi sweetheart, just checking in. Did you see the news? Are you okay? Call me tomorrow. I love you.', time: '10:42 PM', unread: true, color: '#FF9500', body: 'Hi sweetheart,\n\nJust checking in. Did you see the news? Are you okay? Call me tomorrow. I love you.\n\n— Mom' },
  { from: 'Cedar Grove Times', subject: 'Late-night vote: rent to rise 18%', preview: 'The council passed the measure 4–3 after five hours of public comment...', time: '11:12 PM', unread: true, color: '#FF3B30', body: 'The council passed the measure 4–3 after five hours of public comment. Renters packed the chamber; several were escorted out. The measure takes effect January 1.' },
  { from: 'Aura Skin', subject: 'Your 3-step wind-down routine ✨', preview: 'Sleep is a skincare step. Here’s 15% off the serum that “acts like eight hours of sleep.”', time: '9:05 PM', unread: false, color: '#AF52DE', body: 'Sleep is a skincare step. Here’s 15% off the serum that “acts like eight hours of sleep.” (It doesn’t. But the bottle is very pretty.)' },
  { from: 'Midnight Loop', subject: 'New episode: “Just One More”', preview: 'Why do we keep scrolling when we want to stop? This week on the Midnight Loop...', time: '7:30 PM', unread: false, color: '#34C759', body: 'Why do we keep scrolling when we want to stop? This week on the Midnight Loop, we talk to a sleep scientist and a former infinite-scroll designer.' },
];

export function MailMini() {
  useTone('black');
  const [open, setOpen] = useState<number | null>(null);
  const [removed, setRemoved] = useState<number[]>([]);
  const pushToast = useGame((s) => s.pushToast);
  const readMailIds = useGame((s) => s.readMailIds);
  const markMailRead = useGame((s) => s.markMailRead);
  const unreadCount = Math.max(0, INITIAL_MAIL_UNREAD - readMailIds.filter((i) => EMAILS[i]?.unread).length);
  const isRead = (i: number) => readMailIds.includes(i);
  if (open !== null) {
    const e = EMAILS[open];
    return (
      <div className="mini-app mini-mail">
        <div className="mail-detail-nav">
          <button type="button" onClick={() => { setOpen(null); sound.tap(); }}><ChevronLeft size={20} /> Inbox</button>
          <div>
            <button type="button" aria-label="Archive email" onClick={() => { setRemoved((r) => [...r, open]); setOpen(null); sound.tap(); pushToast('Archived. You will never read it again.', 'archive'); }}><Archive size={18} /></button>
            <button type="button" aria-label="Delete email" onClick={() => { setRemoved((r) => [...r, open]); setOpen(null); sound.tap(); pushToast('Deleted. The algorithm kept a copy.', 'trash'); }}><Trash2 size={18} /></button>
            <button type="button" aria-label="Compose email" onClick={() => { sound.tap(); pushToast('New message: you have 0 people to email at 2 AM.', 'edit'); }}><SquarePen size={18} /></button>
          </div>
        </div>
        <div className="mail-detail-body">
          <h2>{e.subject}</h2>
          <div className="mail-detail-from"><span style={{ background: e.color }}>{e.from[0]}</span><div><strong>{e.from}</strong><small>To: You · {e.time}</small></div></div>
          <div className="mail-detail-text">{e.body.split('\n').map((l, i) => <p key={i}>{l || '\u00a0'}</p>)}</div>
        </div>
      </div>
    );
  }
  return (
    <div className="mini-app mini-mail">
      <div className="mini-pad">
        <div className="mail-head"><div><h1>Inbox</h1><span>{unreadCount} unread</span></div><div className="mail-head-icons"><button type="button" aria-label="New message" onClick={() => { sound.tap(); pushToast('New message: you have 0 people to email at 2 AM.', 'edit'); }}><SquarePen size={21} /></button><button type="button" aria-label="Search mail" onClick={() => { sound.tap(); pushToast('Search mail: try “unread”, or “later”.', 'search'); }}><Search size={21} /></button></div></div>
        <div className="mail-list">
          {EMAILS.map((e, i) => !removed.includes(i) && (
            <button type="button" key={e.subject} className={`mail-row ${e.unread && !isRead(i) ? 'unread' : ''}`} onClick={() => { if (e.unread) markMailRead(i); setOpen(i); sound.tap(); }}>
              <span className="mail-dot" style={{ opacity: e.unread && !isRead(i) ? 1 : 0, background: '#007AFF' }} />
              <div className="mail-row-body">
                <div className="mail-row-top"><strong>{e.from}</strong><span>{e.time} <ChevronRight size={12} /></span></div>
                <div className="mail-subject">{e.subject}</div>
                <div className="mail-preview">{e.preview}</div>
              </div>
            </button>
          ))}
          {EMAILS.every((_, i) => removed.includes(i)) && <div className="cal-empty">Inbox zero. The rent notice is in your Files.</div>}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────  PHONE  ───────────────────────── */

export function PhoneMini() {
  useTone('black');
  const timeMin = useGame((s) => s.timeMin);
  const liveClock = clockParts(timeMin).label;
  const [tab, setTab] = useState<'keypad' | 'recents'>('keypad');
  const [num, setNum] = useState('');
  const recents = [
    { name: 'Mom', sub: 'Missed · 10:42 PM', color: '#FF9500', missed: true },
    { name: 'Daniel (Work)', sub: 'Outgoing · 8:12 PM · 4 min', color: '#5856D6', missed: false },
    { name: 'Alex', sub: 'Incoming · Yesterday · 12 min', color: '#34C759', missed: false },
  ];
  const keys = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
  return (
    <div className="mini-app mini-phone">
      <div className="mini-pad">
        <div className="phone-tabs"><button type="button" className={tab === 'recents' ? 'active' : ''} onClick={() => setTab('recents')}>Recents</button><button type="button" className={tab === 'keypad' ? 'active' : ''} onClick={() => setTab('keypad')}>Keypad</button></div>
        {tab === 'keypad' ? (
          <>
            <div className="dial-display">{num || '\u00a0'}<button type="button" className="dial-del" aria-label="Delete digit" onClick={() => setNum((n) => n.slice(0, -1))}>{num ? '⌫' : ''}</button></div>
            <div className="dial-pad">{keys.map(([k, s]) => <button type="button" key={k} className="dial-key" onClick={() => { setNum((n) => (n + k).slice(0, 14)); sound.tap(); }}><strong>{k}</strong><span>{s}</span></button>)}</div>
            <div className="dial-actions"><span /><button type="button" className="dial-call" aria-label="Call" onClick={() => useGame.getState().pushToast(num ? `Calling ${num}… (just kidding, it’s ${liveClock})` : 'Enter a number. Or don’t.', 'phone')}><Phone size={24} fill="#fff" /></button><button type="button" className="dial-back" aria-label="Backspace" onClick={() => setNum((n) => n.slice(0, -1))}><Delete size={20} /></button></div>
          </>
        ) : (
          <div className="recents-list">
            {recents.map((r) => <button type="button" key={r.name} className="recent-row" onClick={() => useGame.getState().pushToast('Calling is scarier than texting.', 'phone')}><span className="recent-avatar" style={{ background: r.color }}><Phone size={15} /></span><div><strong style={{ color: r.missed ? '#FF3B30' : '#111' }}>{r.name}</strong><span>{r.sub}</span></div><Info size={17} color="#007AFF" /></button>)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────  SAFARI / WALLET / PODCASTS / FILES / MAPS / HEALTH  ───────────────────────── */

export function SafariMini() {
  useTone('black');
  const setModal = useGame((s) => s.setModal);
  const elapsed = useGame((s) => s.timeMin - START_MIN);
  const suggestions = ['doomscrolling', 'why am i still awake', 'rent increase 2026', 'how much sleep do i need', 'is 4 hours enough sleep', 'how to stop scrolling'];
  return (
    <div className="mini-app mini-safari">
      <div className="safari-inner">
        <div className="safari-title">Start Page</div>
        <div className="safari-search"><Search size={16} /><span>Search or enter website</span><Mic size={16} /></div>
        <div className="safari-section-title">Favorites</div>
        <div className="safari-favs">
          {[['News', 'ai_tt-news-alert'], ['Recipes', 'ai_igp-pancakes_1'], ['Jobs', 'ai_tt-layoff'], ['Sleep', 'ai_tt-dani-40min'], ['Rent', 'ai_tt-rent'], ['Weather', 'ai_tt-flood'], ['Flights', 'ai_tt-private-jet'], ['Memes', 'ai_tt-cat-rent']].map(([l, img]) => (
            <button type="button" key={l} onClick={() => { useGame.getState().pushToast('This bookmark is just a tab you feel guilty about.', 'compass'); }}>
              <span className="safari-fav-icon"><img src={MEDIA(img)} alt="" /></span><span>{l}</span>
            </button>
          ))}
        </div>
        <div className="safari-section-title">Siri Suggestions</div>
        <div className="safari-list">
          {suggestions.slice(0, 4).map((s) => (
            <button type="button" key={s} className="safari-row" onClick={() => { sound.tap(); setModal('research'); }}>
              <Search size={15} /> <span>{s}</span><ChevronRight size={14} />
            </button>
          ))}
        </div>
        <div className="safari-private"><Moon size={15} /><div><strong>Private Browsing</strong><span>You’re not fooling anyone at 1 AM.</span></div><ChevronRight size={15} /></div>
        <div className="safari-report"><span>Privacy Report</span><strong>17 trackers</strong><span>prevented from profiling you — in this tab.</span></div>
      </div>
    </div>
  );
}

export function WalletMini() {
  useTone('white');
  const [card, setCard] = useState(0);
  const cards = [
    { name: 'DOOMSCROLL Card', num: '•••• 0417', tone: 'linear-gradient(135deg,#1c1c1e,#3a3a3c)' },
    { name: 'Metro Transit', num: 'Balance $4.50', tone: 'linear-gradient(135deg,#0A84FF,#0040DD)' },
    { name: 'Coffee Loyalty', num: '9 / 10 stamps', tone: 'linear-gradient(135deg,#8E5B3A,#4a2b16)' },
  ];
  return (
    <div className="mini-app mini-wallet">
      <div className="mini-pad">
        <h1>Wallet</h1>
        <div className="wallet-stack">
          {cards.map((c, i) => (
            <button type="button" key={c.name} className={`wallet-card ${card === i ? 'front' : ''}`} style={{ background: c.tone, transform: `translateY(${(card === i ? 0 : (i - card) * 22 + 10)}px) scale(${card === i ? 1 : 0.94 - Math.abs(i - card) * 0.02})`, zIndex: card === i ? 5 : 3 - i, opacity: card === i ? 1 : 0.9 }} onClick={() => { setCard(i); sound.tap(); }}>
              <span className="wallet-card-top"><span>● ● ●</span><span>{c.name.slice(0, 2).toUpperCase()}</span></span>
              <strong>{c.name}</strong><em>{c.num}</em>
              <span className="wallet-card-bottom">You · {c.name === 'DOOMSCROLL Card' ? 'Limit: your attention' : 'Tap to use'}</span>
            </button>
          ))}
        </div>
        <div className="wallet-recent"><h3>Latest Transactions</h3>
          {[['Aura Skin', 'Night serum', '-$48.00'], ['Fête', 'Dinner kit (unopened)', '-$36.00'], ['Midnight Loop', 'Premium (forgot to cancel)', '-$7.99']].map(([n, d, a]) => (
            <div key={n} className="wallet-tx"><span className="wallet-tx-icon"><CreditCard size={15} /></span><div><strong>{n}</strong><span>{d}</span></div><em>{a}</em></div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PodcastsMini() {
  useTone('white');
  const eps = [
    { t: 'Just One More', s: 'Midnight Loop · Ep. 4 · 38 min', img: 'ai_tt-4000-weeks' },
    { t: 'The Slot Machine in Your Pocket', s: 'Hidden Brainwaves · 42 min', img: 'ai_tt-ai-money' },
    { t: 'Nobody Is Sleeping', s: 'The 2 AM Show · 31 min', img: 'ai_tt-headache' },
    { t: 'Why You Can’t Put It Down', s: 'Midnight Loop · Ep. 3 · 44 min', img: 'ai_tt-dani-40min' },
  ];
  const [sel, setSel] = useState(0);
  return (
    <div className="mini-app mini-podcasts">
      <div className="mini-pad">
        <h1>Podcasts</h1>
        <div className="pod-feature">
          <img src={MEDIA(eps[sel].img)} alt="" />
          <div><small>UP NEXT</small><strong>{eps[sel].t}</strong><span>{eps[sel].s}</span><button type="button" onClick={() => useGame.getState().pushToast('Playing in your head. It sounds great.', 'music')}><Play size={18} fill="#fff" /> Play</button></div>
        </div>
        <h3 className="pod-h3">Up Next</h3>
        {eps.map((e, i) => (
          <button type="button" key={e.t} className={`pod-row ${sel === i ? 'active' : ''}`} onClick={() => { setSel(i); sound.tap(); }}>
            <img src={MEDIA(e.img)} alt="" /><div><strong>{e.t}</strong><span>{e.s}</span></div><Play size={18} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function FilesMini() {
  useTone('black');
  const files = [
    { n: 'Opening_shift_checklist_2026.pdf', s: 'PDF · 482 KB', c: '#FF3B30' }, { n: 'rent_notice_increase.pdf', s: 'PDF · 128 KB', c: '#FF3B30' },
    { n: 'notes_to_self.docx', s: 'Word · 14 KB', c: '#007AFF' }, { n: 'sunday_reset_plan_v7.pdf', s: 'PDF · 2.1 MB', c: '#FF9500' },
    { n: 'budget_actually_final.xlsx', s: 'Sheets · 39 KB', c: '#34C759' }, { n: 'screenshots_2026.zip', s: 'Archive · 3.4 GB', c: '#8E8E93' },
  ];
  return (
    <div className="mini-app mini-files">
      <div className="mini-pad">
        <h1>Recents</h1>
        <div className="mini-search"><Search size={15} /><span>Search</span></div>
        <div className="files-list">
          {files.map((f) => <button type="button" key={f.n} className="file-row" onClick={() => useGame.getState().pushToast('You opened it. You did not read it.', 'file')}><span className="file-icon" style={{ background: f.c }}><FileText size={18} color="#fff" /></span><div><strong>{f.n}</strong><span>{f.s}</span></div><MoreHorizontal size={17} color="#8E8E93" /></button>)}
        </div>
      </div>
    </div>
  );
}

export function MapsMini() {
  useTone('black');
  const timeMin = useGame((s) => s.timeMin);
  const untilShift = Math.max(0, 33 * 60 - timeMin);
  return (
    <div className="mini-app mini-maps">
      <div className="maps-canvas">
        <div className="maps-grid-lines" />
        <div className="maps-river" />
        <div className="maps-pin" style={{ left: '56%', top: '46%' }}><span><Home size={14} color="#fff" /></span><em>Home</em></div>
        <div className="maps-pin maps-pin-work" style={{ left: '30%', top: '32%' }}><span><MapPin size={14} color="#fff" /></span><em>Work</em></div>
        <div className="maps-route" />
      </div>
      <div className="maps-search"><Search size={16} /><span>Search Maps</span><img src="assets/avatars/m19.jpg" alt="" /></div>
      <div className="maps-card">
        <div className="maps-card-handle" />
        <div className="maps-card-time"><strong>14 min</strong><span>to Work · 3.2 mi</span><em>{clockParts(timeMin).label}</em></div>
        <div className="maps-card-dest"><span className="maps-dot" /><div><strong>Opening shift</strong><span>Starts 9:00 AM · Don’t be late</span></div></div>
        <button type="button" className="maps-go" onClick={() => useGame.getState().pushToast(`Route ready. Leaving in ${formatDuration(untilShift)}. If you sleep.`, 'mapPin')}><Navigation size={17} /> Start</button>
      </div>
    </div>
  );
}

export function HealthMini() {
  useTone('black');
  const timeMin = useGame((s) => s.timeMin);
  const dateBase = useGame((s) => s.dateBase);
  const today = new Date(dateBase.getFullYear(), dateBase.getMonth(), dateBase.getDate() + (timeMin >= 1440 ? 1 : 0));
  const weekDayLetters = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - 6 + i);
    return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()];
  });
  return (
    <div className="mini-app mini-health">
      <div className="mini-pad">
        <h1>Summary</h1>
        <div className="health-card">
          <div className="hc-head"><span className="hc-icon indigo"><Moon size={15} /></span><strong>Sleep</strong><ChevronRight size={15} /></div>
          <div className="hc-big">0h 00m</div>
          <div className="hc-sub">No sleep data tonight. You’re still awake.</div>
          <div className="hc-bars">{[1, 2, 3, 4, 5, 6, 7].map((d) => <div key={d}><span style={{ height: `${40 + (d % 3) * 18}%` }} /><em>{weekDayLetters[d - 1]}</em></div>)}</div>
        </div>
        <div className="health-row2">
          <div className="health-mini-card"><span className="hc-icon pink"><Heart size={15} fill="#FF2D55" /></span><strong>78</strong><span>bpm · resting</span><em>elevated tonight</em></div>
          <div className="health-mini-card"><span className="hc-icon green"><Wind size={15} /></span><strong>4</strong><span>mindful minutes</span><em>could be more</em></div>
        </div>
        <div className="health-card health-warning"><div className="hc-head"><span className="hc-icon orange"><Eye size={15} /></span><strong>Screen Time</strong></div><p>Your average time on social apps is up <b>47%</b> this week. Bedtime usage is highest between 1 AM and 3 AM.</p></div>
      </div>
    </div>
  );
}

/* ─────────────────────────  ROUTER  ───────────────────────── */

export function MiniApps({ screen }: { screen: MiniAppId }) {
  switch (screen) {
    case 'messages': return <MessagesMini />;
    case 'photos': return <PhotosMini />;
    case 'settings': return <SettingsMini />;
    case 'clock': return <ClockMini />;
    case 'calendar': return <CalendarMini />;
    case 'weather': return <WeatherMini />;
    case 'camera': return <CameraMini />;
    case 'music': return <MusicMini />;
    case 'notes': return <NotesMini />;
    case 'calculator': return <CalculatorMini />;
    case 'reminders': return <RemindersMini />;
    case 'mail': return <MailMini />;
    case 'phone': return <PhoneMini />;
    case 'safari': return <SafariMini />;
    case 'wallet': return <WalletMini />;
    case 'podcasts': return <PodcastsMini />;
    case 'files': return <FilesMini />;
    case 'maps': return <MapsMini />;
    case 'health': return <HealthMini />;
    default: return <div className="mini-app"><div className="mini-pad"><h1>App</h1></div></div>;
  }
}
