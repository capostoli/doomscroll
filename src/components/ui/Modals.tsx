import { useEffect, type ReactNode } from 'react';
import { X, Play, Settings2, HelpCircle, Moon, Volume2, VolumeX, BookOpen, ExternalLink, Heart, ArrowRight, BedDouble, Smartphone, BatteryMedium } from 'lucide-react';
import { useGame } from '../../game/store';
import { CustomizeControls } from './CustomizeControls';
import { DISCLAIMER, QUICK_FACTS, RESEARCH_SOURCES, WIND_DOWN_TIPS } from '../../game/content/research';
import { getPhase } from '../../game/helpers';
import { clockLabel, formatDuration, START_MIN } from '../../utils/time';
import { sound } from '../../utils/sound';

function ModalShell({ children, onClose, className = '', label }: { children: ReactNode; onClose: () => void; className?: string; label: string }) {
  return (
    <div className={`modal-layer ${className}`} role="dialog" aria-modal="true" aria-label={label}>
      <button type="button" className="modal-backdrop" aria-label="Close" onClick={onClose} />
      {children}
    </div>
  );
}

function PauseModal() {
  const setModal = useGame((s) => s.setModal);
  const timeMin = useGame((s) => s.timeMin);
  const phase = getPhase(timeMin);
  const soundOn = useGame((s) => s.soundOn);
  const toggleSound = useGame((s) => s.toggleSound);
  const close = () => setModal(null);
  const elapsed = timeMin - START_MIN;
  return (
    <ModalShell onClose={close} label="Paused" className="modal-pause-layer">
      <div className="modal-card pause-card">
        <div className="modal-kicker">PAUSED</div>
        <h2>The night will wait.</h2>
        <p className="modal-lede">It’s {clockLabel(timeMin)}. You’ve been scrolling for {formatDuration(elapsed)}. The algorithm doesn’t get to move while you’re in here.</p>
        <div className="pause-status">
          <div><span>Chapter</span><strong>{phase.title}</strong></div>
          <div><span>Phone</span><strong>Locked &amp; paused</strong></div>
        </div>
        <div className="pause-actions">
          <button type="button" className="modal-btn modal-btn-primary" onClick={() => { sound.tap(); close(); }}><Play size={17} /> Resume scrolling</button>
          <button type="button" className="modal-btn" onClick={() => { sound.tap(); setModal('customize'); }}><Settings2 size={16} /> Customize hand &amp; phone</button>
          <button type="button" className="modal-btn" onClick={() => { sound.tap(); setModal('help'); }}><HelpCircle size={16} /> How to play</button>
          <button type="button" className="modal-btn" onClick={() => { sound.init(); toggleSound(); }}>{soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />} Sound: {soundOn ? 'On' : 'Off'}</button>
          <button type="button" className="modal-btn" onClick={() => { sound.tap(); setModal('research'); }}><BookOpen size={16} /> Read the research</button>
          <button type="button" className="modal-btn modal-btn-putdown" onClick={() => { sound.tap(); setModal('putdown'); }}><Moon size={16} /> Put the phone down</button>
        </div>
        <button type="button" className="modal-x" onClick={close} aria-label="Close"><X size={20} /></button>
      </div>
    </ModalShell>
  );
}

function CustomizeModal() {
  const setModal = useGame((s) => s.setModal);
  const custom = useGame((s) => s.custom);
  const close = () => setModal(null);
  return (
    <ModalShell onClose={close} label="Customize" className="modal-customize-layer">
      <div className="modal-card customize-card">
        <div className="modal-kicker">MAKE IT YOURS</div>
        <h2>Hand &amp; phone, live.</h2>
        <p className="modal-lede">Look at the phone on the left — every change lands there in real time. Your choices are saved on this device.</p>
        <CustomizeControls tone="dark" />
        <div className="customize-note">Current build: {custom.hand === 'left' ? 'left' : 'right'} hand · {custom.finish} finish · {custom.wallpaper} wallpaper · {custom.clock} clock. The lock screen keeps your clock and notifications; finishing the night keeps your look for next time.</div>
        <button type="button" className="modal-btn modal-btn-primary" onClick={() => { sound.tap(); close(); }}>Done — back to the night</button>
        <button type="button" className="modal-x" onClick={close} aria-label="Close"><X size={20} /></button>
      </div>
    </ModalShell>
  );
}

function ResearchModal() {
  const setModal = useGame((s) => s.setModal);
  const close = () => setModal(null);
  return (
    <ModalShell onClose={close} label="Doomscrolling research" className="modal-research-layer">
      <div className="modal-card research-card">
        <div className="research-head">
          <div>
            <div className="modal-kicker">THE REAL RESEARCH BEHIND THE GAME</div>
            <h2>What is doomscrolling, really?</h2>
            <p className="modal-lede">
              Doomscrolling is the compulsive consumption of negative online content — refreshing feeds for bad news, outrage or
              something that finally makes the world feel certain, even as each new post makes you feel worse. The word was first
              documented in a 2018 tweet, spread during the COVID-19 pandemic, and was added to Merriam-Webster in September 2023.
            </p>
          </div>
          <button type="button" className="modal-x research-close" onClick={close} aria-label="Close"><X size={20} /></button>
        </div>

        <div className="research-section">
          <h3>Why it hooks us</h3>
          <div className="research-why-grid">
            <div><strong>Negativity bias</strong><span>Our brains notice threats faster than good news. In a 2019 PNAS study across countries, people reacted more strongly to negative news than positive news — and the modern feed serves an endless supply of it.</span></div>
            <div><strong>Uncertainty &amp; control</strong><span>Scrolling can feel like information-gathering: if you just read one more update, maybe you’ll feel prepared. The feed never delivers resolution, only the next question.</span></div>
            <div><strong>FOMO &amp; comparison</strong><span>Watching everyone else’s edited highlight reel in the dark turns social connection into social comparison. Studies link doomscrolling to fear of missing out and lower wellbeing.</span></div>
            <div><strong>Infinite scroll &amp; algorithms</strong><span>Pagination creates a stopping point. Infinite scroll removes it. Engagement-ranked feeds learn what makes you pause, so outrage, fear, envy and novelty get amplified because they hold attention.</span></div>
            <div><strong>The stress loop</strong><span>Threatening content activates the amygdala and the body’s stress response. Each alarming post keeps cortisol and adrenaline circulating — you end up wired and exhausted at once.</span></div>
            <div><strong>Boredom &amp; avoidance</strong><span>Sometimes the scroll is a way to not sit with a feeling, a task or silence. The phone offers a quick escape that can deepen the very unease it was soothing.</span></div>
          </div>
        </div>

        <div className="research-section">
          <h3>The numbers</h3>
          <div className="research-stats">
            {QUICK_FACTS.slice(0, 6).map((f, i) => <div key={i} className="research-fact"><span>{String(i + 1).padStart(2, '0')}</span><p>{f}</p></div>)}
          </div>
        </div>

        <div className="research-section">
          <h3>Sources &amp; further reading</h3>
          <div className="source-list">
            {RESEARCH_SOURCES.map((s) => (
              <a key={s.title + s.url} className="source-card" href={s.url} target="_blank" rel="noreferrer">
                <div className="source-meta"><span>{s.publisher}</span><em>{s.year}</em></div>
                <strong>{s.title} <ExternalLink size={13} /></strong>
                <p>{s.takeaway}</p>
              </a>
            ))}
          </div>
        </div>

        <div className="research-section">
          <h3>If tonight felt a little too real</h3>
          <div className="tips-grid">
            {WIND_DOWN_TIPS.map((t, i) => (
              <div className="tip-card" key={t.title}><span>{String(i + 1).padStart(2, '0')}</span><strong>{t.title}</strong><p>{t.body}</p></div>
            ))}
          </div>
          <div className="research-help">
            <Heart size={16} />
            <p>This game is a satirical simulation, not a diagnosis or a treatment. If doomscrolling is affecting your sleep or mental health, talking to a trusted person or a mental-health professional can help. If you are in immediate distress or crisis, contact your local emergency number or a crisis line in your country (for example, call or text 988 in the US and Canada).</p>
          </div>
        </div>

        <div className="research-disclaimer">{DISCLAIMER}</div>
        <div className="research-foot">
          <button type="button" className="modal-btn modal-btn-primary" onClick={close}>Close &amp; get back to my night</button>
        </div>
      </div>
    </ModalShell>
  );
}

function HelpModal() {
  const setModal = useGame((s) => s.setModal);
  const close = () => setModal(null);
  return (
    <ModalShell onClose={close} label="How to play" className="modal-help-layer">
      <div className="modal-card help-card">
        <div className="modal-kicker">HOW TO PLAY</div>
        <h2>There is no score. That’s the trick.</h2>
        <p className="modal-lede">You’re in bed at 11:47 PM with one phone and three feeds. Scroll, react and switch apps while the night slips toward 6:00 AM. You can stop whenever you want — that’s the only win condition.</p>
        <div className="help-grid">
          <div><span className="help-ico"><Smartphone size={18} /></span><strong>The phone is real (sort of)</strong><p>Tap the lock screen’s bottom bar to unlock. Inside apps, tap the white home bar at the very bottom to go home. Press the side button on the right edge of the phone (or click the lock-screen power hit zone) to lock or wake it.</p></div>
          <div><span className="help-ico"><Play size={18} /></span><strong>Reels &amp; videos</strong><p>Scroll, swipe up/down, or use the mouse to drag between videos. Tap the video to pause; double-tap to like. <kbd>Space</kbd> pauses when not typing. Reels auto-loop.</p></div>
          <div><span className="help-ico"><Heart size={18} /></span><strong>Posts &amp; reactions</strong><p>Instagram and Facebook feeds scroll normally. Double-click photos to like; on Facebook, click <em>Like</em> to pick a reaction. Open comments, type with your keyboard or the on-screen keys, and post.</p></div>
          <div><span className="help-ico"><ArrowRight size={18} /></span><strong>Switch apps</strong><p>Use the feed chips on the left HUD, or press <kbd>1</kbd> TikTok, <kbd>2</kbd> Instagram, <kbd>3</kbd> Facebook. Switching in-app counts too — and new apps don’t reset the loop.</p></div>
          <div><span className="help-ico"><Moon size={18} /></span><strong>Ending the night</strong><p>Choose <em>Put the phone down</em> any time to end the night and see your recap. If you keep scrolling until 6:00 AM, the alarm ends it for you.</p></div>
          <div><span className="help-ico"><BatteryMedium size={18} /></span><strong>Other controls</strong><p><kbd>Esc</kbd> opens pause / closes a panel. Notifications are part of the story — tap them. Reply to messages in the Messages app. The volume buttons on the phone’s left edge mute sound.</p></div>
        </div>
        <button type="button" className="modal-btn modal-btn-primary" onClick={close}>Got it</button>
        <button type="button" className="modal-x" onClick={close} aria-label="Close"><X size={20} /></button>
      </div>
    </ModalShell>
  );
}

function PutDownModal() {
  const setModal = useGame((s) => s.setModal);
  const timeMin = useGame((s) => s.timeMin);
  const finishGame = useGame((s) => s.finishGame);
  const pushToast = useGame((s) => s.pushToast);
  const elapsed = timeMin - START_MIN;
  const close = () => setModal(null);
  return (
    <ModalShell onClose={close} label="Put the phone down" className="modal-putdown-layer">
      <div className="modal-card putdown-card">
        <div className="putdown-moon"><BedDouble size={26} /></div>
        <div className="modal-kicker">IT’S {clockLabel(timeMin)}</div>
        <h2>Put the phone down?</h2>
        <p className="modal-lede">You’ve given this night {formatDuration(elapsed)}. The feed will still be here tomorrow. So will everything else.</p>
        <div className="putdown-btns">
          <button
            type="button"
            className="modal-btn modal-btn-primary modal-btn-sleep"
            onClick={() => { sound.tap(); setModal(null); finishGame('putdown'); }}
          >
            <Moon size={17} /> Yes — put it down
          </button>
          <button type="button" className="modal-btn" onClick={() => { sound.tap(); close(); pushToast('Okay. One more. Then bed. Definitely.', 'moon'); }}>
            Not yet — one more
          </button>
        </div>
        <button type="button" className="modal-x" onClick={close} aria-label="Close"><X size={20} /></button>
      </div>
    </ModalShell>
  );
}

export function Modals() {
  const modal = useGame((s) => s.modal);
  const setModal = useGame((s) => s.setModal);

  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const ph = useGame.getState().phase;
        if (modal === 'help') setModal('pause');
        else if (modal === 'research' && (ph === 'title' || ph === 'ending')) setModal(null);
        else if (modal === 'research' || modal === 'customize') setModal(ph === 'title' || ph === 'ending' ? null : 'pause');
        else setModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal, setModal]);

  if (!modal) return null;
  switch (modal) {
    case 'pause': return <PauseModal />;
    case 'customize': return <CustomizeModal />;
    case 'research': return <ResearchModal />;
    case 'help': return <HelpModal />;
    case 'putdown': return <PutDownModal />;
    default: return null;
  }
}
