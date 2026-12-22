import type { ContentItem, PostItem, ReelItem } from '../types';
import { agoDate } from './archive';

const post = (n: number, days: number, media: string[], caption: string, likes: number, comments: PostItem['comments'] = [], extra: Partial<PostItem> = {}): PostItem => ({
  kind: 'post', id: `own-${n}`, app: 'instagram', author: 'you', timeLabel: agoDate(days), daysAgo: days, media: media.map((m) => `assets/media/${m}`), mediaType: 'photo', carousel: media.length > 1 ? media.length : undefined,
  caption, likes, commentsCount: comments.length, shares: 0, tags: ['relatable'], valence: { numb: 1 }, comments, ...extra,
});

/** Your own, very normal Instagram account. */
export const OWN_POSTS: PostItem[] = [
  post(1, 41, ['cafe.jpg#c=60,55,1.5,w'], 'day off', 31, [{ by: 'matt', text: 'where is this', likes: 1, time: '5w' }], { location: 'Brooklyn, New York' }),
  post(2, 88, ['city_dusk.jpg#c=40,50,1.4', 'pizza.jpg#c=50,55,1.3', 'cat.jpg#c=50,40,1.4'], 'september so far', 47, [{ by: 'your_mom', text: 'Beautiful. Call me', likes: 3, time: '12w' }]),
  post(3, 140, ['beach.jpg#c=50,60,1.4,f'], 'one (1) beach day', 52, [{ by: 'soft_launch', text: 'invite me next time!!', likes: 2, time: '20w' }], { location: 'Rockaway Beach' }),
  post(4, 201, ['groceries.jpg#c=50,45,1.5'], '$64', 38),
  post(5, 266, ['dog.jpg#c=50,40,1.3'], 'not mine. we had a moment', 71, [{ by: 'catmom_84', text: 'steal him', likes: 4, time: '38w' }], { pinned: true }),
  post(6, 330, ['books.jpg#c=45,50,1.4,w'], 'read 4 of 30 this year. counting the first half of two more', 29),
  post(7, 412, ['rain.jpg#c=50,50,1.3,c'], 'walked home', 33),
  post(8, 505, ['latte.jpg#c=50,50,1.4'], 'first shift ☕️ be nice to me', 64, [{ by: 'internet_auntie', text: 'so proud of you!!', likes: 5, time: '1y' }]),
  post(9, 730, ['city_night.jpg#c=60,50,1.4,f'], 'new city. hi', 88, [{ by: 'your_mom', text: 'So far away ❤️', likes: 6, time: '2y' }], { location: 'New York, New York' }),
];

const reel = (n: number, days: number, media: string, caption: string, likes: number): ReelItem => ({
  kind: 'reel', id: `ownr-${n}`, creator: 'you', caption, sound: 'original audio', likes, commentsCount: 0, saves: 0, shares: 1, media: `assets/media/${media}`, motion: 'handheld', duration: 9, daysAgo: days, tags: ['relatable'], valence: { numb: 1 }, comments: [],
});
export const OWN_REELS: ReelItem[] = [reel(1, 96, 'planewing.jpg#c=50,50,1.3', 'going home for 3 days', 22), reel(2, 317, 'cooking.jpg#c=50,55,1.4,w', 'I made the pasta', 17)];

const BY_ID = new Map<string, ContentItem>([...OWN_POSTS, ...OWN_REELS].map((i) => [i.id, i]));
export const ownItemById = (id: string) => BY_ID.get(id);

const fb = (n: number, days: number, caption: string, likes: number, media?: string, comments: PostItem['comments'] = []): PostItem => ({
  kind: 'post', id: `ownf-${n}`, app: 'facebook', author: 'you', timeLabel: agoDate(days), daysAgo: days, caption, media: media ? [`assets/media/${media}`] : undefined, mediaType: media ? 'photo' : 'text',
  likes, commentsCount: comments.length, shares: 0, tags: ['relatable'], valence: { numb: 1 }, comments,
});
export const OWN_FB: PostItem[] = [
  fb(1, 122, 'thank you for all the birthday messages!!', 41, undefined, [{ by: 'linda', text: 'Card is in the mail dear', likes: 4, time: '17w' }, { by: 'your_mom', text: 'My baby ❤️❤️', likes: 9, time: '17w' }]),
  fb(2, 505, 'started a new job today ☕️', 63, 'latte.jpg#c=50,50,1.4', [{ by: 'brenda', text: 'So proud of you hon!!', likes: 3, time: '1y' }]),
  fb(3, 1630, 'does anyone have a couch', 6, undefined, [{ by: 'trevor', text: 'I have a couch. $80', likes: 1, time: '4y' }]),
];
for (const i of OWN_FB) BY_ID.set(i.id, i);
