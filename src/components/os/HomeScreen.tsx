import { useMemo } from 'react';
import { Cloud, Moon, Search, Sunrise, TrendingUp, X } from 'lucide-react';
import { useGame } from '../../game/store';
import { clockParts, dateInfo, formatDuration, START_MIN } from '../../utils/time';
import { OSAppIcon, type OSAppIconName } from '../shared/Icons';
import { sound } from '../../utils/sound';
import type { MiniAppId, ScreenId } from '../../game/types';

interface AppDef {
  icon: OSAppIconName;
  label: string;
  target: ScreenId;
  badgeKey?: string;
}

const GRID_APPS: AppDef[] = [
  { icon: 'tiktok', label: 'TikTok', target: 'tiktok', badgeKey: 'tiktok' },
  { icon: 'instagram', label: 'Instagram', target: 'instagram', badgeKey: 'instagram' },
  { icon: 'facebook', label: 'Facebook', target: 'facebook', badgeKey: 'facebook' },
  { icon: 'messages', label: 'Messages', target: 'messages', badgeKey: 'messages' },
  { icon: 'photos', label: 'Photos', target: 'photos' },
  { icon: 'camera', label: 'Camera', target: 'camera' },
  { icon: 'mail', label: 'Mail', target: 'mail', badgeKey: 'mail' },
  { icon: 'calendar', label: 'Calendar', target: 'calendar' as MiniAppId },
  { icon: 'clock', label: 'Clock', target: 'clock' },
  { icon: 'weather', label: 'Weather', target: 'weather' },
  { icon: 'notes', label: 'Notes', target: 'notes' },
  { icon: 'reminders', label: 'Reminders', target: 'reminders' },
  { icon: 'music', label: 'Music', target: 'music' },
  { icon: 'maps', label: 'Maps', target: 'maps' },
  { icon: 'calculator', label: 'Calculator', target: 'calculator' },
  { icon: 'settings', label: 'Settings', target: 'settings' },
];

const DOCK_APPS: AppDef[] = [
  { icon: 'phone', label: 'Phone', target: 'phone' },
  { icon: 'safari', label: 'Safari', target: 'safari' },
  { icon: 'wallet', label: 'Wallet', target: 'wallet' },
  { icon: 'podcasts', label: 'Podcasts', target: 'podcasts' },
];

export function HomeScreen() {
  const timeMin = useGame((s) => s.timeMin);
  const dateBase = useGame((s) => s.dateBase);
  const custom = useGame((s) => s.custom);
  const phase = useGame((s) => s.phase);
  const notifications = useGame((s) => s.notifications);
  const chats = useGame((s) => s.chats);
  const hasOpenedApp = useGame((s) => s.hasOpenedApp);
  const openApp = useGame((s) => s.openApp);
  const pushToast = useGame((s) => s.pushToast);
  const setModal = useGame((s) => s.setModal);

  const elapsed = Math.max(0, timeMin - START_MIN);
  const parts = clockParts(timeMin);
  const date = useMemo(() => dateInfo(dateBase, timeMin >= 1440 ? 1 : 0), [dateBase, timeMin]);
  const isDawn = elapsed >= 313;
  const todayScreenTime = 2 * 60 + 18 + elapsed; // 2h 18m before you picked the phone up tonight
  const weekendRatio = 47;

  const badges = useMemo(() => {
    const byTarget: Record<string, number> = {};
    for (const n of notifications) {
      if (!n.unread) continue;
      const t = n.target || (n.app === 'messages' ? 'messages' : n.app);
      byTarget[t] = (byTarget[t] || 0) + 1;
    }
    return {
      tiktok: 2 + (byTarget.tiktok || 0),
      instagram: 1 + (byTarget.instagram || 0),
      facebook: 2 + (byTarget.facebook || 0),
      messages: chats.filter((c) => c.unread > 0).length,
      mail: 23,
    } as Record<string, number>;
  }, [notifications, chats]);

  const press = (app: AppDef) => {
    sound.tap();
    openApp(app.target, { viaSwitch: false });
  };

  return (
    <div className={`home-screen wallpaper wp-${custom.wallpaper}`}>
      <div className="wallpaper-glow" />
      <div className="wp-noise" />
      <div className="home-inner">
        <div className="home-widgets">
          <div className="home-widget weather-widget">
            <div className="hw-top">
              {isDawn ? <Sunrise size={14} /> : <Moon size={14} />}
              <span>Brooklyn</span>
              <span className="hw-cond">{isDawn ? 'Dawn · Clear' : 'Clear · 12°'}</span>
            </div>
            <div className="hw-weather-main">
              <div className="hw-temp">{isDawn ? '6°' : '12°'}</div>
              {isDawn ? <Sunrise size={36} strokeWidth={1.5} /> : <Cloud size={36} strokeWidth={1.5} />}
            </div>
            <div className="hw-sub">{isDawn ? 'Sunrise 5:42 AM · H 9° L 4°' : 'Feels like 9° · H 50° L 41°'}</div>
          </div>
          <div className="home-widget screen-widget">
            <div className="hw-top">
              <span className="sw-dot" />
              <span>SCREEN TIME</span>
              <span className="hw-cond">Today</span>
            </div>
            <div className="sw-value">{formatDuration(todayScreenTime)}</div>
            <div className="sw-chart" aria-hidden>
              {[34, 48, 28, 62, 44, 70, 54, 88, 66, 94, 58, 82].map((h, i) => (
                <span key={i} style={{ height: `${Math.min(100, h * (0.62 + elapsed / 700))}%` }} className={i >= 8 ? 'active' : ''} />
              ))}
            </div>
            <div className="hw-sub sw-sub"><TrendingUp size={11} /> {weekendRatio}% vs last week</div>
          </div>
        </div>

        <div className="app-grid">
          {GRID_APPS.map((app) => {
            const badge = app.badgeKey ? badges[app.badgeKey] : 0;
            const coach = phase === 'playing' && !hasOpenedApp && ['tiktok', 'instagram', 'facebook'].includes(app.target);
            return (
              <button
                type="button"
                key={app.label}
                className={`home-app ${coach ? 'coach-pulse' : ''}`}
                onClick={() => press(app)}
                aria-label={app.label}
              >
                <OSAppIcon name={app.icon} size={57} dateDay={dateInfo(dateBase, 1).day} badge={badge || undefined} />
                <span className="home-app-label">{app.label}</span>
              </button>
            );
          })}
        </div>

        {phase === 'playing' && !hasOpenedApp && (
          <div className="home-coach" role="status">
            <div className="home-coach-icon"><Search size={13} /></div>
            <div className="home-coach-text">
              <strong>It’s {parts.label}. Pick a feed to start.</strong>
              <span>Tap TikTok, Instagram or Facebook — or press <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>.</span>
            </div>
          </div>
        )}

        <div className="home-dots"><span className="active" /><span /><span /></div>

        <button type="button" className="home-search-pill" onClick={() => pushToast('Spotlight is closed for the night.', 'search')}>
          <Search size={13} /> Search
        </button>

        <div className="home-dock">
          {DOCK_APPS.map((app) => (
            <button type="button" key={app.label} className="dock-app" onClick={() => press(app)} aria-label={app.label}>
              <OSAppIcon name={app.icon} size={56} />
            </button>
          ))}
        </div>
        <div className="home-page-label">{custom.displayName}</div>
      </div>
    </div>
  );
}
