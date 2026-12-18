import { useEffect, useMemo, useRef, useState } from 'react';
import { Cloud, Moon, Search, Sunrise, TrendingUp } from 'lucide-react';
import { useGame } from '../../game/store';
import { clockParts, dateInfo, formatDuration, START_MIN } from '../../utils/time';
import { OSAppIcon, type OSAppIconName } from '../shared/Icons';
import { sound } from '../../utils/sound';
import { INITIAL_MAIL_UNREAD, MAIL_UNREAD_INDICES, WALLPAPER_PHOTOS } from '../../game/content/config';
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

const EXTRA_APPS: AppDef[] = [
  { icon: 'files', label: 'Files', target: 'files' },
  { icon: 'health', label: 'Health', target: 'health' },
];

const ALL_APPS = [...GRID_APPS, ...DOCK_APPS, ...EXTRA_APPS];
const APP_BY_LABEL = Object.fromEntries(ALL_APPS.map((a) => [a.label, a])) as Record<string, AppDef>;

// iOS App Library-style categories. Files and Health used to be unreachable from the home screen.
const LIBRARY_GROUPS: Array<{ title: string; subtitle: string; apps: string[] }> = [
  { title: 'Social', subtitle: 'Feeds & chats', apps: ['TikTok', 'Instagram', 'Facebook', 'Messages'] },
  { title: 'Entertainment', subtitle: 'Photos, video & audio', apps: ['Photos', 'Camera', 'Music', 'Podcasts'] },
  { title: 'Daily', subtitle: 'Plan the day', apps: ['Mail', 'Calendar', 'Weather', 'Maps'] },
  { title: 'Connect', subtitle: 'Calls, web & notes', apps: ['Phone', 'Safari', 'Clock', 'Notes'] },
  { title: 'Utilities', subtitle: 'Tools & files', apps: ['Reminders', 'Calculator', 'Files', 'Settings'] },
  { title: 'Money & Health', subtitle: 'The damage report', apps: ['Wallet', 'Health'] },
];

// Remember which home page you were on while switching between apps (but not across nights).
let homePageMemory: 0 | 1 = 0;
let homePageNight = -1;

export function HomeScreen() {
  const nightId = useGame((s) => s.nightId);
  const timeMin = useGame((s) => s.timeMin);
  const dateBase = useGame((s) => s.dateBase);
  const custom = useGame((s) => s.custom);
  const phase = useGame((s) => s.phase);
  const notifications = useGame((s) => s.notifications);
  const chats = useGame((s) => s.chats);
  const hasOpenedApp = useGame((s) => s.hasOpenedApp);
  const readMailIds = useGame((s) => s.readMailIds);
  const openApp = useGame((s) => s.openApp);
  const pushToast = useGame((s) => s.pushToast);
  const [page, setPageState] = useState<0 | 1>(() => (homePageNight === nightId ? homePageMemory : 0));
  const swipeRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  // Returning from an app remembers your home page; a brand-new night starts on page 1.
  useEffect(() => {
    if (homePageNight !== nightId) {
      homePageNight = nightId;
      homePageMemory = 0;
      setPageState(0);
    }
  }, [nightId]);

  const setPage = (next: 0 | 1) => {
    if (next === page) return;
    homePageMemory = next;
    setPageState(next);
    sound.tap();
  };

  const elapsed = Math.max(0, timeMin - START_MIN);
  const parts = clockParts(timeMin);
  const dayOffset = timeMin >= 1440 ? 1 : 0;
  const today = useMemo(() => dateInfo(dateBase, dayOffset), [dateBase, dayOffset]);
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
    // Badges are real unread counts — no cosmetic base numbers that never clear.
    return {
      tiktok: byTarget.tiktok || 0,
      instagram: byTarget.instagram || 0,
      facebook: byTarget.facebook || 0,
      messages: chats.filter((c) => c.unread > 0).length,
      mail: Math.max(0, INITIAL_MAIL_UNREAD - readMailIds.filter((i) => MAIL_UNREAD_INDICES.includes(i)).length),
    } as Record<string, number>;
  }, [notifications, chats, readMailIds]);

  const press = (app: AppDef) => {
    sound.tap();
    openApp(app.target, { viaSwitch: false });
  };

  const onSwipeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    swipeRef.current = { x: e.clientX, y: e.clientY, moved: false };
  };

  const onSwipeEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = swipeRef.current;
    swipeRef.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      setPage(dx < 0 ? 1 : 0);
    }
  };

  const wp = WALLPAPER_PHOTOS[custom.wallpaper];

  return (
    <div className={`home-screen wallpaper wp-${custom.wallpaper}`}>
      <div className="wallpaper-photo" style={{ backgroundImage: `url(${wp.image})` }} aria-hidden="true" />
      <div className="wallpaper-shade" style={{ backgroundImage: wp.overlay }} aria-hidden="true" />
      <div className="wallpaper-glow" />
      <div className="wp-noise" />
      <div className="home-pages" onPointerDown={onSwipeStart} onPointerUp={onSwipeEnd} onPointerCancel={() => { swipeRef.current = null; }}>
        <div className="home-page home-page-0" style={{ transform: `translateX(${page === 0 ? 0 : -390}px)` }} aria-hidden={page !== 0} inert={page !== 0}>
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
              <div className="hw-sub">{isDawn ? 'Sunrise 5:42 AM · H 9° L 4°' : 'Feels like 9° · H 12° L 4°'}</div>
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
                  <OSAppIcon
                    name={app.icon}
                    size={57}
                    badge={badge || undefined}
                    dateDay={today.day}
                    dateWeekday={today.weekday.slice(0, 3).toUpperCase()}
                    clockMinutes={timeMin}
                  />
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
        </div>

        <div className="home-page home-page-1" style={{ transform: `translateX(${page === 0 ? 0 : -390}px)` }} aria-hidden={page !== 1} inert={page !== 1}>
          <div className="app-library-head">
            <div>
              <span className="app-library-kicker">APP LIBRARY</span>
              <h2>All your apps.</h2>
            </div>
            <span className="app-library-count">{ALL_APPS.length} apps</span>
          </div>
          <div className="app-library-grid">
            {LIBRARY_GROUPS.map((group) => (
              <section className={`app-library-group ${group.apps.length === 2 ? 'is-compact' : ''}`} key={group.title} aria-label={group.title}>
                <div className="app-library-group-head">
                  <strong>{group.title}</strong>
                  <span>{group.subtitle}</span>
                </div>
                <div className="app-library-apps">
                  {group.apps.map((label) => {
                    const app = APP_BY_LABEL[label];
                    if (!app) return null;
                    return (
                      <button type="button" key={label} className="app-library-app" onClick={() => press(app)} aria-label={label}>
                        <OSAppIcon name={app.icon} size={40} />
                        <span>{app.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>

      <div className="home-bottom">
        <div className="home-dots" role="tablist" aria-label="Home screen pages">
          <button type="button" role="tab" aria-selected={page === 0} aria-label="Home page" className={page === 0 ? 'active' : ''} onClick={() => setPage(0)}><span /></button>
          <button type="button" role="tab" aria-selected={page === 1} aria-label="App Library" className={page === 1 ? 'active' : ''} onClick={() => setPage(1)}><span /></button>
        </div>

        <button type="button" className="home-search-pill" onClick={() => { setPage(1); pushToast('Spotlight is closed for the night. Try the App Library.', 'search'); }}>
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
