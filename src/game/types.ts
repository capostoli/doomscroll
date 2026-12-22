export type AppId = 'tiktok' | 'instagram' | 'facebook';

export type MiniAppId =
  | 'messages'
  | 'photos'
  | 'settings'
  | 'clock'
  | 'weather'
  | 'camera'
  | 'music'
  | 'notes'
  | 'calculator'
  | 'reminders'
  | 'phone'
  | 'mail'
  | 'safari'
  | 'wallet'
  | 'podcasts'
  | 'files'
  | 'maps'
  | 'health'
  | 'calendar';

export type ScreenId = 'lock' | 'home' | AppId | MiniAppId;

export type SkinTone = 'fair' | 'sand' | 'bronze' | 'umber' | 'espresso';
export type HandSide = 'left' | 'right';
export type PhoneFinish = 'graphite' | 'copper' | 'sage' | 'cobalt' | 'ivory';
export type WallpaperId = 'midnight' | 'ember' | 'aurora' | 'mono' | 'bloom' | 'noir';
export type ClockStyle = 'ios' | 'editorial' | 'minimal';

export interface Customization {
  skin: SkinTone;
  hand: HandSide;
  finish: PhoneFinish;
  wallpaper: WallpaperId;
  clock: ClockStyle;
  displayName: string;
}

export type Tag =
  | 'dread'
  | 'news'
  | 'world'
  | 'outrage'
  | 'anxiety'
  | 'health'
  | 'conspiracy'
  | 'envy'
  | 'luxury'
  | 'travel'
  | 'fitness'
  | 'glowup'
  | 'career'
  | 'finance'
  | 'dating'
  | 'relationship'
  | 'relatable'
  | 'ragebait'
  | 'storytime'
  | 'truecrime'
  | 'ai'
  | 'cute'
  | 'comfort'
  | 'food'
  | 'asmr'
  | 'inspiration'
  | 'nostalgia'
  | 'beauty'
  | 'fashion'
  | 'home'
  | 'family'
  | 'community'
  | 'tech'
  | 'science'
  | 'meta'
  | 'sports'
  | 'gaming';

export interface Valence {
  dread?: number;
  envy?: number;
  numb?: number;
  spark?: number;
  focus?: number;
}

export interface Person {
  name: string;
  handle: string;
  avatar: string;
  avatarUrl?: string;
  verified?: boolean;
  followers?: string;
  bio?: string;
  /** Extended creator profile fields (used on full creator pages). */
  following?: string;
  category?: string;
  location?: string;
  link?: string;
  /** Internal archetype label, shown in the "why" sheet and recaps as satire. */
  archetype?: string;
  /** One-line pinned "quote" / bio link label shown on creator pages. */
  linkLabel?: string;
  /** Platforms this creator actually posts on. */
  platforms?: AppId[];
  /** How many accounts this creator follows (fallback derived if omitted). */
  followersExact?: number;
  /** Satirical note on when/how often this creator posts (shown in the feed's file). */
  postingPattern?: string;
}

export interface CommentSeed {
  /** Voice comment length in seconds; `text` is the transcript. */
  voice?: number;
  by: string;
  text: string;
  likes: number;
  time?: string;
  creatorLiked?: boolean;
  pinned?: boolean;
  replies?: number;
  author?: boolean;
}

export interface CommentFull extends CommentSeed {
  id: string;
  /** Set on replies: the id of the comment they answer. */
  replyTo?: string;
  name: string;
  handle: string;
  avatarUrl: string;
  isYou?: boolean;
}

export type OverlayStyle =
  | 'headline'
  | 'subtitle'
  | 'breaking'
  | 'note'
  | 'message'
  | 'tweet'
  | 'quote'
  | 'chip'
  | 'ticker'
  | 'lowerThird'
  | 'meme'
  | 'poll'
  | 'stat'
  /** Native TikTok/IG-style raw text overlays (white with black outline, centered). */
  | 'caption'
  /** Black text in stacked white rounded boxes — the classic TikTok text sticker. */
  | 'sticker'
  /** White all-caps condensed text on red boxes — the news/commentary reel format. */
  | 'redbox'
  /** Full-width black bar with white all-caps clip-channel headline. */
  | 'banner'
  /** Word-highlighted auto-captions near the bottom; `sub` is the highlighted word(s). */
  | 'autocap';

export interface ReelOverlay {
  style: OverlayStyle;
  text: string;
  sub?: string;
  kicker?: string;
  at?: number;
  accent?: string;
  position?: 'top' | 'center' | 'bottom' | 'lower';
  /** For `poll` overlays: the options and their vote shares. */
  options?: Array<{ label: string; pct: number }>;
}

export type Motion = 'zoomIn' | 'zoomOut' | 'panLeft' | 'panRight' | 'panUp' | 'handheld' | 'static';

export interface ReelItem {
  kind: 'reel';
  id: string;
  creator: string;
  caption: string;
  hashtags?: string[];
  sound: string;
  likes: number;
  commentsCount: number;
  saves: number;
  shares: number;
  media: string;
  /** Optional local looping video background (e.g. `assets/video/foo.mp4`); `media` remains the poster + thumbnail. */
  video?: string;
  /** TikTok photo-mode carousel: multiple photos that auto-advance with dots, like a photo post. */
  slides?: string[];
  motion?: Motion;
  duration?: number;
  overlays?: ReelOverlay[];
  tags: Tag[];
  valence: Valence;
  comments: CommentSeed[];
  ad?: boolean;
  captionTheme?: 'dark' | 'light';
  location?: string;
  filter?: 'none' | 'warm' | 'cool' | 'noir' | 'vivid' | 'vhs';
  /** Platform AI-generated content label (TikTok / Instagram / Facebook). */
  aiGenerated?: boolean;
  /** Pinned on the creator's video grid. */
  pinned?: boolean;
  /** How long ago it was posted; archive items only. */
  daysAgo?: number;
  /** Minutes after 11:47 PM at which this goes live (posts published during the night). */
  liveAt?: number;
  /** TikTok Shop product anchor shown above the caption. */
  product?: { name: string; price: string; sold?: string };
}

export interface PostItem {
  kind: 'post';
  id: string;
  app: 'instagram' | 'facebook';
  author: string;
  location?: string;
  timeLabel: string;
  caption: string;
  media?: string[];
  mediaType?: 'photo' | 'video' | 'link' | 'text' | 'reel' | 'marketplace';
  videoBadge?: string;
  carousel?: number;
  link?: { domain: string; source: string; headline: string; image?: string; dek?: string };
  likes: number;
  commentsCount: number;
  shares?: number;
  tags: Tag[];
  valence: Valence;
  comments: CommentSeed[];
  suggested?: boolean;
  sponsored?: boolean;
  group?: string;
  memory?: string;
  ctaLabel?: string;
  price?: string;
  durationLabel?: string;
  featured?: CommentSeed;
  event?: { title: string; date: string; place: string };
  /** Platform AI-generated content label. */
  aiGenerated?: boolean;
  /** Pinned on the creator's profile grid. */
  pinned?: boolean;
  /** How long ago it was posted; archive items only. */
  daysAgo?: number;
  /** Minutes after 11:47 PM at which this goes live (posts published during the night). */
  liveAt?: number;
  /** Creator key for a collab post (shown as "handle and @collab"). */
  collabWith?: string;
}

export type ContentItem = ReelItem | PostItem;

export interface StorySeed {
  id: string;
  by: string;
  media: string;
  caption?: string;
  overlay?: string;
  music?: string;
  location?: string;
  filter?: 'none' | 'warm' | 'cool' | 'vivid';
  /** Minutes after 11:47 PM at which this story appears. */
  liveAt?: number;
  /** Fixed age label (highlights). */
  ageLabel?: string;
  closeFriends?: boolean;
}

export type NotifApp =
  | 'messages'
  | 'instagram'
  | 'tiktok'
  | 'facebook'
  | 'calendar'
  | 'clock'
  | 'settings'
  | 'health'
  | 'mail'
  | 'screen';

export interface GameNotification {
  id: string;
  app: NotifApp;
  title: string;
  body: string;
  timeLabel: string;
  group?: string;
  unread?: boolean;
  thread?: string;
  target?: AppId | MiniAppId;
  eventMin?: number;
  accent?: string;
  initial?: boolean;
  /** Post or reel this is about. */
  item?: string;
  /** Direct-message thread this is about. */
  dm?: string;
}

export interface DmMsg {
  id: string;
  me: boolean;
  t: string;
  at: number;
  heart?: boolean;
  /** A post or reel sent in the chat. */
  item?: string;
}

export interface DmThread {
  key: string;
  app: 'ig' | 'fb' | 'tt';
  person: string;
  unread: number;
  online: boolean;
  /** Clock minute of the last message. */
  lastAt: number;
  msgs: DmMsg[];
  typing?: boolean;
  seen?: boolean;
  /** You wrote to someone who doesn't follow you. */
  request?: boolean;
}

export interface ActivityItem {
  id: string;
  app: AppId;
  by: string;
  kind: 'likes' | 'comments' | 'follows';
  text: string;
  at: number;
  unread: boolean;
  itemId?: string;
  thumb?: string;
}

export interface ChatMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  time: string;
  eventAt?: number;
}

export interface ChatThread {
  id: string;
  person: string;
  avatarUrl?: string;
  name: string;
  unread: number;
  messages: ChatMessage[];
}

export interface BannerNotification extends GameNotification {
  bannerId: string;
}

export interface Toast {
  id: number;
  text: string;
  icon?: string;
  tone?: 'default' | 'warn' | 'good';
}

/** A toast whose joke belongs to the narrator, not the phone: `aside` surfaces outside the screen. */
export type ToastText = string | { text?: string; aside: string };

export interface InteractionState {
  liked?: boolean;
  reaction?: 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';
  saved?: boolean;
  shared?: boolean;
  reposted?: boolean;
  followedAuthor?: boolean;
  commented?: boolean;
  clickedAd?: boolean;
  notInterested?: boolean;
  claimed?: boolean;
  linkCopied?: boolean;
}

export type EndingReason = 'putdown' | 'alarm';

export type Phase = 'title' | 'playing' | 'ending';

export interface Stats {
  dread: number;
  envy: number;
  numb: number;
  focus: number;
  spark: number;
}

export interface Counters {
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  follows: number;
  adsClicked: number;
  claims: number;
  reposts: number;
  linksCopied: number;
  storyViews: number;
}

export interface EndingSnapshot {
  reason: EndingReason;
  timeMin: number;
  stats: Stats;
  viewedIds: string[];
  counters: Counters;
  switches: number;
  opens: Record<AppId, number>;
  repliedTo: string[];
  postsByApp: Record<AppId, number>;
  interests: Record<string, number>;
  peakDread: number;
  peakEnvy: number;
  peakNumb: number;
  lowestFocus?: number;
  /** Reality checks: how many appeared, how many were dismissed with "keep scrolling", breaths taken. */
  realityChecksSeen?: number;
  realityChecksYielded?: number;
  breathsTaken?: number;
  algorithmsOpened?: number;
  searches?: number;
  creatorsFollowed?: string[];
}

export type ModalId = null | 'customize' | 'pause' | 'research' | 'help' | 'insights' | 'putdown';

export interface SettingsState {
  lowPower: boolean;
  wifi: boolean;
  bluetooth: boolean;
  bedtimeAlarm: boolean;
  focusMode: boolean;
  brightness: number;
  trueTone: boolean;
}

