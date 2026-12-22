import { useEffect, useRef, useState } from 'react';
import { AlarmClock, BatteryLow, BellOff, BellRing, Check, LockKeyhole } from 'lucide-react';
import { useGame } from '../../game/store';
import { END_MIN } from '../../utils/time';

type Mode = 'idle' | 'silent' | 'ring' | 'unlock' | 'battery' | 'alarm';

/** The cut-out at the top. It wakes for the moments iOS uses it for, then shrinks back. */
export function DynamicIsland() {
  const soundOn = useGame((s) => s.soundOn);
  const locked = useGame((s) => s.locked);
  const battery = useGame((s) => s.battery);
  const timeMin = useGame((s) => s.timeMin);
  const playing = useGame((s) => s.phase === 'playing');
  const [flash, setFlash] = useState<Mode | null>(null);
  const before = useRef({ soundOn, locked, low: battery <= 20 });

  useEffect(() => {
    const was = before.current;
    const low = battery <= 20;
    let next: Mode | null = null;
    if (playing && was.soundOn !== soundOn) next = soundOn ? 'ring' : 'silent';
    else if (was.locked && !locked) next = 'unlock';
    else if (playing && low && !was.low) next = 'battery';
    before.current = { soundOn, locked, low };
    if (next) setFlash(next);
  }, [soundOn, locked, battery, playing]);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), flash === 'unlock' ? 1000 : 2300);
    return () => window.clearTimeout(t);
  }, [flash]);

  const left = END_MIN - timeMin;
  const mode: Mode = flash || (playing && !locked && left <= 45 && left > 0 ? 'alarm' : 'idle');
  return (
    <div className={`dynamic-island is-${mode}`} aria-hidden>
      {mode === 'silent' && <><BellOff size={17} color="#ff453a" /><span className="off">Silent</span></>}
      {mode === 'ring' && <><BellRing size={17} /><span>Ring</span></>}
      {mode === 'battery' && <><BatteryLow size={18} color="#ff453a" /><span className="off">{battery}%</span></>}
      {mode === 'unlock' && <><LockKeyhole size={16} /><Check size={17} color="#30d158" strokeWidth={3} /></>}
      {mode === 'alarm' && <><AlarmClock size={16} color="#ff9f0a" /><span className="alarm">{left}m</span></>}
      <i />
    </div>
  );
}
