import type { CSSProperties, ReactNode } from 'react';
import {
  Activity, AppWindow, Battery, Bell, Bookmark, Calculator, Calendar, Camera, Check, ChevronLeft, ChevronRight, CircleUserRound,
  Clock, Cloud, CloudRain, Compass, Copy, Edit3, Eye, FileText, Flag, Folder, Globe, Headphones, Heart, HelpCircle, Home,
  Image as ImageIcon, Info, Link2, ListTodo, Lock, Mail, Map, MapPin, Menu, MessageCircle, MoreHorizontal, Music, Pause,
  Phone, Play, Plus, Power, RefreshCw, Repeat2, Search, Send, Settings, Share, ShoppingBag, Signal, Smartphone, Sparkles,
  StickyNote, Sun, ThumbsUp, Trash2, UserCheck, UserPlus, Users, Volume2, VolumeX, Wallet, Wifi, X, Zap, BookOpen, ExternalLink,
  ArrowRight, ArrowUp, ArrowDown, CornerDownLeft, Delete, Smile, Moon, Clapperboard, SendHorizontal, Tv, CirclePlay, BadgeCheck,
  type LucideProps,
} from 'lucide-react';

export type IconName = keyof typeof ICONS;

export const ICONS = {
  activity: Activity, appwindow: AppWindow, battery: Battery, bell: Bell, bookmark: Bookmark, calculator: Calculator,
  calendar: Calendar, camera: Camera, check: Check, chevronLeft: ChevronLeft, chevronRight: ChevronRight, user: CircleUserRound,
  clock: Clock, cloud: Cloud, cloudRain: CloudRain, compass: Compass, copy: Copy, edit: Edit3, eye: Eye, file: FileText,
  flag: Flag, folder: Folder, globe: Globe, headphones: Headphones, heart: Heart, help: HelpCircle, home: Home, image: ImageIcon,
  info: Info, link: Link2, todo: ListTodo, lock: Lock, mail: Mail, map: Map, mapPin: MapPin, menu: Menu, message: MessageCircle,
  more: MoreHorizontal, music: Music, pause: Pause, phone: Phone, play: Play, plus: Plus, power: Power, refresh: RefreshCw,
  repeat: Repeat2, search: Search, send: Send, settings: Settings, share: Share, bag: ShoppingBag, signal: Signal, smartphone: Smartphone,
  sparkles: Sparkles, note: StickyNote, sun: Sun, thumb: ThumbsUp, trash: Trash2, userCheck: UserCheck, userPlus: UserPlus,
  users: Users, volume: Volume2, mute: VolumeX, wallet: Wallet, wifi: Wifi, x: X, zap: Zap, bookOpen: BookOpen,
  external: ExternalLink, arrowRight: ArrowRight, arrowUp: ArrowUp, arrowDown: ArrowDown, enter: CornerDownLeft, delete: Delete,
  smile: Smile, moon: Moon, reels: Clapperboard, paperPlane: SendHorizontal, live: Tv, circlePlay: CirclePlay, verified: BadgeCheck,
} as const;

export function Icon({ name, size = 20, strokeWidth = 1.9, className, style, fill }: { name: IconName; size?: number; strokeWidth?: number; className?: string; style?: CSSProperties; fill?: string } & Partial<LucideProps>) {
  const C = ICONS[name];
  return <C size={size} strokeWidth={strokeWidth} className={className} style={style} fill={fill} />;
}

/* ─────────────────────────  Brand glyphs  ───────────────────────── */

export function TikTokGlyph({ size = 24, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-1.84-2.48V9.75a5.76 5.76 0 1 0 4.93 5.66V8.99a7.35 7.35 0 0 0 4.3 1.38V7.28a4.28 4.28 0 0 1-3.24-1.46z" fill={color} />
    </svg>
  );
}

export function TikTokLogo({ size = 24 }: { size?: number }) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M17.1 6.32A4.78 4.78 0 0 1 16 3h-3.45v13.28a2.88 2.88 0 1 1-2.05-2.76V9.95a6.42 6.42 0 1 0 5.5 6.3V9.55a8.2 8.2 0 0 0 4.5 1.45V7.55a4.78 4.78 0 0 1-3.4-1.23z" fill="#25F4EE" transform="translate(-0.9 -0.8)" />
      <path d="M17.1 6.32A4.78 4.78 0 0 1 16 3h-3.45v13.28a2.88 2.88 0 1 1-2.05-2.76V9.95a6.42 6.42 0 1 0 5.5 6.3V9.55a8.2 8.2 0 0 0 4.5 1.45V7.55a4.78 4.78 0 0 1-3.4-1.23z" fill="#FE2C55" transform="translate(0.9 0.8)" />
      <path d="M17.1 6.32A4.78 4.78 0 0 1 16 3h-3.45v13.28a2.88 2.88 0 1 1-2.05-2.76V9.95a6.42 6.42 0 1 0 5.5 6.3V9.55a8.2 8.2 0 0 0 4.5 1.45V7.55a4.78 4.78 0 0 1-3.4-1.23z" fill="#fff" />
    </svg>
  );
}

export function TikTokIcon({ size = 60 }: { size?: number }) {
  return (
    <div className="app-icon app-icon-tiktok" style={{ width: size, height: size }}>
      <span className="tiktok-icon-glow" />
      <TikTokGlyph size={size * 0.56} color="#fff" />
    </div>
  );
}

export function InstagramGlyph({ size = 24, color = 'currentColor', strokeWidth = 2 }: { size?: number; color?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5.4" stroke={color} strokeWidth={strokeWidth} />
      <circle cx="12" cy="12" r="4.1" stroke={color} strokeWidth={strokeWidth} />
      <circle cx="17.2" cy="6.9" r="1.25" fill={color} />
    </svg>
  );
}

export function InstagramIcon({ size = 60 }: { size?: number }) {
  return (
    <div className="app-icon app-icon-instagram" style={{ width: size, height: size }}>
      <InstagramGlyph size={size * 0.66} color="#fff" strokeWidth={2.1} />
    </div>
  );
}

export function FacebookGlyph({ size = 24, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M13.9 21v-7.6h2.55l.38-2.96H13.9V8.55c0-.86.24-1.44 1.47-1.44h1.57V4.46a21 21 0 0 0-2.29-.12c-2.26 0-3.81 1.38-3.81 3.92v2.18H8.28v2.96h2.56V21h3.06z" fill={color} />
    </svg>
  );
}

export function FacebookIcon({ size = 60 }: { size?: number }) {
  return (
    <div className="app-icon app-icon-facebook" style={{ width: size, height: size }}>
      <FacebookGlyph size={size * 0.86} color="#fff" />
    </div>
  );
}

export function FacebookWordmark({ height = 22, color = '#1877F2' }: { height?: number; color?: string }) {
  return (
    <span className="fb-wordmark" style={{ fontSize: height, color }} aria-label="facebook">
      facebook
    </span>
  );
}

export function VerifiedBadge({ size = 13, gold = false }: { size?: number; gold?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-label="Verified" style={{ flex: 'none' }}>
      <path d="M12 1.8l2.5 2 3.2-.3 1.2 3 2.9 1.4-.5 3.2 1.6 2.8-1.9 2.6.2 3.2-3 1.1-1.6 2.8-3.2-.6L12 22.2l-2.4-1.2-3.2.6-1.6-2.8-3-1.1.2-3.2L0.1 11.9l1.6-2.8L1.2 6l2.9-1.4 1.2-3 3.2.3L12 1.8z" fill={gold ? '#F5C043' : '#0095F6'} />
      <path d="M7.3 12.2l3.2 3.2 6.2-6.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─────────────────────────  OS app icons  ───────────────────────── */

export type OSAppIconName =
  | 'tiktok' | 'instagram' | 'facebook' | 'messages' | 'photos' | 'camera' | 'mail' | 'calendar' | 'clock' | 'weather'
  | 'notes' | 'reminders' | 'music' | 'maps' | 'calculator' | 'settings' | 'phone' | 'safari' | 'wallet' | 'podcasts'
  | 'files' | 'health' | 'appstore' | 'tv';

function GlyphIcon({ bg, children, inset = 0 }: { bg?: string; children: ReactNode; size?: number; inset?: number }) {
  return (
    <div className="app-icon os-icon" style={{ width: '100%', height: '100%', background: bg, padding: inset }}>
      {children}
    </div>
  );
}

export function OSAppIcon({ name, size = 60, dateDay, dateWeekday, clockMinutes, badge }: { name: OSAppIconName; size?: number; dateDay?: number; dateWeekday?: string; clockMinutes?: number; badge?: number }) {
  const g = size * 0.56;
  const s = (n: number) => size * n;
  const minuteOfDay = clockMinutes === undefined ? 0 : ((clockMinutes % 1440) + 1440) % 1440;
  const hourAngle = (minuteOfDay % 720) * 0.5;
  const minuteAngle = (minuteOfDay % 60) * 6;
  let content: ReactNode;
  switch (name) {
    case 'tiktok': content = <TikTokIcon size={size} />; break;
    case 'instagram': content = <InstagramIcon size={size} />; break;
    case 'facebook': content = <FacebookIcon size={size} />; break;
    case 'messages':
      content = <GlyphIcon bg="linear-gradient(180deg,#68E877,#0BBE3E)"><MessageCircle size={g} color="#fff" fill="#fff" strokeWidth={1.5} /></GlyphIcon>; break;
    case 'photos':
      content = (
        <GlyphIcon bg="#fff">
          <div className="photos-pinwheel" style={{ width: s(0.66), height: s(0.66) }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} style={{ transform: `rotate(${i * 45}deg)`, background: ['#F7B500', '#F78C00', '#F25C3D', '#E23D7A', '#B45BD6', '#6D6FE8', '#3E9BF0', '#4FC7B8'][i] }} />
            ))}
          </div>
        </GlyphIcon>
      ); break;
    case 'camera':
      content = <GlyphIcon bg="linear-gradient(180deg,#B8B8BE,#6C6C73)"><Camera size={g} color="#fff" fill="#fff" strokeWidth={1.5} /></GlyphIcon>; break;
    case 'mail':
      content = <GlyphIcon bg="linear-gradient(180deg,#68C7FF,#0B76F5)"><Mail size={g} color="#fff" strokeWidth={2.1} /></GlyphIcon>; break;
    case 'calendar':
      content = (
        <div className="app-icon os-icon calendar-icon" style={{ width: '100%', height: '100%', fontSize: size * 0.2 }}>
          <div className="calendar-top">{dateWeekday ?? 'THU'}</div>
          <div className="calendar-day">{dateDay ?? 17}</div>
        </div>
      ); break;
    case 'clock':
      content = (
        <GlyphIcon bg="linear-gradient(180deg,#2c2c2e,#000)">
          <svg width={s(0.7)} height={s(0.7)} viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="21" fill="#fff" />
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={i} x1="24" y1="5" x2="24" y2="8" stroke="#111" strokeWidth={i % 3 === 0 ? 2.2 : 1.2} transform={`rotate(${i * 30} 24 24)`} />
            ))}
            <line x1="24" y1="24" x2="24" y2="13.5" stroke="#111" strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${hourAngle.toFixed(2)} 24 24)`} />
            <line x1="24" y1="24" x2="24" y2="10" stroke="#111" strokeWidth="2.1" strokeLinecap="round" transform={`rotate(${minuteAngle.toFixed(2)} 24 24)`} />
            <line x1="24" y1="24" x2="24" y2="12" stroke="#FF9500" strokeWidth="1.3" strokeLinecap="round" transform="rotate(222 24 24)" />
            <circle cx="24" cy="24" r="2" fill="#FF9500" />
          </svg>
        </GlyphIcon>
      ); break;
    case 'weather':
      content = <GlyphIcon bg="linear-gradient(180deg,#3BA7FF,#1463D8)"><Sun size={s(0.42)} color="#FFD54A" fill="#FFD54A" strokeWidth={1.5} style={{ position: 'absolute', top: s(0.12), left: s(0.13) }} /><Cloud size={s(0.46)} color="#fff" fill="#fff" strokeWidth={1.5} style={{ position: 'absolute', bottom: s(0.1), right: s(0.09) }} /></GlyphIcon>; break;
    case 'notes':
      content = (
        <GlyphIcon bg="#fff">
          <div className="notes-icon" style={{ width: '100%', height: '100%' }}>
            <div className="notes-top" />
            <div className="notes-lines"><i /><i /><i /></div>
          </div>
        </GlyphIcon>
      ); break;
    case 'reminders':
      content = (
        <GlyphIcon bg="#fff">
          <div className="reminders-icon" style={{ width: s(0.64), height: s(0.62), gap: s(0.07) }}>
            {['#FF3B30', '#FF9500', '#007AFF', '#34C759'].map((c, i) => (
              <div key={i}><span style={{ background: c, width: s(0.1), height: s(0.1) }} /><i style={{ background: '#D1D1D6', height: s(0.055) }} /></div>
            ))}
          </div>
        </GlyphIcon>
      ); break;
    case 'music':
      content = <GlyphIcon bg="linear-gradient(180deg,#FB5C74,#F42C47)"><Music size={g} color="#fff" fill="#fff" strokeWidth={1.8} /></GlyphIcon>; break;
    case 'maps':
      content = <GlyphIcon bg="linear-gradient(180deg,#7CD98A,#39A85B)"><MapPin size={g} color="#fff" fill="#2A7FE0" strokeWidth={2} /></GlyphIcon>; break;
    case 'calculator':
      content = <GlyphIcon bg="linear-gradient(180deg,#3a3a3c,#141416)"><Calculator size={g} color="#FF9F0A" strokeWidth={1.9} /></GlyphIcon>; break;
    case 'settings':
      content = <GlyphIcon bg="linear-gradient(180deg,#C7C7CC,#7C7C83)"><Settings size={g} color="#2C2C2E" strokeWidth={1.9} /></GlyphIcon>; break;
    case 'phone':
      content = <GlyphIcon bg="linear-gradient(180deg,#6BE57D,#12B83C)"><Phone size={g} color="#fff" fill="#fff" strokeWidth={1.6} /></GlyphIcon>; break;
    case 'safari':
      content = (
        <GlyphIcon bg="linear-gradient(180deg,#F4F8FF,#D5E4F7)">
          <svg width={s(0.72)} height={s(0.72)} viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="21" fill="#1683F8" />
            <circle cx="24" cy="24" r="17.5" fill="#EAF5FF" />
            <path d="M32 16L21 21l-5 11 11-5 5-11z" fill="#FF3B30" />
            <path d="M27 21l-5 11-5-11 11-5 5 11-6-6z" fill="#fff" opacity=".92" />
            <circle cx="24" cy="24" r="2.1" fill="#1683F8" />
          </svg>
        </GlyphIcon>
      ); break;
    case 'wallet':
      content = <GlyphIcon bg="linear-gradient(180deg,#3a3a3c,#0c0c0d)"><Wallet size={g} color="#fff" strokeWidth={1.8} /></GlyphIcon>; break;
    case 'podcasts':
      content = <GlyphIcon bg="linear-gradient(180deg,#C15BFF,#7B2FF7)"><Headphones size={g} color="#fff" strokeWidth={1.9} /></GlyphIcon>; break;
    case 'files':
      content = <GlyphIcon bg="linear-gradient(180deg,#F6F7FA,#DFE3EC)"><Folder size={g} color="#2F8CFF" fill="#4DA3FF" strokeWidth={1.8} /></GlyphIcon>; break;
    case 'health':
      content = <GlyphIcon bg="#fff"><div className="health-heart"><Heart size={s(0.38)} color="#FF2D55" fill="#FF2D55" strokeWidth={1.4} /></div></GlyphIcon>; break;
    case 'appstore':
      content = <GlyphIcon bg="linear-gradient(180deg,#29B6FF,#0B6EF3)"><AppWindow size={g} color="#fff" strokeWidth={2} /></GlyphIcon>; break;
    case 'tv':
      content = <GlyphIcon bg="linear-gradient(180deg,#3a3a3c,#0c0c0d)"><Tv size={g} color="#fff" strokeWidth={1.8} /></GlyphIcon>; break;
    default: content = <GlyphIcon bg="#333"><Smartphone size={g} color="#fff" /></GlyphIcon>;
  }
  return (
    <div className="os-icon-wrap" style={{ width: size, height: size }}>
      {content}
      {badge ? <span className="os-badge">{badge > 99 ? '99+' : badge}</span> : null}
    </div>
  );
}

/* ─────────────────────────  Facebook reactions  ───────────────────────── */

export type ReactionType = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';

export function ReactionIcon({ type, size = 20 }: { type: ReactionType; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', style: { flex: 'none' as const, display: 'block' } };
  if (type === 'like') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="11" fill="#1877F2" />
        <path d="M10.7 6.4c.2-.6.5-1 1.2-1 .7 0 1.2.4 1.2 1.2v3.1h3.2c1 0 1.7.7 1.6 1.6l-.7 4.4c-.1.8-.8 1.3-1.6 1.3h-3.3V10.9c0-.9-.4-1.7-1-2.4l-.6-2.1z" fill="#fff" />
        <path d="M7 10.6h2.3v7.5H7c-.5 0-.8-.3-.8-.8v-5.9c0-.5.3-.8.8-.8z" fill="#fff" />
      </svg>
    );
  }
  if (type === 'love') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="11" fill="#F33E58" />
        <path d="M12 18.2s-5.4-3.2-5.4-7.1c0-1.9 1.4-3.3 3.2-3.3 1 0 1.8.5 2.2 1.2.4-.7 1.2-1.2 2.2-1.2 1.8 0 3.2 1.4 3.2 3.3 0 3.9-5.4 7.1-5.4 7.1z" fill="#fff" />
      </svg>
    );
  }
  const base = type === 'angry' ? '#E9710F' : '#F7B125';
  const face = type === 'haha' ? (
    <>
      <path d="M7.2 9.4c.8-1.2 2-1.2 2.8 0M14 9.4c.8-1.2 2-1.2 2.8 0" fill="none" stroke="#5A3600" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M7 12.6c1.2 4.6 8.8 4.6 10 0z" fill="#5A3600" />
      <path d="M8.8 15.8c2-1 4.4-1 6.4 0-1 1.5-5.4 1.5-6.4 0z" fill="#fff" />
    </>
  ) : type === 'wow' ? (
    <>
      <circle cx="8.8" cy="9.6" r="1.7" fill="#fff" /><circle cx="15.2" cy="9.6" r="1.7" fill="#fff" />
      <circle cx="8.8" cy="9.6" r=".85" fill="#4A2C00" /><circle cx="15.2" cy="9.6" r=".85" fill="#4A2C00" />
      <ellipse cx="12" cy="15.6" rx="2.7" ry="3.2" fill="#5A3600" />
    </>
  ) : type === 'sad' ? (
    <>
      <path d="M7 8.4c1.1-.7 2.1-.6 3 .2M14 8.6c.9-.8 1.9-.9 3-.2" fill="none" stroke="#5A3600" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8.8" cy="11" r="1.25" fill="#5A3600" /><circle cx="15.2" cy="11" r="1.25" fill="#5A3600" />
      <path d="M8.6 16.4c1.7-2 5.1-2 6.8 0" fill="none" stroke="#5A3600" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M15.6 12.2c1 1.4 1.2 2.4.3 3.1-.9.5-1.8-.2-1.5-1.2.2-.7.7-1.3 1.2-1.9z" fill="#4AA8FF" />
    </>
  ) : (
    <>
      <path d="M7 8.1l3.3 1.8M17 8.1l-3.3 1.8" stroke="#5A1A00" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="8.9" cy="11.2" r="1.25" fill="#5A1A00" /><circle cx="15.1" cy="11.2" r="1.25" fill="#5A1A00" />
      <path d="M8.4 16.7c1.9-1.9 5.3-1.9 7.2 0" fill="none" stroke="#5A1A00" strokeWidth="1.9" strokeLinecap="round" />
    </>
  );
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="11" fill={base} />
      {face}
    </svg>
  );
}

export const REACTION_META: Array<{ type: ReactionType; label: string; color: string }> = [
  { type: 'like', label: 'Like', color: '#1877F2' },
  { type: 'love', label: 'Love', color: '#F33E58' },
  { type: 'haha', label: 'Haha', color: '#F7B125' },
  { type: 'wow', label: 'Wow', color: '#F7B125' },
  { type: 'sad', label: 'Sad', color: '#F7B125' },
  { type: 'angry', label: 'Angry', color: '#E9710F' },
];

export function ReactionTextIcon({ type, size = 15 }: { type: ReactionType; size?: number }) {
  return <ReactionIcon type={type} size={size} />;
}
