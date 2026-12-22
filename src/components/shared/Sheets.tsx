import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { X, Heart, Send, Mic, Pause, Play, Link2, Repeat2, EyeOff, Flag, Copy, Bookmark, Info, ArrowUp } from 'lucide-react';
import type { CommentFull, ContentItem } from '../../game/types';
import { arrivalFor, threadFor } from '../../game/social/replies';
import { useLive } from '../../game/social/live';
import { unit } from '../../game/content/archive';
import { speak, stopSpeaking } from '../../utils/reelAudio';
import { useGame } from '../../game/store';
import { buildComments, getAuthor } from '../../game/helpers';
import { PEOPLE, personAvatar } from '../../game/content/people';
import { formatCount, formatFullCount } from '../../utils/time';
import { FakeKeyboard } from './FakeKeyboard';
import { VerifiedBadge } from './Icons';
import { useEscapeKey } from './useEscape';
import { copyText, shareLink } from '../../utils/clipboard';
import { sound } from '../../utils/sound';

type SheetVariant = 'tiktok' | 'instagram' | 'facebook';
type SheetTheme = 'dark' | 'light';

function addAtPrefix(text: string, handle: string) {
  const base = text.replace(/^@\S+\s?/, '');
  return `@${handle} ${base}`;
}

function useSheetStatus(theme: SheetTheme) {
  const prevRef = useRef<'white' | 'black'>('white');
  useEffect(() => {
    const store = useGame.getState();
    prevRef.current = store.statusColor;
    store.setStatusColor(theme === 'dark' ? 'white' : 'black');
    return () => {
      useGame.getState().setStatusColor(prevRef.current);
    };
  }, [theme]);
}

/** Comments that came in while a sheet was open stay there when it is reopened the same night. */
const arrived = new Map<string, CommentFull[]>();
const NO_COMMENTS: CommentFull[] = [];

function VoiceBubble({ comment, own }: { comment: CommentFull; own?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const secs = comment.voice || 4;
  const timer = useRef(0);
  const stop = () => { window.clearTimeout(timer.current); setPlaying(false); stopSpeaking(); };
  useEffect(() => () => { window.clearTimeout(timer.current); }, []);
  const toggle = () => {
    if (playing) { stop(); return; }
    setPlaying(true);
    if (!own) speak(comment.text, comment.handle);
    timer.current = window.setTimeout(() => setPlaying(false), secs * 1000);
  };
  return (
    <button type="button" className={`voice-bubble ${playing ? 'playing' : ''}`} style={{ '--secs': `${secs}s` } as CSSProperties} onClick={toggle} aria-label={playing ? 'Pause voice comment' : `Play voice comment, ${secs} seconds`}>
      {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
      <span className="voice-wave" aria-hidden>{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ height: 4 + unit(comment.id + i) * 14 }} />)}</span>
      <span className="voice-secs">0:{String(secs).padStart(2, '0')}</span>
    </button>
  );
}

function CommentRow({ c, item, variant, likes, liked, authorLiked, onLike, onReply, children, small }: {
  c: CommentFull; item: ContentItem; variant: SheetVariant; likes: number; liked: boolean; authorLiked?: boolean; onLike: () => void; onReply: () => void; children?: ReactNode; small?: boolean;
}) {
  return (
    <div className={`comment-row ${small ? 'is-reply' : ''} ${c.id.startsWith('arr-') || c.id.startsWith('ans-') ? 'is-new' : ''}`}>
      <img className="comment-avatar" src={c.avatarUrl} alt="" loading="lazy" />
      <div className="comment-body">
        <div className="comment-name-row">
          <span className="comment-name">{variant === 'facebook' ? c.name : c.handle}</span>
          {c.isYou && <span className="comment-you">You</span>}
          {c.author && <span className="comment-badge">{variant === 'facebook' ? 'Author' : 'Creator'}</span>}
          {c.pinned && <span className="comment-pin">Pinned</span>}
        </div>
        {c.voice ? <VoiceBubble comment={c} own={c.isYou} /> : <div className="comment-text">{c.text}</div>}
        <div className="comment-meta-row">
          <span>{c.time || '1h'}</span>
          <button type="button" className="comment-reply" onClick={onReply}>Reply</button>
        </div>
        {(c.creatorLiked || authorLiked) && (
          <div className="comment-creator-liked">
            <span className="mini-avatar-dot" style={{ backgroundImage: `url(${personAvatar(getAuthor(item))})` }} />
            <Heart size={11} fill="currentColor" /> {variant === 'facebook' ? 'Author' : 'Creator'} liked this
          </div>
        )}
        {children}
      </div>
      <button type="button" className={`comment-like ${liked ? 'liked' : ''}`} onClick={onLike} aria-label={liked ? 'Unlike comment' : 'Like comment'} aria-pressed={liked}>
        <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
        <span>{likes > 0 ? formatCount(likes) : ''}</span>
      </button>
    </div>
  );
}

export function CommentSheet({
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
  useSheetStatus(theme);
  useEscapeKey(onClose);
  const userComments = useGame((s) => s.userComments[item.id]) || NO_COMMENTS;
  const answers = useGame((s) => s.commentReplies);
  const extraLikes = useGame((s) => s.commentLikes);
  const nightId = useGame((s) => s.nightId);
  const authorLiked = useGame((s) => !!s.interactions[item.id]?.liked);
  const addComment = useGame((s) => s.addComment);
  const [text, setText] = useState('');
  const [kbOpen, setKbOpen] = useState(false);
  const [replying, setReplying] = useState<{ handle: string; root: string } | null>(null);
  const [likedComments, setLikedComments] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [recording, setRecording] = useState<number | null>(null);
  const live = useLive(item);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const isFacebook = variant === 'facebook';
  const storeKey = `${nightId}|${item.id}`;
  const [incoming, setIncoming] = useState<CommentFull[]>(() => arrived.get(storeKey) || NO_COMMENTS);
  const mine = userComments.filter((c) => !c.replyTo);

  const base = useMemo(
    () => buildComments(item, [], 18).map((c, i) => (variant === 'tiktok' && i > 0 && !c.voice && /^[\w\s’'“”.,?!—-]{18,90}$/.test(c.text) && unit(`${item.id}v${c.text}`) < 0.14 ? { ...c, voice: Math.min(14, 2 + Math.round(c.text.length / 13)) } : c)),
    [item, variant],
  );
  const comments = [...mine, ...base.filter((c) => c.pinned), ...incoming, ...base.filter((c) => !c.pinned)];
  const count = live.comments + userComments.length + incoming.length;

  // Busy posts keep receiving comments while you read them.
  useEffect(() => {
    const busy = Math.min(1, live.comments / 9000);
    let timer = 0;
    const next = () => {
      timer = window.setTimeout(() => {
        const s = useGame.getState();
        const have = arrived.get(storeKey) || [];
        if (!s.locked && !s.displayOff && s.modal === null && !s.realityCheck && have.length < 9) {
          const c = arrivalFor(item, have.length);
          if (!have.some((x) => x.text === c.text)) {
            const list = [c, ...have];
            arrived.set(storeKey, list);
            setIncoming(list);
          } else arrived.set(storeKey, have);
        }
        next();
      }, 4200 + (1 - busy) * 9000 + Math.random() * 4000);
    };
    if (live.comments > 20) next();
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeKey]);

  useEffect(() => {
    if (recording === null) return;
    const t = window.setInterval(() => setRecording((r) => (r === null ? r : Math.min(15, r + 1))), 1000);
    return () => window.clearInterval(t);
  }, [recording === null]);

  const submit = () => {
    const clean = text.trim();
    if (!clean) return;
    addComment(item.id, clean, replying ? { replyTo: replying.root } : undefined);
    if (replying) setOpen((o) => ({ ...o, [replying.root]: true }));
    else window.setTimeout(() => { if (listRef.current) listRef.current.scrollTop = 0; }, 50);
    setText('');
    setReplying(null);
    setKbOpen(false);
    inputRef.current?.blur();
  };

  const sendVoice = () => {
    if (recording === null) return;
    addComment(item.id, 'Voice comment', { voice: Math.max(1, recording) });
    setRecording(null);
    if (listRef.current) listRef.current.scrollTop = 0;
  };

  const focusInput = (target?: { handle: string; root: string }) => {
    setKbOpen(true);
    if (target) {
      setReplying(target);
      setText((t) => (t.trim() ? addAtPrefix(t, target.handle) : `@${target.handle} `));
    }
    window.setTimeout(() => inputRef.current?.focus(), 30);
  };

  const toggleCommentLike = (id: string) => {
    setLikedComments((m) => ({ ...m, [id]: !m[id] }));
    sound.pop();
  };

  const row = (c: CommentFull, root: string, small = false, children?: ReactNode) => (
    <CommentRow
      key={c.id} c={c} item={item} variant={variant} small={small} liked={!!likedComments[c.id]}
      likes={(c.likes || 0) + (extraLikes[c.id] || 0) + (likedComments[c.id] ? 1 : 0)} authorLiked={c.isYou && authorLiked}
      onLike={() => toggleCommentLike(c.id)} onReply={() => focusInput({ handle: c.handle, root })}
    >{children}</CommentRow>
  );

  const placeholder = replying ? `Reply to @${replying.handle}…` : isFacebook ? 'Write a comment…' : variant === 'instagram' ? 'Add a comment…' : 'Add comment…';

  return (
    <div className={`sheet-layer sheet-${theme}`} data-no-swipe onPointerDown={(e) => e.stopPropagation()}>
      <button
        type="button"
        className="sheet-backdrop"
        aria-label="Close comments"
        onClick={() => {
          if (kbOpen) {
            setKbOpen(false);
            setReplying(null);
          } else onClose();
        }}
      />
      <div className={`sheet comments-sheet variant-${variant} ${kbOpen ? 'kb-open' : ''}`} role="dialog" aria-label="Comments">
        <div className="sheet-handle" />
        <div className="comments-head">
          {variant === 'tiktok' ? (
            <>
              <span className="comments-title">{formatFullCount(count)} comments</span>
              <button type="button" className="sheet-x" onClick={onClose} aria-label="Close"><X size={22} /></button>
            </>
          ) : (
            <>
              <button type="button" className="sheet-x" onClick={onClose} aria-label="Close"><X size={22} /></button>
              <span className="comments-title">{variant === 'instagram' ? 'Comments' : `Comments (${formatCount(count)})`}</span>
              <span className="sheet-x-spacer" />
            </>
          )}
        </div>
        <div className="comments-list" ref={listRef}>
          {comments.length === 0 && <div className="comments-empty"><strong>No comments yet</strong><span>Start the conversation.</span></div>}
          {comments.map((c) => {
            const thread = [...threadFor(c, item), ...userComments.filter((u) => u.replyTo === c.id), ...(answers[c.id] || [])];
            const isOpen = open[c.id] ?? (c.isYou && thread.length > 0);
            const more = Math.max(thread.length, c.isYou ? 0 : c.replies || 0);
            return row(c, c.id, false, thread.length > 0 && (
              <div className="comment-thread">
                {isOpen && thread.map((r) => row(r, c.id, true))}
                <button type="button" className="comment-replies" onClick={() => setOpen((o) => ({ ...o, [c.id]: !isOpen }))}>
                  <i />{isOpen ? 'Hide replies' : `View ${more} ${more === 1 ? 'reply' : 'replies'}`}
                </button>
              </div>
            ));
          })}
        </div>
        {recording !== null ? (
          <div className="comment-input-row voice-rec">
            <button type="button" className="sheet-x" aria-label="Discard recording" onClick={() => setRecording(null)}><X size={20} /></button>
            <div className="voice-rec-pill"><span className="voice-rec-dot" /><span className="voice-wave live" aria-hidden>{Array.from({ length: 30 }, (_, i) => <i key={i} style={{ height: 5 + unit(`rec${i}`) * 15, animationDelay: `${i * 47}ms` }} />)}</span><span className="voice-secs">0:{String(recording).padStart(2, '0')}</span></div>
            <button type="button" className="comment-send ready" aria-label="Post voice comment" onClick={sendVoice}><span className="comment-send-circle"><ArrowUp size={16} strokeWidth={2.8} /></span></button>
          </div>
        ) : (
          <div className="comment-input-row">
            <img className="comment-avatar me" src="assets/avatars/m19.jpg" alt="" />
            <div className={`comment-input-pill ${replying ? 'replying' : ''}`}>
              <input
                ref={inputRef}
                className="comment-input"
                value={text}
                inputMode="none"
                placeholder={placeholder}
                aria-label="Write a comment"
                onFocus={() => setKbOpen(true)}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    submit();
                  }
                  if (e.key === 'Escape') {
                    setKbOpen(false);
                    inputRef.current?.blur();
                  }
                }}
              />
              {!text && variant === 'tiktok' && (
                <button type="button" className="comment-emoji-btn" aria-label="Record a voice comment" onClick={() => { setKbOpen(false); setRecording(0); sound.tap(); }}><Mic size={17} /></button>
              )}
              {!text && variant !== 'tiktok' && (
                <button type="button" className="comment-emoji-btn" aria-label="Add emoji" onPointerDown={(e) => e.preventDefault()} onClick={() => { setText('❤️ '); focusInput(); }}>☺</button>
              )}
            </div>
            <button
              type="button"
              className={`comment-send ${text.trim() ? 'ready' : ''}`}
              aria-label="Post comment"
              disabled={!text.trim()}
              onPointerDown={(e) => e.preventDefault()}
              onClick={submit}
            >
              {isFacebook ? 'Send' : variant === 'instagram' ? 'Post' : <span className="comment-send-circle"><ArrowUp size={16} strokeWidth={2.8} /></span>}
            </button>
          </div>
        )}
        {kbOpen && (
          <FakeKeyboard
            theme={theme}
            value={text}
            onChange={setText}
            onSubmit={submit}
            returnLabel={isFacebook ? 'send' : 'post'}
            suggestions={replying ? ['I', 'Same', 'Facts'] : ['I', 'Love', 'This']}
          />
        )}
      </div>
    </div>
  );
}

const SHARE_FRIENDS: Record<SheetVariant, string[]> = {
  tiktok: ['sofia', 'rae', 'matt', 'maya', 'luke', 'claudia', 'theo'],
  instagram: ['sofia', 'luke', 'claudia', 'maya', 'matt', 'rae', 'theo'],
  facebook: ['ashley', 'brenda', 'linda', 'trevor'],
};

export function ShareSheet({
  item,
  variant,
  theme,
  onClose,
  onWhy,
}: {
  item: ContentItem;
  variant: SheetVariant;
  theme: SheetTheme;
  onClose: () => void;
  onWhy?: () => void;
}) {
  useSheetStatus(theme);
  useEscapeKey(onClose);
  const engage = useGame((s) => s.engage);
  const pushToast = useGame((s) => s.pushToast);
  const inter = useGame((s) => s.interactions[item.id]) || {};
  const [sent, setSent] = useState<string[]>([]);

  const sendTo = (key: string, label: string) => {
    if (sent.includes(key)) return;
    setSent((s) => [...s, key]);
    engage(item.id, 'share');
    const store = useGame.getState();
    store.sendDm(store.startDm(variant === 'facebook' ? 'fb' : variant === 'tiktok' ? 'tt' : 'ig', key), '', item.id);
    pushToast(`Sent to ${label}`, 'send', 'good');
  };

  const copyLink = async () => {
    const ok = await copyText(shareLink(variant, item.id));
    engage(item.id, 'link');
    pushToast(ok ? 'Link copied' : 'Couldn’t copy link', 'link', ok ? 'good' : 'warn');
  };

  const repost = () => {
    const already = !!inter.reposted;
    engage(item.id, 'repost');
    pushToast(already ? 'You already reposted this' : variant === 'facebook' ? 'Shared to your profile' : 'You reposted this', 'repeat', 'good');
  };

  const notInterested = () => {
    const already = !!inter.notInterested;
    engage(item.id, 'notInterested');
    pushToast({ text: 'You’ll see fewer posts like this', aside: 'Fewer. Not none.' }, 'eyeOff');
    onClose();
  };

  const report = () => {
    pushToast('Thanks for letting us know', 'flag');
    onClose();
  };

  const actions = [
    { key: 'repost', label: variant === 'facebook' ? 'Share now' : 'Repost', icon: <Repeat2 size={22} />, onClick: repost, active: !!inter.reposted },
    { key: 'copy', label: 'Copy link', icon: <Link2 size={22} />, onClick: copyLink },
    ...(onWhy ? [{ key: 'why', label: 'Why am I seeing this?', icon: <Info size={22} />, onClick: () => { onClose(); onWhy(); } }] : []),
    { key: 'not', label: 'Not interested', icon: <EyeOff size={22} />, onClick: notInterested },
    ...(variant === 'tiktok' ? [{ key: 'save', label: inter.saved ? 'Favorited' : 'Add to Favorites', icon: <Bookmark size={22} fill={inter.saved ? 'currentColor' : 'none'} />, onClick: () => { engage(item.id, 'save'); pushToast(inter.saved ? 'Removed from Favorites' : 'Added to Favorites', 'bookmark', 'good'); }, active: !!inter.saved }] : []),
    { key: 'report', label: 'Report', icon: <Flag size={22} />, onClick: report },
  ];

  return (
    <div className={`sheet-layer sheet-${theme}`} data-no-swipe onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className="sheet-backdrop" aria-label="Close share sheet" onClick={onClose} />
      <div className={`sheet share-sheet variant-${variant}`} role="dialog" aria-label="Share">
        <div className="sheet-handle" />
        <div className="share-head">
          <span>{variant === 'tiktok' ? 'Send to' : 'Share'}</span>
          <button type="button" className="sheet-x" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="share-friends">
          {SHARE_FRIENDS[variant].map((key) => {
            const p = PEOPLE[key];
            const label = p.name.split(' ')[0];
            const isSent = sent.includes(key);
            return (
              <button type="button" className="share-friend" key={key} onClick={() => sendTo(key, label)}>
                <span className={`share-friend-avatar ${isSent ? 'sent' : ''}`}>
                  <img src={personAvatar(p)} alt="" />
                  {isSent && <span className="share-sent-check">✓</span>}
                </span>
                <span className="share-friend-name">{isSent ? 'Sent' : label}</span>
              </button>
            );
          })}
        </div>
        <div className="share-actions">
          {actions.map((a) => (
            <button type="button" className={`share-action ${a.active ? 'active' : ''}`} key={a.key} onClick={a.onClick}>
              <span className="share-action-icon">{a.icon}</span>
              <span>{a.label}</span>
            </button>
          ))}
        </div>
        <button type="button" className="share-cancel" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

export interface MoreOption {
  key: string;
  label: string;
  sub?: string;
  icon?: ReactNode;
  danger?: boolean;
  onClick: () => void;
}

export function MoreSheet({
  title,
  options,
  theme = 'light',
  variant = 'instagram',
  onClose,
}: {
  title?: string;
  options: MoreOption[];
  theme?: SheetTheme;
  variant?: SheetVariant;
  onClose: () => void;
}) {
  useSheetStatus(theme);
  useEscapeKey(onClose);
  return (
    <div className={`sheet-layer sheet-${theme}`} data-no-swipe onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className="sheet-backdrop" aria-label="Close" onClick={onClose} />
      <div className={`sheet more-sheet variant-${variant}`} role="dialog">
        <div className="sheet-handle" />
        {title && <div className="more-title">{title}</div>}
        <div className="more-list">
          {options.map((o) => (
            <button type="button" key={o.key} className={`more-row ${o.danger ? 'danger' : ''}`} onClick={() => { o.onClick(); onClose(); }}>
              {o.icon && <span className="more-icon">{o.icon}</span>}
              <span className="more-text"><strong>{o.label}</strong>{o.sub && <small>{o.sub}</small>}</span>
            </button>
          ))}
        </div>
        <button type="button" className="share-cancel" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}
