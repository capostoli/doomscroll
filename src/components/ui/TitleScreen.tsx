import { ArrowRight, BookOpen, Clock3, Headphones, ShieldCheck, Sparkles, Smartphone } from 'lucide-react';
import { useGame } from '../../game/store';
import { CustomizeControls } from './CustomizeControls';
import { sound } from '../../utils/sound';

export function TitleScreen() {
  const beginNight = useGame((s) => s.beginNight);
  const setModal = useGame((s) => s.setModal);
  const soundOn = useGame((s) => s.soundOn);
  const toggleSound = useGame((s) => s.toggleSound);
  const phase = useGame((s) => s.phase);
  if (phase !== 'title') return null;

  const start = () => {
    sound.init();
    sound.setEnabled(soundOn);
    beginNight('home');
  };

  return (
    <>
      <div className="title-scrim" aria-hidden />
      <section className="title-panel">
        <div className="title-kicker">
          <span className="live-dot" /> AN INTERACTIVE NIGHT <i /> 11:47 PM — 6:00 AM
        </div>
        <h1 className="title-logo" aria-label="Doomscroll">
          <span className="title-line">DOOM</span>
          <span className="title-line title-line-row"><span className="title-line-scroll">SCROLL</span><span className="title-caret" /></span>
        </h1>
        <p className="title-tagline">It’s 11:47 PM. You’re just checking your phone.</p>
        <p className="title-desc">
          One hand. One phone. Three feeds built to keep you here. Scroll, react, comment and switch apps
          while the night slips away — and the algorithm learns exactly what makes you stay.
        </p>

        <div className="title-meta-row">
          <span><Clock3 size={13} /> 5–12 minutes</span>
          <span><Headphones size={13} /> Sound recommended</span>
          <span><ShieldCheck size={13} /> Research-informed</span>
          <button type="button" className="title-sound-toggle" onClick={() => { sound.init(); toggleSound(); }}>
            {soundOn ? 'Sound: On' : 'Sound: Off'}
          </button>
        </div>

        <div className="title-custom">
          <div className="title-custom-label"><Sparkles size={13} /> Make it yours — the phone updates live</div>
          <CustomizeControls tone="dark" />
        </div>

        <div className="title-cta-row">
          <button type="button" className="title-cta" onClick={start}>
            <span className="title-cta-icon"><Smartphone size={19} /></span>
            <span className="title-cta-text"><strong>Unlock your phone</strong><em>Pick a feed. Ruin your sleep schedule.</em></span>
            <ArrowRight size={21} />
          </button>
          <button type="button" className="title-secondary" onClick={() => { sound.tap(); setModal('research'); }}>
            <BookOpen size={16} /><span>The danger of doomscrolling — what the research says</span>
          </button>
        </div>

        <p className="title-footnote">You can put the phone down at any time. That’s the point.</p>
        <p className="title-legal">A satirical, research-informed simulation. All feeds, posts, people and brands are fictional. Not affiliated with TikTok, Instagram or Facebook.</p>
      </section>
    </>
  );
}
