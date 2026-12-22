import { useEffect, useMemo, useRef } from 'react';
import { X, Sparkles, Heart, Clock3, Megaphone, EyeOff, RotateCcw } from 'lucide-react';
import type { ContentItem } from '../../game/types';
import { useGame } from '../../game/store';
import { computeAlgorithmReasons, getAuthor, authorAvatar } from '../../game/helpers';
import { useEscapeKey } from './useEscape';
import { sound } from '../../utils/sound';

type SheetVariant = 'tiktok' | 'instagram' | 'facebook';
type SheetTheme = 'dark' | 'light';

const TAG_LABEL: Record<string, string> = {
  truecrime: 'true crime', glowup: 'glow-up', ragebait: 'rage bait', asmr: 'ASMR', fomo: 'FOMO',
  ai: 'AI', meta: 'meta', relatable: 'relatable', storytime: 'storytime', dating: 'dating',
};
const tagLabel = (t: string) => TAG_LABEL[t] || t.charAt(0).toUpperCase() + t.slice(1);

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


  const algo = useMemo(
    () => computeAlgorithmReasons(item, { interests, stats, timeMin, viewedIds }),
    [item, interests, stats, timeMin, viewedIds],
  );
  useEffect(() => {
    // Guard so React StrictMode's double effect in dev doesn't double-count.
    if (loggedOpen.current) return;
    loggedOpen.current = true;
    registerAlgorithmOpen();
    const deep = algo.reasons.find((r) => r.kind === 'mood' || r.kind === 'relief') || algo.reasons.find((r) => r.kind === 'interest' || r.kind === 'ad') || algo.reasons.find((r) => r.kind === 'time');
    if (deep) useGame.getState().think(deep.title);
  }, [registerAlgorithmOpen, algo]);
  const author = getAuthor(item);
  const isAd = (item.kind === 'reel' && !!item.ad) || (item.kind === 'post' && !!item.sponsored);
  const known = algo.matched.filter((m) => m.score > 0).slice(0, 2).map((m) => tagLabel(m.tag));
  const plain = [
    isAd ? { icon: <Megaphone size={15} />, text: `${author.name} wants to reach people who may be interested in ${tagLabel(item.tags[0])}` } : null,
    known.length ? { icon: <Heart size={15} />, text: `You’ve interacted with posts about ${known.join(' and ')}` } : null,
    { icon: <Clock3 size={15} />, text: 'It’s popular with people active at this time' },
    { icon: <Sparkles size={15} />, text: known.length ? 'You spent time on similar posts' : 'It’s similar to posts from accounts you might like' },
  ].filter((r) => r !== null);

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
            <div className="why-reasons">
              {plain.map((r) => (
                <div className="why-reason" key={r.text}><span className="why-reason-icon">{r.icon}</span><div><strong>{r.text}</strong></div></div>
              ))}
            </div>
          </div>
          <div className="why-section">
            <div className="why-section-title"><span>Topics on this post</span></div>
            <div className="why-tags">{item.tags.map((t) => <span key={t} className={algo.matched.some((m) => m.tag === t && m.score > 0) ? 'hot' : ''}>{tagLabel(t)}</span>)}</div>
          </div>
          <div className="why-actions">
            <button
              type="button"
              className="why-btn"
              onClick={() => {
                engage(item.id, 'notInterested');
                pushToast('You’ll see fewer posts like this', 'eyeOff');
                onClose();
              }}
            >
              <EyeOff size={15} /> {alreadyNotInterested ? 'Marked not interested' : 'Not interested'}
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
              <RotateCcw size={15} /> Reset suggested content
            </button>
          </div>
          <div className="why-foot">You can change what you see at any time in Settings.</div>
        </div>
      </div>
    </div>
  );
}
