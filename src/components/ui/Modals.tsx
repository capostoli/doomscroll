import { useEffect, useState, type ReactNode } from 'react';
import { X, Play, Settings2, HelpCircle, Moon, Volume2, VolumeX, BookOpen, ExternalLink, Heart, ArrowRight, BedDouble, Smartphone, BatteryMedium } from 'lucide-react';
import { useGame } from '../../game/store';
import { CustomizeControls } from './CustomizeControls';
import {
  CRISIS_NOTE, DANGER_TIMELINE, DANGER_ZONES, DISCLAIMER, FACT_CARDS, IN_THE_MOMENT_TIPS, RESEARCH_SOURCES, WARNING_SIGNS, WIND_DOWN_TIPS, getSource,
} from '../../game/content/research';
import { getPhase } from '../../game/helpers';
import { computeDoomIndex, doomBand } from '../../game/content/danger';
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

type ResearchTab = 'danger' | 'hooks' | 'numbers' | 'help' | 'sources';

const RESEARCH_TABS: Array<{ key: ResearchTab; label: string }> = [
  { key: 'danger', label: 'The danger' },
  { key: 'hooks', label: 'Why it hooks us' },
  { key: 'numbers', label: 'The numbers' },
  { key: 'help', label: 'What helps' },
  { key: 'sources', label: 'Sources' },
];

function ResearchModal() {
  const setModal = useGame((s) => s.setModal);
  const close = () => setModal(null);
  const [tab, setTab] = useState<ResearchTab>('danger');
  const phase = useGame((s) => s.phase);
  const timeMin = useGame((s) => s.timeMin);
  const stats = useGame((s) => s.stats);
  const isLive = phase === 'playing';
  const doom = computeDoomIndex(stats, timeMin);
  const band = doomBand(doom);

  return (
    <ModalShell onClose={close} label="Doomscrolling research" className="modal-research-layer">
      <div className="modal-card research-card" data-research-tab={tab}>
        <div className="research-head">
          <div>
            <div className="modal-kicker">THE REAL RESEARCH BEHIND THE GAME</div>
            <h2>Doomscrolling: what it’s really doing to you</h2>
            <p className="modal-lede">
              Doomscrolling is the compulsive consumption of negative online content — refreshing feeds for bad news, outrage or
              something that finally makes the world feel certain, even as each new post makes you feel worse. The word was first
              documented in a 2018 tweet, spread during the COVID-19 pandemic, and was added to Merriam-Webster in September 2023.
            </p>
          </div>
          <button type="button" className="modal-x research-close" onClick={close} aria-label="Close"><X size={20} /></button>
        </div>

        <div className="research-tabs" role="tablist" aria-label="Research sections">
          {RESEARCH_TABS.map((t) => (
            <button type="button" role="tab" aria-selected={tab === t.key} key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => { setTab(t.key); sound.tap(); }}>
              {t.label}
              {t.key === 'danger' && <i />}
            </button>
          ))}
          {isLive && (
            <span className="research-live-doom" style={{ color: band.color }}>
              Your doom index right now: <b>{doom}</b> · {band.label}
            </span>
          )}
        </div>

        {tab === 'danger' && (
          <>
            <div className="research-section research-danger-intro">
              <div className="danger-alert">
                <span className="danger-alert-badge">THE SHORT VERSION</span>
                <p>
                  Doomscrolling isn’t just a wasted hour. It is a stress loop, a sleep thief and an attention leak — and it is
                  engineered to feel like “staying informed.” Every alarm, outrage and comparison you linger on tells the ranking
                  system to bring more. The harm is cumulative, quiet, and easiest to see in hindsight.
                </p>
              </div>
              <div className="danger-headline-stats">
                <div><strong>38%</strong><span>of US adults say bedtime doomscrolling makes their sleep worse</span></div>
                <div><strong>+59%</strong><span>higher odds of insomnia symptoms per extra hour of screen time in bed</span></div>
                <div><strong>r = .35</strong><span>association with anxiety across a 44-study meta-analysis</span></div>
                <div><strong>0</strong><span>stopping cues built into an infinite feed</span></div>
              </div>
            </div>

            <div className="research-section">
              <h3>Six ways the feed gets you</h3>
              <div className="danger-grid">
                {DANGER_ZONES.map((z, i) => {
                  const src = getSource(z.sourceId);
                  return (
                    <a key={z.key} className="danger-zone" href={src.url} target="_blank" rel="noreferrer">
                      <div className="danger-zone-top"><span>{String(i + 1).padStart(2, '0')}</span><em>{z.title}</em></div>
                      <strong className="danger-zone-stat">{z.stat}</strong>
                      <div className="danger-zone-statlabel">{z.statLabel}</div>
                      <p>{z.body}</p>
                      <div className="danger-zone-source">{z.source} <ExternalLink size={11} /></div>
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="research-section">
              <h3>What one night of scrolling does, hour by hour</h3>
              <div className="danger-timeline">
                {DANGER_TIMELINE.map((s, i) => (
                  <div className="danger-step" key={s.window}>
                    <div className="danger-step-rail"><span>{i + 1}</span></div>
                    <div className="danger-step-body">
                      <div className="danger-step-top"><em>{s.window}</em><strong>{s.title}</strong></div>
                      <p className="danger-step-feed"><b>In the feed:</b> {s.feed}</p>
                      <p><b>In your body:</b> {s.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="research-section">
              <h3>Signs you’re in the doom loop right now</h3>
              <div className="warning-signs">
                {WARNING_SIGNS.map((w, i) => (
                  <div className="warning-sign" key={i}><span>!</span><p>{w}</p></div>
                ))}
              </div>
              <p className="research-coda">
                The way out is boring and it works: create a stopping cue outside the app, make your bedroom boring, put distance
                between your hand and the phone, and replace the scroll with something your brain can actually use — sleep, a
                person, a shower, a page.
              </p>
            </div>
          </>
        )}

        {tab === 'hooks' && (
          <>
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
              <h3>How the feed decides what you see next</h3>
              <div className="rank-grid">
                <div className="rank-card">
                  <strong>What real ranking systems predict</strong>
                  <p>Meta’s public system cards list the actions each surface tries to predict: will you like, comment, share a post in a DM, watch most of a reel, follow the author, save the post — or tap “Not interested”? Instagram’s head has named watch time, likes and sends as the three signals that matter most. Explore leans on popularity and how long you spend on a post.</p>
                </div>
                <div className="rank-card">
                  <strong>What this game’s feed does</strong>
                  <p>Every post carries tags and a mood profile. Likes, saves, comments, follows, shares, reactions and even ad clicks add weight to those tags. The picker then boosts what matches your strongest signals, your current Dread/Envy/Numbness, the hour of the night and a small random exploration term. When you get numb, high-spark posts surface to break through.</p>
                </div>
                <div className="rank-card">
                  <strong>Why “Not interested” feels useless</strong>
                  <p>It nudges one signal — but any pause, rewatch, laugh or comment on the very same content adds weight back. Tonight, open any post or reel’s “Why am I seeing this?” sheet to watch the machine explain itself, then try “Not interested” or reset suggested content and watch what changes.</p>
                </div>
                <div className="rank-card">
                  <strong>Why switching apps doesn’t reset anything</strong>
                  <p>Three interfaces, one nervous system, one habit loop. TikTok, Instagram and Facebook all compete for the same next minute, and your state — tired, wired, comparing — follows you across every logo. The feed changes; the person holding the phone doesn’t.</p>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'numbers' && (
          <div className="research-section">
            <h3>The numbers behind the night</h3>
            <div className="fact-grid">
              {FACT_CARDS.map((f) => (
                <div className="fact-card" key={f.stat + f.label}>
                  <strong>{f.stat}</strong>
                  <span className="fact-label">{f.label}</span>
                  <p>{f.detail}</p>
                  <em>{f.source}</em>
                </div>
              ))}
            </div>
            <p className="research-coda">
              A note on honesty: most doomscrolling research is correlational. People who doomscroll more also report more anxiety,
              depression, poorer sleep and lower wellbeing — but that pattern doesn’t prove scrolling caused it. What the evidence
              does support is that the loop is real, the design is deliberate, and interrupting it with sleep, distance and
              outside stopping cues tends to help.
            </p>
          </div>
        )}

        {tab === 'help' && (
          <>
            <div className="research-section">
              <h3>In the moment — four things that take under 20 seconds</h3>
              <div className="moment-grid">
                {IN_THE_MOMENT_TIPS.map((t, i) => (
                  <div className="moment-card" key={t.title}>
                    <div><span>{String(i + 1).padStart(2, '0')}</span><em>{t.seconds}</em></div>
                    <strong>{t.title}</strong>
                    <p>{t.body}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="research-section">
              <h3>Small, boring changes for tomorrow night</h3>
              <div className="tips-grid">
                {WIND_DOWN_TIPS.map((t, i) => (
                  <div className="tip-card" key={t.title}><span>{String(i + 1).padStart(2, '0')}</span><strong>{t.title}</strong><p>{t.body}</p></div>
                ))}
              </div>
              <div className="research-help">
                <Heart size={16} />
                <p>{CRISIS_NOTE}</p>
              </div>
            </div>
          </>
        )}

        {tab === 'sources' && (
          <div className="research-section">
            <h3>Sources &amp; further reading ({RESEARCH_SOURCES.length})</h3>
            <div className="source-list">
              {RESEARCH_SOURCES.map((s) => (
                <a key={s.id} className="source-card" href={s.url} target="_blank" rel="noreferrer">
                  <div className="source-meta"><span>{s.publisher}</span><em>{s.year}</em></div>
                  <strong>{s.title} <ExternalLink size={13} /></strong>
                  <p>{s.takeaway}</p>
                </a>
              ))}
            </div>
          </div>
        )}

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
          <div><span className="help-ico"><Heart size={18} /></span><strong>Posts, reactions &amp; creator pages</strong><p>Instagram and Facebook feeds scroll normally. Double-click photos to like; on Facebook, click <em>Like</em> to pick a reaction. Tap a handle or avatar to open a creator’s full profile, and tap any Search / Explore result to open that actual reel or post. Open comments, type with your keyboard or the on-screen keys, and post.</p></div>
          <div><span className="help-ico"><ArrowRight size={18} /></span><strong>Why am I seeing this?</strong><p>Every app’s share / more menu has a “Why am I seeing this?” sheet. It shows what the feed has learned about you tonight, which signals this item matched, and why it surfaced — plus controls to mark it “Not interested” or reset suggested content.</p></div>
          <div><span className="help-ico"><Moon size={18} /></span><strong>Reality checks &amp; ending the night</strong><p>At a few points in the night the game pauses to show you what scrolling is doing to your sleep, stress and attention. You can take a breath, end the night, or keep scrolling. Choose <em>Put the phone down</em> any time for your recap. At 6:00 AM, the alarm ends it for you.</p></div>
          <div><span className="help-ico"><BatteryMedium size={18} /></span><strong>Other controls</strong><p><kbd>Esc</kbd> opens pause / closes a panel. Notifications are part of the story — tap them. Reply to messages in the Messages app. The volume buttons on the phone’s left edge mute sound. <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> switch apps without going home.</p></div>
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
