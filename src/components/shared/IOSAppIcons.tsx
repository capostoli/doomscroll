import { useId, type ReactNode } from 'react';

/**
 * Hand-built iOS-style app icons. Every icon is one small vector SVG (64×64) with a
 * continuous-corner squircle, vector gradients and crisp geometry — no CSS masks,
 * blur filters or Lucide glyphs — so Chrome and Firefox rasterise them identically.
 */

export type OSAppIconName =
  | 'tiktok' | 'instagram' | 'facebook' | 'messages' | 'photos' | 'camera' | 'mail' | 'calendar' | 'clock' | 'weather'
  | 'notes' | 'reminders' | 'music' | 'maps' | 'calculator' | 'settings' | 'phone' | 'safari' | 'wallet' | 'podcasts'
  | 'files' | 'health' | 'appstore' | 'tv';

const SQUIRCLE = 'M15.2 0H48.8C55.4 0 58.1.6 60.7 3.3C63.4 5.9 64 8.6 64 15.2V48.8C64 55.4 63.4 58.1 60.7 60.7C58.1 63.4 55.4 64 48.8 64H15.2C8.6 64 5.9 63.4 3.3 60.7C.6 58.1 0 55.4 0 48.8V15.2C0 8.6.6 5.9 3.3 3.3C5.9.6 8.6 0 15.2 0Z';
const TIKTOK_NOTE = 'M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-1.84-2.48V9.75a5.76 5.76 0 1 0 4.93 5.66V8.99a7.35 7.35 0 0 0 4.3 1.38V7.28a4.28 4.28 0 0 1-3.24-1.46z';
const FACEBOOK_F = 'M13.9 21v-7.6h2.55l.38-2.96H13.9V8.55c0-.86.24-1.44 1.47-1.44h1.57V4.46a21 21 0 0 0-2.29-.12c-2.26 0-3.81 1.38-3.81 3.92v2.18H8.28v2.96h2.56V21h3.06z';
const PHONE_HANDSET = 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z';
const HEART = 'M32 53.2c-1.1 0-2.1-.4-2.9-1.1C16.6 40.7 10.8 34.8 10.8 26.8 10.8 20.1 16 14.8 22.4 14.8c3.8 0 7.4 1.8 9.6 4.8 2.2-3 5.8-4.8 9.6-4.8C48 14.8 53.2 20.1 53.2 26.8c0 8-5.8 13.9-18.3 25.3-.8.7-1.8 1.1-2.9 1.1z';

function makeGearPath(cx: number, cy: number, teeth: number, rOuter: number, rRoot: number): string {
  const step = (Math.PI * 2) / teeth;
  const p = (angle: number, r: number) => `${(cx + r * Math.cos(angle)).toFixed(2)} ${(cy + r * Math.sin(angle)).toFixed(2)}`;
  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    parts.push(`${i === 0 ? 'M' : 'L'}${p(a - step * 0.25, rRoot)}`);
    parts.push(`L${p(a - step * 0.14, rOuter)}`);
    parts.push(`L${p(a + step * 0.14, rOuter)}`);
    parts.push(`L${p(a + step * 0.25, rRoot)}`);
    parts.push(`L${p(a + step * 0.5, rRoot)}`);
  }
  return `${parts.join('')}Z`;
}
const SETTINGS_GEAR = `${makeGearPath(32, 32, 12, 24.2, 20.2)}M23.2 32a8.8 8.8 0 1 0 17.6 0a8.8 8.8 0 1 0-17.6 0Z`;

const CALC_W = 8.2;
const CALC_H = 7.2;
const CALC_X = 12.9;
const CALC_Y = 10.6;
const CALC_GX = 1.8;
const CALC_GY = 1.7;
const CALC_COLS = [0, 1, 2, 3].map((i) => CALC_X + i * (CALC_W + CALC_GX));
const CALC_ROWS = [0, 1, 2, 3, 4].map((i) => CALC_Y + i * (CALC_H + CALC_GY));
const CALC_LIGHT = '#A9A9AF';
const CALC_DARK = '#5A5A60';
const CALC_ORANGE = '#FF9F0A';

export function OSAppIcon({
  name,
  size = 60,
  dateDay,
  dateWeekday,
  clockMinutes,
  badge,
}: {
  name: OSAppIconName;
  size?: number;
  dateDay?: number;
  dateWeekday?: string;
  clockMinutes?: number;
  badge?: number;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (n: string) => `osi-${uid}-${n}`;
  const u = (n: string) => `url(#${id(n)})`;

  const minuteOfDay = clockMinutes === undefined ? 0 : ((clockMinutes % 1440) + 1440) % 1440;
  const hourAngle = (minuteOfDay % 720) * 0.5;
  const minuteAngle = (minuteOfDay % 60) * 6;
  const day = dateDay ?? 17;
  const weekday = (dateWeekday ?? 'THU').slice(0, 3).toUpperCase();

  const sheen = (
    <>
      <path d={SQUIRCLE} fill={u('sheen')} />
      <path d={SQUIRCLE} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="1" />
    </>
  );
  const edgeLight = <path d={SQUIRCLE} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1" />;
  const edgeDark = <path d={SQUIRCLE} fill="none" stroke="rgba(0,0,0,.10)" strokeWidth="1" />;

  let art: ReactNode;

  switch (name) {
    case 'tiktok':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#17171b" /><stop offset="1" stopColor="#000" /></linearGradient>
            <radialGradient id={id('gc')} cx=".12" cy=".12" r=".75"><stop offset="0" stopColor="#25F4EE" stopOpacity=".26" /><stop offset="1" stopColor="#25F4EE" stopOpacity="0" /></radialGradient>
            <radialGradient id={id('gp')} cx=".88" cy=".88" r=".75"><stop offset="0" stopColor="#FE2C55" stopOpacity=".3" /><stop offset="1" stopColor="#FE2C55" stopOpacity="0" /></radialGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d={SQUIRCLE} fill={u('gc')} />
          <path d={SQUIRCLE} fill={u('gp')} />
          <g transform="translate(9.6 12.8) scale(1.66)">
            <path d={TIKTOK_NOTE} fill="#25F4EE" transform="translate(-1.25 -.95)" />
            <path d={TIKTOK_NOTE} fill="#FE2C55" transform="translate(1.25 .95)" />
            <path d={TIKTOK_NOTE} fill="#FFFFFF" />
          </g>
          {sheen}
        </>
      );
      break;

    case 'instagram':
      art = (
        <>
          <defs>
            <radialGradient id={id('bg')} cx=".24" cy="1.06" r="1.12">
              <stop offset="0" stopColor="#FFE27A" /><stop offset=".22" stopColor="#FFB13B" /><stop offset=".44" stopColor="#FF4D5A" />
              <stop offset=".64" stopColor="#E0258C" /><stop offset=".83" stopColor="#8A3EDB" /><stop offset="1" stopColor="#3B5BFF" />
            </radialGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <g fill="none" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="16.8" y="16.8" width="30.4" height="30.4" rx="9.1" />
            <circle cx="32" cy="32" r="7.4" />
          </g>
          <circle cx="42.2" cy="21.8" r="2.05" fill="#FFFFFF" />
          {sheen}
        </>
      );
      break;

    case 'facebook':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#36A9FF" /><stop offset=".52" stopColor="#1877F2" /><stop offset="1" stopColor="#0C5CD6" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d={FACEBOOK_F} fill="#FFFFFF" transform="translate(-.63 9.4) scale(2.6)" />
          {sheen}
        </>
      );
      break;

    case 'messages':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6BF27D" /><stop offset=".52" stopColor="#22D34A" /><stop offset="1" stopColor="#0ABE3A" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d="M31.8 13.2c-9.9 0-17.8 6.8-17.8 15.3 0 4.5 2.3 8.5 5.9 11.1-.1 2.5-1 4.8-2.6 6.4-.5.5-.1 1.3.6 1.3 4.2-.2 7.7-1.5 10.3-3.4 1.2.2 2.4.3 3.6.3 9.9 0 17.8-6.8 17.8-15.3S41.7 13.2 31.8 13.2z" fill="#FFFFFF" />
          {sheen}
        </>
      );
      break;

    case 'photos':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#F0F0F3" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <g transform="translate(32 32)">
            {['#FFC400', '#FF9500', '#FF5A36', '#F43F8A', '#B45CF2', '#5E5CE6', '#2F9BFF', '#2FD3A8'].map((c, i) => (
              <ellipse key={c} cx="0" cy="-13.5" rx="5.15" ry="13.2" fill={c} opacity=".9" transform={`rotate(${i * 45})`} style={{ mixBlendMode: 'multiply' }} />
            ))}
          </g>
          <circle cx="32" cy="32" r="4.6" fill="#FFFFFF" />
          {edgeDark}
        </>
      );
      break;

    case 'camera':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ECECEF" /><stop offset="1" stopColor="#C2C2C9" /></linearGradient>
            <linearGradient id={id('glass')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#707482" /><stop offset="1" stopColor="#25272F" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d="M23.4 20.2l2.1-4.2c.6-1.2 1.7-1.9 3.1-1.9h6.8c1.4 0 2.5.7 3.1 1.9l2.1 4.2h5.8c2.7 0 4.8 2.1 4.8 4.8v19.6c0 2.7-2.1 4.8-4.8 4.8H18.6c-2.7 0-4.8-2.1-4.8-4.8V25c0-2.7 2.1-4.8 4.8-4.8h4.8z" fill="#F8F8FA" />
          <circle cx="32" cy="34.8" r="10" fill="#8D8D95" />
          <circle cx="32" cy="34.8" r="8.1" fill="#2A2A30" />
          <circle cx="32" cy="34.8" r="5.8" fill={u('glass')} />
          <circle cx="29.7" cy="32.3" r="1.75" fill="rgba(255,255,255,.72)" />
          <circle cx="34.3" cy="37.1" r=".8" fill="rgba(255,255,255,.36)" />
          <circle cx="46.6" cy="24.8" r="1.55" fill="#FFD60A" />
          <circle cx="17.4" cy="24.8" r="1.05" fill="#A9A9B0" />
          {edgeLight}
        </>
      );
      break;

    case 'mail':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#52BBFF" /><stop offset=".55" stopColor="#1A86F8" /><stop offset="1" stopColor="#0A6BE8" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <rect x="10.8" y="18.2" width="42.4" height="27.6" rx="4.9" fill="#FDFDFF" />
          <path d="M14.6 22.4L32 35.1l17.4-12.7" fill="none" stroke="#278DF6" strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14.4 41.8L25.6 32.2M49.6 41.8L38.4 32.2" fill="none" stroke="#278DF6" strokeWidth="2.1" strokeLinecap="round" opacity=".8" />
          {sheen}
        </>
      );
      break;

    case 'calendar':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#F0F0F3" /></linearGradient>
            <linearGradient id={id('red')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF6A5E" /><stop offset="1" stopColor="#F23329" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <g clipPath={u('clip')}>
            <rect x="0" y="0" width="64" height="18.6" fill={u('red')} />
            <text x="32" y="13.5" textAnchor="middle" fontFamily="'Inter Variable','Inter','Segoe UI',sans-serif" fontSize="9.2" fontWeight="700" letterSpacing=".7" fill="#FFFFFF">{weekday}</text>
            <text x="32" y={day >= 10 ? 52.2 : 53.2} textAnchor="middle" fontFamily="'Inter Variable','Inter','Segoe UI',sans-serif" fontSize={day >= 10 ? 37.5 : 41.5} fontWeight="350" letterSpacing="-1.3" fill="#1C1C1E">{day}</text>
          </g>
          {edgeDark}
        </>
      );
      break;

    case 'clock':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#202023" /><stop offset="1" stopColor="#000" /></linearGradient>
            <radialGradient id={id('face')} cx=".38" cy=".32" r=".82"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#ECECEF" /></radialGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <circle cx="32" cy="32" r="26.2" fill={u('face')} />
          <circle cx="32" cy="32" r="26.2" fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="1.3" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1="32" y1="7.8" x2="32" y2={i % 3 === 0 ? 10.6 : 10} stroke="#1C1C1E" strokeWidth={i % 3 === 0 ? 2 : 1.25} strokeLinecap="round" transform={`rotate(${i * 30} 32 32)`} />
          ))}
          <line x1="32" y1="32" x2="32" y2="19.6" stroke="#141416" strokeWidth="3" strokeLinecap="round" transform={`rotate(${hourAngle.toFixed(2)} 32 32)`} />
          <line x1="32" y1="32" x2="32" y2="13" stroke="#141416" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${minuteAngle.toFixed(2)} 32 32)`} />
          <line x1="32" y1="35.6" x2="32" y2="10.8" stroke="#FF9500" strokeWidth="1.15" strokeLinecap="round" transform="rotate(222 32 32)" />
          <circle cx="32" cy="32" r="2.2" fill="#FF9500" />
          <circle cx="32" cy="32" r=".75" fill="#1C1C1E" />
          {sheen}
        </>
      );
      break;

    case 'weather':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3FADFF" /><stop offset="1" stopColor="#0A60E2" /></linearGradient>
            <radialGradient id={id('glow')} cx=".25" cy=".1" r=".85"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".3" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></radialGradient>
            <linearGradient id={id('sun')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE566" /><stop offset="1" stopColor="#FFB300" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d={SQUIRCLE} fill={u('glow')} />
          <g transform="translate(23.2 24.2)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1="0" y1="-12.6" x2="0" y2="-15.4" stroke="#FFE066" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${a})`} />
            ))}
            <circle r="8.9" fill={u('sun')} />
          </g>
          <g fill="#0B4DB8" opacity=".28" transform="translate(0 1.6)">
            <circle cx="40" cy="36.6" r="10.2" /><circle cx="29.8" cy="38.2" r="8.6" /><circle cx="46.4" cy="40.8" r="7.2" /><rect x="23.6" y="38.2" width="29.8" height="11.8" rx="5.9" />
          </g>
          <g fill="#FFFFFF">
            <circle cx="40" cy="36.6" r="10.2" /><circle cx="29.8" cy="38.2" r="8.6" /><circle cx="46.4" cy="40.8" r="7.2" /><rect x="23.6" y="38.2" width="29.8" height="11.8" rx="5.9" />
          </g>
          {sheen}
        </>
      );
      break;

    case 'notes':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#F4F4F2" /></linearGradient>
            <linearGradient id={id('top')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE96F" /><stop offset="1" stopColor="#FFD01C" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <g clipPath={u('clip')}>
            <rect x="0" y="0" width="64" height="17.4" fill={u('top')} />
            <rect x="0" y="17.4" width="64" height="1.1" fill="rgba(0,0,0,.09)" />
            {[30.2, 39.6, 49, 58.4].map((y) => <rect key={y} x="12.4" y={y} width="39.2" height="2.25" rx="1.12" fill="#D3D3D8" />)}
          </g>
          {edgeDark}
        </>
      );
      break;

    case 'reminders':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#F1F1F4" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          {([
            ['#FF3B30', 17.4], ['#FF9500', 28.1], ['#0A84FF', 38.8], ['#34C759', 49.5],
          ] as const).map(([color, y]) => (
            <g key={color}>
              <circle cx="18.6" cy={y} r="3.2" fill={color} />
              <rect x="26.2" y={y - 1.4} width="24.4" height="2.8" rx="1.4" fill="#C7C7CC" />
            </g>
          ))}
          {edgeDark}
        </>
      );
      break;

    case 'music':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF7488" /><stop offset=".55" stopColor="#FC3A58" /><stop offset="1" stopColor="#F22445" /></linearGradient>
            <radialGradient id={id('glow')} cx=".2" cy=".12" r=".85"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".25" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></radialGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d={SQUIRCLE} fill={u('glow')} />
          <path d="M27.4 21.4L46.8 16.6V23.5L27.4 28.3Z" fill="#FFFFFF" />
          <rect x="27.4" y="21.4" width="2.6" height="24.2" rx="1.3" fill="#FFFFFF" />
          <rect x="44.2" y="16.6" width="2.6" height="24.2" rx="1.3" fill="#FFFFFF" />
          <ellipse cx="23.4" cy="45.8" rx="5.5" ry="4.2" fill="#FFFFFF" transform="rotate(-22 23.4 45.8)" />
          <ellipse cx="40.2" cy="41" rx="5.5" ry="4.2" fill="#FFFFFF" transform="rotate(-22 40.2 41)" />
          {sheen}
        </>
      );
      break;

    case 'maps':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#93E391" /><stop offset="1" stopColor="#38A95C" /></linearGradient>
            <linearGradient id={id('pin')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#45A8FF" /><stop offset="1" stopColor="#0A6BEF" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <g clipPath={u('clip')}>
            <path d="M0 0H64V23C48 28 37 20 23 23S8 27 0 22Z" fill="#B4EF9F" opacity=".55" />
            <path d="M-4 45C10 37 21 49 34 43S53 30 68 25V43C53 47 46 58 32 60S10 57-4 62Z" fill="#4CA9F3" opacity=".88" />
            <path d="M4 62C14 46 22 40 32 36S48 22 59 17" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity=".92" />
            <path d="M10 20C22 24 30 30 36 38S50 46 60 46" fill="none" stroke="#FFE27D" strokeWidth="2.2" strokeLinecap="round" opacity=".95" />
          </g>
          <path d="M32 11.2c-7.2 0-13 5.7-13 12.8 0 9.5 13 21.2 13 21.2s13-11.7 13-21.2c0-7.1-5.8-12.8-13-12.8z" fill="rgba(0,0,0,.2)" transform="translate(0 1.4)" />
          <path d="M32 10.8c-7.2 0-13 5.7-13 12.8 0 9.5 13 21.2 13 21.2s13-11.7 13-21.2c0-7.1-5.8-12.8-13-12.8z" fill={u('pin')} />
          <circle cx="32" cy="23.7" r="4.5" fill="#FFFFFF" />
          {edgeLight}
        </>
      );
      break;

    case 'calculator':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#303034" /><stop offset="1" stopColor="#09090B" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          {CALC_COLS.map((x, ci) => (
            <rect key={`r0-${ci}`} x={x} y={CALC_ROWS[0]} width={CALC_W} height={CALC_H} rx="2.2" fill={ci === 3 ? CALC_ORANGE : CALC_LIGHT} />
          ))}
          {[1, 2, 3].map((ri) => CALC_COLS.map((x, ci) => (
            <rect key={`r${ri}-${ci}`} x={x} y={CALC_ROWS[ri]} width={CALC_W} height={CALC_H} rx="2.2" fill={ci === 3 ? CALC_ORANGE : CALC_DARK} />
          )))}
          <rect x={CALC_COLS[0]} y={CALC_ROWS[4]} width={CALC_W * 2 + CALC_GX} height={CALC_H} rx="2.2" fill={CALC_DARK} />
          <rect x={CALC_COLS[2]} y={CALC_ROWS[4]} width={CALC_W} height={CALC_H} rx="2.2" fill={CALC_DARK} />
          <rect x={CALC_COLS[3]} y={CALC_ROWS[4]} width={CALC_W} height={CALC_H} rx="2.2" fill={CALC_ORANGE} />
          {sheen}
        </>
      );
      break;

    case 'settings':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D9D9DD" /><stop offset="1" stopColor="#9898A0" /></linearGradient>
            <linearGradient id={id('gear')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4C4C52" /><stop offset="1" stopColor="#202024" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d={SETTINGS_GEAR} fillRule="evenodd" fill={u('gear')} stroke="#2A2A2E" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="11.6" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="1.4" />
          {sheen}
        </>
      );
      break;

    case 'phone':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6AEF7B" /><stop offset=".55" stopColor="#24CE4B" /><stop offset="1" stopColor="#0FB43A" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d={PHONE_HANDSET} fill="#FFFFFF" transform="translate(8.96 9.0) scale(1.92)" />
          {sheen}
        </>
      );
      break;

    case 'safari':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F7FAFE" /><stop offset="1" stopColor="#D4E0EF" /></linearGradient>
            <linearGradient id={id('ring')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#37A4FF" /><stop offset="1" stopColor="#0A63D8" /></linearGradient>
            <radialGradient id={id('dial')} cx=".38" cy=".3" r=".85"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#DCE8F7" /></radialGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <circle cx="32" cy="32" r="25" fill={u('ring')} />
          <circle cx="32" cy="32" r="22.5" fill={u('dial')} />
          <circle cx="32" cy="32" r="22.5" fill="none" stroke="rgba(11,74,160,.25)" strokeWidth="1" />
          {Array.from({ length: 36 }).map((_, i) => {
            const major = i % 9 === 0;
            const mid = i % 3 === 0;
            return <line key={i} x1="32" y1={major ? 10.2 : mid ? 10.8 : 11.4} x2="32" y2="12.2" stroke={major ? '#3D4C60' : '#738296'} strokeWidth={major ? 1.25 : mid ? .7 : .5} strokeLinecap="round" opacity={major ? 1 : .8} transform={`rotate(${i * 10} 32 32)`} />;
          })}
          <path d="M45.2 18.8L35.25 35.25L28.75 28.75Z" fill="#FF3B30" />
          <path d="M18.8 45.2L35.25 35.25L28.75 28.75Z" fill="#F7FAFD" />
          <path d="M18.8 45.2L35.25 35.25" fill="none" stroke="rgba(0,0,0,.12)" strokeWidth=".7" />
          <circle cx="32" cy="32" r="2.6" fill="#F2F5F9" stroke="#8C99AA" strokeWidth="1.1" />
          {edgeDark}
        </>
      );
      break;

    case 'wallet':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2A2E" /><stop offset="1" stopColor="#050506" /></linearGradient>
            <linearGradient id={id('pocket')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3C3C42" /><stop offset="1" stopColor="#131316" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <rect x="17" y="11.8" width="30" height="13" rx="3.2" fill="#FF453A" />
          <rect x="16" y="15.2" width="32" height="13" rx="3.2" fill="#FF9F0A" />
          <rect x="14.8" y="18.6" width="34.4" height="13" rx="3.3" fill="#30D158" />
          <rect x="13.6" y="22" width="36.8" height="13" rx="3.4" fill="#0A84FF" />
          <rect x="11.2" y="27.6" width="41.6" height="23" rx="5.2" fill={u('pocket')} />
          <rect x="11.7" y="28.1" width="40.6" height="22" rx="4.8" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="1" />
          {sheen}
        </>
      );
      break;

    case 'podcasts':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D571FF" /><stop offset=".55" stopColor="#A044F8" /><stop offset="1" stopColor="#7628EE" /></linearGradient>
            <radialGradient id={id('glow')} cx=".2" cy=".12" r=".85"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".25" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></radialGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d={SQUIRCLE} fill={u('glow')} />
          <path d="M18.2 43C12.2 37.6 12.2 24.4 18.2 19M45.8 19C51.8 24.4 51.8 37.6 45.8 43" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="24.2" r="5.8" fill="#FFFFFF" />
          <path d="M21.4 43.2c0-5.8 4.7-9.8 10.6-9.8s10.6 4 10.6 9.8c0 3.4-2.7 5.8-6.1 5.8h-9c-3.4 0-6.1-2.4-6.1-5.8z" fill="#FFFFFF" />
          {sheen}
        </>
      );
      break;

    case 'files':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#EAEDF3" /></linearGradient>
            <linearGradient id={id('folder')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5DB7FF" /><stop offset="1" stopColor="#1A7AF0" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d="M11 20.6c0-2 1.6-3.6 3.6-3.6h11.1c1.1 0 2.1.5 2.8 1.4l2 2.7h18.9c2 0 3.6 1.6 3.6 3.6v4.3H11z" fill="#3E98F6" />
          <rect x="11" y="25.8" width="42" height="22.8" rx="5" fill={u('folder')} />
          <path d="M11 30.8c0-2.8 2.2-5 5-5h32c2.8 0 5 2.2 5 5" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="1" />
          {edgeDark}
        </>
      );
      break;

    case 'health':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#F2F2F5" /></linearGradient>
            <linearGradient id={id('heart')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF6E88" /><stop offset="1" stopColor="#FF1D49" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d={HEART} fill={u('heart')} />
          {edgeDark}
        </>
      );
      break;

    case 'appstore':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#39B8FF" /><stop offset="1" stopColor="#0A6CF1" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <path d="M19.8 44.2L32 19.8l12.2 24.4M24.6 36.4h14.8" fill="none" stroke="#FFFFFF" strokeWidth="4.1" strokeLinecap="round" strokeLinejoin="round" />
          {sheen}
        </>
      );
      break;

    case 'tv':
      art = (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E2E32" /><stop offset="1" stopColor="#070709" /></linearGradient>
          </defs>
          <path d={SQUIRCLE} fill={u('bg')} />
          <text x="32" y="42" textAnchor="middle" fontFamily="'Inter Variable','Inter','Segoe UI',sans-serif" fontSize="26" fontWeight="700" letterSpacing="-1.4" fill="#FFFFFF">tv</text>
          {sheen}
        </>
      );
      break;

    default:
      art = (
        <>
          <path d={SQUIRCLE} fill="#333338" />
          <circle cx="32" cy="32" r="22" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity=".8" />
        </>
      );
  }

  return (
    <div className="os-icon-wrap" style={{ width: size, height: size }}>
      <svg className="os-svg" width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false" shapeRendering="geometricPrecision">
        <defs>
          <clipPath id={id('clip')}><path d={SQUIRCLE} /></clipPath>
          <linearGradient id={id('sheen')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity=".18" />
            <stop offset=".42" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        {art}
      </svg>
      {badge ? <span className="os-badge">{badge > 99 ? '99+' : badge}</span> : null}
    </div>
  );
}
