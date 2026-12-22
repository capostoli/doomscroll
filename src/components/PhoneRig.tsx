import { useMemo, type CSSProperties } from 'react';
import { useGame } from '../game/store';
import { FINISH_MAP, PHONE_HERO } from '../game/content/config';
import { getPhase } from '../game/helpers';
import {
  IMG_CX_LOCAL, IMG_CY_LOCAL, IMG_H, IMG_LEFT, IMG_TOP, IMG_W, SCREEN_H, SCREEN_LEFT, SCREEN_RENDER_H, SCREEN_RENDER_W,
  SCREEN_TOP, UI_SCALE,
} from './phoneGeometry';
import { PhoneUI } from './PhoneUI';
import { sound } from '../utils/sound';

const BOKEH = [
  { x: 8, y: 16, s: 150, c: 'rgba(255,164,84,0.34)', d: 0 },
  { x: 3, y: 44, s: 90, c: 'rgba(255,126,88,0.24)', d: 1.4 },
  { x: 16, y: 73, s: 130, c: 'rgba(255,190,110,0.20)', d: 2.2 },
  { x: 92, y: 18, s: 180, c: 'rgba(255,154,90,0.28)', d: 0.8 },
  { x: 97, y: 52, s: 110, c: 'rgba(92,190,220,0.20)', d: 1.9 },
  { x: 88, y: 80, s: 140, c: 'rgba(255,140,95,0.18)', d: 2.9 },
  { x: 50, y: 8, s: 120, c: 'rgba(140,150,255,0.14)', d: 1.1 },
  { x: 24, y: 90, s: 100, c: 'rgba(255,160,100,0.16)', d: 2.4 },
  { x: 74, y: 92, s: 160, c: 'rgba(70,120,190,0.18)', d: 0.5 },
];

const RAIN = Array.from({ length: 14 }, (_, i) => ({
  left: 58 + ((i * 37) % 40),
  delay: (i * 0.63) % 4,
  dur: 1.5 + ((i * 17) % 11) / 10,
  len: 22 + ((i * 13) % 30),
  op: 0.1 + ((i * 7) % 9) / 40,
}));

function spillFor(screen: string, locked: boolean): string {
  if (locked) return 'radial-gradient(ellipse at 50% 42%, rgba(210,225,255,0.55), rgba(120,140,220,0.22) 52%, transparent 78%)';
  if (screen === 'tiktok') return 'radial-gradient(ellipse at 50% 44%, rgba(72,225,235,0.48), rgba(254,44,85,0.26) 54%, transparent 80%)';
  if (screen === 'instagram') return 'radial-gradient(ellipse at 50% 44%, rgba(255,175,95,0.42), rgba(214,41,118,0.34) 48%, rgba(79,91,213,0.22) 68%, transparent 82%)';
  if (screen === 'facebook') return 'radial-gradient(ellipse at 50% 44%, rgba(88,168,255,0.46), rgba(24,119,242,0.28) 55%, transparent 80%)';
  if (screen === 'messages' || screen === 'photos' || screen === 'settings' || screen === 'calendar' || screen === 'files' || screen === 'mail') {
    return 'radial-gradient(ellipse at 50% 44%, rgba(215,225,255,0.46), rgba(140,160,230,0.22) 55%, transparent 80%)';
  }
  if (screen === 'weather' || screen === 'safari') return 'radial-gradient(ellipse at 50% 44%, rgba(84,164,255,0.5), rgba(30,90,200,0.24) 55%, transparent 80%)';
  if (screen === 'camera' || screen === 'calculator' || screen === 'clock') return 'radial-gradient(ellipse at 50% 44%, rgba(190,195,210,0.36), rgba(90,95,110,0.18) 55%, transparent 80%)';
  return 'radial-gradient(ellipse at 50% 44%, rgba(255,215,170,0.42), rgba(230,150,95,0.22) 55%, transparent 80%)';
}

export function SceneBackdrop() {
  const custom = useGame((s) => s.custom);
  const timeMin = useGame((s) => s.timeMin);
  const phase = getPhase(timeMin);
  const heroSrc = PHONE_HERO[custom.skin];
  const style = { '--dawn': phase.dawn.toFixed(3) } as CSSProperties;
  return (
    <div className="scene-backdrop" style={style} aria-hidden>
      <div className="scene-bg-blur" style={{ backgroundImage: `url(${heroSrc})` }} />
      <div className="scene-bg-tint" />
      <div className="scene-bokeh">
        {BOKEH.map((b, i) => (
          <span key={i} style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.s, height: b.s, background: b.c, animationDelay: `${b.d}s` }} />
        ))}
      </div>
      <div className="scene-window">
        <div className="scene-window-frame" />
        <div className="scene-window-city" />
        <div className="scene-raindrops">
          {RAIN.map((r, i) => (
            <i key={i} style={{ left: `${r.left}%`, animationDelay: `${r.delay}s`, animationDuration: `${r.dur}s`, height: r.len, opacity: r.op }} />
          ))}
        </div>
      </div>
      <div className="scene-dawn" />
      <div className="scene-bed">
        <span className="bed-pillow p1" /><span className="bed-pillow p2" /><span className="bed-blanket" />
      </div>
      <div className="scene-vignette" />
      <div className="scene-grain" />
    </div>
  );
}

export function PhoneRig() {
  const custom = useGame((s) => s.custom);
  const screen = useGame((s) => s.screen);
  const locked = useGame((s) => s.locked);
  const phase = useGame((s) => s.phase);
  const powerButton = useGame((s) => s.powerButton);
  const toggleSound = useGame((s) => s.toggleSound);
  const finish = FINISH_MAP[custom.finish];
  const heroSrc = PHONE_HERO[custom.skin];
  const isLockedView = locked || phase === 'title';
  const spill = useMemo(() => spillFor(screen, isLockedView), [screen, isLockedView]);
  const imgStyle: CSSProperties = {
    left: IMG_LEFT, top: IMG_TOP, width: IMG_W, height: IMG_H,
    transformOrigin: `${IMG_CX_LOCAL}px ${IMG_CY_LOCAL}px`,
    transform: custom.hand === 'right' ? 'scaleX(-1)' : 'none',
  };
  const bumperStyle = {
    // Light from top-left: lighter stop on top/left, darker stop on right/bottom.
    borderTopColor: finish.c1,
    borderLeftColor: finish.c1,
    borderRightColor: finish.c2,
    borderBottomColor: finish.c2,
    '--finish-ring': finish.c1,
  } as CSSProperties;
  const rigStyle = {
    '--finish-glow': finish.glow,
    '--spill': spill,
  } as CSSProperties;

  return (
    <div className="hero-rig" style={rigStyle}>
      <img className={`hero-img hero-hand-${custom.hand}`} src={heroSrc} alt="A hand holding a smartphone" style={imgStyle} draggable={false} />
      <div className="hero-softness" />
      <div className="screen-spill" style={{ left: SCREEN_LEFT + 8, top: SCREEN_TOP + 8, width: SCREEN_RENDER_W - 16, height: SCREEN_RENDER_H - 16 }} />
      <div className="ui-anchor" style={{ left: SCREEN_LEFT, top: SCREEN_TOP, width: SCREEN_RENDER_W, height: SCREEN_RENDER_H }}>
        <div className="ui-scaler" style={{ width: 390, height: 840, transform: `scale(${UI_SCALE})` }}>
          <PhoneUI />
          <div className="phone-body" style={{ background: `linear-gradient(135deg, ${finish.c1}, ${finish.c2} 45%, ${finish.c1} 78%, ${finish.c2})` }} aria-hidden />
          {(['action', 'up', 'down', 'power', 'cam'] as const).map((b) => <span key={b} className={`hw-btn hw-btn-${b}`} style={{ background: `linear-gradient(90deg, ${finish.c2}, ${finish.c1}, ${finish.c2})` }} aria-hidden />)}
          <div className="phone-bumper" style={bumperStyle} aria-hidden />
          <div className="phone-side-glow" aria-hidden />
          <button type="button" className="hw-hit hw-power" title="Side button — lock / wake" aria-label="Power button" onClick={() => powerButton()} />
          <button
            type="button"
            className="hw-hit hw-vol-up"
            title="Volume up"
            aria-label="Volume up"
            onClick={() => toggleSound()}
          />
          <button
            type="button"
            className="hw-hit hw-vol-down"
            title="Volume down"
            aria-label="Volume down"
            onClick={() => toggleSound()}
          />
        </div>
      </div>
    </div>
  );
}
