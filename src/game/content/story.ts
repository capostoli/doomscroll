import type { ChatThread, GameNotification } from '../types';

export const INITIAL_NOTIFICATIONS: GameNotification[] = [
  {
    id: 'init-msg-mom', app: 'messages', title: 'Mom', body: 'Call me when you’re free xx', timeLabel: '10:42 PM',
    unread: true, thread: 'mom', target: 'messages',
  },
  {
    id: 'init-ig-live', app: 'instagram', title: 'Instagram', body: 'sofia.eats and 3 others went live.', timeLabel: '9:47 PM',
    unread: true, target: 'instagram',
  },
  {
    id: 'init-tt-live', app: 'tiktok', title: 'TikTok', body: 'ellie.reads and 2 others are LIVE.', timeLabel: '10:52 PM',
    unread: true, target: 'tiktok',
  },
  {
    id: 'init-cal', app: 'calendar', title: 'Calendar', body: 'Tomorrow · 9:00 AM — Opening shift', timeLabel: '8:00 PM',
    unread: false, target: 'clock',
  },
  {
    id: 'init-fb-comment', app: 'facebook', title: 'Facebook', body: '3 people reacted to your comment on “Oak Street Neighborhood Watch”.', timeLabel: '10:18 PM',
    unread: true, target: 'facebook',
  },
  {
    id: 'init-tt-likes', app: 'tiktok', title: 'TikTok', body: 'Your comment got 12 new likes.', timeLabel: '9:05 PM',
    unread: true, target: 'tiktok',
  },
  {
    id: 'init-ig-mention', app: 'instagram', title: 'Instagram', body: 'claudiasundays mentioned you in a story.', timeLabel: '8:34 PM',
    unread: true, target: 'instagram',
  },
];

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'mom', person: 'mom', name: 'Mom', avatarUrl: 'assets/avatars/w85.jpg', unread: 1,
    messages: [
      { id: 'mom-0', from: 'them', text: 'Call me when you’re free xx', time: '10:42 PM' },
    ],
  },
  {
    id: 'alex', person: 'alex', name: 'Alex', avatarUrl: 'assets/avatars/m86.jpg', unread: 0,
    messages: [
      { id: 'alex-0', from: 'them', text: 'yo did you see that video I sent you 😭', time: '9:18 PM' },
      { id: 'alex-1', from: 'me', text: 'which one', time: '9:21 PM' },
      { id: 'alex-2', from: 'them', text: 'the one about the guy who quit his job to make candles', time: '9:21 PM' },
      { id: 'alex-3', from: 'them', text: 'anyway. you’re still up aren’t you', time: '9:22 PM' },
    ],
  },
  {
    id: 'work', person: 'daniel', name: 'Daniel (Work)', avatarUrl: 'assets/avatars/m45.jpg', unread: 0,
    messages: [
      { id: 'work-0', from: 'them', text: 'Opening shift tomorrow at 9:00. The checklist is in your inbox.', time: '8:40 PM' },
      { id: 'work-1', from: 'them', text: 'Thanks again for covering. See you bright and early.', time: '8:41 PM' },
    ],
  },
];

export const CHAT_INFO: Record<string, { name: string; avatarUrl: string; role: string }> = {
  mom: { name: 'Mom', avatarUrl: 'assets/avatars/w85.jpg', role: 'Mom' },
  alex: { name: 'Alex', avatarUrl: 'assets/avatars/m86.jpg', role: 'Best friend' },
  daniel: { name: 'Daniel (Work)', avatarUrl: 'assets/avatars/m45.jpg', role: 'Manager · Opening shift' },
};

export interface StoryEvent {
  id: string;
  elapsed: number;
  notification: Omit<GameNotification, 'timeLabel'>;
  chat?: { thread: string; text: string };
  banner?: boolean;
  kind?: 'alarm' | 'normal';
}

export const STORY_EVENTS: StoryEvent[] = [
  {
    id: 'ev-bedtime', elapsed: 13,
    notification: { id: 'ev-bedtime', app: 'clock', title: 'Bedtime · Wind down', body: 'Your 12:00 AM wind-down alarm went off. Time to put the phone down.', unread: true, target: 'clock' },
    banner: true,
  },
  {
    id: 'ev-mom-news', elapsed: 31,
    notification: { id: 'ev-mom-news', app: 'messages', title: 'Mom', body: 'Did you see the news? Are you okay? Call me tomorrow xx', unread: true, thread: 'mom', target: 'messages' },
    chat: { thread: 'mom', text: 'Did you see the news? Are you okay? Call me tomorrow xx' },
    banner: true,
  },
  {
    id: 'ev-work', elapsed: 65,
    notification: { id: 'ev-work', app: 'messages', title: 'Daniel (Work)', body: 'Quick reminder — you’re opening tomorrow at 9:00 AM. Don’t be late.', unread: true, thread: 'work', target: 'messages' },
    chat: { thread: 'work', text: 'Quick reminder — you’re opening tomorrow at 9:00 AM. Don’t be late.' },
    banner: true,
  },
  {
    id: 'ev-alex', elapsed: 107,
    notification: { id: 'ev-alex', app: 'messages', title: 'Alex', body: 'bro you up?', unread: true, thread: 'alex', target: 'messages' },
    chat: { thread: 'alex', text: 'bro you up?' },
    banner: true,
  },
  {
    id: 'ev-news-push', elapsed: 148,
    notification: { id: 'ev-news-push', app: 'tiktok', title: 'Daily Brief Now', body: 'BREAKING: Officials extend emergency alert through the night.', unread: true, target: 'tiktok' },
    banner: true,
  },
  {
    id: 'ev-battery-20', elapsed: 253,
    notification: { id: 'ev-battery-20', app: 'settings', title: 'Low Battery', body: 'Battery is at 20%. Low Power Mode is now on.', unread: false, target: 'settings' },
    banner: true,
  },
  {
    id: 'ev-maya-post', elapsed: 233,
    notification: { id: 'ev-maya-post', app: 'instagram', title: 'Instagram', body: 'maya_lin posted for the first time in a while.', unread: true, target: 'instagram' },
    banner: true,
  },
  {
    id: 'ev-screentime', elapsed: 297,
    notification: { id: 'ev-screentime', app: 'screen', title: 'Screen Time', body: 'Your average screen time is up 47% this week. 6h 12m per day.', unread: false, target: 'settings' },
    banner: true,
  },
  {
    id: 'ev-battery-10', elapsed: 325,
    notification: { id: 'ev-battery-10', app: 'settings', title: 'Low Battery', body: '10% battery remaining. Please connect to a charger.', unread: false, target: 'settings' },
    banner: true,
  },
  {
    id: 'ev-mom-morning', elapsed: 360,
    notification: { id: 'ev-mom-morning', app: 'messages', title: 'Mom', body: 'Sweetheart, are you awake? I made too much coffee. Call me when you get up. I love you.', unread: true, thread: 'mom', target: 'messages' },
    chat: { thread: 'mom', text: 'Sweetheart, are you awake? I made too much coffee. Call me when you get up. I love you.' },
    banner: true,
  },
  {
    id: 'ev-alarm', elapsed: 373, kind: 'alarm',
    notification: { id: 'ev-alarm', app: 'clock', title: 'Alarm', body: 'Wake up · Early shift', unread: false, target: 'clock' },
    banner: false,
  },
];

export const BOT_REPLIES: Record<string, string[]> = {
  mom: ['Goodnight sweetheart. I love you ❤️', 'I’m glad you’re okay. Sleep now, okay? Talk tomorrow.'],
  alex: ['LMAOO ok go to sleep bro 😭', 'night. don’t make me check on you tomorrow'],
  work: ['Thanks for confirming. See you at 9 sharp.', 'Appreciate the heads up. Get some rest.'],
};

export const APPS_INFO: Record<string, { name: string; color: string; gradient: string }> = {
  tiktok: { name: 'TikTok', color: '#FE2C55', gradient: 'linear-gradient(135deg,#25F4EE,#000 45%,#FE2C55)' },
  instagram: { name: 'Instagram', color: '#E1306C', gradient: 'linear-gradient(135deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)' },
  facebook: { name: 'Facebook', color: '#1877F2', gradient: 'linear-gradient(135deg,#1877F2,#0B5ED7)' },
  messages: { name: 'Messages', color: '#34C759', gradient: 'linear-gradient(135deg,#5EE679,#0BBE3E)' },
  calendar: { name: 'Calendar', color: '#FF3B30', gradient: 'linear-gradient(135deg,#FF6B61,#D70015)' },
  clock: { name: 'Clock', color: '#1C1C1E', gradient: 'linear-gradient(135deg,#3A3A3C,#000)' },
  settings: { name: 'Settings', color: '#8E8E93', gradient: 'linear-gradient(135deg,#AEAEB2,#636366)' },
  screen: { name: 'Settings', color: '#8E8E93', gradient: 'linear-gradient(135deg,#AEAEB2,#636366)' },
  health: { name: 'Health', color: '#FF2D55', gradient: 'linear-gradient(135deg,#FF6482,#FF2D55)' },
  mail: { name: 'Mail', color: '#007AFF', gradient: 'linear-gradient(135deg,#5AC8FA,#007AFF)' },
  photos: { name: 'Photos', color: '#FF9500', gradient: 'linear-gradient(135deg,#FFCC00,#FF3B30)' },
};
