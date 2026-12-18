import { Check } from 'lucide-react';
import { useGame } from '../../game/store';
import {
  CLOCK_OPTIONS, FINISH_OPTIONS, HAND_OPTIONS, SKIN_MAP, SKIN_OPTIONS, WALLPAPER_MAP, WALLPAPER_OPTIONS, WALLPAPER_PHOTOS,
} from '../../game/content/config';
import { sound } from '../../utils/sound';
import type { ClockStyle, HandSide, PhoneFinish, SkinTone, WallpaperId } from '../../game/types';

export function CustomizeControls({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const custom = useGame((s) => s.custom);
  const setCustom = useGame((s) => s.setCustom);

  const pick = <K extends keyof typeof custom>(key: K, value: (typeof custom)[K]) => {
    setCustom({ [key]: value } as never);
    sound.tap();
  };

  return (
    <div className={`custom-controls custom-${tone}`}>
      <div className="custom-block">
        <div className="custom-block-head"><span>YOUR HAND</span><em>{SKIN_MAP[custom.skin].label} · {custom.hand === 'left' ? 'Left hand' : 'Right hand'}</em></div>
        <div className="custom-swatches skin-swatches" role="group" aria-label="Skin tone">
          {SKIN_OPTIONS.map((s) => (
            <button
              type="button"
              key={s.id}
              className={`skin-swatch ${custom.skin === s.id ? 'active' : ''}`}
              style={{ background: s.swatch }}
              title={s.label}
              aria-label={s.label}
              aria-pressed={custom.skin === s.id}
              onClick={() => pick('skin', s.id as SkinTone)}
            >
              {custom.skin === s.id && <Check size={13} strokeWidth={3} color="#fff" />}
            </button>
          ))}
        </div>
        <div className="custom-seg" role="group" aria-label="Hand">
          {HAND_OPTIONS.map((h) => (
            <button type="button" key={h.id} className={custom.hand === h.id ? 'active' : ''} onClick={() => pick('hand', h.id as HandSide)}>{h.label}</button>
          ))}
        </div>
      </div>

      <div className="custom-block">
        <div className="custom-block-head"><span>YOUR PHONE</span><em>{FINISH_OPTIONS.find((f) => f.id === custom.finish)?.label} · {WALLPAPER_MAP[custom.wallpaper].label}</em></div>
        <div className="custom-swatches finish-swatches" role="group" aria-label="Phone finish">
          {FINISH_OPTIONS.map((f) => (
            <button
              type="button"
              key={f.id}
              className={`finish-swatch ${custom.finish === f.id ? 'active' : ''}`}
              style={{ background: `linear-gradient(135deg, ${f.c1}, ${f.c2})` }}
              title={f.label}
              aria-label={f.label}
              aria-pressed={custom.finish === f.id}
              onClick={() => pick('finish', f.id as PhoneFinish)}
            >
              {custom.finish === f.id && <Check size={13} strokeWidth={3} color="#fff" />}
            </button>
          ))}
        </div>
        <div className="wp-chips" role="group" aria-label="Lock screen wallpaper">
          {WALLPAPER_OPTIONS.map((w) => (
            <button
              type="button"
              key={w.id}
              className={`wp-chip wp-${w.id} ${custom.wallpaper === w.id ? 'active' : ''}`}
              style={{ backgroundColor: '#111', backgroundImage: `url(${WALLPAPER_PHOTOS[w.id].image})` }}
              title={`${w.label} — ${w.sub}`}
              aria-label={w.label}
              aria-pressed={custom.wallpaper === w.id}
              onClick={() => pick('wallpaper', w.id as WallpaperId)}
            />
          ))}
        </div>
        <div className="custom-seg" role="group" aria-label="Lock screen clock style">
          {CLOCK_OPTIONS.map((c) => (
            <button type="button" key={c.id} className={custom.clock === c.id ? 'active' : ''} onClick={() => pick('clock', c.id as ClockStyle)}>{c.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
