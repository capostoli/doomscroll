import type { ReelItem, Tag } from '../types';
import { PEOPLE } from '../content/people';
import { resolveImage, unit } from '../content/archive';

export interface LiveRoom {
  key: string;
  /** Minutes of the night during which they are live. */
  from: number;
  to: number;
  title: string;
  topic: string;
  viewers: number;
  image: string;
  tags: Tag[];
  /** What the host says, in order; `at` gates lines to a moment of the night. */
  lines: Array<string | { at: number; text: string }>;
  chat: string[];
  /** How they answer when they notice your message. `{t}` is what you wrote. */
  notice: string[];
}

export const LIVE_ROOMS: LiveRoom[] = [
  {
    key: 'kenji', from: 0, to: 150, title: 'late dinner', topic: 'Food', viewers: 6200, image: 'tt-kenji-pancakes@50,55,1.15', tags: ['asmr', 'food'],
    lines: ['…', 'okay.', 'batter’s been resting since ten.', '…', 'no rush.', 'you can turn the sound up.', 'someone asked about the knife. it was my dad’s.', '…', 'wait for the bubbles. then wait again.', 'one more stack.', { at: 40, text: 'the second plate is for a friend. stop typing.' }, '…', 'thank you for the rose.'],
    chat: ['he’s so calm I’m suspicious', 'the BUBBLES', 'eating cereal to this', 'sound up 🔊', 'what knife is that', 'my roommate thinks someone’s cooking', 'wait again. noted', 'the steam omg', 'say something!!', 'no don’t say anything', 'who’s the second plate for', 'hi from Osaka'],
    notice: ['{h}. hi.', 'mm. good question, {h}.', '{h} is here. welcome.'],
  },
  {
    key: 'cass', from: 0, to: 200, title: 'midnight restock 🧃 come sit', topic: 'Home', viewers: 3900, image: 'tt-cass-restock@50,50,1.2', tags: ['asmr', 'home'],
    lines: ['okay we’re doing the drinks drawer', 'labels out. always labels out.', 'if you’re new here hi I’m Cass, I have three kids and one hobby', '*clink*', 'someone said this is excessive. it’s forty yogurts, Deborah', 'the bins are from my bins video', 'my husband’s asleep, that’s why I’m whispering', 'okay do we do the snack bin or the sad bin', 'poll says snack bin', 'one of you please tell me to go to bed'],
    chat: ['SNACK BIN', 'go to bed cass 😭', 'where are the bins from', 'forty yogurts', 'the clink 😌', 'what’s the sad bin', 'I have one yogurt. it’s expired', 'labels OUT', 'three kids where', 'this fixed me', 'link the drawer'],
    notice: ['hi {h}!! okay {h} says “{t}”', '{h} you’re so right', 'welcome in {h}, grab a yogurt'],
  },
  {
    key: 'clara', from: 0, to: 115, title: 'reading case files (calm voice)', topic: 'Storytime', viewers: 11400, image: 'tt-truecrime@50,45,1.2', tags: ['truecrime', 'storytime'],
    lines: ['so. nineteen ninety four.', 'the porch light was on. remember that.', 'the neighbor said she heard a car at two', 'nobody asked what kind of car', 'we’ll come back to the car', 'I can see you guessing in the chat', 'it’s not the husband', 'okay it might be the husband', 'let me find the page', 'the dog didn’t bark. why didn’t the dog bark'],
    chat: ['it’s the husband', 'THE DOG KNEW THEM', 'why am I listening to this at midnight', 'locking my door brb', 'what kind of car', 'the porch light 😳', 'her voice is so calming about murder', 'part 5 when', 'I’m under my blanket', 'it’s always the husband'],
    notice: ['{h} says “{t}”. hold that thought.', 'interesting, {h}. keep listening.', '{h}, that’s what the detective said too.'],
  },
  {
    key: 'ari', from: 30, to: 300, title: 'b2b with nobody 🎛️ closing set', topic: 'Music', viewers: 2100, image: 'igr-ari-nightlife@50,50,1.2', tags: ['gaming', 'storytime'],
    lines: ['can you hear the low end or is it just me', 'this one’s unreleased, don’t record it. (record it)', 'there are nine people in this room and four are staff', 'okay WATCH this transition', 'that was bad. pretend it was good', 'request line is open and I will ignore it', { at: 160, text: 'someone is making me pancakes after this so I can’t play past five' }, 'three more. okay five more.', 'shoutout to the guy dancing by the fire exit'],
    chat: ['ID???', 'track ID pls', 'the guy by the fire exit 😭', 'this goes so hard in my kitchen', 'nine people is a movement', 'who’s making the pancakes', 'play the one from last week', 'transition was CLEAN', 'I have work at 8', 'my cat is dancing'],
    notice: ['{h} in the chat!! this one’s for you', '“{t}” okay {h} I hear you', '{h} put your phone down and dance'],
  },
  {
    key: 'mitch', from: 84, to: 228, title: '🔴 FUTURES. ALL IN. LFG', topic: 'Finance', viewers: 8800, image: 'tt-mitch-10x@50,50,1.2', tags: ['finance', 'anxiety'],
    lines: ['LET’S GO chat we are LIVE', 'futures just opened. the whole account. no stop loss.', 'stop losses are for people who don’t believe', 'okay small dip. healthy dip.', 'I’m not looking at it', { at: 125, text: 'okay so I’m looking at it' }, { at: 135, text: 'it’s fine. it’s a discount. I’d buy more if I had more' }, { at: 150, text: 'chat somebody say something nice' }, { at: 165, text: 'my dad’s calling. it’s 3 in the morning. why is my dad up' }, { at: 180, text: 'who told my dad about the stream' }, { at: 195, text: 'I’m gonna mute the music for a second' }, { at: 210, text: 'okay. okay I closed it. I closed the position.' }, { at: 218, text: 'I’m gonna call him back.' }],
    chat: ['LFG', 'sir that’s your rent', 'put in a stop loss bro', 'this is better than tv', 'CLOSE IT', 'hold 💎', 'is he ok', 'call your dad', 'inverse him', 'please close it', 'I can’t watch', 'mitch log off man'],
    notice: ['{h} says “{t}”. {h} gets it.', 'thank you {h}. I needed that', '{h} are you in or are you out'],
  },
  {
    key: 'dani', from: 245, to: 373, title: 'not talking. just sitting here.', topic: 'Chatting', viewers: 940, image: 'tt-dani-sign@50,55,1.2', tags: ['meta', 'comfort'],
    lines: ['hi. we’re not doing anything.', '…', 'I turned the comments down. not off.', '…', 'whoever’s still here, unclench your jaw', '…', 'the birds start around five. it’s nice.', 'when this hits ten people I’m ending it. go to sleep.', '…', { at: 320, text: 'there. hear them?' }],
    chat: ['hi dani', '…', 'jaw unclenched', 'how did you know', 'I hear a garbage truck does that count', 'ok I’m going', 'still here', 'me too', 'night everyone', 'goodnight stranger'],
    notice: ['hi {h}.', 'yeah, {h}. me too.', '{h}. go to bed. I mean it nicely.'],
  },
  {
    key: 'jules', from: 285, to: 373, title: 'just got off a 12. ask a nurse', topic: 'Chatting', viewers: 1500, image: 'tt-headache@50,45,1.2', tags: ['health', 'relatable'],
    lines: ['twelve hours. I sat down for four minutes of it.', 'drink water. not a gallon. just water.', 'no I can’t diagnose your knee through the phone', 'is it swollen? then go. is it just loud? it’s fine.', 'why are so many of you awake', 'I’m going to eat a pancake and sleep till two', 'be nice to whoever’s on nights'],
    chat: ['my knee is loud', 'thank you for what you do 🤍', 'is it bad if I haven’t slept', '12 hours omg', 'go eat the pancake', 'what do you do when you can’t sleep', 'my eye is twitching', 'loud knee club'],
    notice: ['{h}, “{t}”. okay. water first.', 'hey {h}. go to sleep.', '{h} I love you but it’s 5 AM'],
  },
];

export const roomsLive = (elapsed: number) => LIVE_ROOMS.filter((r) => r.from <= elapsed && elapsed < r.to);
export const liveRoom = (key: string, elapsed: number) => roomsLive(elapsed).find((r) => r.key === key);

export const linesNow = (room: LiveRoom, elapsed: number): string[] => {
  const timed = room.lines.filter((l): l is { at: number; text: string } => typeof l !== 'string' && l.at <= elapsed);
  // Once the story has moved on, the opening bravado is not repeated.
  if (room.key === 'mitch' && timed.length) return timed.slice(-3).map((l) => l.text);
  return room.lines.filter((l) => typeof l === 'string' || l.at <= elapsed).map((l) => (typeof l === 'string' ? l : l.text));
};

export const viewersNow = (room: LiveRoom, elapsed: number, beat: number): number => {
  const age = Math.max(0, elapsed - room.from);
  const build = Math.min(1, 0.35 + age / 40);
  const fade = room.key === 'dani' ? 1 - 0.75 * Math.min(1, age / 110) : 1;
  const drama = room.key === 'mitch' ? 1 + age / 45 : 1;
  return Math.max(9, Math.round(room.viewers * build * fade * drama * (0.985 + unit(`${room.key}${beat}`) * 0.03)));
};

/** Mitch's account balance: $40,000 at the open, very little by the end. */
export const mitchBalance = (elapsed: number, beat: number): number => {
  const t = Math.max(0, Math.min(1, (elapsed - 84) / 125));
  const curve = t < 0.12 ? 1 + t * 0.9 : 1.108 * (1 - (t - 0.12) / 0.88) ** 1.5;
  if (elapsed >= 209) return 412;
  return Math.max(412, Math.round(40_000 * curve + (unit(`pnl${beat}`) - 0.5) * 900));
};

export const roomReel = (room: LiveRoom): ReelItem => ({
  kind: 'reel', id: `live-${room.key}`, creator: room.key, caption: room.title, sound: '', likes: 0, commentsCount: 0, saves: 0, shares: 0,
  media: resolveImage(room.image, PEOPLE[room.key], true), motion: 'handheld', duration: 60, tags: room.tags, valence: {}, comments: [],
});
