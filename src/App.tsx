import { useCallback, useEffect, useState } from 'react';
import { Smartphone, RotateCw } from 'lucide-react';
import { STAGE_H, STAGE_W } from './components/phoneGeometry';
import { SceneBackdrop, PhoneRig } from './components/PhoneRig';
import { TitleScreen } from './components/ui/TitleScreen';
import { HUD, SideRail } from './components/ui/HUD';
import { EndingScreen } from './components/ui/EndingScreen';
import { Modals } from './components/ui/Modals';
import { RealityCheck } from './components/ui/RealityCheck';
import { useGame } from './game/store';
import { sound } from './utils/sound';

function RotateHint() {
  const [dismissed, setDismissed] = useState(false);
  const [portrait, setPortrait] = useState(false);
  useEffect(() => {
    const check = () => setPortrait(window.innerWidth < 820 && window.innerHeight > window.innerWidth);
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);
  if (!portrait || dismissed) return null;
  return (
    <div className="rotate-hint">
      <div className="rotate-hint-card">
        <div className="rotate-hint-icon"><RotateCw size={22} /></div>
        <div className="rotate-hint-kicker">A NOTE FROM THE MANAGEMENT</div>
        <h2>This game is about a phone. It plays best on something bigger.</h2>
        <p>Turn your device sideways or open DOOMSCROLL on a laptop — you need room for the hand, the feeds, and the wreckage of your evening. (Ironically, the phone is the worst way to play a game about phones.)</p>
        <button type="button" onClick={() => setDismissed(true)}><Smartphone size={16} /> Play anyway</button>
      </div>
    </div>
  );
}

export default function App() {
  const [scale, setScale] = useState(1);
  const phase = useGame((s) => s.phase);
  const modal = useGame((s) => s.modal);

  useEffect(() => {
    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setScale(Math.min(vw / STAGE_W, vh / STAGE_H));
    };
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);
    return () => {
      window.removeEventListener('resize', fit);
      window.removeEventListener('orientationchange', fit);
    };
  }, []);

  // Idle time still passes. One in-game minute every six real seconds while unlocked.
  useEffect(() => {
    const t = window.setInterval(() => useGame.getState().tick(), 6000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    sound.setEnabled(useGame.getState().soundOn);
  }, []);

  // Global shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      const typing = !!target?.closest('input, textarea, [contenteditable="true"]');
      if (typing) return;
      const st = useGame.getState();
      if (st.realityCheck) return;
      if (st.modal !== null) {
        if (e.key === 'Escape') {
          if (st.modal === 'research' || st.modal === 'customize' || st.modal === 'help' || st.modal === 'putdown') {
            // handled by Modals when needed
          }
        }
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const app = e.key === '1' ? 'tiktok' : e.key === '2' ? 'instagram' : 'facebook';
        if (st.phase === 'title') {
          sound.init();
          st.beginNight(app);
          e.preventDefault();
        } else if (st.phase === 'playing' && !st.locked && !st.displayOff) {
          // Only unlocked, awake phones respond to feed shortcuts — a locked phone stays paused.
          st.openApp(app, { viaSwitch: true });
          sound.tap();
          e.preventDefault();
        }
      } else if (e.key === 'Escape') {
        if (st.phase === 'playing' && !st.locked && !st.displayOff) {
          // In-app sheets and overlays own the Escape key while they are open.
          const appOverlayOpen = document.querySelector('.sheet-layer, .story-viewer, .tt-creator-page, .tt-create-overlay, .ig-create, .ig-overlay-panel, .ig-creator-page, .ig-post-modal, .fb-overlay, .photo-lightbox');
          if (!appOverlayOpen) {
            st.setModal('pause');
            e.preventDefault();
          }
        }
      } else if (e.key === 'm' || e.key === 'M') {
        if (!e.ctrlKey && !e.metaKey) {
          sound.init();
          st.toggleSound();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const onFirstGesture = useCallback(() => {
    sound.init();
    sound.setEnabled(useGame.getState().soundOn);
  }, []);

  return (
    <div className="viewport" onPointerDownCapture={onFirstGesture}>
      <div className="stage-shell" style={{ width: STAGE_W * scale, height: STAGE_H * scale }}>
        <div className="stage" style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}>
          <SceneBackdrop />
          <PhoneRig />
          {phase === 'title' && <TitleScreen />}
          {phase === 'playing' && (
            <>
              <div className={`hud-scrim ${modal ? 'is-modal' : ''}`} aria-hidden />
              <HUD />
              <SideRail />
            </>
          )}
          {phase === 'ending' && <EndingScreen />}
          {phase === 'playing' && <RealityCheck />}
          <Modals />
        </div>
      </div>
      <RotateHint />
    </div>
  );
}
