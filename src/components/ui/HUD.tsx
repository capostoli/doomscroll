import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownToLine, BookOpen, Clock3, Heart, HelpCircle, Moon, Pause, Play, Power, Volume2, VolumeX, AlarmClock, Sparkles, BatteryLow, BatteryMedium,
  Activity, Eye, Flame, ArrowRight, FileSearch,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { allItemsBy, getMonologues, getPhase } from '../../game/helpers';
import { PEOPLE } from '../../game/content/people';
import { FB_TIMELINES } from '../../game/content/fb-timelines';
import { followerDrift } from '../../game/social/tonight';
import { computeDoomIndex, doomBand, computeBodyReadout } from '../../game/content/danger';
import { clockLabel, clockParts, dateInfo, formatCount, formatDuration, hoursUntilAlarm, START_MIN, END_MIN } from '../../utils/time';
import { SKIN_MAP, FINISH_MAP, WALLPAPER_MAP, PHONE_HERO } from '../../game/content/config';
import { OSAppIcon } from '../shared/Icons';
import { sound } from '../../utils/sound';
import type { AppId } from '../../game/types';

const APP_ORDER: Array<{ id: AppId; label: string; key: string }> = [
  { id: 'tiktok', label: 'TikTok', key: '1' },
  { id: 'instagram', label: 'Instagram', key: '2' },
  { id: 'facebook', label: 'Facebook', key: '3' },
];

function StatBar({ label, value, color, hint }: { label: string; value: number; color: string; hint?: string }) {
  return (
    <div className="hud-stat">
      <div className="hud-stat-top"><span>{label}</span><strong style={{ color }}>{Math.round(value)}</strong></div>
      <div className="hud-stat-track"><i style={{ width: `${Math.max(3, Math.min(100, value))}%`, background: color }} /></div>
      {hint && <em>{hint}</em>}
    </div>
  );
}

export function HUD() {
  const phase = useGame((s) => s.phase);
  const screen = useGame((s) => s.screen);
  const locked = useGame((s) => s.locked);
  const displayOff = useGame((s) => s.displayOff);
  const timeMin = useGame((s) => s.timeMin);
  const stats = useGame((s) => s.stats);
  const battery = useGame((s) => s.battery);
  const views = useGame((s) => s.viewedIds.length);
  const switches = useGame((s) => s.switches);
  const soundOn = useGame((s) => s.soundOn);
  const custom = useGame((s) => s.custom);
  const openApp = useGame((s) => s.openApp);
  const setModal = useGame((s) => s.setModal);
  const toggleSound = useGame((s) => s.toggleSound);
  const unlockToHome = useGame((s) => s.unlockToHome);
  const wakeFromTap = useGame((s) => s.wakeFromTap);
  const started = timeMin - START_MIN;
  const doom = computeDoomIndex(stats, timeMin);
  const doomInfo = doomBand(doom);
  const phaseInfo = getPhase(timeMin);
  const parts = clockParts(timeMin);
  const isPaused = locked || displayOff;

  if (phase !== 'playing') return null;

  const unlock = () => {
    sound.tap();
    if (displayOff) wakeFromTap();
    else if (locked) unlockToHome();
    else unlockToHome();
  };

  return (
    <aside className="hud-panel">
      <div className="hud-brand">
        <span className="hud-brand-dot" />
        <span className="hud-brand-name">DOOMSCROLL</span>
        <span className="hud-brand-sub">a game about losing time</span>
        <div className="hud-brand-icons">
          <button type="button" onClick={() => { sound.init(); toggleSound(); }} title={soundOn ? 'Mute sound' : 'Unmute sound'} aria-label="Toggle sound">
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <button type="button" onClick={() => { sound.tap(); setModal('help'); }} title="How to play" aria-label="How to play"><HelpCircle size={15} /></button>
        </div>
      </div>

      <div className="hud-clock-block">
        <div className="hud-date">{dateInfo(useGame.getState().dateBase, timeMin >= 1440 ? 1 : 0).full}</div>
        <div className="hud-clock">{parts.label}</div>
        <div className="hud-phase-kicker">CHAPTER {phaseInfo.segment + 1} / 8 <i /> {started < 60 ? `+${started}m into the night` : `${formatDuration(started)} lost`}</div>
        <h2 className="hud-phase-title">{phaseInfo.title}</h2>
        <p className="hud-phase-sub">{isPaused ? (displayOff ? 'Screen is off. The night is still yours.' : 'Phone is asleep. Pick it back up, or don’t.') : phaseInfo.sub}</p>
      </div>

      {isPaused ? (
        <div className="hud-paused-card">
          <div className="hud-paused-icon">{locked && !displayOff ? <Moon size={20} /> : <Power size={20} />}</div>
          <div><strong>{displayOff ? 'Paused — screen off' : 'Paused — lock screen'}</strong><span>Your clock is frozen while the phone is down. Unlock to keep scrolling, or end the night.</span></div>
        </div>
      ) : (
        <>
          <div className="hud-stats">
            <StatBar label="Dread" value={stats.dread} color="#ff6f73" hint={stats.dread > 62 ? 'Threat-scanning' : undefined} />
            <StatBar label="Envy" value={stats.envy} color="#f5ad5c" hint={stats.envy > 62 ? 'Comparing up' : undefined} />
            <StatBar label="Numbness" value={stats.numb} color="#a9adc4" hint={stats.numb > 62 ? 'On autopilot' : undefined} />
            <StatBar label="Focus" value={stats.focus} color="#6fdcc4" hint={stats.focus < 48 ? 'Eroding' : undefined} />
          </div>
          <div className="hud-stat-foot">
            <span title={`Doom index ${doom}: how much of tonight the loop has taken`} style={{ color: doomInfo.color }}><Flame size={12} /> Doom index {doom} · {doomInfo.label}</span>
            <span><Sparkles size={12} /> Dopamine {Math.round(stats.spark)}</span>
            <span><Clock3 size={12} /> {views} post{views === 1 ? '' : 's'} seen</span>
            <span><ArrowDownToLine size={12} /> {switches} app switch{switches === 1 ? '' : 'es'}</span>
          </div>
        </>
      )}

      <div className="hud-switch">
        <div className="hud-label">SWITCH FEED</div>
        <div className="hud-app-chips">
          {APP_ORDER.map((a) => (
            <button
              type="button"
              key={a.id}
              className={`hud-app-chip ${!isPaused && screen === a.id ? 'active' : ''}`}
              disabled={isPaused}
              title={isPaused ? 'Unlock the phone to switch feeds' : `Switch to ${a.label}`}
              onClick={() => {
                if (isPaused) return;
                sound.tap();
                openApp(a.id, { viaSwitch: true });
              }}
            >
              <span className="hud-chip-icon">
                {a.id === 'tiktok' ? <OSAppIcon name="tiktok" size={22} /> : a.id === 'instagram' ? <OSAppIcon name="instagram" size={22} /> : <OSAppIcon name="facebook" size={22} />}
              </span>
              <span className="hud-chip-label"><strong>{a.label}</strong><em>{a.key}</em></span>
            </button>
          ))}
        </div>
      </div>

      <div className="hud-actions">
        {isPaused ? (
          <button type="button" className="hud-btn hud-btn-light" onClick={unlock}><Play size={16} /> <span>{displayOff ? 'Wake phone' : 'Unlock phone'}</span></button>
        ) : (
          <button type="button" className="hud-btn hud-btn-ghost" onClick={() => { sound.tap(); setModal('pause'); }}><Pause size={15} /><span>Pause</span></button>
        )}
        <button type="button" className="hud-btn hud-btn-putdown" onClick={() => { sound.tap(); setModal('putdown'); }}>
          <Moon size={15} /><span>Put the phone down</span>
        </button>
      </div>

      <div className="hud-hint">
        {isPaused
          ? 'Unlock the phone to keep scrolling. The night is frozen while it’s down.'
          : screen === 'home'
            ? 'Pick a feed to start: tap TikTok, Instagram or Facebook, or press 1 2 3.'
          : screen === 'tiktok'
            ? 'Scroll or swipe ↑ ↓ · Double-tap to like · Space to pause/play'
            : 'Scroll the feed · Click ♥ / reactions · 1 2 3 switch apps'}
      </div>
    </aside>
  );
}

const READOUT_ICON = {
  sleep: Moon,
  stress: Activity,
  attention: Sparkles,
  compare: Eye,
} as const;

/** What the ranking system has on file about whoever's profile is open. The phone never says this; the game does. */
function FeedFile({ person }: { person: string }) {
  const elapsed = useGame((s) => s.timeMin) - START_MIN;
  const following = useGame((s) => s.followed.includes(person));
  const interests = useGame((s) => s.interests);
  const p = PEOPLE[person];
  const items = allItemsBy(person);
  const counts: Record<string, number> = {};
  for (const it of items) for (const t of it.tags) counts[t] = (counts[t] || 0) + 1;
  const tags = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t);
  const pull = tags.reduce((n, t) => n + Math.max(0, interests[t] || 0), 0);
  const drift = followerDrift(person, elapsed);
  const neighbor = !!FB_TIMELINES[person] && !p.archetype;
  return (
    <div className="side-card danger-card feed-file">
      <div className="side-label"><span><FileSearch size={12} /> THE FEED’S FILE</span><em>@{p.handle}</em></div>
      {neighbor ? (
        <p>A person, mostly. The system knows them as <b>reliable late-night engagement</b>. You know them as someone who’d answer the door.</p>
      ) : (
        <p>Filed under <b>“{p.archetype || 'lifestyle creator'}.”</b> {p.postingPattern || 'Most active late at night, when tired people engage more with simple, emotional, unresolved posts.'}</p>
      )}
      {tags.length > 0 && <p>Served to you because of {tags.map((t) => `#${t}`).join(' ')}. {pull > 1.5 ? 'You’ve been feeding those all night.' : 'You haven’t bitten yet. It’s still testing.'}</p>}
      {Math.abs(drift) > 0.01 && <p>{drift < 0 ? `Down ${Math.round(-drift * 100)}% since 11:47. Outrage still counts as watch time.` : `Up ${Math.round(drift * 100)}% since 11:47. Something about tonight is working.`}</p>}
      <p>{following ? 'You follow them. Their next post jumps the line.' : 'Every second on this page is a vote for more of them.'}</p>
    </div>
  );
}

export function SideRail() {
  const aside = useGame((s) => s.aside);
  const profileOpen = useGame((s) => s.profileOpen);
  const phase = useGame((s) => s.phase);
  const timeMin = useGame((s) => s.timeMin);
  const stats = useGame((s) => s.stats);
  const battery = useGame((s) => s.battery);
  const locked = useGame((s) => s.locked);
  const displayOff = useGame((s) => s.displayOff);
  const setModal = useGame((s) => s.setModal);
  const timeStr = clockLabel(timeMin);
  const phaseInfo = getPhase(timeMin);
  const elapsed = timeMin - START_MIN;
  const pct = Math.max(0, Math.min(100, (elapsed / (END_MIN - START_MIN)) * 100));
  const until = hoursUntilAlarm(timeMin);
  const thoughts = useMemo(() => getMonologues(timeMin, stats), [timeMin, stats]);
  const doom = computeDoomIndex(stats, timeMin);
  const band = doomBand(doom);
  const readouts = computeBodyReadout(stats, timeMin);
  const [ti, setTi] = useState(0);

  useEffect(() => {
    setTi(0);
  }, [phaseInfo.segment]);

  useEffect(() => {
    const t = window.setInterval(() => setTi((i) => i + 1), 7600);
    return () => window.clearInterval(t);
  }, []);

  if (phase !== 'playing') return null;
  const thought = thoughts[ti % thoughts.length];
  // Marker positions are derived from the clock, not hand-placed percentages.
  const markerAt = (clockMin: number) => Math.max(0, Math.min(100, ((clockMin - START_MIN) / (END_MIN - START_MIN)) * 100));
  const markers = [
    { at: markerAt(START_MIN), label: '11:47', title: 'Phone unlocked' },
    { at: markerAt(25 * 60), label: '1 AM', title: 'One more' },
    { at: markerAt(26 * 60 + 30), label: '2:30', title: 'The spiral' },
    { at: markerAt(28 * 60), label: '4 AM', title: 'Numb' },
    { at: markerAt(29 * 60 + 30), label: '5:30', title: 'Birds' },
    { at: markerAt(30 * 60), label: '6 AM', title: 'Alarm' },
  ];

  return (
    <aside className="side-rail">
      <div className="side-card night-card">
        <div className="side-label"><span>TONIGHT’S SLIDE</span><em>{Math.round(pct)}%</em></div>
        <div className="night-rail">
          <div className="night-track"><i style={{ height: `${pct}%` }} /></div>
          {markers.map((m) => (
            <div className={`night-stop ${pct >= m.at ? 'passed' : ''}`} key={m.label} style={{ top: `${Math.min(96, Math.max(2, m.at))}%` }}>
              <span className="night-dot" />
              <div><strong>{m.label}</strong><em>{m.title}</em></div>
            </div>
          ))}
          <div className="night-now" style={{ top: `${Math.min(97, Math.max(1, pct))}%` }}><span>{timeStr}</span></div>
        </div>
        <div className="night-foot"><span><AlarmClock size={12} /> 6:00 AM alarm in {until}</span></div>
      </div>

      <div className={`thought-block ${aside ? 'aside' : ''}`} key={aside ? `a${aside.id}` : `${phaseInfo.segment}-${ti % thoughts.length}`}>
        <div className="thought-kicker">you think:</div>
        <p className="thought-text">“{aside ? aside.text : thought}”</p>
      </div>

      {profileOpen && PEOPLE[profileOpen] ? <FeedFile person={profileOpen} /> : <div className="side-card danger-card">
        <div className="side-label"><span>WHAT THIS IS DOING TO YOU</span><em style={{ color: band.color }}>Doom {doom}</em></div>
        <div className="danger-doom-track" title={`Doom index ${doom}: ${band.note}`}><i style={{ width: `${Math.max(4, doom)}%`, background: band.color }} /></div>
        <div className="danger-doom-note" style={{ color: band.color }}>{band.label} — {band.note}</div>
        {readouts.map((r) => {
          const Icon = READOUT_ICON[r.key];
          return (
            <div className={`danger-row tone-${r.tone}`} key={r.key}>
              <Icon size={14} />
              <div><strong>{r.label}: <b>{r.value}</b></strong><span>{r.detail}</span></div>
            </div>
          );
        })}
        <div className="danger-irl">
          <span>{phaseInfo.dawn > 0.45 ? 'Grey sky outside' : 'Dark, quiet room'} · {battery <= 20 ? 'Low Power Mode' : `${battery}% battery`}</span>
          <span><AlarmClock size={11} /> {battery <= 20 ? <BatteryLow size={11} /> : <BatteryMedium size={11} />} 6:00 alarm · 9:00 shift</span>
        </div>
        <button type="button" className="danger-more" onClick={() => { setModal('research'); }}>
          <Heart size={12} /> Why this is dangerous — the research <ArrowRight size={12} />
        </button>
      </div>}
    </aside>
  );
}
