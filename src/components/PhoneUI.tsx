import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useGame, isCoreApp } from '../game/store';
import type { AppId, MiniAppId, ScreenId } from '../game/types';
import { clockParts, START_MIN } from '../utils/time';
import { LockScreen } from './os/LockScreen';
import { HomeScreen } from './os/HomeScreen';
import { MiniApps } from './os/MiniApps';
import { TikTokApp } from './apps/TikTokApp';
import { InstagramApp } from './apps/InstagramApp';
import { FacebookApp } from './apps/FacebookApp';
import { NotifIcon } from './shared/NotifIcon';
import { Icon, type IconName } from './shared/Icons';
import { sound } from '../utils/sound';

const MINI_APPS: MiniAppId[] = [
  'messages', 'photos', 'settings', 'clock', 'calendar', 'weather', 'camera', 'music', 'notes', 'calculator', 'reminders',
  'phone', 'mail', 'safari', 'wallet', 'podcasts', 'files', 'maps', 'health',
];
const isMiniApp = (s: string): s is MiniAppId => MINI_APPS.includes(s as MiniAppId);

function StatusBar({ hideTime }: { hideTime: boolean }) {
  const timeMin = useGame((s) => s.timeMin);
  const battery = useGame((s) => s.battery);
  const wifiOn = useGame((s) => s.settings.wifi);
  const parts = clockParts(timeMin);
  const low = battery <= 20;
  return (
    <div className="phone-statusbar">
      <div className="psb-time" style={{ opacity: hideTime ? 0 : 1 }}>{parts.short}</div>
      <div className="psb-right">
        <svg className="psb-signal" width="18" height="12" viewBox="0 0 18 12" aria-hidden>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 4.6} y={9 - i * 2.6} width="3.1" height={3 + i * 2.6} rx="0.8" fill="currentColor" />)}
        </svg>
        {wifiOn ? (
          <svg className="psb-wifi" width="17" height="12" viewBox="0 0 17 12" aria-hidden>
            <path d="M8.5 10.8l2.2-2.7a3.3 3.3 0 0 0-4.4 0l2.2 2.7z" fill="currentColor" />
            <path d="M3.8 6.6a6.8 6.8 0 0 1 9.4 0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M1.3 4.1a10.3 10.3 0 0 1 14.4 0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        ) : (
          <span className="psb-net" aria-label="Cellular">5G</span>
        )}
        <span className="psb-battery">
          <span className="psb-battery-body"><i style={{ width: `${Math.max(6, battery)}%` }} className={low ? 'low' : ''} /></span>
          <span className="psb-battery-cap" />
        </span>
      </div>
    </div>
  );
}

export function PhoneUI() {
  const phase = useGame((s) => s.phase);
  const screen = useGame((s) => s.screen);
  const locked = useGame((s) => s.locked);
  const displayOff = useGame((s) => s.displayOff);
  const statusColor = useGame((s) => s.statusColor);
  const banners = useGame((s) => s.banners);
  const toasts = useGame((s) => s.toasts);
  const setStatusColor = useGame((s) => s.setStatusColor);
  const dismissBanner = useGame((s) => s.dismissBanner);
  const dismissToast = useGame((s) => s.dismissToast);
  const openApp = useGame((s) => s.openApp);
  const unlockToHome = useGame((s) => s.unlockToHome);
  const goHome = useGame((s) => s.goHome);
  const wakeFromTap = useGame((s) => s.wakeFromTap);
  const lowPower = useGame((s) => s.settings.lowPower);

  const tone: 'white' | 'black' = statusColor;
  const banner = banners[0];

  useEffect(() => {
    if (locked) setStatusColor('white');
    else setStatusColor('white'); // then per-screen default
    if (!locked) {
      if (screen === 'home' || screen === 'tiktok') setStatusColor('white');
      else setStatusColor('black');
    }
  }, [screen, locked, setStatusColor]);

  // notification sound when a new banner surfaces
  const lastBannerId = useRef<string | null>(null);
  useEffect(() => {
    if (!banner) return;
    if (lastBannerId.current === banner.bannerId) return;
    lastBannerId.current = banner.bannerId;
    const st = useGame.getState();
    if (st.phase === 'playing' && !st.locked && !st.displayOff && st.soundOn) {
      if (banner.app === 'settings' || banner.app === 'screen') sound.pop();
      else sound.chime();
    }
  }, [banner]);

  // auto-dismiss banners
  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => dismissBanner(banner.bannerId), 5200);
    return () => window.clearTimeout(t);
  }, [banner, dismissBanner]);

  const pressHomeIndicator = () => {
    sound.tap();
    if (displayOff) {
      wakeFromTap();
      return;
    }
    if (phase === 'title') {
      unlockToHome();
      return;
    }
    if (locked) unlockToHome();
    else goHome();
  };

  const targetScreen = (app: string): ScreenId => {
    if (app === 'calendar' || app === 'clock') return 'clock';
    if (isCoreApp(app)) return app;
    if (isMiniApp(app)) return app;
    return 'home';
  };

  let content: ReactNode;
  if (locked) content = <LockScreen />;
  else if (screen === 'home') content = <HomeScreen />;
  else if (screen === 'tiktok') content = <TikTokApp />;
  else if (screen === 'instagram') content = <InstagramApp />;
  else if (screen === 'facebook') content = <FacebookApp />;
  else if (isMiniApp(screen)) content = <MiniApps screen={screen} />;
  else content = <HomeScreen />;

  const isLockView = locked && !displayOff;
  const barTone = isLockView ? 'white' : tone;

  return (
    <div className={`phone-screen tone-${barTone} ${lowPower ? 'low-power' : ''} ${displayOff ? 'is-off' : ''}`}>
      <div className="screen-content" key={locked ? `lock-${phase}` : screen}>
        {content}
      </div>

      <div className="phone-screen-glare" aria-hidden />

      <StatusBar hideTime={locked} />
      <div className="phone-notch" aria-hidden />

      {banner && !displayOff && phase !== 'ending' && (
        <div
          className={`phone-banner ${tone === 'black' ? 'banner-light' : 'banner-dark'}`}
          key={banner.bannerId}
          role="status"
          onClick={() => {
            sound.tap();
            dismissBanner(banner.bannerId);
            const target = targetScreen(banner.target || banner.app);
            openApp(target, { thread: banner.thread, viaSwitch: false });
          }}
        >
          <NotifIcon app={banner.app} size={34} />
          <div className="pb-body">
            <div className="pb-top"><strong>{banner.title}</strong><span>now</span></div>
            <div className="pb-text">{banner.body}</div>
          </div>
          <button type="button" className="pb-close" aria-label="Dismiss notification" onClick={(e) => { e.stopPropagation(); dismissBanner(banner.bannerId); sound.tap(); }}>
            <X size={13} />
          </button>
        </div>
      )}

      {!displayOff && phase !== 'ending' && (
        <button type="button" className="home-indicator-hit" onClick={pressHomeIndicator} aria-label={locked ? 'Unlock phone' : 'Go to home screen'}>
          <span className="home-indicator-bar" />
        </button>
      )}

      {toasts.length > 0 && !displayOff && (
        <div className="phone-toasts">
          {toasts.map((t) => (
            <button type="button" key={t.id} className={`phone-toast tone-${t.tone || 'default'}`} onClick={() => dismissToast(t.id)}>
              {t.icon && <Icon name={t.icon as IconName} size={15} strokeWidth={2.1} />}
              <span>{t.text}</span>
            </button>
          ))}
        </div>
      )}

      {displayOff && (
        <button type="button" className="display-off" onClick={() => { wakeFromTap(); sound.tap(); }} aria-label="Wake phone">
          <span className="display-off-hint">Tap to wake</span>
        </button>
      )}
    </div>
  );
}
