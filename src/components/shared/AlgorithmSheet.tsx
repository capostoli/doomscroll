import { useEffect, useMemo, useRef } from 'react';
import { X, Sparkles, Heart, Clock3, Flame, Shuffle, Megaphone, EyeOff, RotateCcw, Info } from 'lucide-react';
import type { ContentItem } from '../../game/types';
import { useGame } from '../../game/store';
import { computeAlgorithmReasons, getAuthor, authorAvatar, type AlgorithmReason } from '../../game/helpers';
import { useEscapeKey } from './useEscape';
import { sound } from '../../utils/sound';

type SheetVariant = 'tiktok' | 'instagram' | 'facebook';
type SheetTheme = 'dark' | 'light';

const TAG_LABEL: Record<string, string> = {
  truecrime: 'true crime', glowup: 'glow-up', ragebait: 'rage bait', asmr: 'ASMR', fomo: 'FOMO',
  ai: 'AI', meta: 'meta', relatable: 'relatable', storytime: 'storytime', dating: 'dating',
};
const tagLabel = (t: string) => TAG_LABEL[t] || t.charAt(0).toUpperCase() + t.slice(1);

function reasonIcon(kind: AlgorithmReason['kind']) {
  switch (kind) {
    case 'ad': return <Megaphone size={15} />;
    case 'interest': return <Heart size={15} />;
    case 'time': return <Clock3 size={15} />;
    case 'mood': return <Flame size={15} />;
    case 'relief': return <Sparkles size={15} />;
    default: return <Shuffle size={15} />;
  }
}

export function AlgorithmSheet({
  item,
  variant,
  theme,
  onClose,
}: {
  item: ContentItem;
  variant: SheetVariant;
  theme: SheetTheme;
  onClose: () => void;
}) {
  useEscapeKey(onClose);
  const prevRef = useRef<'white' | 'black'>('white');
  useEffect(() => {
    const store = useGame.getState();
    prevRef.current = store.statusColor;
    store.setStatusColor(theme === 'dark' ? 'white' : 'black');
    return () => {
      useGame.getState().setStatusColor(prevRef.current);
    };
  }, [theme]);

  const interests = useGame((s) => s.interests);
  const stats = useGame((s) => s.stats);
  const timeMin = useGame((s) => s.timeMin);
  const viewedIds = useGame((s) => s.viewedIds);
  const engage = useGame((s) => s.engage);
  const alreadyNotInterested = useGame((s) => !!s.interactions[item.id]?.notInterested);
  const resetInterests = useGame((s) => s.resetInterests);
  const pushToast = useGame((s) => s.pushToast);
  const registerAlgorithmOpen = useGame((s) => s.registerAlgorithmOpen);
  const loggedOpen = useRef(false);

  useEffect(() => {
    // Guard so React StrictMode's double effect in dev doesn't double-count.
    if (loggedOpen.current) return;
    loggedOpen.current = true;
    registerAlgorithmOpen();
  }, [registerAlgorithmOpen]);

  const algo = useMemo(
    () => computeAlgorithmReasons(item, { interests, stats, timeMin, viewedIds }),
    [item, interests, stats, timeMin, viewedIds],
  );
  const author = getAuthor(item);
  const isAd = (item.kind === 'reel' && !!item.ad) || (item.kind === 'post' && !!item.sponsored);
  const maxInterest = Math.max(1, ...algo.topInterests.map((t) => t.score));

  return (
    <div className={`sheet-layer sheet-${theme}`} data-no-swipe onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className="sheet-backdrop" aria-label="Close" onClick={onClose} />
      <div className={`sheet why-sheet variant-${variant}`} role="dialog" aria-label="Why you are seeing this">
        <div className="sheet-handle" />
        <div className="why-head">
          <span className="why-head-title">Why you’re seeing this</span>
          <button type="button" className="sheet-x" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="why-scroll">
          <div className="why-item">
            <img src={authorAvatar(item)} alt="" />
            <div className="why-item-body">
              <strong>{author.handle}</strong>
              <span>{isAd ? 'Sponsored · paid placement' : item.kind === 'reel' || variant === 'tiktok' || (item.kind === 'post' && item.suggested) ? 'Suggested for you' : 'In your feed because of your activity'}</span>
              <p>{item.caption.split('\n')[0].slice(0, 110)}</p>
            </div>
          </div>

          <div className="why-section">
            <div className="why-section-title"><span>WHAT THE FEED HAS LEARNED ABOUT YOU TONIGHT</span><em>{viewedIds.length} post{viewedIds.length === 1 ? '' : 's'} seen</em></div>
            {algo.topInterests.length === 0 ? (
              <p className="why-empty">Nothing yet. The feed is still guessing — which is why it’s sampling broadly. Every pause, like, save, comment and follow from here becomes a signal.</p>
            ) : (
              <div className="why-interest-list">
                {algo.topInterests.map((t) => (
                  <div className="why-interest" key={t.tag}>
                    <span className="why-interest-label">{tagLabel(t.tag)}</span>
                    <div className="why-interest-track"><i style={{ width: `${Math.max(8, Math.round((t.score / maxInterest) * 100))}%` }} /></div>
                    <em>+{t.score.toFixed(1)}</em>
                  </div>
                ))}
              </div>
            )}
            <div className="why-tags">
              {item.tags.map((t) => (
                <span key={t} className={algo.matched.find((m) => m.tag === t && m.score > 0) ? 'hot' : ''}>#{t}</span>
              ))}
            </div>
          </div>

          <div className="why-section">
            <div className="why-section-title"><span>WHY THIS ONE SURFACED</span><em>{algo.stageLabel}</em></div>
            <div className="why-reasons">
              {algo.reasons.map((r, i) => (
                <div className={`why-reason why-reason-${r.kind}`} key={i}>
                  <span className="why-reason-icon">{reasonIcon(r.kind)}</span>
                  <div><strong>{r.title}</strong><p>{r.detail}</p></div>
                </div>
              ))}
            </div>
          </div>

          <div className="why-section">
            <div className="why-section-title"><span>YOUR STATE RIGHT NOW</span></div>
            <div className="why-state">
              <div><span>Dread</span><strong style={{ color: '#ff7679' }}>{Math.round(stats.dread)}</strong></div>
              <div><span>Envy</span><strong style={{ color: '#f5ad5c' }}>{Math.round(stats.envy)}</strong></div>
              <div><span>Numbness</span><strong style={{ color: '#b9a8ff' }}>{Math.round(stats.numb)}</strong></div>
              <div><span>Focus</span><strong style={{ color: '#7fdcc4' }}>{Math.round(stats.focus)}</strong></div>
              <div><span>Dopamine</span><strong style={{ color: '#f3d28c' }}>{Math.round(stats.spark)}</strong></div>
            </div>
            <div className="why-note">
              <Info size={14} />
              <p>Ranking systems predict what keeps you watching, liking, sharing and coming back — then show more of whatever does. It isn’t magic, and it isn’t neutral. The more you scroll tonight, the less this list is about what you chose.</p>
            </div>
          </div>

          <div className="why-actions">
            <button
              type="button"
              className="why-btn"
              onClick={() => {
                engage(item.id, 'notInterested');
                pushToast(alreadyNotInterested ? 'Already marked “Not interested.” (For now.)' : 'You’ll see fewer posts like this. (For now.)', 'eyeOff');
                onClose();
              }}
            >
              <EyeOff size={15} /> {alreadyNotInterested ? 'Not interested — already applied' : 'Not interested — show fewer like this'}
            </button>
            <button
              type="button"
              className="why-btn why-btn-ghost"
              onClick={() => {
                resetInterests();
                sound.tap();
                onClose();
              }}
            >
              <RotateCcw size={15} /> Reset suggested content tonight
            </button>
          </div>
          <div className="why-foot">These controls changed the feed for a few minutes. The rest of the night runs on what still holds your attention — and the feed will still be here tomorrow.</div>
        </div>
      </div>
    </div>
  );
}
