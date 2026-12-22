import { create } from 'zustand';
import type {
  AppId,
  BannerNotification,
  ChatThread,
  CommentFull,
  ContentItem,
  Counters,
  Customization,
  EndingReason,
  EndingSnapshot,
  GameNotification,
  InteractionState,
  MiniAppId,
  ModalId,
  NotifApp,
  Phase,
  PostItem,
  ReelItem,
  ScreenId,
  SettingsState,
  Stats,
  Toast,
  ToastText,
  StorySeed,
  ActivityItem,
  DmThread,
} from './types';
import {
  INITIAL_CHATS,
  INITIAL_NOTIFICATIONS,
  STORY_EVENTS,
} from './content/story';
import { DEFAULT_CUSTOMIZATION, getItemById, getPool, registerMyPost } from './content/config';
import { INITIAL_DMS } from './content/dms';
import { REALITY_MILESTONES } from './content/danger';
import { hydrateComment, PEOPLE } from './content/people';
import { DM_EVENTS, dmReply, planReplies, shareReaction } from './social/replies';
import { TONIGHT, isLive, type TonightEntry } from './social/tonight';
import { START_MIN, END_MIN, clockLabel, clockParts } from '../utils/time';
import { sound, haptic } from '../utils/sound';

export const START_BATTERY = 55;

export interface FeedState {
  ids: string[];
  index: number;
}

const CORE_APPS: AppId[] = ['tiktok', 'instagram', 'facebook'];
export const isCoreApp = (s: string): s is AppId => CORE_APPS.includes(s as AppId);

const EQUIPPED = ['cute', 'comfort', 'food', 'relatable', 'meta'];

function emptyCounters(): Counters {
  return { likes: 0, comments: 0, saves: 0, shares: 0, follows: 0, adsClicked: 0, claims: 0, reposts: 0, linksCopied: 0, storyViews: 0 };
}

function defaultStats(): Stats {
  return { dread: 24, envy: 16, numb: 8, focus: 92, spark: 42 };
}

function cloneChats(): ChatThread[] {
  return INITIAL_CHATS.map((c) => ({ ...c, messages: c.messages.map((m) => ({ ...m })) }));
}

function cloneInitialNotifications(): GameNotification[] {
  return INITIAL_NOTIFICATIONS.map((n) => ({ ...n }));
}

function cloneDms(): Record<string, DmThread> {
  return Object.fromEntries(Object.entries(INITIAL_DMS).map(([k, t]) => [k, { ...t, msgs: t.msgs.map((m) => ({ ...m })) }]));
}

export interface DeepLink { app: AppId; item?: string; dm?: string }

let seq = 0;
const uid = (prefix: string) => `${prefix}-${Date.now()}-${++seq}`;

/** Which feeds a post from tonight belongs in. */
function tonightFeeds(t: TonightEntry): string[] {
  if (t.item.kind === 'reel') return t.app === 'tiktok' ? ['ttForYou'] : t.app === 'instagram' ? ['igReels'] : ['fbReels'];
  if (t.app === 'instagram') return ['igHome'];
  return t.item.group ? ['fbHome', 'fbGroups'] : ['fbHome', 'fbFriends'];
}

/** Posts published since this feed was last refreshed. */
export function pendingFor(feedKey: string, ids: string[], elapsed: number): string[] {
  return TONIGHT.filter((t) => isLive(t, elapsed) && tonightFeeds(t).includes(feedKey) && !ids.includes(t.item.id)).sort((a, b) => b.at - a.at).map((t) => t.item.id);
}

function defaultSettings(): SettingsState {
  return { lowPower: false, wifi: true, bluetooth: true, bedtimeAlarm: true, focusMode: false, brightness: 0.9, trueTone: true };
}

let nightSeq = 0;

function makeSession() {
  return {
    // Monotonic session id: new nights reset module-level UI memories (scroll offsets, home page).
    nightId: ++nightSeq,
    phase: 'title' as Phase,
    screen: 'lock' as ScreenId,
    locked: true,
    displayOff: false,
    timeMin: START_MIN,
    battery: START_BATTERY,
    stats: defaultStats(),
    peaks: { dread: 24, envy: 16, numb: 8 },
    interests: {} as Record<string, number>,
    seed: 20261216,
    feeds: {} as Record<string, FeedState>,
    viewedIds: [] as string[],
    interactions: {} as Record<string, InteractionState>,
    followed: [] as string[],
    userComments: {} as Record<string, CommentFull[]>,
    counters: emptyCounters(),
    notifications: cloneInitialNotifications(),
    banners: [] as BannerNotification[],
    firedEvents: [] as string[],
    chats: cloneChats(),
    repliedTo: [] as string[],
    toasts: [] as Toast[],
    viewedByApp: { tiktok: 0, instagram: 0, facebook: 0 } as Record<AppId, number>,
    opens: { tiktok: 0, instagram: 0, facebook: 0 } as Record<AppId, number>,
    switches: 0,
    targetThread: null as string | null,
    threadRequestId: 0,
    hasOpenedApp: false,
    ending: null as EndingSnapshot | null,
    endedReason: null as EndingReason | null,
    modal: null as ModalId,
    settings: defaultSettings(),
    dateBase: new Date(),
    idleSeconds: 0,
    statusColor: 'white' as 'white' | 'black',
    // â”€â”€ Depth systems â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    realityCheck: null as string | null,
    realityChecksSeen: [] as string[],
    realityChecksYielded: [] as string[],
    breathsTaken: 0,
    algorithmsOpened: 0,
    searchCount: 0,
    lowestFocus: 92,
    readMailIds: [] as number[],
    dms: cloneDms(),
    commentReplies: {} as Record<string, CommentFull[]>,
    commentLikes: {} as Record<string, number>,
    activity: [] as ActivityItem[],
    myPosts: [] as PostItem[],
    myStories: [] as StorySeed[],
    ttDrafts: 0,
    /** Set when a notification points at one post or thread; the app consumes it. */
    deepLink: null as DeepLink | null,
    /** Threads in Messages where someone is typing right now. */
    typing: [] as string[],
    /** Which creator's profile is open; the side rail shows the feed's file on them. */
    profileOpen: null as string | null,
    aside: null as { id: number; text: string } | null,
    ttInboxRead: false,
    ttFriendsSeen: false,
  };
}

const PREFS_KEY = 'doomscroll:prefs:v1';

interface Prefs {
  custom: Customization;
  soundOn: boolean;
}

function loadPrefs(): Prefs {
  const fallback: Prefs = { custom: { ...DEFAULT_CUSTOMIZATION }, soundOn: true };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    return {
      custom: { ...DEFAULT_CUSTOMIZATION, ...(parsed.custom || {}) },
      soundOn: parsed.soundOn !== false,
    };
  } catch {
    return fallback;
  }
}

function savePrefs(custom: Customization, soundOn: boolean) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ custom, soundOn }));
  } catch {
    /* private mode etc. */
  }
}

function clampStat(v: number) {
  return Math.max(0, Math.min(100, v));
}

function rng(seed: number) {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function pickNextId(state: Pick<AppState, 'seed' | 'interests' | 'stats' | 'timeMin'>, poolId: string, exclude: string[]): { id: string; seed: number } {
  const full = getPool(poolId);
  if (!full.length) return { id: '', seed: state.seed + 1 };
  let candidates = full.filter((i) => !exclude.includes(i.id));
  if (!candidates.length) {
    const last = new Set(exclude.slice(-4));
    candidates = full.filter((i) => !last.has(i.id));
    if (!candidates.length) candidates = full;
  }
  const elapsed = state.timeMin - START_MIN;
  const { stats, interests } = state;
  const seed = state.seed + 1;
  let total = 0;
  const weights = candidates.map((item, idx) => {
    const r = rng(seed * 7919 + idx * 104729 + item.id.length * 31);
    let w = 1.0;
    for (const t of item.tags) w += (interests[t] || 0) * 0.085;
    const t = item.tags;
    const has = (...keys: string[]) => keys.some((k) => t.includes(k as never));
    if (elapsed < 55) {
      if (has('relatable', 'food', 'cute', 'comfort', 'storytime', 'dating')) w += 0.35;
    }
    if (elapsed >= 55 && elapsed < 150) {
      if (stats.dread > 48 && has('dread', 'world', 'outrage', 'anxiety', 'career', 'health', 'finance')) w += 0.35;
      if (stats.envy > 40 && has('envy', 'luxury', 'travel', 'relationship', 'glowup', 'home')) w += 0.35;
    }
    if (elapsed >= 135) {
      if (stats.dread > 48 && has('dread', 'world', 'outrage', 'anxiety', 'conspiracy', 'truecrime', 'health', 'news')) w += 0.45;
      if (stats.envy > 40 && has('envy', 'luxury', 'travel', 'relationship', 'glowup', 'home', 'fashion')) w += 0.4;
      if (stats.numb > 40 && (item.valence.spark || 0) >= 9) w += 0.28;
    }
    if (elapsed >= 190) {
      if ((item.valence.dread || 0) >= 8) w += 0.4;
      if (has('meta', 'relatable', 'truecrime', 'conspiracy')) w += 0.25;
    }
    if (elapsed >= 280) {
      if (has('meta', 'comfort', 'cute', 'nostalgia')) w += 0.35;
      if ((item.valence.dread || 0) >= 8) w += 0.25;
    }
    // When the player is running on empty, the algorithm serves quick hits.
    if (stats.spark < 28 && (item.valence.spark || 0) >= 10) w += 0.3;
    // New accounts / unseen creators get a tiny exploration boost.
    w += r * 0.4;
    total += w;
    return w;
  });
  let roll = rng(seed * 2654435761 + 97) * total;
  for (let i = 0; i < candidates.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return { id: candidates[i].id, seed };
  }
  return { id: candidates[candidates.length - 1].id, seed };
}

type NotifTarget = AppId | MiniAppId | 'clock' | 'screen';

function screenToBadgeKey(screen: ScreenId): string {
  return screen;
}

function notifScreen(n: GameNotification): ScreenId | null {
  if (n.target) return n.target;
  const map: Partial<Record<NotifApp, ScreenId>> = {
    messages: 'messages', instagram: 'instagram', tiktok: 'tiktok', facebook: 'facebook',
    calendar: 'clock', clock: 'clock', settings: 'settings', health: 'health', mail: 'mail', screen: 'settings',
  };
  return map[n.app] || null;
}

interface AppState {
  // session
  nightId: number;
  phase: Phase;
  screen: ScreenId;
  locked: boolean;
  displayOff: boolean;
  timeMin: number;
  battery: number;
  stats: Stats;
  peaks: { dread: number; envy: number; numb: number };
  interests: Record<string, number>;
  seed: number;
  feeds: Record<string, FeedState>;
  viewedIds: string[];
  interactions: Record<string, InteractionState>;
  followed: string[];
  userComments: Record<string, CommentFull[]>;
  counters: Counters;
  notifications: GameNotification[];
  banners: BannerNotification[];
  firedEvents: string[];
  chats: ChatThread[];
  repliedTo: string[];
  toasts: Toast[];
  viewedByApp: Record<AppId, number>;
  opens: Record<AppId, number>;
  switches: number;
  targetThread: string | null;
  threadRequestId: number;
  hasOpenedApp: boolean;
  ending: EndingSnapshot | null;
  endedReason: EndingReason | null;
  modal: ModalId;
  /** Sub-screens opened from the pause menu return there when closed. */
  modalReturn: ModalId;
  settings: SettingsState;
  dateBase: Date;
  idleSeconds: number;
  statusColor: 'white' | 'black';
  realityCheck: string | null;
  realityChecksSeen: string[];
  realityChecksYielded: string[];
  breathsTaken: number;
  algorithmsOpened: number;
  searchCount: number;
  lowestFocus: number;
  readMailIds: number[];
  dms: Record<string, DmThread>;
  commentReplies: Record<string, CommentFull[]>;
  commentLikes: Record<string, number>;
  activity: ActivityItem[];
  myPosts: PostItem[];
  myStories: StorySeed[];
  ttDrafts: number;
  deepLink: DeepLink | null;
  typing: string[];
  profileOpen: string | null;
  aside: { id: number; text: string } | null;
  ttInboxRead: boolean;
  ttFriendsSeen: boolean;
  // prefs
  custom: Customization;
  soundOn: boolean;

  // actions
  setCustom: (patch: Partial<Customization>) => void;
  toggleSound: () => void;
  setModal: (modal: ModalId) => void;
  setStatusColor: (color: 'white' | 'black') => void;
  beginNight: (openWith?: AppId | 'home') => void;
  restartToTitle: () => void;
  unlockToHome: () => void;
  goHome: () => void;
  powerButton: () => void;
  wakeFromTap: () => void;
  openApp: (screen: ScreenId, opts?: { thread?: string; viaSwitch?: boolean }) => void;
  dismissBanner: (bannerId: string) => void;
  pushToast: (text: ToastText, icon?: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
  advanceMin: (mins: number) => void;
  tick: () => void;
  viewItem: (id: string, app: AppId, surface?: string) => void;
  engage: (id: string, kind: 'like' | 'save' | 'follow' | 'share' | 'repost' | 'ad' | 'claim' | 'link' | 'notInterested' | 'followAuthor') => void;
  setReaction: (id: string, reaction: NonNullable<InteractionState['reaction']>) => void;
  addComment: (id: string, text: string, opts?: { replyTo?: string; voice?: number }) => void;
  think: (text: string) => void;
  setProfileOpen: (key: string | null) => void;
  showNew: (feedKey: string) => void;
  readDm: (key: string) => void;
  sendDm: (key: string, text: string, item?: string) => void;
  startDm: (app: DmThread['app'], person: string) => string;
  heartDm: (key: string, msgId: string) => void;
  addMyPost: (app: 'instagram' | 'facebook', caption: string, media?: string) => void;
  addMyStory: (story: Omit<StorySeed, 'id' | 'by' | 'liveAt'>) => void;
  openNotification: (n: GameNotification) => void;
  clearDeepLink: () => void;
  markActivityRead: (app: AppId) => void;
  addStoryView: (byKey: string, authorAvatarSeed?: string) => void;
  ensureFeed: (key: string, poolId: string, initial: number) => void;
  loadMore: (key: string, poolId: string) => void;
  goNext: (key: string, poolId: string) => void;
  goPrev: (key: string) => void;
  sendMessage: (chatId: string, text: string) => void;
  markThreadRead: (chatId: string) => void;
  setSettings: (patch: Partial<SettingsState>) => void;
  finishGame: (reason: EndingReason) => void;
  applyStoryDread: (amount?: number) => void;
  viewedNotification: () => void;
  // depth actions
  toggleFollowAuthor: (authorKey: string) => void;
  jumpToReel: (feedKey: string, poolId: string, itemId: string) => void;
  resolveRealityCheck: (choice: 'continue' | 'putdown', opts?: { breathed?: boolean }) => void;
  markBreath: () => void;
  registerAlgorithmOpen: () => void;
  registerSearch: () => void;
  resetInterests: () => void;
  markMailRead: (index: number) => void;
  markNotificationsRead: (target: string) => void;
  markNotificationRead: (id: string) => void;
  markTtInboxRead: () => void;
  markTtFriendsSeen: () => void;
}

const prefs = loadPrefs();

/** People answer your comments and posts a few real seconds later, and the likes trickle in. */
function scheduleAnswers(item: ContentItem, comment: CommentFull | null, text = comment?.text || '') {
  const start = useGame.getState();
  const night = start.nightId;
  const app: AppId = isCoreApp(start.screen) ? start.screen : item.kind === 'post' ? item.app : 'tiktok';
  const alive = () => { const s = useGame.getState(); return s.phase === 'playing' && s.nightId === night; };
  const n = (start.userComments[item.id] || []).length;
  const thumb = item.kind === 'reel' ? item.media : item.media?.[0];
  const notify = (entry: Omit<ActivityItem, 'id' | 'app' | 'at' | 'unread' | 'itemId' | 'thumb'>) => {
    const s = useGame.getState();
    const id = uid('act');
    const who = PEOPLE[entry.by];
    const name = app === 'facebook' ? who.name : who.handle;
    const body = `${name} ${entry.text}`;
    const patch: Partial<AppState> = { activity: [{ ...entry, id, app, at: s.timeMin, unread: true, itemId: item.id, thumb }, ...s.activity] };
    // While you are inside the app the badge is enough; anywhere else it arrives as a notification.
    if (s.screen !== app || s.locked) {
      const notif: GameNotification = { id, app, title: app === 'tiktok' ? 'TikTok' : app === 'instagram' ? 'Instagram' : 'Facebook', body, unread: true, target: app, item: item.id, timeLabel: clockLabel(s.timeMin) };
      patch.notifications = [notif, ...s.notifications];
      patch.banners = [...s.banners, { ...notif, bannerId: id }];
    }
    useGame.setState(patch);
  };
  const planned = planReplies(item.kind === 'post' && item.author === 'you' ? { ...item, author: item.app === 'facebook' ? 'linda' : 'claudia' } : item, text, n);
  for (const [i, plan] of planned.entries()) {
    window.setTimeout(() => {
      if (!alive()) return;
      const s = useGame.getState();
      const full: CommentFull = { ...hydrateComment(plan.comment), id: uid('ans'), author: comment ? plan.comment.author : undefined, replyTo: comment ? comment.replyTo || comment.id : undefined };
      if (comment) {
        const root = comment.replyTo || comment.id;
        useGame.setState({ commentReplies: { ...s.commentReplies, [root]: [...(s.commentReplies[root] || []), full] }, commentLikes: { ...s.commentLikes, [comment.id]: (s.commentLikes[comment.id] || 0) + 1 + ((full.text.length + i) % 7) } });
        notify({ by: plan.comment.by, kind: 'comments', text: `replied to your comment: “${plan.comment.text}”` });
      } else {
        useGame.setState({ userComments: { ...s.userComments, [item.id]: [...(s.userComments[item.id] || []), full] }, commentLikes: { ...s.commentLikes, [item.id]: (s.commentLikes[item.id] || 0) + 2 + i } });
        notify({ by: plan.comment.by, kind: 'comments', text: `commented on your post: “${plan.comment.text}”` });
      }
    }, plan.delay);
  }
  if (comment) {
    window.setTimeout(() => {
      if (!alive()) return;
      const s = useGame.getState();
      useGame.setState({ commentLikes: { ...s.commentLikes, [comment.id]: (s.commentLikes[comment.id] || 0) + 2 + (text.length % 9) } });
      notify({ by: planned[0].comment.by, kind: 'likes', text: 'liked your comment.' });
    }, 3600);
  }
}


export const useGame = create<AppState>((set, get) => ({
  ...makeSession(),
  modalReturn: null as ModalId,
  custom: prefs.custom,
  soundOn: prefs.soundOn,

  setCustom: (patch) => {
    const custom = { ...get().custom, ...patch };
    set({ custom });
    savePrefs(custom, get().soundOn);
  },

  toggleSound: () => {
    const soundOn = !get().soundOn;
    sound.setEnabled(soundOn);
    set({ soundOn });
    savePrefs(get().custom, soundOn);
  },

  setModal: (modal) => {
    const cur = get().modal;
    const back = get().modalReturn;
    if (modal === cur) return;
    const sub = (m: ModalId) => m === 'customize' || m === 'research' || m === 'help';
    if (cur === 'pause' && sub(modal)) {
      set({ modal, modalReturn: 'pause' });
    } else if (modal === null && back === 'pause' && sub(cur)) {
      // Closing a sub-screen that was opened from the pause menu lands back on the pause card.
      set({ modal: 'pause', modalReturn: null });
    } else {
      set({ modal, modalReturn: null });
    }
  },

  setStatusColor: (color) => {
    if (get().statusColor !== color) set({ statusColor: color });
  },

  beginNight: (openWith = 'home') => {
    const fresh = makeSession();
    const app: AppId | null = openWith !== 'home' && isCoreApp(openWith) ? openWith : null;
    set({
      ...fresh,
      phase: 'playing',
      screen: openWith,
      locked: false,
      displayOff: false,
      hasOpenedApp: !!app,
      opens: app ? { ...fresh.opens, [app]: 1 } : fresh.opens,
      banners: [],
      toasts: [],
      modal: null,
      modalReturn: null,
    });
    sound.init();
    sound.setEnabled(get().soundOn);
    sound.unlock();
  },

  restartToTitle: () => {
    sound.setEnabled(get().soundOn);
    set({ ...makeSession(), modalReturn: null, phase: 'title', screen: 'lock', locked: true, displayOff: false, modal: null, banners: [], toasts: [] });
  },

  unlockToHome: () => {
    const s = get();
    if (s.phase === 'title') {
      get().beginNight('home');
      return;
    }
    if (s.phase === 'playing') {
      set({ locked: false, displayOff: false, screen: 'home', banners: [], targetThread: null });
      sound.unlock();
    }
  },

  goHome: () => {
    const s = get();
    if (s.phase === 'title') {
      get().beginNight('home');
      return;
    }
    if (s.phase === 'playing') {
      set({ screen: 'home', locked: false, displayOff: false, banners: [], targetThread: null });
    }
  },

  powerButton: () => {
    const s = get();
    if (s.phase === 'ending') return;
    if (s.phase === 'playing') {
      if (!s.locked) {
        set({ locked: true, displayOff: true, banners: [], modal: null, modalReturn: null });
        sound.lock();
      } else if (s.locked && s.displayOff) {
        set({ displayOff: false });
        sound.unlock();
      } else {
        set({ displayOff: true });
        sound.lock();
      }
    } else {
      // title: preview phone power
      if (s.displayOff) {
        set({ displayOff: false });
        sound.unlock();
      } else {
        set({ displayOff: true, banners: [] });
        sound.lock();
      }
    }
    haptic(10);
  },

  wakeFromTap: () => {
    const s = get();
    if (s.displayOff) {
      set({ displayOff: false });
      sound.unlock();
    }
  },

  openApp: (screen, opts) => {
    const s = get();
    if (s.phase !== 'playing') return;
    let switches = s.switches;
    if (isCoreApp(screen) && isCoreApp(s.screen) && s.screen !== screen) switches += 1;
    const opens = { ...s.opens };
    if (isCoreApp(screen)) opens[screen] = (opens[screen] || 0) + 1;
    // Opening an app does NOT silently read its notifications — each inbox/activity
    // surface clears its own badge when it is actually viewed.
    const notifications = s.notifications.map((n) => {
      if (screen === 'messages' && opts?.thread && n.thread === opts.thread) return n.unread ? { ...n, unread: false } : n;
      return n;
    });
    const chats = s.chats.map((c) => {
      if (screen === 'messages' && opts?.thread && c.id === opts.thread && c.unread) return { ...c, unread: 0 };
      return c;
    });
    set({
      screen,
      locked: false,
      displayOff: false,
      modal: null,
      modalReturn: null,
      switches,
      opens,
      notifications,
      chats,
      targetThread: opts?.thread ?? null,
      threadRequestId: s.threadRequestId + 1,
      hasOpenedApp: isCoreApp(screen) ? true : s.hasOpenedApp,
    });
  },

  dismissBanner: (bannerId) => set({ banners: get().banners.filter((b) => b.bannerId !== bannerId) }),

  think: (text) => {
    const id = ++seq;
    set({ aside: { id, text } });
    window.setTimeout(() => { if (get().aside?.id === id) set({ aside: null }); }, 9000);
  },

  setProfileOpen: (key) => { if (get().profileOpen !== key) set({ profileOpen: key }); },

  pushToast: (input, icon, tone = 'default') => {
    if (typeof input !== 'string') get().think(input.aside);
    const text = typeof input === 'string' ? input : input.text;
    if (!text) return;
    const id = Date.now() + Math.floor(Math.random() * 10000);
    set({ toasts: [...get().toasts.slice(-2), { id, text, icon, tone }] });
    window.setTimeout(() => {
      set({ toasts: get().toasts.filter((t) => t.id !== id) });
    }, 2800);
  },

  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),

  advanceMin: (mins) => {
    const s = get();
    if (s.phase !== 'playing') return;
    const prev = s.timeMin;
    const next = Math.min(END_MIN, prev + Math.max(0, mins));
    if (next <= prev) return;
    const elapsed = next - START_MIN;
    const prevElapsed = prev - START_MIN;
    const battery = Math.max(2, Math.round(START_BATTERY - elapsed * 0.139));
    const lowPower = s.settings.lowPower || battery <= 20;
    const settings = lowPower !== s.settings.lowPower ? { ...s.settings, lowPower: true } : s.settings;

    const fired = [...s.firedEvents];
    let notifications = s.notifications;
    let banners = s.banners;
    let chats = s.chats;
    let chatsChanged = false;
    let alarm = next >= END_MIN;

    // Process chronologically even if STORY_EVENTS was declared out of order, so queued
    // banners/notifications stay in the order the beats actually happened.
    for (const ev of [...STORY_EVENTS].sort((a, b) => a.elapsed - b.elapsed)) {
      if (fired.includes(ev.id) || ev.elapsed > elapsed || ev.elapsed <= prevElapsed) continue;
      fired.push(ev.id);
      if (ev.kind === 'alarm') {
        alarm = true;
        continue;
      }
      const timeLabel = clockLabel(START_MIN + ev.elapsed);
      const notif: GameNotification = { ...ev.notification, timeLabel };
      notifications = [notif, ...notifications];
      if (ev.chat) {
        if (!chatsChanged) {
          chats = chats.map((c) => ({ ...c, messages: [...c.messages] }));
          chatsChanged = true;
        }
        chats = chats.map((c) =>
          c.id === ev.chat!.thread
            ? {
                ...c,
                unread: c.unread + 1,
                messages: [...c.messages, { id: ev.id, from: 'them' as const, text: ev.chat!.text, time: timeLabel }],
              }
            : c,
        );
      }
      if (ev.banner) banners = [...banners, { ...notif, bannerId: `${ev.id}-${next}` }];
    }

    // Other people are awake too: posts go up, and friends write first.
    let feeds = s.feeds;
    let dms = s.dms;
    for (const t of TONIGHT) {
      if (t.at > elapsed || t.at <= prevElapsed) continue;
      if (t.item.kind === 'reel') {
        const key = tonightFeeds(t)[0];
        const feed = feeds[key];
        if (feed && !feed.ids.includes(t.item.id)) {
          const ids = [...feed.ids];
          ids.splice(Math.min(ids.length, feed.index + 2), 0, t.item.id);
          feeds = { ...feeds, [key]: { ...feed, ids } };
        }
      }
      if (t.notify) {
        const notif: GameNotification = { id: `tn-${t.item.id}`, app: t.app, title: t.notify.title, body: t.notify.body, unread: true, target: t.app, item: t.item.id, timeLabel: clockLabel(START_MIN + t.at) };
        notifications = [notif, ...notifications];
        if (t.notify.banner) banners = [...banners, { ...notif, bannerId: `${notif.id}-${next}` }];
      }
    }
    for (const ev of DM_EVENTS) {
      if (ev.at > elapsed || ev.at <= prevElapsed || !dms[ev.thread]) continue;
      const th = dms[ev.thread];
      dms = { ...dms, [ev.thread]: { ...th, unread: th.unread + 1, online: true, lastAt: START_MIN + ev.at, msgs: [...th.msgs, { id: `dmev-${ev.at}`, me: false, t: ev.text, at: START_MIN + ev.at, item: ev.item }] } };
      const app: AppId = th.app === 'fb' ? 'facebook' : th.app === 'tt' ? 'tiktok' : 'instagram';
      const who = PEOPLE[th.person];
      const notif: GameNotification = { id: `dmn-${ev.at}`, app, title: app === 'facebook' ? who.name : who.handle, body: ev.text, unread: true, target: app, dm: ev.thread, timeLabel: clockLabel(START_MIN + ev.at) };
      notifications = [notif, ...notifications];
      banners = [...banners, { ...notif, bannerId: `${notif.id}-${next}` }];
    }

    // spark fades, focus slowly erodes while the night goes on
    const dm = next - prev;
    const stats: Stats = {
      ...s.stats,
      spark: clampStat(s.stats.spark - dm * 0.82),
      focus: clampStat(s.stats.focus - dm * 0.03),
    };

    // â”€â”€ Reality checks: the game interrupts the loop at a few milestones â”€â”€
    let realityCheck = s.realityCheck;
    let realityChecksSeen = s.realityChecksSeen;
    if (!alarm && !realityCheck && s.phase === 'playing') {
      const crossed = REALITY_MILESTONES
        .filter((m) => m.elapsed > prevElapsed && m.elapsed <= elapsed && !s.realityChecksSeen.includes(m.id))
        .sort((a, b) => b.elapsed - a.elapsed);
      if (crossed.length) {
        realityCheck = crossed[0].id;
        realityChecksSeen = [...s.realityChecksSeen, ...crossed.map((m) => m.id)];
      }
    }

    set({
      timeMin: next,
      battery,
      settings,
      stats,
      firedEvents: fired,
      notifications,
      banners,
      chats,
      feeds,
      dms,
      realityCheck,
      realityChecksSeen,
      lowestFocus: Math.min(s.lowestFocus, stats.focus),
    });

    if (alarm) get().finishGame('alarm');
  },

  tick: () => {
    const s = get();
    if (s.phase !== 'playing' || s.locked || s.displayOff || s.modal || s.realityCheck) return;
    s.advanceMin(1);
  },

  viewItem: (id, app, surface) => {
    const s = get();
    if (s.phase !== 'playing' || s.locked || s.displayOff) return;
    if (s.viewedIds.includes(id)) return;
    const item = getItemById(id);
    if (!item) return;
    const v = item.valence;
    const isAd = (item.kind === 'reel' && !!item.ad) || (item.kind === 'post' && !!item.sponsored);
    const prevStats = s.stats;
    // Stats approach their ceiling asymptotically, so a whole night of scrolling
    // is an arc rather than a sprint to 100 before 1 AM.
    const sparkGain = (v.spark || 0) * 0.58 * (1 - prevStats.numb / 185) * (1 - prevStats.spark / 150);
    const stats: Stats = {
      dread: clampStat(prevStats.dread + (v.dread || 0) * 0.62 * (1 - prevStats.dread / 118)),
      envy: clampStat(prevStats.envy + (v.envy || 0) * 0.62 * (1 - prevStats.envy / 118)),
      numb: clampStat(prevStats.numb + (v.numb || 0) * 0.9 + (isAd ? 0.4 : 1.15) + (s.viewedIds.length > 28 ? 0.3 : 0)),
      focus: clampStat(prevStats.focus + (v.focus ?? 0) * 0.85 - 0.4 - (prevStats.dread > 55 ? 0.16 : 0)),
      spark: clampStat(prevStats.spark + sparkGain),
    };
    const peaks = {
      dread: Math.max(s.peaks.dread, stats.dread),
      envy: Math.max(s.peaks.envy, stats.envy),
      numb: Math.max(s.peaks.numb, stats.numb),
    };
    const viewedByApp = { ...s.viewedByApp, [app]: (s.viewedByApp[app] || 0) + 1 };
    set({
      viewedIds: [...s.viewedIds, id],
      stats,
      peaks,
      viewedByApp,
      lowestFocus: Math.min(s.lowestFocus, stats.focus),
    });
    const cost = item.kind === 'reel' ? (surface === 'reels' ? 3 : 2) : isAd ? 1 : 2;
    get().advanceMin(cost);
  },

  engage: (id, kind) => {
    const s = get();
    if (s.phase !== 'playing') return;
    const item = getItemById(id);
    if (!item) return;
    const cur: InteractionState = s.interactions[id] || {};
    let next: InteractionState = { ...cur };
    const counters = { ...s.counters };
    const interests = { ...s.interests };
    const followed = [...s.followed];
    const addInterest = (amount: number) => {
      for (const t of item.tags) interests[t] = Math.max(0, (interests[t] || 0) + amount);
    };
    const authorKey = item.kind === 'reel' ? item.creator : item.author;
    let advance = 0;
    let toastText: string | null = null;

    switch (kind) {
      case 'like': {
        if (cur.liked) {
          next.liked = false;
          counters.likes = Math.max(0, counters.likes - 1);
          addInterest(-1.1);
          sound.unliked();
        } else {
          next.liked = true;
          counters.likes += 1;
          addInterest(2.2);
          sound.like();
          haptic(12);
        }
        break;
      }
      case 'save': {
        if (cur.saved) {
          next.saved = false;
          counters.saves = Math.max(0, counters.saves - 1);
          addInterest(-0.8);
        } else {
          next.saved = true;
          counters.saves += 1;
          addInterest(2.0);
          advance = 1;
          sound.pop();
          haptic(8);
        }
        break;
      }
      case 'follow':
      case 'followAuthor': {
        // `followed` (author keys) is the single source of truth so every surface
        // (feed cards, reels, creator pages, Following tab) stays in sync.
        const isFollowing = followed.includes(authorKey);
        if (isFollowing) {
          next.followedAuthor = false;
          counters.follows = Math.max(0, counters.follows - 1);
          const idx = followed.indexOf(authorKey);
          if (idx >= 0) followed.splice(idx, 1);
          addInterest(-1.2);
          sound.unliked();
        } else {
          next.followedAuthor = true;
          counters.follows += 1;
          if (!followed.includes(authorKey)) followed.push(authorKey);
          addInterest(3.0);
          advance = 1;
          sound.pop();
          haptic(10);
        }
        break;
      }
      case 'share': {
        // A share counts once per item; re-sending to another friend shouldn't multiply the signal.
        if (!cur.shared) {
          next.shared = true;
          counters.shares += 1;
          addInterest(2.6);
          advance = 2;
          sound.messageOut();
          haptic(10);
        }
        break;
      }
      case 'repost': {
        if (!cur.reposted) {
          next.reposted = true;
          counters.reposts += 1;
          addInterest(2.0);
          advance = 2;
          sound.pop();
        }
        break;
      }
      case 'link': {
        // Re-copying a link is free; only the first copy counts as engagement / advances the clock.
        if (!cur.linkCopied) {
          next.linkCopied = true;
          counters.linksCopied += 1;
          advance = 1;
          sound.pop();
        }
        break;
      }
      case 'ad': {
        // One click per ad per night: tapping the same shop tag four times is still one click.
        if (!cur.clickedAd) {
          next.clickedAd = true;
          counters.adsClicked += 1;
          addInterest(2.4);
          advance = 2;
          sound.pop();
          haptic(8);
        }
        break;
      }
      case 'claim': {
        if (!cur.claimed) {
          next.claimed = true;
          counters.claims += 1;
          addInterest(2.0);
          advance = 1;
          sound.pop();
        }
        break;
      }
      case 'notInterested': {
        if (!cur.notInterested) {
          next.notInterested = true;
          addInterest(-2.0);
          sound.unliked();
        }
        break;
      }
    }

    set({ interactions: { ...s.interactions, [id]: next }, counters, interests, followed });
    // micro-interactions give a tiny spark bump and occasionally move the clock
    const st = get().stats;
    if (kind === 'like' && next.liked) set({ stats: { ...st, spark: clampStat(st.spark + 1.0) } });
    if (kind === 'share') set({ stats: { ...st, spark: clampStat(st.spark + 1.5) } });
    if (kind === 'follow' || kind === 'followAuthor') {
      if (next.followedAuthor) set({ stats: { ...st, spark: clampStat(st.spark + 0.8) } });
    }
    if (advance > 0) get().advanceMin(advance);
    if (toastText) get().pushToast(toastText);
  },

  toggleFollowAuthor: (authorKey) => {
    const s = get();
    if (s.phase !== 'playing') return;
    const on = !s.followed.includes(authorKey);
    const followed = on ? [...s.followed, authorKey] : s.followed.filter((k) => k !== authorKey);
    const counters = { ...s.counters, follows: Math.max(0, s.counters.follows + (on ? 1 : -1)) };
    set({ followed, counters });
    if (on) {
      const st = get().stats;
      set({ stats: { ...st, spark: clampStat(st.spark + 0.8) } });
      sound.pop();
      haptic(10);
      get().advanceMin(1);
    } else {
      sound.unliked();
    }
  },

  jumpToReel: (feedKey, poolId, itemId) => {
    const s = get();
    const feed = s.feeds[feedKey];
    if (!feed) {
      set({ feeds: { ...s.feeds, [feedKey]: { ids: [itemId], index: 0 } } });
      return;
    }
    const existing = feed.ids.indexOf(itemId);
    if (existing >= 0) {
      set({ feeds: { ...s.feeds, [feedKey]: { ...feed, index: existing } } });
      return;
    }
    const ids = [...feed.ids];
    const at = Math.max(0, Math.min(ids.length, feed.index + 1));
    ids.splice(at, 0, itemId);
    set({ feeds: { ...s.feeds, [feedKey]: { ids, index: at } } });
    void poolId;
  },

  resolveRealityCheck: (choice, opts) => {
    const s = get();
    const rc = s.realityCheck;
    if (!rc) return;
    if (choice === 'putdown') {
      set({ realityCheck: null, modal: 'putdown' });
      return;
    }
    const breathed = !!opts?.breathed;
    set({
      realityCheck: null,
      // "Yielded" specifically means: tapped “keep scrolling anyway” without pausing.
      realityChecksYielded:
        breathed || s.realityChecksYielded.includes(rc) ? s.realityChecksYielded : [...s.realityChecksYielded, rc],
      stats: { ...s.stats, spark: clampStat(s.stats.spark - (breathed ? 0.4 : 1.5)) },
    });
    sound.tap();
  },

  markBreath: () => {
    const s = get();
    if (!s.realityCheck) return;
    set({ breathsTaken: s.breathsTaken + 1 });
  },

  registerAlgorithmOpen: () => set({ algorithmsOpened: get().algorithmsOpened + 1 }),

  registerSearch: () => set({ searchCount: get().searchCount + 1 }),

  markMailRead: (index) => {
    const s = get();
    if (s.readMailIds.includes(index)) return;
    set({ readMailIds: [...s.readMailIds, index] });
  },

  markNotificationsRead: (target) => {
    const s = get();
    if (!s.notifications.some((n) => n.unread && (n.target === target || n.app === target))) return;
    set({
      notifications: s.notifications.map((n) => (
        n.unread && (n.target === target || n.app === target) ? { ...n, unread: false } : n
      )),
    });
  },

  markNotificationRead: (id) => {
    const s = get();
    if (!s.notifications.some((n) => n.id === id && n.unread)) return;
    set({ notifications: s.notifications.map((n) => (n.id === id && n.unread ? { ...n, unread: false } : n)) });
  },

  markTtInboxRead: () => {
    if (get().ttInboxRead) return;
    set({ ttInboxRead: true });
  },

  markTtFriendsSeen: () => {
    if (get().ttFriendsSeen) return;
    set({ ttFriendsSeen: true });
  },

  resetInterests: () => {
    set({ interests: {} });
    get().pushToast({ text: 'Your suggestions have been reset', aside: 'It’ll know you again in ten minutes.' }, 'sparkles', 'good');
  },

  setReaction: (id, reaction) => {
    const s = get();
    if (s.phase !== 'playing') return;
    const item = getItemById(id);
    if (!item) return;
    const cur = s.interactions[id] || {};
    const counters = { ...s.counters };
    const interests = { ...s.interests };
    const next: InteractionState = { ...cur };
    let firstReaction = false;
    if (cur.reaction === reaction) {
      next.reaction = undefined;
      next.liked = false;
      counters.likes = Math.max(0, counters.likes - 1);
      for (const t of item.tags) interests[t] = Math.max(0, (interests[t] || 0) - 1.0);
      sound.unliked();
    } else {
      const had = !!cur.reaction;
      firstReaction = !had;
      next.reaction = reaction;
      next.liked = true;
      if (!had) counters.likes += 1;
      for (const t of item.tags) interests[t] = Math.max(0, (interests[t] || 0) + 2.4);
      sound.like();
      haptic(12);
    }
    set({ interactions: { ...s.interactions, [id]: next }, counters, interests });
    // Removing or swapping a reaction is free: only a brand-new reaction gives the little hit / moves the clock.
    if (firstReaction) {
      const st = get().stats;
      set({ stats: { ...st, spark: clampStat(st.spark + 1.1) } });
      get().advanceMin(1);
    }
  },

  addComment: (id, text, opts) => {
    const s = get();
    const clean = text.trim();
    if (!clean || s.phase !== 'playing') return;
    const item = getItemById(id);
    const comment: CommentFull = {
      id: uid('you'),
      by: 'you',
      text: clean,
      likes: 1,
      time: 'now',
      name: 'You',
      handle: 'night.scroller',
      avatarUrl: 'assets/avatars/m19.jpg',
      isYou: true,
      replyTo: opts?.replyTo,
      voice: opts?.voice,
    };
    const existing = s.userComments[id] || [];
    const interests = { ...s.interests };
    if (item) for (const t of item.tags) interests[t] = Math.max(0, (interests[t] || 0) + 3.0);
    set({
      userComments: { ...s.userComments, [id]: [...existing, comment] },
      interactions: { ...s.interactions, [id]: { ...(s.interactions[id] || {}), commented: true } },
      counters: { ...s.counters, comments: s.counters.comments + 1 },
      interests,
    });
    const st = get().stats;
    set({ stats: { ...st, spark: clampStat(st.spark + 1.6) } });
    sound.messageOut();
    haptic(10);
    get().advanceMin(2);
    if (item) scheduleAnswers(item, comment);
  },

  showNew: (feedKey) => {
    const s = get();
    const feed = s.feeds[feedKey];
    if (!feed) return;
    const fresh = pendingFor(feedKey, feed.ids, s.timeMin - START_MIN);
    if (fresh.length) set({ feeds: { ...s.feeds, [feedKey]: { ...feed, ids: [...fresh, ...feed.ids] } } });
  },

  addMyStory: (story) => {
    const s = get();
    set({ myStories: [...s.myStories, { ...story, id: uid('mst'), by: 'you', liveAt: s.timeMin - START_MIN }] });
    sound.messageOut();
    get().advanceMin(2);
  },

  clearDeepLink: () => { if (get().deepLink) set({ deepLink: null }); },

  openNotification: (n) => {
    if (get().phase !== 'playing') return;
    get().markNotificationRead(n.id);
    const target: ScreenId = n.target === 'calendar' || n.app === 'calendar' ? 'clock' : (n.target || (n.app === 'screen' ? 'settings' : n.app)) as ScreenId;
    if (isCoreApp(target) && (n.item || n.dm)) set({ deepLink: { app: target, item: n.item, dm: n.dm } });
    get().openApp(target, { thread: n.thread });
  },

  markActivityRead: (app) => {
    const s = get();
    if (!s.activity.some((a) => a.unread && a.app === app)) return;
    set({ activity: s.activity.map((a) => (a.app === app && a.unread ? { ...a, unread: false } : a)) });
  },

  readDm: (key) => {
    const s = get();
    const th = s.dms[key];
    if (!th) return;
    const notifications = s.notifications.some((n) => n.dm === key && n.unread) ? s.notifications.map((n) => (n.dm === key ? { ...n, unread: false } : n)) : s.notifications;
    if (th.unread || notifications !== s.notifications) set({ notifications, dms: { ...s.dms, [key]: { ...th, unread: 0 } } });
  },

  heartDm: (key, msgId) => {
    const th = get().dms[key];
    if (th) set({ dms: { ...get().dms, [key]: { ...th, msgs: th.msgs.map((m) => (m.id === msgId ? { ...m, heart: !m.heart } : m)) } } });
  },

  startDm: (app, person) => {
    const key = `${app}:${person}`;
    if (!get().dms[key]) set({ dms: { ...get().dms, [key]: { key, app, person, unread: 0, online: false, lastAt: get().timeMin, request: true, msgs: [] } } });
    return key;
  },

  sendDm: (key, text, item) => {
    const s = get();
    const clean = text.trim();
    const th = s.dms[key];
    if (!th || (!clean && !item) || s.phase !== 'playing') return;
    set({ dms: { ...s.dms, [key]: { ...th, unread: 0, seen: false, lastAt: s.timeMin, msgs: [...th.msgs, { id: uid('dm'), me: true, t: clean, at: s.timeMin, item }] } } });
    sound.messageOut();
    haptic(10);
    get().advanceMin(1);
    const night = s.nightId;
    const patch = (fn: (t: DmThread) => DmThread) => {
      const cur = get();
      if (cur.nightId !== night || cur.phase !== 'playing' || !cur.dms[key]) return false;
      set({ dms: { ...cur.dms, [key]: fn(cur.dms[key]) } });
      return true;
    };
    const mine = th.msgs.filter((m) => m.me).length;
    window.setTimeout(() => patch((t) => ({ ...t, seen: !t.request })), 900);
    // Longer answers take longer to type.
    const preview = item && !clean ? shareReaction(th.person, item) : dmReply(th.person, clean, th.msgs.filter((m) => !m.me && m.id.startsWith('re')).map((m) => m.t), s.timeMin - START_MIN);
    if (!preview) return;
    window.setTimeout(() => patch((t) => ({ ...t, typing: true })), 1300);
    window.setTimeout(() => {
      const used = (get().dms[key]?.msgs || []).filter((m) => m.id.startsWith('re')).map((m) => m.t);
      const reply = used.includes(preview) && !item ? dmReply(th.person, clean, used, get().timeMin - START_MIN) : preview;
      const ok = patch((t) => ({ ...t, typing: false, online: true, lastAt: get().timeMin, msgs: reply ? [...t.msgs, { id: uid('re'), me: false, t: reply, at: get().timeMin }] : t.msgs }));
      if (ok && reply && get().soundOn) sound.messageIn();
    }, Math.min(5200, 1900 + preview.length * 34) + (mine % 2) * 300);
  },

  addMyPost: (app, caption, media) => {
    const s = get();
    if (s.phase !== 'playing') return;
    const item: PostItem = {
      kind: 'post', id: uid('mine'), app, author: 'you', timeLabel: 'Just now', liveAt: s.timeMin - START_MIN, caption, media: media ? [media] : undefined, mediaType: media ? 'photo' : 'text',
      likes: 0, commentsCount: 0, shares: 0, tags: ['relatable'], valence: {}, comments: [],
    };
    const feedKey = app === 'instagram' ? 'igHome' : 'fbHome';
    const feed = s.feeds[feedKey];
    set({ myPosts: [item, ...s.myPosts], feeds: feed ? { ...s.feeds, [feedKey]: { ...feed, ids: [item.id, ...feed.ids] } } : s.feeds });
    registerMyPost(item);
    sound.messageOut();
    get().advanceMin(3);
    scheduleAnswers(item, null, caption);
  },

  addStoryView: (byKey) => {
    const s = get();
    if (s.phase !== 'playing') return;
    const interests = { ...s.interests };
    for (const t of ['envy', 'travel', 'relationship', 'beauty']) {
      if ((interests[t] || 0) < 1) interests[t] = (interests[t] || 0) + 0.8;
    }
    const stats: Stats = {
      ...s.stats,
      envy: clampStat(s.stats.envy + 1.2),
      numb: clampStat(s.stats.numb + 0.8),
      spark: clampStat(s.stats.spark + 2.0),
    };
    set({ counters: { ...s.counters, storyViews: s.counters.storyViews + 1 }, interests, stats });
    get().advanceMin(1);
  },

  ensureFeed: (key, poolId, initial) => {
    const s = get();
    if (s.feeds[key]) return;
    const pool = getPool(poolId);
    const ids: string[] = pendingFor(key, [], s.timeMin - START_MIN).slice(0, 4);
    for (let i = 0; i < Math.min(initial, pool.length); i++) {
      if (!ids.includes(pool[i].id)) ids.push(pool[i].id);
    }
    set({ feeds: { ...s.feeds, [key]: { ids, index: 0 } } });
  },

  loadMore: (key, poolId) => {
    const s = get();
    const feed = s.feeds[key];
    if (!feed) return;
    const { id, seed } = pickNextId(s, poolId, feed.ids);
    if (!id) return;
    set({
      seed,
      feeds: { ...s.feeds, [key]: { ...feed, ids: [...feed.ids, id] } },
    });
  },

  goNext: (key, poolId) => {
    const s = get();
    if (!s.feeds[key]) s.ensureFeed(key, poolId, 2);
    const st = get();
    const feed = st.feeds[key];
    if (!feed) return;
    if (feed.index + 1 < feed.ids.length) {
      set({ feeds: { ...st.feeds, [key]: { ...feed, index: feed.index + 1 } } });
    } else {
      const { id, seed } = pickNextId(st, poolId, feed.ids);
      if (!id) return;
      set({
        seed,
        feeds: { ...st.feeds, [key]: { ids: [...feed.ids, id], index: feed.index + 1 } },
      });
    }
  },

  goPrev: (key) => {
    const s = get();
    const feed = s.feeds[key];
    if (!feed || feed.index <= 0) return;
    set({ feeds: { ...s.feeds, [key]: { ...feed, index: feed.index - 1 } } });
  },

  sendMessage: (chatId, text) => {
    const s = get();
    const clean = text.trim();
    if (!clean || s.phase !== 'playing') return;
    const timeLabel = clockLabel(s.timeMin);
    const chats = s.chats.map((c) =>
      c.id === chatId
        ? { ...c, unread: 0, messages: [...c.messages, { id: `me-${Date.now()}`, from: 'me' as const, text: clean, time: timeLabel }] }
        : c,
    );
    const repliedTo = s.repliedTo.includes(chatId) ? s.repliedTo : [...s.repliedTo, chatId];
    const notifications = s.notifications.map((n) => (n.thread === chatId && n.unread ? { ...n, unread: false } : n));
    const interests = { ...s.interests };
    interests.meta = Math.max(0, (interests.meta || 0) - 1);
    set({ chats, repliedTo, notifications, interests });
    sound.messageOut();
    haptic(10);
    get().advanceMin(1);

    const session = s.nightId;
    const alive = () => { const c = get(); return c.phase === 'playing' && c.nightId === session; };
    window.setTimeout(() => { if (alive() && !get().typing.includes(chatId)) set({ typing: [...get().typing, chatId] }); }, 900);
    window.setTimeout(() => {
      // A reply queued in one night must never leak into the next night's fresh chats.
      if (!alive()) return;
      const cur = get();
      const thread = cur.chats.find((c) => c.id === chatId);
      const typing = cur.typing.filter((t) => t !== chatId);
      if (!thread) return;
      // Chosen at delivery time so two quick texts get two different replies.
      const used = thread.messages.filter((m) => m.id.startsWith('bot-')).map((m) => m.text);
      const reply = dmReply(chatId, clean, used, cur.timeMin - START_MIN);
      if (!reply) { set({ typing }); return; }
      set({
        typing,
        chats: cur.chats.map((c) =>
          c.id === chatId ? { ...c, messages: [...c.messages, { id: uid('bot'), from: 'them' as const, text: reply, time: clockLabel(cur.timeMin) }] } : c,
        ),
      });
      if (cur.soundOn) sound.messageIn();
    }, 2400);
  },

  markThreadRead: (chatId) => {
    const s = get();
    set({
      chats: s.chats.map((c) => (c.id === chatId && c.unread ? { ...c, unread: 0 } : c)),
      notifications: s.notifications.map((n) => (n.thread === chatId && n.unread ? { ...n, unread: false } : n)),
    });
  },

  setSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),

  applyStoryDread: (amount = 3) => {
    const s = get();
    if (s.phase !== 'playing') return;
    const stats = { ...s.stats, dread: clampStat(s.stats.dread + amount) };
    set({ stats, peaks: { ...s.peaks, dread: Math.max(s.peaks.dread, stats.dread) } });
  },

  viewedNotification: () => {},

  finishGame: (reason) => {
    const s = get();
    if (s.phase !== 'playing') return;
    const snapshot: EndingSnapshot = {
      reason,
      timeMin: s.timeMin,
      stats: { ...s.stats },
      viewedIds: [...s.viewedIds],
      counters: { ...s.counters },
      switches: s.switches,
      opens: { ...s.opens },
      repliedTo: [...s.repliedTo],
      postsByApp: { ...s.viewedByApp },
      interests: { ...s.interests },
      peakDread: s.peaks.dread,
      peakEnvy: s.peaks.envy,
      peakNumb: s.peaks.numb,
      lowestFocus: Math.min(s.lowestFocus, s.stats.focus),
      realityChecksSeen: s.realityChecksSeen.length,
      realityChecksYielded: s.realityChecksYielded.length,
      breathsTaken: s.breathsTaken,
      algorithmsOpened: s.algorithmsOpened,
      searches: s.searchCount,
      creatorsFollowed: [...s.followed],
    };
    set({
      phase: 'ending',
      ending: snapshot,
      endedReason: reason,
      banners: [],
      modal: null,
      modalReturn: null,
      targetThread: null,
      toasts: [],
      locked: true,
      displayOff: false,
      realityCheck: null,
    });
    sound.whooshEnd();
  },
}));

export const selectUnreadCount = (notifications: GameNotification[], target: ScreenId | 'screen'): number => {
  return notifications.filter((n) => n.unread && notifScreen(n) === target).length;
};

export const useTimeInfo = () => {
  const timeMin = useGame((s) => s.timeMin);
  return { ...clockParts(timeMin), parts: clockParts(timeMin) };
};

export type { AppState };

