import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { ReelItem } from '../../game/types';
import { useGame } from '../../game/store';
import { clockLabel, formatCount } from '../../utils/time';
import { reelAudio } from '../../utils/reelAudio';
import { Pic } from './Pic';
import { ReelStage } from './ReelStage';

export function ReelVideo({
  item,
  paused = false,
  className = '',
  showChrome = true,
}: {
  item: ReelItem;
  paused?: boolean;
  className?: string;
  showChrome?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoSrc = item.video;
  const slides = item.slides && item.slides.length > 1 ? item.slides : null;
  const [slideIdx, setSlideIdx] = useState(0);
  const timeMin = useGame((s) => s.timeMin);
  const audible = useGame((s) => s.phase === 'playing' && s.soundOn && !s.locked && !s.displayOff && !s.modal && !s.realityCheck && !s.profileOpen);
  const playing = !paused && audible;
  // The clip on screen owns the soundtrack; swiping, pausing or leaving hands it back.
  useEffect(() => {
    if (!playing) return;
    // A soundtrack must never be able to take the app down with it.
    try { reelAudio.start(item); } catch { reelAudio.stop(); }
    return () => reelAudio.stop();
  }, [playing, item]);
  // The deck keeps neighbours mounted, so only a slot that has been on screen gets the moving camera.
  const [onStage, setOnStage] = useState(!paused);
  useEffect(() => { if (!paused) setOnStage(true); }, [paused]);

  // Tweet overlays carry item-appropriate engagement instead of one hard-coded 12.4K on every card.
  const tweetLikes = Math.max(86, Math.round(item.likes * 0.052));
  const tweetReposts = Math.max(12, Math.round(item.likes * 0.012));
  const tweetReplies = Math.max(7, Math.round(item.likes * 0.004));

  // TikTok/IG photo-mode carousel: auto-advance through the photos while the reel is playing.
  useEffect(() => {
    setSlideIdx(0);
  }, [item.id]);

  useEffect(() => {
    if (!slides || paused) return;
    const per = Math.max(2.4, (item.duration || 13) / slides.length);
    const timer = window.setInterval(() => {
      setSlideIdx((i) => (i + 1) % slides.length);
    }, per * 1000);
    return () => window.clearInterval(timer);
  }, [slides, paused, item.duration, item.id]);

  const tryPlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    const p = v.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }, []);

  // Keep the looping background video in sync with the deck's play/pause state.
  // Off-centre (prev/next) slots are mounted with paused=true and stay paused.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    if (paused) v.pause();
    else tryPlay();
  }, [paused, videoSrc, tryPlay]);

  const onCanPlay = useCallback(() => {
    if (!paused) tryPlay();
  }, [paused, tryPlay]);

  const duration = item.duration || 13;
  const overlays = (item.overlays || []).map((o, i) => ({ ...o, order: i, at: o.at ?? 0 }));
  const hasChip = overlays.some((o) => o.style === 'chip');
  const hasHeadline = overlays.some((o) => o.style === 'headline');
  const hasTicker = overlays.some((o) => o.style === 'ticker');
  const motion = item.motion || 'zoomIn';
  const filter = item.filter || 'none';
  const rootStyle = { '--dur': `${duration}s` } as CSSProperties;

  const timedWrap = (o: (typeof overlays)[number], extraClass: string, inner: ReactNode) => {
    const nextSame = overlays.filter((x) => x.style === o.style && x.at > o.at).sort((a, b) => a.at - b.at)[0];
    const hideAt = nextSame ? nextSame.at : 999;
    const outerStyle = { '--hide': `${(hideAt * duration).toFixed(2)}s` } as CSSProperties;
    const innerStyle = { '--at': `${(o.at * duration).toFixed(2)}s` } as CSSProperties;
    return (
      <div className="ov-outer" style={outerStyle} key={`${o.style}-${o.order}`}>
        <div className={`ov-timed ${extraClass}`} style={innerStyle}>{inner}</div>
      </div>
    );
  };

  return (
    <div className={`reel-shell ${paused ? 'is-paused' : ''} ${className}`} style={rootStyle}>
      <div className={`reel-media-wrap motion-${motion} filter-${filter}`}>
        {item.video ? (
          <video
            ref={videoRef}
            className="reel-media-video"
            src={item.video}
            poster={item.media}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onCanPlay={onCanPlay}
          />
        ) : slides ? (
          <img key={slideIdx} className="reel-media-img reel-anim reel-slide-in" src={slides[slideIdx]} alt="" draggable={false} />
        ) : (
          <>
            <Pic className="reel-media-img reel-anim" src={item.media} />
            {onStage && <ReelStage item={item} src={item.media} paused={paused} />}
          </>
        )}
        <div className="reel-vignette" />
        {filter === 'vhs' && <div className="reel-scanlines" />}
        <div className="reel-grain" />
        {slides && showChrome && (
          <div className="reel-photo-dots" aria-hidden>
            {slides.map((_, i) => <span key={i} className={i === slideIdx ? 'active' : ''} />)}
          </div>
        )}
      </div>
      {showChrome && (
        <div className={`reel-overlays ${hasChip ? 'has-chip' : ''} ${hasHeadline ? 'has-headline' : ''} ${hasTicker ? 'has-ticker' : ''}`}>
          {overlays.map((o) => {
            switch (o.style) {
              case 'chip':
                return timedWrap(o, 'ov-pos-top ov-top-chip', <div className="ov ov-chip"><span>{o.text}</span></div>);
              case 'headline': {
                const len = o.text.length;
                const sizeCls = len > 82 ? 'ov-headline-xl' : len > 54 ? 'ov-headline-long' : '';
                return timedWrap(
                  o, 'ov-pos-top ov-top-headline',
                  <>{o.kicker && <div className="ov-mini-kicker">{o.kicker}</div>}<div className={`ov ov-headline ${sizeCls}`}>{o.text}</div></>,
                );
              }
              case 'quote':
                return timedWrap(
                  o, 'ov-pos-center',
                  <div className="ov ov-quote"><div className="ov-quote-text">{o.text}</div>{o.sub && <div className="ov-quote-sub">{o.sub}</div>}</div>,
                );
              case 'note':
                return timedWrap(
                  o, 'ov-pos-center',
                  <div className="ov ov-note"><div className="ov-note-head"><span>Notes</span><span className="ov-note-done">Done</span></div><div className="ov-note-text">{o.text}</div></div>,
                );
              case 'message':
                return timedWrap(
                  o, 'ov-pos-center',
                  <>{o.sub && <div className="ov-msg-sub">{o.sub}</div>}<div className="ov ov-message"><span>{o.text}</span></div></>,
                );
              case 'tweet':
                return timedWrap(
                  o, 'ov-pos-center',
                  <div className="ov ov-tweet">
                    <div className="ov-tweet-head"><span className="ov-tweet-logo">𝕏</span><span className="ov-tweet-sub">{o.sub || 'Post'}</span></div>
                    <div className="ov-tweet-text">{o.text}</div>
                    <div className="ov-tweet-foot">♡ {formatCount(tweetLikes)} &nbsp; ↻ {formatCount(tweetReposts)} &nbsp; 💬 {formatCount(tweetReplies)}</div>
                  </div>,
                );
              case 'breaking':
                return timedWrap(
                  o, 'ov-pos-breaking',
                  <div className="ov ov-breaking">
                    <div className="ov-breaking-bar"><span className="ov-breaking-tag">BREAKING NEWS</span><span className="ov-breaking-live">● LIVE</span></div>
                    <div className="ov-breaking-text">{o.text}</div>
                    {o.sub && <div className="ov-breaking-sub">{o.sub}</div>}
                    <div className="ov-breaking-source">NEWSWIRE · {clockLabel(timeMin)}</div>
                  </div>,
                );
              case 'lowerThird':
                return timedWrap(
                  o, 'ov-pos-breaking',
                  <div className="ov ov-lower-third"><div className="ov-lower-label">{o.kicker || 'NOW'}</div><div className="ov-lower-text">{o.text}</div>{o.sub && <div className="ov-breaking-sub">{o.sub}</div>}</div>,
                );
              case 'ticker':
                return (
                  <div className="ov-ticker-wrap" key={`ticker-${o.order}`}>
                    <div className="ov-ticker-label">LIVE</div>
                    <div className="ov-ticker-track">
                      <span>{o.text}&nbsp;&nbsp;&nbsp;&nbsp;{o.text}&nbsp;&nbsp;&nbsp;&nbsp;</span>
                      <span aria-hidden>{o.text}&nbsp;&nbsp;&nbsp;&nbsp;{o.text}&nbsp;&nbsp;&nbsp;&nbsp;</span>
                    </div>
                  </div>
                );
              case 'subtitle':
                return timedWrap(o, 'ov-pos-bottom', <div className="ov ov-subtitle">{o.text}</div>);
              case 'caption': {
                const len = o.text.length;
                const sizeCls = len > 96 ? 'ov-caption-sm' : len > 56 ? 'ov-caption-md' : '';
                const posCls = o.position === 'top' ? 'ov-pos-top ov-top-caption' : 'ov-pos-center';
                return timedWrap(o, posCls, <div className={`ov ov-caption ${sizeCls}`}>{o.text}</div>);
              }
              case 'sticker':
                return timedWrap(
                  o,
                  o.position === 'top' ? 'ov-pos-top ov-top-caption' : 'ov-pos-center',
                  <div className="ov ov-sticker"><span>{o.text}</span>{o.sub && <div className="ov-sticker-sub">{o.sub}</div>}</div>,
                );
              case 'redbox':
                return timedWrap(
                  o,
                  o.position === 'top' ? 'ov-pos-top ov-top-caption' : 'ov-pos-center',
                  <div className="ov ov-redbox"><span>{o.text}</span></div>,
                );
              case 'banner':
                return timedWrap(o, 'ov-banner-wrap', <div className="ov ov-banner">{o.text}</div>);
              case 'autocap':
                return timedWrap(
                  o,
                  'ov-autocap-wrap',
                  <div className="ov ov-autocap">{o.sub && <span className="ov-autocap-hl">{o.sub} </span>}{o.text.split(' ').map((w, wi) => <span className="cap-w" key={wi} style={{ animationDelay: `${(o.at * duration + 0.1 + wi * 0.27).toFixed(2)}s` }}>{w} </span>)}</div>,
                );
              case 'poll':
                return timedWrap(
                  o, 'ov-pos-center',
                  <div className="ov ov-poll">
                    <div className="ov-poll-head"><span>POLL</span><em>{o.sub || 'Tap to vote'}</em></div>
                    <div className="ov-poll-q">{o.text}</div>
                    <div className="ov-poll-opts">
                      {(o.options || [{ label: 'Yes', pct: 68 }, { label: 'No', pct: 32 }]).map((op, idx) => (
                        <div className="ov-poll-opt" key={idx}>
                          <span className="ov-poll-fill" style={{ width: `${op.pct}%` }} />
                          <strong>{op.label}</strong>
                          <em>{op.pct}%</em>
                        </div>
                      ))}
                    </div>
                  </div>,
                );
              case 'stat':
                return timedWrap(
                  o, 'ov-pos-center',
                  <div className="ov ov-stat">
                    <div className="ov-stat-num">{o.sub || '87%'}</div>
                    <div className="ov-stat-label">{o.text}</div>
                    {o.kicker && <div className="ov-stat-foot">{o.kicker}</div>}
                  </div>,
                );
              default:
                return timedWrap(o, 'ov-pos-center', <div className="ov ov-meme">{o.text}</div>);
            }
          })}
        </div>
      )}
    </div>
  );
}
