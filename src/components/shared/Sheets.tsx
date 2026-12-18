import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { X, Heart, Send, Link2, Repeat2, EyeOff, Flag, Copy, Bookmark, UserPlus, Volume2, Share, Info, ArrowUp } from 'lucide-react';
import type { ContentItem } from '../../game/types';
import { useGame } from '../../game/store';
import { buildComments, getAuthor, totalComments } from '../../game/helpers';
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
  const userComments = useGame((s) => s.userComments[item.id]) || [];
  const addComment = useGame((s) => s.addComment);
  const pushToast = useGame((s) => s.pushToast);
  const likedMap = useGame((s) => s.interactions);
  const [text, setText] = useState('');
  const [kbOpen, setKbOpen] = useState(false);
  const [replying, setReplying] = useState<string | null>(null);
  const [likedComments, setLikedComments] = useState<Record<string, boolean>>({});
  const [authorLiked, setAuthorLiked] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const isFacebook = variant === 'facebook';
  const count = totalComments(item, useGame.getState().userComments);

  const comments = useMemo(
    () => buildComments(item, userComments),
    [item, userComments],
  );

  useEffect(() => {
    if (authorLiked) return;
    if (likedMap[item.id]?.liked) setAuthorLiked(true);
  }, [likedMap, item.id, authorLiked]);

  const submit = () => {
    const clean = text.trim();
    if (!clean) return;
    addComment(item.id, clean);
    setText('');
    setReplying(null);
    pushToast('Comment posted', 'check', 'good');
    window.setTimeout(() => {
      if (listRef.current) listRef.current.scrollTop = 0;
    }, 50);
  };

  const focusInput = (handle?: string) => {
    setKbOpen(true);
    if (handle) {
      setReplying(handle);
      setText((t) => (t.trim() ? addAtPrefix(t, handle) : `@${handle} `));
    }
    window.setTimeout(() => inputRef.current?.focus(), 30);
  };

  const toggleCommentLike = (id: string) => {
    setLikedComments((m) => ({ ...m, [id]: !m[id] }));
    sound.pop();
  };

  const placeholder = replying ? `Reply to @${replying}…` : variant === 'instagram' ? 'Add a comment…' : isFacebook ? 'Write a comment…' : 'Add comment…';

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
          {comments.map((c, idx) => {
            const isLiked = !!likedComments[c.id];
            return (
              <div className="comment-row" key={c.id + idx}>
                <img className="comment-avatar" src={c.avatarUrl} alt="" loading="lazy" />
                <div className="comment-body">
                  <div className="comment-name-row">
                    <span className="comment-name">{c.handle}</span>
                    {c.isYou && <span className="comment-you">You</span>}
                    {c.author && <span className="comment-badge">Creator</span>}
                    {c.pinned && <span className="comment-pin">Pinned</span>}
                  </div>
                  <div className="comment-text">{c.text}</div>
                  <div className="comment-meta-row">
                    <span>{c.time || '1h'}</span>
                    <button type="button" className="comment-reply" onClick={() => focusInput(c.handle)}>Reply</button>
                    {(c.replies || 0) > 0 && !c.isYou && (
                      <button type="button" className="comment-replies" onClick={() => pushToast('The replies are mostly people arguing.', 'message')}>
                        View {c.replies} replies
                      </button>
                    )}
                  </div>
                  {(c.creatorLiked || (c.isYou && authorLiked)) && (
                    <div className="comment-creator-liked">
                      <span className="mini-avatar-dot" style={{ backgroundImage: `url(${personAvatar(getAuthor(item))})` }} />
                      <Heart size={11} fill="currentColor" /> {variant === 'facebook' ? 'Author' : 'Creator'} liked this
                    </div>
                  )}
                </div>
                <button type="button" className={`comment-like ${isLiked ? 'liked' : ''}`} onClick={() => toggleCommentLike(c.id)} aria-label="Like comment">
                  <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
                  <span>{formatCount((c.likes || 0) + (isLiked ? 1 : 0))}</span>
                </button>
              </div>
            );
          })}
          <div className="comments-end-note">
            {variant === 'tiktok' ? 'No more comments. Just the ones that got here first.' : variant === 'instagram' ? 'No more comments on this post.' : 'End of comments'}
          </div>
        </div>
        <div className="comment-input-row">
          {variant !== 'tiktok' && <img className="comment-avatar me" src="assets/avatars/m19.jpg" alt="" />}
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
            {!text && (
              <button type="button" className="comment-emoji-btn" onPointerDown={(e) => e.preventDefault()} onClick={() => focusInput(replying || undefined)}>
                ☺
              </button>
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
            {variant === 'tiktok' ? <span className="comment-send-circle"><ArrowUp size={16} strokeWidth={2.8} /></span> : variant === 'instagram' ? 'Post' : 'Send'}
          </button>
        </div>
        {kbOpen && (
          <FakeKeyboard
            theme={theme}
            value={text}
            onChange={setText}
            onSubmit={submit}
            returnLabel={variant === 'tiktok' ? 'post' : variant === 'instagram' ? 'post' : 'send'}
            suggestions={replying ? ['I', 'Same', 'Facts'] : ['I', 'Love', 'This']}
          />
        )}
      </div>
    </div>
  );
}

const SHARE_FRIENDS: Array<{ key: string; label: string }> = [
  { key: 'soft_launch', label: 'Sofia' },
  { key: 'internet_auntie', label: 'Auntie' },
  { key: 'delulu_dani', label: 'Dani' },
  { key: 'notmebrave', label: 'Mia' },
  { key: 'books_boba', label: 'Rae' },
  { key: 'npc_042', label: 'Chris' },
];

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
    pushToast(`Sent to ${label}`, 'send', 'good');
  };

  const copyLink = async () => {
    const ok = await copyText(shareLink(variant, item.id));
    engage(item.id, 'link');
    pushToast(ok ? 'Link copied' : 'Couldn’t copy — clipboard is blocked here', 'link', ok ? 'good' : 'warn');
  };

  const repost = () => {
    const already = !!inter.reposted;
    engage(item.id, 'repost');
    pushToast(already ? 'You already reposted this' : variant === 'instagram' ? 'Reposted to your story' : 'Reposted', 'repeat', 'good');
  };

  const notInterested = () => {
    const already = !!inter.notInterested;
    engage(item.id, 'notInterested');
    pushToast(already ? 'Already marked “Not interested.” (For now.)' : 'You’ll see fewer posts like this. (Probably.)', 'eyeOff');
    onClose();
  };

  const report = () => {
    pushToast('Thanks. We’ll take a look. (Probably.)', 'flag');
    onClose();
  };

  const actions = [
    { key: 'repost', label: variant === 'facebook' ? 'Repost' : 'Repost', icon: <Repeat2 size={22} />, onClick: repost, active: !!inter.reposted },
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
          {SHARE_FRIENDS.map(({ key, label }) => {
            const p = PEOPLE[key];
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
          <button type="button" className="share-friend" onClick={() => pushToast('Find friends is closed for the night.', 'users')}>
            <span className="share-friend-avatar share-more"><UserPlus size={20} /></span>
            <span className="share-friend-name">More</span>
          </button>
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
