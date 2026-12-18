import { useMemo, useState } from 'react';
import {
  Moon, Sun, Sunrise, Clock3, Heart, Repeat2, BookOpen, Settings2, Copy, Check, RotateCcw, ArrowRight, Smartphone, MessageCircle,
  AlarmClock, BedDouble, Eye, Flame,
} from 'lucide-react';
import { useGame } from '../../game/store';
import { computeEndingInsights, computeVerdict, endingLabel } from '../../game/helpers';
import { getItemById } from '../../game/content/config';
import { WIND_DOWN_TIPS, getSource } from '../../game/content/research';
import { computeNightCost } from '../../game/content/danger';
import { clockLabel, formatDuration, START_MIN, END_MIN } from '../../utils/time';

export function EndingScreen() {
  const phase = useGame((s) => s.phase);
  const ending = useGame((s) => s.ending);
  const restartToTitle = useGame((s) => s.restartToTitle);
  const beginNight = useGame((s) => s.beginNight);
  const setModal = useGame((s) => s.setModal);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => {
    if (!ending) return null;
    const verdict = computeVerdict(ending);
    const insights = computeEndingInsights(ending);
    const items = ending.viewedIds.map((id) => getItemById(id)).filter(Boolean) as NonNullable<ReturnType<typeof getItemById>>[];
    const n = Math.max(1, items.length);
    const count = (keys: string[]) => items.filter((i) => i.tags.some((t) => keys.includes(t))).length;
    const dread = count(['dread', 'world', 'outrage', 'anxiety', 'conspiracy', 'truecrime', 'health', 'news']);
    const envy = count(['envy', 'luxury', 'travel', 'relationship', 'glowup', 'home', 'fashion']);
    const comfort = count(['cute', 'comfort', 'food', 'asmr']);
    const meta = count(['meta', 'inspiration', 'nostalgia', 'storytime', 'relatable', 'ragebait', 'ai', 'dating']);
    const total = Math.max(1, dread + envy + comfort + meta);
    const mix = [
      { key: 'dread', label: 'Dread-coded', pct: Math.round((dread / total) * 100), color: '#ff7679', note: 'News, outrage, health scares, threat' },
      { key: 'envy', label: 'Comparison fuel', pct: Math.round((envy / total) * 100), color: '#f5ad5c', note: 'Travel, homes, glow-ups, other people’s wins' },
      { key: 'comfort', label: 'Comfort content', pct: Math.round((comfort / total) * 100), color: '#7fdcc4', note: 'Pets, recipes, soft reminders, ASMR' },
      { key: 'meta', label: 'Relatable / meta', pct: Math.round((meta / total) * 100), color: '#b9a8ff', note: '“Literally me”, storytime, mirror posts' },
    ];
    const topTag = Object.entries(ending.interests).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    const tipKeysByDominant: Record<string, number[]> = {
      dread: [0, 2, 6, 6], envy: [2, 3, 1, 5], numb: [1, 4, 5, 7], focus: [4, 5, 0, 1], balanced: [0, 4, 3, 5],
    };
    const keys = tipKeysByDominant[verdict.dominant] || tipKeysByDominant.balanced;
    const tips = Array.from(new Set(keys)).map((i) => WIND_DOWN_TIPS[i]);
    const sourceIds =
      verdict.dominant === 'dread'
        ? ['american-brain-foundation', 'frontiers-meta-2026', 'infinite-scrolling']
        : verdict.dominant === 'envy'
          ? ['sharma-2022', 'doomscrolling-scale-2022', 'guardian-2022']
          : verdict.dominant === 'numb'
            ? ['frontiers-sleep-2025', 'aasm-2026', 'guardian-2022']
            : ['wikipedia-doomscrolling', 'aasm-2026', 'guardian-2022'];
    const sources = sourceIds.map(getSource);
    const cost = computeNightCost(ending);
    const elapsed = ending.timeMin - START_MIN;
    const morningTitle = ending.reason === 'alarm'
      ? 'Your alarm goes off while the phone is still in your hand.'
      : elapsed < 60
        ? 'You wake up before the alarm. The morning belongs to you.'
        : elapsed < 200
          ? 'You wake up tired — but you did sleep.'
          : 'You wake up at 11:40 AM. The 9:00 AM shift started without you.';
    const morningBody = ending.reason === 'alarm'
      ? 'You have not slept. In three hours you are supposed to be at work. The last thing you remember is a video you didn’t even like.'
      : elapsed < 60
        ? 'You remember almost nothing you scrolled, and that’s fine — none of it was yours to carry.'
        : elapsed < 200
          ? 'The posts blurred together by the end. The things you actually wanted to remember — the idea, the person, the rest — were never in the feed.'
          : 'You texted back the people who matter, or you meant to. The feed will still be here tonight. The morning was only here once.';
    return { verdict, insights, mix, tips, sources, morningTitle, morningBody, topTag, cost };
  }, [ending]);

  if (phase !== 'ending' || !ending || !analysis) return null;
  const { verdict, insights, mix, tips, sources, morningTitle, morningBody, topTag, cost } = analysis;
  const elapsed = ending.timeMin - START_MIN;
  const c = ending.counters;
  const replyNames: Record<string, string> = { mom: 'Mom', alex: 'Alex', work: 'Daniel (Work)' };
  const replies = ending.repliedTo.filter((r) => r !== 'work');
  const totalActions = c.likes + c.comments + c.saves + c.shares + c.reposts + c.follows + c.storyViews;

  const copyRecap = () => {
    const text = `DOOMSCROLL — ${verdict.title}\n${ending.reason === 'alarm' ? 'The 6:00 AM alarm ended it' : `Put the phone down at ${endingLabel(ending.timeMin)}`} · ${formatDuration(elapsed)} lost · ${ending.viewedIds.length} post${ending.viewedIds.length === 1 ? '' : 's'} seen · Doom index ${cost.doomIndex} (${cost.doomLabel})\nDread ${Math.round(ending.stats.dread)} / Envy ${Math.round(ending.stats.envy)} / Numbness ${Math.round(ending.stats.numb)} / Focus ${Math.round(ending.stats.focus)}\nTonight’s sleep if you close your eyes now: ${ending.reason === 'alarm' ? 'none' : cost.sleepLeftLabel}.\nPlay the night yourself: https://capostoli.github.io/doomscroll/`;
    try {
      void navigator.clipboard?.writeText(text);
    } catch {
      /* ignore */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className={`ending-screen verdict-${verdict.dominant}`} role="dialog" aria-label="Night recap">
      <div className="ending-sky" aria-hidden>
        <div className="ending-sun" />
        <div className="ending-haze" />
        <div className="ending-grain" />
      </div>
      <div className="ending-scroll">
        <header className="ending-top">
          <div className="ending-brand"><span className="live-dot" /> DOOMSCROLL <i /> NIGHT RECAP</div>
          <div className="ending-top-meta">
            <span><Clock3 size={13} /> {ending.reason === 'alarm' ? 'The alarm ended it' : 'You ended it'} at <b>{endingLabel(ending.timeMin)}</b></span>
            <button type="button" className="ending-top-copy" onClick={copyRecap}>{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Recap copied' : 'Copy recap'}</button>
          </div>
        </header>

        <section className="ending-hero">
          <div className="ending-hero-left">
            <div className="ending-kicker">{verdict.kicker}</div>
            <h1 className="ending-title" style={{ color: verdict.tone }}>{verdict.title}</h1>
            <p className="ending-quote">“{verdict.quote}”</p>
            <div className="ending-hero-chips">
              <span><Clock3 size={14} /> <b>{formatDuration(elapsed)}</b> of the night gone</span>
              <span><Eye size={14} /> <b>{ending.viewedIds.length}</b> post{ending.viewedIds.length === 1 ? '' : 's'} seen</span>
              <span><Repeat2 size={14} /> <b>{ending.switches}</b> app switch{ending.switches === 1 ? '' : 'es'}</span>
              <span><Heart size={14} /> <b>{totalActions}</b> tap{totalActions === 1 ? '' : 's'}</span>
              <span style={{ color: cost.doomColor }}><Flame size={14} /> Doom index <b>{cost.doomIndex}</b> · {cost.doomLabel}</span>
            </div>
          </div>
          <div className="ending-hero-right">
            <div className="ending-gauges">
              <div className="ending-gauge"><span>Dread</span><strong style={{ color: '#ff7679' }}>{Math.round(ending.stats.dread)}</strong><em>peak {Math.round(ending.peakDread)}</em></div>
              <div className="ending-gauge"><span>Envy</span><strong style={{ color: '#f5ad5c' }}>{Math.round(ending.stats.envy)}</strong><em>peak {Math.round(ending.peakEnvy)}</em></div>
              <div className="ending-gauge"><span>Numbness</span><strong style={{ color: '#b9a8ff' }}>{Math.round(ending.stats.numb)}</strong><em>peak {Math.round(ending.peakNumb)}</em></div>
              <div className="ending-gauge"><span>Focus</span><strong style={{ color: '#7fdcc4' }}>{Math.round(ending.stats.focus)}</strong><em>started at 92</em></div>
            </div>
            <div className="ending-mix">
              <div className="ending-mix-head"><span>WHAT YOUR FEED FED YOU</span><em>{ending.viewedIds.length} post{ending.viewedIds.length === 1 ? '' : 's'}</em></div>
              <div className="ending-mix-bar">
                {mix.map((m) => <i key={m.key} style={{ width: `${m.pct}%`, background: m.color }} title={`${m.label}: ${m.pct}%`} />)}
              </div>
              <div className="ending-mix-legend">
                {mix.map((m) => <div key={m.key}><span style={{ background: m.color }} /><strong>{m.pct}%</strong><em>{m.label}</em><small>{m.note}</small></div>)}
              </div>
            </div>
          </div>
        </section>

        <section className="ending-cost" aria-label="What tonight cost you">
          <div className="ending-cost-head">
            <div>
              <div className="ending-col-head">
                <span className="ending-col-num">00</span>
                <div>
                  <h2>What tonight cost you</h2>
                  <p>The feed kept its minutes. Here is the invoice it doesn’t show you.</p>
                </div>
              </div>
              <div className="ending-cost-trade"><Clock3 size={14} /><span>{formatDuration(elapsed)} of attention could have been {cost.trade}</span></div>
              <div className="ending-cost-sleep"><BedDouble size={14} /><span>{cost.sleepNote}</span></div>
            </div>
            <div className="ending-cost-doom" style={{ borderColor: `${cost.doomColor}55`, background: `${cost.doomColor}14` }}>
              <div className="ending-cost-doom-ring" style={{ color: cost.doomColor }}>
                <strong>{cost.doomIndex}</strong><span>/ 100</span>
              </div>
              <div><em>DOOM INDEX</em><strong style={{ color: cost.doomColor }}>{cost.doomLabel}</strong><span>Built from time lost, sleep spent and the mood of what you scrolled.</span></div>
            </div>
          </div>
          <div className="ending-cost-rows">
            {cost.rows.map((r) => (
              <div className={`ending-cost-row tone-${r.tone}`} key={r.key}>
                <div className="ending-cost-row-top"><span>{r.label}</span><strong>{r.value}</strong></div>
                <p>{r.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="ending-columns">
          <div className="ending-col ending-col-insights">
            <div className="ending-col-head"><span className="ending-col-num">01</span><div><h2>What the algorithm noticed</h2><p>Engagement isn’t neutral. Every pause, tap and reply was a signal.</p></div></div>
            <ul className="insight-list">
              {insights.map((line, i) => <li key={i}><span>{String(i + 1).padStart(2, '0')}</span><p>{line}</p></li>)}
              {topTag && <li><span>{String(insights.length + 1).padStart(2, '0')}</span><p>Your strongest engagement signal tonight was <b>“{topTag}.”</b> Expect more of it next time you open the app — that’s not a prediction, it’s just how the ranking works.</p></li>}
            </ul>
            <div className="ending-replies">
              <MessageCircle size={15} />
              {replies.length > 0
                ? <span>You still texted <b>{replies.map((r) => replyNames[r] || r).join(' and ')}</b> back tonight. The phone didn’t have all of you.</span>
                : <span>The people who texted you tonight — Mom, Alex, Daniel — are still on the other side of the lock screen. A reply takes ten seconds.</span>}
            </div>
          </div>

          <div className="ending-col ending-col-tips">
            <div className="ending-col-head"><span className="ending-col-num">02</span><div><h2>Leave the loop where it is</h2><p>Small, boring changes beat willpower. Pick one for tomorrow night.</p></div></div>
            <div className="ending-tips">
              {tips.map((t, i) => (
                <div className="ending-tip" key={t.title}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <div><strong>{t.title}</strong><p>{t.body}</p></div>
                </div>
              ))}
            </div>
            <div className="ending-research-links">
              <div className="ending-research-title"><BookOpen size={14} /> The research behind tonight</div>
              {sources.map((s) => (
                <a key={s.title} href={s.url} target="_blank" rel="noreferrer">
                  <span>{s.title}</span><em>{s.publisher} · {s.year}</em>
                </a>
              ))}
              <button type="button" className="ending-more-research" onClick={() => setModal('research')}>Read the danger, all the sources &amp; the full explainer <ArrowRight size={13} /></button>
            </div>
          </div>

          <div className="ending-col ending-col-morning">
            <div className="ending-col-head"><span className="ending-col-num">03</span><div><h2>The morning after</h2><p>{ending.reason === 'alarm' ? '6:00 AM, still holding the phone.' : `${clockLabel(ending.timeMin)}, phone face-down.`}</p></div></div>
            <div className="morning-card">
              <div className="morning-visual">
                <div className="morning-sun" />
                <Sunrise size={34} />
                <span>{ending.reason === 'alarm' ? 'ALARM · 6:00 AM' : 'REALITY · RESUMED'}</span>
              </div>
              <h3>{morningTitle}</h3>
              <p>{morningBody}</p>
              <div className="morning-forecast"><strong>Tomorrow’s forecast</strong><span>{cost.morningForecast}</span></div>
              <div className="morning-facts">
                <div><Moon size={14} /><span>Sleep before your 6:00 AM alarm</span><strong>{formatDuration(Math.max(0, END_MIN - ending.timeMin))} {Math.max(0, END_MIN - ending.timeMin) > 0 ? 'still possible' : 'left'}</strong></div>
                <div><AlarmClock size={14} /><span>Your 9:00 AM shift</span><strong>starts in {formatDuration(Math.max(0, 33 * 60 - ending.timeMin))}</strong></div>
                <div><Smartphone size={14} /><span>Phone battery</span><strong>{Math.max(2, Math.round(55 - elapsed * 0.139))}%</strong></div>
              </div>
            </div>
            <button type="button" className="ending-putdown-btn" onClick={() => { restartToTitle(); beginNight('home'); }}>
              <BedDouble size={18} /><span><strong>Actually put it down</strong><em>Start a fresh night with a clean slate</em></span><ArrowRight size={17} />
            </button>
            <p className="ending-putdown-note">Or don’t. It’s your night. That’s the whole point.</p>
          </div>
        </section>

        <footer className="ending-foot">
          <div className="ending-foot-brand">
            <span>DOOMSCROLL</span><em>A game about losing time.</em>
          </div>
          <div className="ending-foot-actions">
            <button type="button" className="ending-btn ending-btn-ghost" onClick={() => { restartToTitle(); setModal('customize'); }}><Settings2 size={15} /> Change hand &amp; phone</button>
            <button type="button" className="ending-btn ending-btn-ghost" onClick={() => { restartToTitle(); }}><RotateCcw size={15} /> Back to title</button>
            <button type="button" className="ending-btn ending-btn-ghost" onClick={() => setModal('research')}><BookOpen size={15} /> Research &amp; sources</button>
            <button type="button" className="ending-btn ending-btn-primary" onClick={() => { restartToTitle(); beginNight('home'); }}><Sun size={15} /> Start another night</button>
          </div>
        </footer>
        <div className="ending-disclaimer">Satirical simulation. All feeds, accounts, posts, comments and news items are fictional. Not affiliated with TikTok, ByteDance, Instagram, Facebook or Meta. Research citations are provided for education; this is not clinical advice.</div>
      </div>
    </div>
  );
}
