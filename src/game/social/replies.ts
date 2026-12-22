import type { CommentFull, CommentSeed, ContentItem } from '../types';
import { hydrateComment } from '../content/people';
import { ARCHIVE } from '../content/archive-data';
import { CROWD, hashSeed, unit } from '../content/archive';

/* ─────────────────────────  Reading what someone typed  ───────────────────────── */

export type Intent = 'sleep' | 'question' | 'love' | 'negative' | 'sad' | 'funny' | 'greeting' | 'agree' | 'awake' | 'invite' | 'thanks' | 'sorry' | 'other';

const RULES: Array<[Intent, RegExp]> = [
  ['sad', /\b(sad|lonely|alone|cry(ing)?|depress\w*|anxious|anxiety|scared|hurt(s|ing)?|exhausted|overwhelm|miss (you|him|her|them)|struggling|can.?t do this)\b/i],
  ['sleep', /\b(good ?night|gn|going to (bed|sleep)|sleep(ing)? now|off to bed|logging off|log off|put(ting)? (the|my) phone)\b/i],
  ['awake', /\b(can.?t sleep|still up|still awake|insomnia|wide awake|i.?m up|im up|awake)\b/i],
  ['sorry', /\b(sorry|my bad|apolog)/i],
  ['thanks', /\b(thank(s| you)|thx|ty|appreciate)\b/i],
  ['love', /\b(love|obsessed|gorgeous|beautiful|amazing|iconic|congrat\w*|proud|so good|stunning|perfect|cute)\b|❤|😍|🥹|🤍|🔥/i],
  ['negative', /\b(fake|scam|liar|lie|wrong|hate|cringe|stupid|trash|worst|disagree|nobody asked|bs|gross|embarrassing)\b|🙄|🤮/i],
  ['invite', /\b(coming|be there|see you|let.?s go|count me in|i.?ll come|tomorrow)\b/i],
  ['funny', /\b(lol|lmao+|haha+|dead|i can.?t)\b|😂|😭|💀/i],
  ['greeting', /^\s*(hey+|hi+|hello|yo+|sup|hiya)\b/i],
  ['agree', /\b(same|true|facts|real|yes+|yeah|yep|this|exactly|ok(ay)?)\b/i],
];

export function readIntent(text: string): Intent {
  if (RULES.find(([k]) => k === 'awake')![1].test(text)) return 'awake';
  if (/\?/.test(text) || /^\s*(who|what|when|where|why|how|is|are|do|does|did|can|will|would)\b/i.test(text)) return /\b(sad|alone|cry)/i.test(text) ? 'sad' : 'question';
  return RULES.find(([, re]) => re.test(text))?.[0] || 'other';
}

const STOP = new Set('about after again because before being could doing every from going have here just like maybe more much really should some still than that their them then there these they thing think this those very want were what when where which while will with would your youre dont cant'.split(' '));

/** A word worth echoing back, so replies respond to what was actually written. */
export function topicWord(text: string): string | null {
  const words = text.toLowerCase().replace(/@\S+/g, '').replace(/[^\p{L}\s'’]/gu, ' ').split(/\s+/).filter((w) => w.length > 4 && w.length < 14 && !STOP.has(w.replace(/['’]/g, '')));
  return words.sort((a, b) => b.length - a.length)[0] || null;
}

const pick = <T,>(list: T[], seed: string): T => list[hashSeed(seed) % list.length];

/* ─────────────────────────  Answers to your comments  ───────────────────────── */

const STRANGER: Record<Intent, string[]> = {
  sleep: ['see you in 4 minutes', 'goodnight stranger 🫡', 'nobody who says this goes to bed', 'take me with you'],
  question: ['following for the answer', 'wondering the same thing', 'I think they said it in the last one but I’m not scrolling back', 'google says no but google also says a lot of things', 'someone answer them please I need to know too'],
  love: ['RIGHT??', 'the correct opinion', 'you get it', 'came to say exactly this'],
  negative: ['ok but who asked', 'you’re allowed to just scroll', 'say it louder honestly', 'someone had to say it', 'this comment has a tone'],
  sad: ['hey. hope tonight gets easier 🤍', 'same boat. you’re not the only one up', 'sending you a hug from a complete stranger', 'proud of you for saying it out loud'],
  funny: ['I laughed so loud I woke up my dog', 'sir this is a public forum 😭', 'not this comment sending me', 'stop it I’m in bed'],
  greeting: ['hi 👋', 'hello fellow awake person'],
  agree: ['literally', 'this ^', 'finally someone with sense', 'say it again for the people in the back'],
  awake: ['what time is it where you are', 'we should start a group chat', 'the 2am crew is here', 'day 3 of this for me'],
  invite: ['wait are you actually going', 'save me a spot'],
  thanks: ['wholesome comment section?? here??', 'aw'],
  sorry: ['you’re good', 'accountability in the comments. rare'],
  other: ['this is so specific and yet', 'elaborate', 'I’ve been thinking about this comment for a full minute', 'ok I didn’t think of it like that', 'why is nobody talking about this one', 'underrated comment'],
};

const CREATOR: Record<Intent, string[]> = {
  sleep: ['goodnight 🤍', 'go go go before you see the next one'],
  question: ['good q, doing a part 2 on it', 'answering this tomorrow promise', 'honestly? still figuring it out'],
  love: ['you’re so sweet 😭', 'this made my night', '🤍🤍'],
  negative: ['fair', 'ok ouch but fair', 'you’re entitled to that'],
  sad: ['hey, glad you’re here. go easy on yourself tonight', '🤍 sending love'],
  funny: ['HELP 😭', 'pinning this', 'ok you win the comments'],
  greeting: ['hi hi', '👋'], agree: ['thank you!!', 'exactly'],
  awake: ['go to bed 😭 (says me)', 'ok but why are WE like this'], invite: ['see you there!!', 'holding you to it'],
  thanks: ['no thank YOU', '🤍'], sorry: ['nothing to be sorry for'], other: ['ha, love this', 'ok this is a good point', 'adding this to the next one'],
};

const NEIGHBOR: Record<Intent, string[]> = {
  sleep: ['Goodnight dear', 'Sleep well. Lock your doors.'],
  question: ['Following', 'I was wondering this too', 'Call the non-emergency line they are very nice', 'My cousin would know'],
  love: ['❤️❤️', 'Well said!!', 'So kind of you to say'],
  negative: ['Let’s keep it neighborly please', 'With respect I disagree', 'Interesting…', 'Some of us have lived here 40 years'],
  sad: ['Praying for you hon', 'Come by the house. I mean it.', 'My porch light is on'],
  funny: ['😂😂😂', 'Oh you are BAD', 'Showing my husband this one'],
  greeting: ['Hello there', 'Hi hon! How’s your mother'], agree: ['Amen', 'Exactly right', '👍'],
  awake: ['You should be asleep!!', 'Me too. It’s my hip', 'Try warm milk'], invite: ['Bring a dish', 'We’ll save you a chair'],
  thanks: ['You’re very welcome!!', '❤️'], sorry: ['No harm done'], other: ['Interesting…', 'Hm. Never thought of that', 'DM’d you', 'How’s your mother doing'],
};

const NEIGHBORS = ['linda', 'gary', 'brenda', 'jerry', 'deb', 'robert', 'patty', 'bob', 'karenw', 'mike'];

export interface PlannedReply { delay: number; comment: CommentSeed }

const authorOf = (item: ContentItem) => (item.kind === 'reel' ? item.creator : item.author);

/** Who answers a comment you leave, what they say, and how long it takes them. */
export function planReplies(item: ContentItem, text: string, n: number): PlannedReply[] {
  const intent = readIntent(text);
  const seed = `${item.id}|${text}|${n}`;
  const isFb = item.kind === 'post' && item.app === 'facebook';
  const author = authorOf(item);
  const out: PlannedReply[] = [];
  const word = topicWord(text);
  const bank = isFb ? NEIGHBOR : STRANGER;
  const crowd = isFb ? NEIGHBORS.filter((k) => k !== author) : CROWD;
  const by = pick(crowd, seed);
  let line = pick(bank[intent], seed + 'a');
  if (intent === 'other' && word && unit(seed) > 0.45) line = isFb ? `Don’t get me started on ${word}` : pick([`not “${word}” 😭`, `“${word}” is doing so much work here`, `${word}?? in THIS economy`], seed + 'w');
  out.push({ delay: 5200 + unit(seed + 't') * 6000, comment: { by, text: line, likes: 0, time: 'now' } });
  if (unit(seed + 'c') > 0.42 || intent === 'sad') {
    const deep = ARCHIVE[author];
    out.push({ delay: 13_000 + unit(seed + 'd') * 14_000, comment: { by: author, text: pick(isFb && !deep ? NEIGHBOR[intent] : CREATOR[intent], seed + 'b'), likes: 0, time: 'now', author: true } });
  }
  if (intent === 'negative' || unit(seed + 'e') > 0.62) {
    const second = pick(crowd.filter((k) => k !== by), seed + 'f');
    out.push({ delay: 21_000 + unit(seed + 'g') * 16_000, comment: { by: second, text: pick(bank[intent === 'negative' ? 'agree' : intent], seed + 'h') === line ? pick(bank.funny, seed) : pick(bank[intent === 'negative' ? 'agree' : intent], seed + 'h'), likes: 0, time: 'now' } });
  }
  return out;
}

/* ─────────────────────────  Reply threads  ───────────────────────── */

type Line = [who: 0 | 1 | 2 | 3 | 'op' | 'author', text: string];

/** Written exchanges. Numbers are recurring strangers, `op` is whoever left the parent comment. */
const THREADS: Array<{ when: RegExp; lines: Line[] }> = [
  { when: /cook|make|made|recipe|butter|eat|food|hungry|sourdough|cheese/i, lines: [[0, 'did you make it'], ['op', 'I made toast and thought about it'], [1, 'counts'], [2, 'does it work with margarine'], [1, 'get out'], [2, 'it’s a QUESTION']] },
  { when: /smell|sound|crunch|sizzl|hear|asmr|steam/i, lines: [[0, 'I can smell this'], [1, 'you should get that checked'], [0, 'it’s 1am let me have this'], ['op', 'defending you with my life']] },
  { when: /rich|money|afford|rent|must be nice|broke|luxury|class/i, lines: [[0, 'daddy’s money'], [1, 'and? if my dad had money you’d be hearing about it too'], ['op', 'LMAO fair'], [2, 'my dad has a kayak'], [1, 'that’s generational wealth in this economy']] },
  { when: /work|job|do for|wealth|sponsor|logo|chalet|jet/i, lines: [[0, 'what does she do for work'], [1, 'this is the work'], [2, 'I asked last month and got blocked'], [0, 'so it’s going well then'], ['op', 'we need to unionize']] },
  { when: /tried|works?\b|weeks|routine|sleep|skin|cortisol|gut|supplement|symptom/i, lines: [[0, 'tried this for 2 weeks and it changed my life'], [1, 'which part'], [0, 'I was also on vacation'], [2, 'SO IT WAS THE VACATION'], ['op', 'nobody’s ready for that conversation']] },
  { when: /source|study|doctor|fda|they|prove|research|science|truth/i, lines: [[0, 'source?'], [1, 'do your own research'], [0, 'I did. that’s why I’m asking you'], [1, 'it’s being suppressed'], [2, 'it’s literally on the front page of the site'], [1, 'for now']] },
  { when: /leave|left|him|boyfriend|husband|dump|red flag|deserve/i, lines: [[0, 'leave him'], [1, 'you don’t even know the whole story'], [0, 'I know enough'], ['op', 'I left him in 2023 I’m just here for the plot'], [2, 'queen']] },
  { when: /my ex|ex\b|same guy|dated|date|ghosted/i, lines: [[0, 'my ex did this'], [1, 'is your ex named Tyler'], [0, '…'], [1, 'from Tampa'], [0, 'DM ME'], [2, 'I am not leaving this thread']] },
  { when: /job|hire|hiring|laid|layoff|apply|career|boss|interview|resume/i, lines: [[0, 'just get a better job lol'], [1, 'oh my god why didn’t I think of that'], ['op', 'putting “better” in the search filter now'], [2, '412 applicants in the first hour']] },
  { when: /bot|ai\b|fake|real person|generated|robot/i, lines: [[0, 'this account is a bot'], [1, 'beep boop'], [0, 'prove you’re not'], [1, 'I ate shredded cheese over the sink tonight'], [0, 'ok human confirmed']] },
  { when: /both|politic|vote|council|government|bridge|open|city/i, lines: [[0, 'both sides are the same'], [1, 'here we go'], [2, 'I just came to see if the bridge is open'], [1, 'it’s open'], [2, 'thank you'], [0, 'typical']] },
  { when: /covering|media|news|nobody|talking about/i, lines: [[0, 'why is no one covering this'], [1, 'you are commenting on the coverage'], [0, 'you know what I mean'], ['op', 'I actually don’t']] },
  { when: /name|dog|cat|he.s|good boy|puppy|who.s this/i, lines: [[0, 'what’s his name'], ['author', 'he has nine'], [1, 'I need all of them in order of severity'], [2, 'crying at a stranger’s dog again, day 40']] },
  { when: /form|gym|knee|rep|squat|run|protein|abs/i, lines: [[0, 'form is bad'], [1, 'post yours'], [0, 'I’m injured'], [1, 'from your good form?'], ['op', 'oh he’s cooked']] },
  { when: /where|lamp|from|link|bins?|id\b|coat|couch/i, lines: [[0, 'where’s the lamp from'], [1, 'it’s vintage'], [0, 'where’s the vintage from'], [2, 'it’s always vintage'], [1, 'I found it. it’s from Target. 2019.'], [0, 'I love you']] },
  { when: /close|phone|scroll|sleep|bed|app|goodnight|awake|sign/i, lines: [[0, 'ok on three we all close the app'], [1, 'one'], [2, 'two'], [1, '…'], [0, 'we’re all still here aren’t we'], [2, 'yep']] },
  { when: /part|story|context|deleted|what happened|apolog|statement|tea\b/i, lines: [[0, 'where’s part 2'], [1, 'this IS part 2'], [0, 'where’s part 1'], ['op', 'she deleted it'], [1, 'I have a screen recording'], [0, 'you’re doing the lord’s work']] },
];

const ANY_THREADS: Line[][] = [
  [[0, 'say it again'], ['op', 'no I’m shy now'], [1, 'this is my favorite comment on here']],
  [[0, 'I was looking for this comment'], [1, 'same, scrolled for so long'], ['op', 'happy to serve']],
  [[0, 'I respectfully disagree'], ['op', 'on what'], [0, 'I don’t remember'], [1, 'it’s late']],
  [[0, 'why does this have so many likes'], [1, 'because it’s true'], [0, 'ok'], [2, 'this was a really healthy exchange']],
  [[0, 'the way I read this in their voice'], ['op', '😭😭'], [1, 'now I did too thanks']],
  [[0, 'you didn’t have to say it like that'], ['op', 'but I did'], [1, 'and we thank you'], [2, 'speak for yourself']],
  [[0, 'who else is reading this instead of sleeping'], [1, '🙋'], [2, '🙋‍♀️'], [3, 'present'], ['op', 'go to bed. all of you']],
  [[0, 'this was going to be my comment'], ['op', 'great minds'], [0, 'I typed it and everything']],
  [[0, 'top comment material'], ['op', 'mom I made it'], [1, 'number two. close']],
  [[0, 'I showed this to my mom'], ['op', 'and??'], [0, 'she asked if you’re single'], [1, 'oh we have a storyline']],
  [[0, 'elaborate'], ['op', 'no'], [0, 'fair'], [1, 'respect']],
  [[0, 'ok but why did I laugh this hard'], [1, 'it’s the hour'], [2, 'everything’s funnier after midnight. it’s science'], [0, 'source'], [2, 'me. right now']],
  [[0, 'I felt that in my knees'], ['op', 'stretch'], [0, 'I’m 26'], ['op', 'stretch harder']],
];

const FB_THREADS: Line[][] = [
  [[0, 'Well said'], [1, 'I don’t see what this has to do with anything'], ['op', 'Then keep scrolling Robert'], [1, 'It was just a question. Robert']],
  [[0, 'Following'], [1, 'You can just turn on notifications'], [0, 'How'], [1, 'Three dots'], [0, 'I only see two']],
  [[0, 'My brother in law works for the county he said it’s nothing'], [1, 'That’s what they told him to say'], ['op', 'Can we not do this tonight']],
  [[0, 'Happy birthday!'], ['op', 'It’s not my birthday'], [0, 'Oh. Well, for whenever it is']],
];

function voices(seed: string, isFb: boolean, avoid: string[]): string[] {
  const pool = (isFb ? NEIGHBORS : CROWD).filter((k) => !avoid.includes(k));
  const start = hashSeed(seed);
  return [0, 1, 2, 3].map((i) => pool[(start + i * 7) % pool.length]);
}

/** The replies behind "View N replies". Deterministic, so reopening shows the same argument. */
export function threadFor(parent: CommentFull, item: ContentItem): CommentFull[] {
  const total = parent.replies || 0;
  if (!total || parent.isYou) return [];
  const isFb = item.kind === 'post' && item.app === 'facebook';
  const seed = `${item.id}${parent.id}`;
  // A themed exchange has to pick up on something the comment said; otherwise it is small talk.
  const themed = THREADS.filter((t) => t.when.test(parent.text)).map((t) => t.lines);
  const pool = isFb ? FB_THREADS : unit(seed) > 0.2 && themed.length ? themed : ANY_THREADS;
  const lines = pick(pool, seed).slice(0, Math.max(1, total));
  const who = voices(seed, isFb, [parent.by, authorOf(item)]);
  return lines.map(([w, text], i) => ({
    ...hydrateComment({ by: w === 'op' ? parent.by : w === 'author' ? authorOf(item) : who[w], text, likes: Math.round((parent.likes || 10) * 0.12 * unit(seed + i)), time: parent.time, author: w === 'author' || (w === 'op' && parent.author) }, i),
    id: `${parent.id}-r${i}`, replyTo: parent.id,
  }));
}

/* ─────────────────────────  Comments that arrive while you read  ───────────────────────── */

const ARRIVALS: Record<string, string[]> = {
  food: ['ok now I’m hungry', 'the SOUND', 'my doctor just texted me', 'what temp', 'adding this to the folder of 900 recipes', 'I just stood up'],
  luxury: ['my rent is due in 9 hours', 'the way I live like this in my head', 'who’s holding the camera', 'I put oat milk in a wine glass once'],
  travel: ['checking flights I can’t afford', 'adding to list. list is 200 long', 'my passport expired in 2023'],
  health: ['I have all of these', 'is it bad that I’m eating cereal right now', 'asked my doctor and she sighed', 'number 3 😳'],
  career: ['I start at 9. it’s currently not 9', 'updating my resume rn', 'they told us no layoffs. on a call called “update”'],
  finance: ['I have $41', 'so what I’m hearing is buy', 'my savings account is a feeling'],
  dating: ['he’s typing. he stopped typing.', 'sending this to my group chat', 'I’m the red flag in this one'],
  cute: ['HIS LITTLE FEET', 'I’d take a bullet', 'showing my cat this. she’s unimpressed', 'I needed this tonight'],
  fitness: ['watching this horizontally', 'my knee clicked reading this', 'tomorrow. for real tomorrow'],
  outrage: ['I need to stop reading these', 'what city is this', 'my blood pressure', 'nah this is insane'],
  storytime: ['WAIT', 'I just got here what happened', 'part 2 NOW', 'not me putting the kettle on', 'I’m so invested and I don’t know anyone involved'],
  home: ['how is it that clean', 'where do you put the STUFF', 'I have a chair with clothes on it'],
  meta: ['caught', 'ok ok I’m going', 'how did it know', 'I’ve seen you 3 times tonight'],
  community: ['Following', 'Is this near the Kroger', 'Stay safe everyone', 'Praying'],
  any: ['why is this on my fyp at this hour', 'first (I’m not)', 'who else is up', '😭😭😭', 'no thoughts just this', 'sending to my sister', 'hi from Manila it’s lunchtime here', 'I’ve watched this 6 times'],
};
const FB_ARRIVALS = ['Following', 'Praying 🙏', 'Is this public', 'Who do I call about this', 'Shared', 'How’s your mother', 'I saw this on the other group', 'Thank you for posting', 'Can someone summarize', 'My phone did this by itself sorry'];

export function arrivalFor(item: ContentItem, n: number): CommentFull {
  const isFb = item.kind === 'post' && item.app === 'facebook';
  const prof = ARCHIVE[authorOf(item)];
  const lines = isFb ? FB_ARRIVALS : [...(item.tags as string[]).flatMap((t) => ARRIVALS[t] || []), ...(prof ? prof.fans : []), ...ARRIVALS.any];
  const start = hashSeed(item.id);
  const by = (isFb ? NEIGHBORS : CROWD)[(start + n * 11) % (isFb ? NEIGHBORS : CROWD).length];
  return { ...hydrateComment({ by, text: lines[(start + n * 5) % lines.length], likes: 0, time: 'now' }), id: `arr-${item.id}-${n}` };
}

/* ─────────────────────────  Direct messages  ───────────────────────── */

type Bank = Partial<Record<Intent, string[]>> & { other: string[] };

/** Friends answer what you said, in their own voice. */
export const VOICES: Record<string, Bank> = {
  mom: {
    sleep: ['Goodnight sweetheart. I love you ❤️', 'Good. Sleep tight. Call me tomorrow, not text, CALL'], awake: ['Why are you up?? Is something wrong', 'Put that phone in the kitchen. That’s what I do and I feel wonderful'],
    question: ['I’ll tell you when you call me 😊', 'Ask your father. He’s asleep. Ask him tomorrow'], love: ['I love you more ❤️❤️', 'You’ve always been my sweet one'], sad: ['Oh honey. Do you want me to call? I’m up anyway', 'Whatever it is it will be smaller in the morning. I promise. I’m right here'],
    sorry: ['Nothing to be sorry for. I just like hearing from you'], greeting: ['Hi honey!! You’re up late'], thanks: ['Always ❤️'], other: ['Ok honey. Are you eating enough', 'I sent you an article about sleep. Did you get it', 'Dad says hi. He’s asleep but he would say hi'],
  },
  alex: {
    sleep: ['LMAOO ok go to sleep bro 😭', 'night. don’t make me check on you tomorrow'], awake: ['bro same. it’s so over for us', 'what are you even watching rn'], question: ['idk bro I’m on 4% battery', 'long story. I’ll tell you tomorrow it’s so stupid'],
    funny: ['no bc I’m actually crying', 'I woke up my roommate'], sad: ['hey fr are you good? I can call', 'come over tomorrow. I’ll make the eggs'], negative: ['ok wow', 'said with love I hope'], greeting: ['yoooo', 'oh look who it is 😭'], invite: ['bet', 'say less'],
    love: ['love you too idiot'], other: ['wait that’s crazy', 'real', 'ok that’s the most 2am text I’ve ever gotten', 'I’m screenshotting this'],
  },
  work: { sleep: ['Appreciate the heads up. Get some rest.'], invite: ['Thanks for confirming. See you at 9 sharp.'], agree: ['Thanks for confirming. See you at 9 sharp.'], question: ['Best to go over that in person at 9.'], sorry: ['Let’s talk about it in the morning.'], awake: ['I’d suggest sleep. We open at 9.'], other: ['Noted. See you at 9.', 'Let’s circle back in the morning.', 'It’s quite late. Everything okay?'] },
  claudia: { sleep: ['yes!! phone in the drawer. proud of you 🤍', 'sleep well, I’ll post something slow tomorrow'], awake: ['bestie it’s late 😭 put the phone down', 'ok but me too. there’s a moon thing happening'], question: ['honestly? I think you already know', 'mm ask me when it’s light out'], sad: ['do you want to call? I can just sit here and make tea', 'you don’t have to fix it tonight'], love: ['stoppp 🥹'], funny: ['LMAO you’re the worst'], other: ['wait say more', 'that’s so you', 'I’m writing that one down'] },
  luke: { sleep: ['good. 5:15 comes fast', 'proud of you. see you never at 6'], awake: ['alarm’s in like 4 hours for me and yet here I am', 'same. don’t tell the run club'], invite: ['WAIT really?? meeting at the bridge. bring water', 'I’m putting you on the list. it’s a real list'], question: ['6am. the bridge. it’s always the bridge', 'easy pace I swear'], negative: ['I’ll take that as a no 😂'], sad: ['hey. running optional, breakfast isn’t. come for that part'], funny: ['😂😂'], other: ['ok so is that a yes', 'you’re deflecting', 'noted. still putting you down as a maybe'] },
  sofia: { sleep: ['FINALLY. night 🤍', 'ok same. (I’m not going to)'], awake: ['obviously. what are you eating', 'we are a support group at this point'], question: ['cereal is always the answer', 'ask maya she’s in the next room also awake'], funny: ['I’M IN BED LAUGHING LIKE A VILLAIN', 'stopppp'], sad: ['hey. voice note me. or don’t. I’m here', 'come over, I have the good cereal'], love: ['you’re my favorite insomniac'], other: ['screaming quietly', 'no because WHY is that so true', 'the cat says hi'] },
  maya: { love: ['ahhh thank youuu 🥹', 'I keep looking at it'], sleep: ['goodnight!! I’m right behind you I swear'], awake: ['same. too happy to sleep is that a thing'], question: ['the rooftop!! where we had that awful wine', 'honestly no idea yet, spring?'], sad: ['oh no. want to talk tomorrow? coffee on me'], other: ['haha stop', 'wait I need the full story tomorrow', 'sofia is eating cereal so loudly right now'] },
  matt: { invite: ['yes!! bring gloves'], sleep: ['good plan. pasta tomorrow'], awake: ['carb insomnia. it’s real'], question: ['the answer is always pasta', 'marathon’s in april. don’t remind me'], other: ['haha', 'solid', 'ask me after I eat'] },
  rae: { sleep: ['read two pages first. just two. you’ll be out'], awake: ['chapter 31. it’s not my fault'], question: ['the one with the blue cover. always', 'don’t spoil it!!'], sad: ['I have a book for exactly this. dropping it off tomorrow'], other: ['putting that in my notes app', 'ok poet', 'this is why we’re friends'] },
  theo: { love: ['thank youuu, took 4 hours and one breakdown'], question: ['$40 tabletop, $11 legs, 1 (one) blister', 'nope still a mess behind there'], sleep: ['same, night'], awake: ['I’m reorganizing cables. help'], other: ['ha', 'the cables are winning', 'send me your setup sometime'] },
  ines: { love: ['merci 🤍 the dishwasher says merci too'], question: ['Dona Teresa would know. she knows everything', 'it’s 7am here so you win this one'], sleep: ['bonne nuit 🤍'], awake: ['it’s morning in Lisbon. you’re awake for both of us'], sad: ['come to Lisbon. there’s a sofa. I’ll move it for you'], other: ['ahah', 'you’re funny at this hour', 'the light is just coming in now'] },
  ashley: { love: ['STOPPP I’m gonna cry again 😭💍'], invite: ['YAYYY ok chicken or brisket'], question: ['yes!! October. barn. do NOT ask me what it costs', 'ask Tyler he’s in charge of like one thing'], sleep: ['night!! he’s finally down too (the baby not Tyler)'], awake: ['the baby’s up so I’m up 🙃'], negative: ['wow ok 😂'], other: ['ok but you’re coming to the wedding right??', 'no pressure but the seating chart is already made', 'haha hang on he’s eating something'] },
  trevor: { question: ['It’s in great shape. I did the intro ride twice', '$900. OBO. but like, close to 900'], negative: ['Respect. Could you do $600 tho', 'I know what I have'], agree: ['Sweet. Cash? Tonight?'], sleep: ['ok tomorrow works. morning?'], other: ['Can you do $850. Final. Final final.', 'My wife is asking for an update', 'I’ll throw in the kayak'] },
  brenda: { love: ['Oh you made my night!! 🥞❤️'], question: ['A whole stick. Don’t tell my doctor.', '350 for 12 minutes and DON’T open the door'], sleep: ['Goodnight hon. Cinnamon rolls at 6 if you’re up'], awake: ['Me too!! Dough’s rising. Come sit'], sad: ['Come over. I mean it. There’s always food'], negative: ['Well I never 😂'], other: ['Well?? Did you make them??', 'Butter fixes most of that', 'That reminds me I need eggs'] },
  camille: { love: ['You’re kind 🤍', 'the fireplace says thank you'], question: ['A little of everything', 'I’d rather not say. you understand.'], negative: ['🤍'], sleep: ['Sleep well.'], sad: ['I’m sorry. Truly. It’s a strange hour to be a person'], other: ['Mm.', '🤍', 'You’re up late too, then'] },
};

/** After her second post Camille stops performing, and her messages change with her. */
const CAMILLE_AFTER: Bank = { love: ['thank you. I’ve been shaking for an hour', 'that actually means a lot'], question: ['accounts payable. invoices. I’m good at it', 'ask me anything, I’m done being mysterious'], negative: ['I deserve that. I’m refunding the guide'], sad: ['me too. want to be sad together for a minute?'], sleep: ['go. sleep. one of us should'], other: ['nobody’s talked to me like a normal person in a year', 'my manager follows me. MY MANAGER.', 'I had toast for dinner. just toast.'] };

const FAMOUS_AUTO = ['Thanks for the message! 💌 I read as many as I can. For business: the email in my bio.', 'hi angel! due to volume I can’t reply to everyone 🤍 collabs → link in bio'];

export function dmReply(person: string, text: string, history: string[], elapsed: number): string | null {
  const intent = readIntent(text);
  const bank = person === 'camille' && elapsed >= 208 ? CAMILLE_AFTER : VOICES[person];
  if (!bank) {
    // Big accounts mostly do not answer. One automated reply, then silence.
    return history.length === 0 ? pick(FAMOUS_AUTO, person) : null;
  }
  const used = new Set(history);
  const options = [...(bank[intent] || []), ...bank.other].filter((l) => !used.has(l));
  const word = topicWord(text);
  if (!bank[intent] && word && person !== 'work' && person !== 'camille' && unit(text) > 0.5) {
    const echo = `${word}?? ${person === 'mom' ? 'You’ll have to explain that one to me' : 'ok now you have to explain'}`;
    if (!used.has(echo)) return echo;
  }
  return options[0] || pick(['ok I’m actually falling asleep. talk tomorrow', 'zzz. night for real'], person + history.length);
}

/** Messages friends send on their own as the night goes on. */
export const DM_EVENTS: Array<{ at: number; thread: string; text: string; item?: string }> = [
  { at: 17, thread: 'tt:sofia', text: 'this is you right now', item: 'tt-dani-40min' },
  { at: 82, thread: 'tt:rae', text: 'ok this one got me', item: 'tt-4000-weeks' },
  { at: 144, thread: 'tt:sofia', text: 'SHE DELETED IT', item: 'tn-sienna-deleted' },
  { at: 238, thread: 'tt:matt', text: 'is mitch ok??', item: 'tn-mitch-out' },
  { at: 24, thread: 'ig:luke', text: 'ok in bed. are you' },
  { at: 47, thread: 'fb:brenda', text: 'Did you see about the dog on Oak??' },
  { at: 63, thread: 'ig:claudia', text: 'are you watching the camille thing' },
  { at: 100, thread: 'ig:claudia', text: 'the STATEMENT. claudia needs a debrief (claudia is me)' },
  { at: 121, thread: 'fb:ashley', text: 'BISCUIT 😭😭😭 I’m sobbing' },
  { at: 129, thread: 'ig:luke', text: 'ok I lied I’m also still up' },
  { at: 176, thread: 'fb:trevor', text: 'If not the Peloton, would you want a crate. Gary might need it actually. Never mind' },
  { at: 214, thread: 'ig:camille', text: 'I don’t know why I’m writing to you. I just posted it and I can’t look.' },
  { at: 216, thread: 'ig:claudia', text: 'did you read it. I’m not okay' },
  { at: 268, thread: 'ig:luke', text: 'run starts in 2 hrs. it’s fine. this is fine.' },
  { at: 330, thread: 'fb:brenda', text: 'Cinnamon rolls are OUT. Door’s open' },
  { at: 352, thread: 'ig:ines', text: 'you were online all night 🤍 go lie down a little' },
];

const REACTIONS: Record<string, string[]> = {
  sofia: ['CRYING', 'why is this you', 'sending this to maya immediately'], maya: ['stoppp 😭', 'this is so us'], luke: ['haha ok that got me', 'saving this for the run club chat'], claudia: ['not you sending me this at this hour 😭', 'ok but the lighting'],
  matt: ['lmao', 'accurate'], rae: ['I feel seen and I hate it', 'ok that’s art'], theo: ['ha'], ashley: ['OMG 😂😂', 'showing Tyler'], brenda: ['Oh this is a hoot 😂', 'How do I save this hon'], trevor: ['lol. still have the peloton btw'], linda: ['Very cute dear ❤️', 'I don’t understand it but I love that you sent it'],
};
/** What a friend says when you send them a post. */
export const shareReaction = (person: string, itemId: string): string | null => (REACTIONS[person] ? pick(REACTIONS[person], person + itemId) : null);
