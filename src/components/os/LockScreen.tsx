import { useMemo, useState } from 'react';
import { Camera, Cloud, Flashlight, MapPin, Moon, Sun, Sunrise, CalendarDays } from 'lucide-react';
import { useGame } from '../../game/store';
import { WALLPAPER_PHOTOS } from '../../game/content/config';
import { clockParts, dateInfo, START_MIN } from '../../utils/time';
import { NotifIcon } from '../shared/NotifIcon';
import { sound } from '../../utils/sound';

export function LockScreen() {
  const timeMin = useGame((s) => s.timeMin);
  const dateBase = useGame((s) => s.dateBase);
  const custom = useGame((s) => s.custom);
  const notifications = useGame((s) => s.notifications);
  const battery = useGame((s) => s.battery);
  const phase = useGame((s) => s.phase);
  const openApp = useGame((s) => s.openApp);
  const pushToast = useGame((s) => s.pushToast);
  const markNotificationRead = useGame((s) => s.markNotificationRead);
  const [flashOn, setFlashOn] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const parts = clockParts(timeMin);
  const dayOffset = timeMin >= 1440 ? 1 : 0;
  const date = useMemo(() => dateInfo(dateBase, dayOffset), [dateBase, dayOffset]);
  const elapsed = timeMin - START_MIN;
  const isDawn = elapsed >= 313;
  const unread = notifications.filter((n) => n.unread).length;

  const openNotification = (n: (typeof notifications)[number]) => {
    if (phase !== 'playing') return;
    sound.tap();
    markNotificationRead(n.id);
    const byApp: Record<string, string> = {
      messages: 'messages', instagram: 'instagram', tiktok: 'tiktok', facebook: 'facebook', calendar: 'clock', clock: 'clock',
      settings: 'settings', screen: 'settings', health: 'health', mail: 'mail',
    };
    const target = n.target || byApp[n.app] || 'home';
    openApp(target as never, { thread: n.thread });
  };

  const wp = WALLPAPER_PHOTOS[custom.wallpaper];

  return (
    <div className={`lock-screen lock-clock-${custom.clock} wallpaper wp-${custom.wallpaper} ${flashOn ? 'flash-on' : ''}`}>
      <div className="wallpaper-photo" style={{ backgroundImage: `url(${wp.image})` }} aria-hidden="true" />
      <div className="wallpaper-shade" style={{ backgroundImage: wp.overlay }} aria-hidden="true" />
      <div className="wallpaper-glow" />
      <div className="wp-noise" />
      <div className="lock-top">
        <div className="lock-date">{date.full}</div>
        <div className="lock-time" aria-label={parts.label}>
          {parts.short}
        </div>
        <div className="lock-widgets">
          <div className="lock-widget">
            <div className="lw-head">
              {isDawn ? <Sunrise size={12} /> : <Moon size={12} />}
              <span>Brooklyn</span>
              <span className="lw-cond">{isDawn ? 'Dawn · Clear' : 'Clear · 12°'}</span>
            </div>
            <div className="lw-main">
              <span className="lw-temp">{isDawn ? '6°' : '12°'}</span>
              {isDawn ? <Sun size={28} strokeWidth={1.6} /> : <Cloud size={28} strokeWidth={1.6} />}
            </div>
            <div className="lw-sub">{isDawn ? 'Sunrise 5:42 AM · H 9° L 4°' : 'Feels like 9° · H 12° L 4°'}</div>
          </div>
          <div className="lock-widget">
            <div className="lw-head">
              <CalendarDays size={12} />
              <span>Up next</span>
            </div>
            <div className="lw-cal">
              <div className="lw-cal-date">
                <small>{dateInfo(dateBase, 1).weekday.slice(0, 3).toUpperCase()}</small>
                <strong>{dateInfo(dateBase, 1).day}</strong>
              </div>
              <div className="lw-cal-info">
                <strong>9:00 AM</strong>
                <span>Opening shift</span>
                <em>{elapsed >= 373 ? 'Now' : 'Don’t be late'}</em>
              </div>
            </div>
            <div className="lw-sub">Work · 14 min commute</div>
          </div>
        </div>
      </div>

      <div className={`lock-notifs ${showAll ? 'expanded' : ''}`}>
        {notifications.slice(0, showAll ? notifications.length : 4).map((n) => (
          <button type="button" className={`lock-notif ${n.unread ? 'unread' : ''}`} key={n.id} onClick={() => openNotification(n)}>
            <NotifIcon app={n.app} size={28} />
            <div className="ln-body">
              <div className="ln-top"><span className="ln-title">{n.title}</span><span className="ln-time">{n.timeLabel}</span></div>
              <div className="ln-text">{n.body}</div>
            </div>
          </button>
        ))}
        {notifications.length > 4 && (
          <button type="button" className="lock-notif-more" onClick={() => { setShowAll((v) => !v); sound.tap(); }}>
            {showAll ? 'Show fewer' : `${notifications.length - 4} more notification${notifications.length - 4 === 1 ? '' : 's'}`}
          </button>
        )}
      </div>

      <div className="lock-bottom">
        <button
          type="button"
          className={`lock-circle ${flashOn ? 'lit' : ''}`}
          aria-label="Flashlight"
          onClick={() => {
            sound.tap();
            if (battery <= 20) {
              pushToast('Flashlight unavailable · Low battery', 'battery', 'warn');
              return;
            }
            setFlashOn((f) => !f);
          }}
        >
          <Flashlight size={21} fill={flashOn ? 'currentColor' : 'none'} />
        </button>
        <div className="lock-hint">{unread > 0 ? `${unread} notification${unread === 1 ? '' : 's'}` : battery <= 20 ? 'Low Battery' : 'Swipe up to open'}</div>
        <button
          type="button"
          className="lock-circle"
          aria-label="Camera"
          onClick={() => {
            if (phase === 'playing') {
              sound.tap();
              openApp('camera');
            }
          }}
        >
          <Camera size={21} />
        </button>
      </div>
    </div>
  );
}
