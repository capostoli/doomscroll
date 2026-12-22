import { useEffect, useRef, useState } from 'react';
import { X, Heart, Send, MoreHorizontal, MapPin, Music2 } from 'lucide-react';
import { STORIES } from '../../game/content/config';
import { storiesFor } from '../../game/social/tonight';
import { nowElapsed, sinceLabel } from '../../game/social/live';
import { Pic } from './Pic';
import { MoreSheet } from './Sheets';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { useGame } from '../../game/store';
import { useEscapeKey } from './useEscape';
import { sound } from '../../utils/sound';
import type { StorySeed } from '../../game/types';

export function StoryViewer({
  app,
  startIndex,
  slides,
  title,
  onClose,
}: {
  app: 'instagram' | 'facebook' | 'tiktok';
  startIndex: number;
  /** Highlights pass their own slides; otherwise the app's current stories play. */
  slides?: StorySeed[];
  title?: string;
  onClose: () => void;
}) {
  // Frozen when the viewer opens, so a story posted meanwhile cannot shift the one on screen.
  const [stories] = useState<StorySeed[]>(() => slides || (app === 'tiktok' ? [] : storiesFor(app, STORIES[app] as StorySeed[], nowElapsed())));
  const [menu, setMenu] = useState(false);
  const [index, setIndex] = useState(Math.min(startIndex, stories.length - 1));
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [liked, setLiked] = useState(false);
  const [reply, setReply] = useState('');
  const prevColor = useRef<'white' | 'black'>('white');
  const addStoryView = useGame((s) => s.addStoryView);
  const pushToast = useGame((s) => s.pushToast);
  const story = stories[index];
  const p = PEOPLE[story.by];
  const viewedRef = useRef<Set<number>>(new Set());
  useEscapeKey(onClose);

  useEffect(() => {
    const store = useGame.getState();
    prevColor.current = store.statusColor;
    store.setStatusColor('white');
    return () => useGame.getState().setStatusColor(prevColor.current);
  }, []);

  useEffect(() => {
    // Guard against React StrictMode's double effect in dev: one open = one story view.
    if (!viewedRef.current.has(index)) {
      viewedRef.current.add(index);
      addStoryView(story.by);
    }
    setProgress(0);
    setLiked(false);
    setReply('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    if (paused || menu) return;
    const t = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 100;
        return p + 1.35;
      });
    }, 55);
    return () => window.clearInterval(t);
  }, [paused, menu, index]);

  useEffect(() => {
    if (progress < 100) return;
    if (index + 1 < stories.length) {
      setIndex((i) => i + 1);
    } else {
      onClose();
    }
  }, [progress, index, stories.length, onClose]);

  const goNext = () => {
    if (index + 1 < stories.length) { setIndex((i) => i + 1); sound.tap(); }
    else onClose();
  };
  const goPrev = () => {
    if (index > 0) { setIndex((i) => i - 1); sound.tap(); }
    else setProgress(0);
  };

  // Segments along the top belong to one person at a time.
  let first = index;
  while (first > 0 && stories[first - 1].by === story.by) first--;
  let last = index;
  while (last + 1 < stories.length && stories[last + 1].by === story.by) last++;
  const age = story.ageLabel || (story.liveAt !== undefined ? sinceLabel(nowElapsed() - story.liveAt, true) : `${Math.max(1, Math.round(2 + index * 1.5))}h`);

  const sendReply = () => {
    if (!reply.trim()) return;
    const store = useGame.getState();
    store.sendDm(store.startDm(app === 'facebook' ? 'fb' : app === 'tiktok' ? 'tt' : 'ig', story.by), reply);
    setReply('');
    pushToast('Message sent', 'send', 'good');
  };

  return (
    <div className={`story-viewer story-${app}`} data-no-swipe>
      <Pic key={story.id} className="story-media" src={story.media} />
      <div className="story-shade" />
      <div className="story-bars">
        {stories.slice(first, last + 1).map((_, k) => k + first).map((i) => (
          <span key={i}><i style={{ width: i < index ? '100%' : i === index ? `${Math.min(100, progress)}%` : '0%' }} /></span>
        ))}
      </div>
      <div className="story-head">
        <div className="story-user">
          <img src={personAvatar(p)} alt="" />
          <div><strong>{app === 'facebook' ? p.name : p.handle}</strong><span>{title ? `${title} · ` : ''}{age}{app === 'facebook' ? ' · Friends' : ''}</span></div>
        </div>
        <div className="story-head-actions">
          {story.closeFriends && <span className={`story-cf ${app}`}>Close Friends</span>}
          <button type="button" aria-label="Story options" onClick={() => setMenu(true)}><MoreHorizontal size={21} /></button>
          <button type="button" aria-label="Close story" onClick={onClose}><X size={23} /></button>
        </div>
      </div>
      <button type="button" className="story-tap story-tap-left" aria-label="Previous story" onClick={goPrev} onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)} />
      <button type="button" className="story-tap story-tap-right" aria-label="Next story" onClick={goNext} onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)} />
      {story.overlay && (
        <div className="story-overlay">{story.overlay}</div>
      )}
      {story.location && <div className="story-location"><MapPin size={13} /> {story.location}</div>}
      <div className="story-bottom">
        {app !== 'facebook' ? (
          <>
            <div className="story-caption">{story.caption}</div>
            <div className="story-reply-row">
              <div className="story-reply-pill">
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onFocus={() => setPaused(true)}
                  onBlur={() => setPaused(false)}
                  onKeyDown={(e) => { if (e.key === 'Enter') sendReply(); if (e.key === 'Escape') (e.target as HTMLInputElement).blur(); }}
                  placeholder={`Reply to ${p.handle}…`}
                  aria-label="Reply to story"
                />
              </div>
              {reply.trim() ? (
                <button type="button" className="story-send-btn" aria-label="Send reply" onClick={sendReply}><Send size={17} /></button>
              ) : (
                <>
                  <button type="button" className={`story-icon-btn ${liked ? 'liked' : ''}`} aria-label={liked ? 'Unlike story' : 'Like story'} onClick={() => { setLiked((l) => !l); sound.like(); }}><Heart size={21} fill={liked ? 'currentColor' : 'none'} /></button>
                  <button type="button" className="story-icon-btn" aria-label="Share story to your story" onClick={() => pushToast('Added to your story', 'send')}><Send size={21} /></button>
                </>
              )}
            </div>
            {story.music && <div className="story-music"><Music2 size={12} /> {story.music}</div>}
          </>
        ) : (
          <>
            <div className="story-caption fb-story-caption">{story.caption}</div>
            <div className="story-reply-row">
              <div className="story-reply-pill fb-reply-pill">
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onFocus={() => setPaused(true)}
                  onBlur={() => setPaused(false)}
                  onKeyDown={(e) => { if (e.key === 'Enter') sendReply(); if (e.key === 'Escape') (e.target as HTMLInputElement).blur(); }}
                  placeholder={`Reply to ${p.name}…`}
                  aria-label="Reply to story"
                />
              </div>
              <button type="button" className="story-send-btn" aria-label={reply.trim() ? 'Send reply' : 'React to story'} onClick={() => { if (reply.trim()) sendReply(); else { setLiked(true); sound.like(); } }}><Heart size={18} fill={liked ? '#ff3040' : 'none'} color={liked ? '#ff3040' : 'currentColor'} /></button>
            </div>
          </>
        )}
      </div>
      {menu && (
        <MoreSheet
          theme="dark" variant={app} onClose={() => setMenu(false)}
          options={[
            { key: 'mute', label: `Mute ${app === 'facebook' ? p.name : p.handle}`, onClick: () => { pushToast('Muted'); onClose(); } },
            { key: 'link', label: 'Copy link', onClick: () => pushToast('Link copied', 'link', 'good') },
            { key: 'report', label: 'Report', danger: true, onClick: () => pushToast('Thanks for letting us know', 'flag') },
          ]}
        />
      )}
    </div>
  );
}
