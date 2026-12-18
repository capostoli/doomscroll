import { useEffect, useRef, useState } from 'react';
import { X, Heart, Send, MoreHorizontal, MapPin, Music2, ChevronLeft, ChevronRight } from 'lucide-react';
import { STORIES } from '../../game/content/config';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { useGame } from '../../game/store';
import { useEscapeKey } from './useEscape';
import { sound } from '../../utils/sound';
import type { StorySeed } from '../../game/types';

export function StoryViewer({
  app,
  startIndex,
  onClose,
}: {
  app: 'instagram' | 'facebook';
  startIndex: number;
  onClose: () => void;
}) {
  const stories = STORIES[app] as StorySeed[];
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
    if (paused) return;
    const t = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 100;
        return p + 1.35;
      });
    }, 55);
    return () => window.clearInterval(t);
  }, [paused, index]);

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

  const sendReply = () => {
    if (!reply.trim()) return;
    setReply('');
    sound.messageOut();
    pushToast(`Replied to ${p.name.split(' ')[0]}’s story`, 'send', 'good');
  };

  return (
    <div className={`story-viewer story-${app}`} data-no-swipe>
      <img className="story-media" src={story.media} alt="" draggable={false} />
      <div className="story-shade" />
      <div className="story-bars">
        {stories.map((_, i) => (
          <span key={i}><i style={{ width: i < index ? '100%' : i === index ? `${Math.min(100, progress)}%` : '0%' }} /></span>
        ))}
      </div>
      <div className="story-head">
        <div className="story-user">
          <img src={personAvatar(p)} alt="" />
          <div><strong>{app === 'instagram' ? p.handle : p.name}</strong><span>{app === 'instagram' ? `${Math.max(1, Math.round(2 + index * 2))}h` : `${Math.max(1, index + 2)}h · Friends`}</span></div>
        </div>
        <div className="story-head-actions">
          <button type="button" aria-label="Story options" onClick={() => pushToast('Story options: Mute, Why am I seeing this?, Report — all closed for the night.', 'more')}><MoreHorizontal size={21} /></button>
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
        {app === 'instagram' ? (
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
                  <button type="button" className="story-icon-btn" aria-label="Share story to your story" onClick={() => pushToast('Shared to your story. Bold.', 'send')}><Send size={21} /></button>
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
              <button type="button" className="story-send-btn" aria-label={reply.trim() ? 'Send reply' : 'React to story'} onClick={() => (reply.trim() ? sendReply() : pushToast('Reacted ❤️ to the story', 'heart'))}><Heart size={18} /></button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
