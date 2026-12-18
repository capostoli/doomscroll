import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Moon, Wind } from 'lucide-react';
import { useGame } from '../../game/store';
import { getMilestone, computeDoomIndex, doomBand, computeBodyReadout, computeFeedMix } from '../../game/content/danger';
import { getItemById } from '../../game/content/config';
import type { ContentItem } from '../../game/types';
import { formatDuration, START_MIN, END_MIN } from '../../utils/time';

export function RealityCheck() {
  const rc = useGame((s) => s.realityCheck);
  const phase = useGame((s) => s.phase);
  const timeMin = useGame((s) => s.timeMin);
  const stats = useGame((s) => s.stats);
  const viewedIds = useGame((s) => s.viewedIds);
  const resolveRealityCheck = useGame((s) => s.resolveRealityCheck);
  const markBreath = useGame((s) => s.markBreath);
  const [breathing, setBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'in' | 'hold' | 'out' | 'done'>('in');
  const breathMarked = useRef(false);

  useEffect(() => {
    setBreathing(false);
    setBreathPhase('in');
    breathMarked.current = false;
  }, [rc]);

  useEffect(() => {
    if (!breathing) return;
    setBreathPhase('in');
    const t1 = window.setTimeout(() => setBreathPhase('hold'), 4000);
    const t2 = window.setTimeout(() => setBreathPhase('out'), 8000);
    const t3 = window.setTimeout(() => setBreathPhase('done'), 12000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [breathing]);

  const milestone = rc ? getMilestone(rc) : undefined;
  const elapsed = Math.max(0, timeMin - START_MIN);
  const items = useMemo(() => viewedIds.map((id) => getItemById(id)).filter(Boolean) as ContentItem[], [viewedIds]);
  const mix = useMemo(() => computeFeedMix(items), [items]);
  const topMix = [...mix].sort((a, b) => b.pct - a.pct)[0];
  const doom = computeDoomIndex(stats, timeMin);
  const band = doomBand(doom);
  const readouts = computeBodyReadout(stats, timeMin);
  const leftMin = Math.max(0, END_MIN - timeMin);
  const leftLabel = leftMin <= 0 ? 'None' : formatDuration(leftMin);

  if (phase !== 'playing' || !rc || !milestone) return null;

  const finishBreath = () => {
    if (!breathMarked.current) {
      breathMarked.current = true;
      markBreath();
    }
    resolveRealityCheck('continue', { breathed: true });
  };

  const breathCopy: Record<typeof breathPhase, string> = {
    in: 'Breathe in…',
    hold: 'Hold…',
    out: 'Breathe out…',
    done: 'That’s it. You’re still here.',
  };

  return (
    <div className="reality-layer" role="dialog" aria-modal="true" aria-label="Reality check">
      <div className="reality-scrim" />
      <div className="reality-card">
        <div className="reality-left">
          <div className="reality-kicker"><span className="live-dot" /> {milestone.kicker}</div>
          {!breathing ? (
            <>
              <h2>{milestone.title}</h2>
              <p className="reality-lede">{milestone.lede}</p>
              <div className="reality-callout">
                <strong>What the research says</strong>
                <p>{milestone.fact}</p>
                <em>{milestone.source}</em>
              </div>
              <div className="reality-actions">
                <button type="button" className="reality-btn reality-btn-primary" onClick={() => setBreathing(true)}>
                  <Wind size={17} /> Take a 12-second breath
                </button>
                <button type="button" className="reality-btn" onClick={() => resolveRealityCheck('putdown')}>
                  <Moon size={16} /> End the night — put the phone down
                </button>
                <button type="button" className="reality-btn reality-btn-ghost" onClick={() => resolveRealityCheck('continue')}>
                  Keep scrolling anyway <ArrowRight size={15} />
                </button>
              </div>
              <div className="reality-foot">Most people tap “keep scrolling.” The feed is counting on it. You could also just close your eyes. The phone will still be here tomorrow.</div>
            </>
          ) : (
            <div className="reality-breath">
              <h2>Just twelve seconds of your own attention.</h2>
              <div className={`breath-orb breath-${breathPhase}`}>
                <span>{breathCopy[breathPhase]}</span>
              </div>
              <p className="breath-sub">In for 4 · hold for 4 · out for 4. This is the “all clear” your feed never gives you.</p>
              <div className="reality-actions">
                <button type="button" className="reality-btn reality-btn-primary" onClick={finishBreath}>
                  {breathPhase === 'done' ? 'Back to the night — I’m still here' : 'Done — I’m still here'}
                </button>
                <button type="button" className="reality-btn" onClick={() => resolveRealityCheck('putdown')}>
                  <Moon size={16} /> Actually, end the night
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="reality-right">
          <div className="reality-doom">
            <div className="reality-doom-top">
              <span>DOOM INDEX</span>
              <strong style={{ color: band.color }}>{doom}</strong>
            </div>
            <div className="reality-doom-track"><i style={{ width: `${Math.max(4, doom)}%`, background: band.color }} /></div>
            <em style={{ color: band.color }}>{band.label} — {band.note}</em>
          </div>
          <div className="reality-tally">
            <div><span>Time lost</span><strong>{formatDuration(elapsed)}</strong></div>
            <div><span>Sleep left</span><strong>{leftLabel}</strong></div>
            <div><span>Posts seen</span><strong>{viewedIds.length}</strong></div>
            <div><span>Feed mix</span><strong>{viewedIds.length > 0 && topMix ? `${topMix.pct}% ${topMix.label.toLowerCase()}` : 'Still loading'}</strong></div>
          </div>
          <div className="reality-readouts">
            {readouts.map((r) => (
              <div className={`reality-readout tone-${r.tone}`} key={r.key}>
                <div className="reality-readout-head"><strong>{r.label}</strong><span>{r.value}</span></div>
                <em>{r.detail}</em>
              </div>
            ))}
          </div>
          <div className="reality-now">You’re {formatDuration(elapsed)} into tonight. The average adult needs at least 7 hours of sleep. The alarm is set for 6:00 AM.</div>
        </div>
      </div>
    </div>
  );
}
