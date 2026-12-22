import type { AppId, CommentSeed, ContentItem, PostItem, ReelItem, StorySeed, Tag, Valence } from '../types';
import { PEOPLE } from '../content/people';
import { resolveImage } from '../content/archive';

/**
 * Things that get posted while you are awake. Each unlocks at a minute of the night, shows up in the
 * feeds, on its author's profile and (for some) as a notification. Four storylines run through them:
 * Camille's chalet, the dog on Oak Street, Kenji and Ari, and Mitch's trade.
 */
export interface TonightEntry {
  item: ContentItem;
  app: AppId;
  at: number;
  /** Minute at which the author deletes it. */
  gone?: number;
  notify?: { title: string; body: string; banner?: boolean };
}

const c = (by: string, text: string, likes: number, more: Partial<CommentSeed> = {}): CommentSeed => ({ by, text, likes, time: 'now', ...more });

function reel(app: AppId, at: number, id: string, by: string, img: string, caption: string, hook: string, opts: { likes: number; tags: Tag[]; valence: Valence; comments: CommentSeed[]; lines?: string[]; sound?: string }): TonightEntry['item'] {
  const lines = opts.lines || [];
  return {
    kind: 'reel', id, creator: by, caption, sound: opts.sound || `original sound - ${PEOPLE[by].name}`, media: resolveImage(img, PEOPLE[by], true),
    likes: opts.likes, commentsCount: Math.round(opts.likes * 0.06), saves: Math.round(opts.likes * 0.05), shares: Math.round(opts.likes * 0.08), motion: 'handheld', duration: 15,
    overlays: [{ style: app === 'tiktok' ? 'sticker' : 'caption', text: hook, at: 0, position: 'top' }, ...lines.map((text, i) => ({ style: 'autocap' as const, text, at: 0.1 + (i * 0.88) / lines.length }))],
    tags: opts.tags, valence: opts.valence, comments: opts.comments, liveAt: at,
  } satisfies ReelItem;
}

function post(app: 'instagram' | 'facebook', at: number, id: string, by: string, caption: string, img: string | null, opts: { likes: number; tags: Tag[]; valence: Valence; comments: CommentSeed[]; group?: string; location?: string }): TonightEntry['item'] {
  return {
    kind: 'post', id, app, author: by, timeLabel: 'Just now', caption, media: img ? [resolveImage(img, PEOPLE[by])] : undefined, mediaType: img ? 'photo' : 'text',
    likes: opts.likes, commentsCount: Math.round(opts.likes * (app === 'facebook' ? 0.6 : 0.05)) + opts.comments.length, shares: Math.round(opts.likes * 0.06), tags: opts.tags, valence: opts.valence, comments: opts.comments,
    group: opts.group, location: opts.location, liveAt: at,
  } satisfies PostItem;
}

const GOSSIP: Tag[] = ['storytime', 'outrage', 'luxury'];
const OAK = 'Oak Street Neighborhood Watch';
const PETS = 'Cedar Grove Lost Pets';

export const TONIGHT: TonightEntry[] = [
  // ── Camille ────────────────────────────────────────────────────────────
  {
    app: 'tiktok', at: 9,
    item: reel('tiktok', 9, 'tn-sienna-chalet', 'sienna', 'igp-camille-gstaad@50,50,1.4,c', 'reverse image searched the fireplace 🍵 I’m so sorry #influencergossip #quietluxury', 'the chalet is a rental. here’s the listing.', {
      likes: 4180, tags: GOSSIP, valence: { envy: 3, spark: 11, dread: 2 },
      lines: ['so somebody sent me', 'the fireplace', 'it’s on a rental site', 'six hundred and twelve dollars a night', 'two hundred and fourteen reviews'],
      comments: [c('ex_situ', 'THE FIREPLACE IS OLDER THAN HER PARENTS AND ALSO $612 A NIGHT', 2204, { pinned: true, replies: 9 }), c('accountant_by_day', 'one of the reviews says “great for photos”', 1480, { replies: 5 }), c('livia', 'This is in poor taste.', 212, { replies: 14 }), c('redflagdetector', 'wait I bought her “edited wardrobe” guide', 690)],
    }),
  },
  {
    app: 'instagram', at: 52, notify: { title: 'sienna.spills', body: 'just posted a reel.' },
    item: reel('instagram', 52, 'tn-sienna-host', 'sienna', 'igp-sienna-pipeline_4@50,50,1.3', 'the HOST messaged me. he is so nice. his name is Urs.', 'I heard from the chalet’s owner', {
      likes: 21400, tags: GOSSIP, valence: { spark: 11, envy: 1 },
      lines: ['his name is Urs', 'he says she’s a lovely guest', 'she moved the furniture', 'and she put it back', 'five stars'],
      comments: [c('internet_auntie', 'protect Urs at all costs', 3310, { pinned: true, replies: 6 }), c('clara', 'she put it BACK. that’s a clue.', 1204, { creatorLiked: true }), c('sophie', 'I feel weirdly bad now', 880, { replies: 7 })],
    }),
  },
  {
    app: 'instagram', at: 96, gone: 134, notify: { title: 'camille.curated', body: 'posted for the first time today.', banner: true },
    item: post('instagram', 96, 'tn-camille-notes', 'camille', '🤍', 't:notes:To my community,\\n\\nI have never claimed to own any of the places I am grateful to spend time in.\\n\\nI ask for privacy while I am offline.\\n\\nC.', {
      likes: 12800, tags: ['luxury', 'storytime'], valence: { spark: 8, envy: 2, dread: 2 },
      comments: [c('sienna', 'offline (posted 40 seconds ago)', 9120, { replies: 11 }), c('ex_situ', '“my community” oh we’re in the pipeline', 4400, { replies: 5 }), c('ines', 'Sending you love. Turn your phone off.', 640), c('luckygirl_lex', 'she doesn’t owe anyone anything', 512, { replies: 16 })],
    }),
  },
  {
    app: 'tiktok', at: 141,
    item: reel('tiktok', 141, 'tn-sienna-deleted', 'sienna', 't:dark:SHE DELETED IT', 'step 3 of 6 in under an hour. record pace.', 'she deleted the statement', {
      likes: 58200, tags: GOSSIP, valence: { spark: 10, numb: 2 }, lines: ['it was up for thirty eight minutes', 'I have the screenshot', 'obviously I have the screenshot'],
      comments: [c('notmebrave', 'ok am I the only one who thinks this has gone far enough', 7180, { replies: 22 }), c('lurker_2049', 'I’ve been awake for this entire arc', 5210, { replies: 4 }), c('monday_hater', 'it is 2 in the morning sienna', 2210)],
    }),
  },
  {
    app: 'instagram', at: 208, notify: { title: 'camille.curated', body: 'posted a photo.', banner: true },
    item: post('instagram', 208, 'tn-camille-real', 'camille', 'My name is Camille Roussel. I do accounts payable for a logistics company in Lyon. I saved for the chalet for eleven months and I stayed two nights.\n\nI took 1,400 photos. I have been posting them for a year.\n\nI liked how people spoke to me when they thought I belonged there. That’s all it was. I’m sorry to anyone who bought the guide, I’m refunding it. I’m writing this at my desk.', 's:cafe@60,40,1.4,f', {
      likes: 44100, tags: ['storytime', 'inspiration', 'relatable'], valence: { spark: 9, envy: -6 }, location: 'Lyon, France',
      comments: [c('sienna', 'Ok. This one isn’t a pipeline apology. I’m taking mine down.', 21900, { pinned: true, replies: 8 }), c('unemployed_but_cute', '1,400 photos in two nights is actually an insane work ethic', 18200, { replies: 6 }), c('claudia', 'I’d follow accounts payable Camille.', 9100, { creatorLiked: true }), c('livia', '🤍', 804, { replies: 19 }), c('priya', 'girl the fact that you SAVED for it. you’re better with money than me', 7720, { creatorLiked: true })],
    }),
  },
  // ── The dog on Oak Street ──────────────────────────────────────────────
  {
    app: 'facebook', at: 28,
    item: post('facebook', 28, 'tn-gary-turkey', 'gary', 'Went out in my slippers to see about this dog in front of the yellow house. He won’t take water but he took half a turkey sandwich. Very good manners. Sitting with him a while.', null, {
      likes: 64, tags: ['community', 'cute'], valence: { spark: 5 }, group: OAK,
      comments: [c('deb', 'Gary it is midnight and 38 degrees', 21, { replies: 4 }), c('linda', 'Put a coat on', 34), c('dave', 'What kind of turkey', 9)],
    }),
  },
  {
    app: 'facebook', at: 71, notify: { title: PETS, body: 'Sharon Lee posted in Cedar Grove Lost Pets.' },
    item: post('facebook', 71, 'tn-sharon-search', 'sharon', 'Still nothing on Biscuit. We have driven every street between Oak and Maple twice. If you’re awake please check your garage or under your porch. He’s shy but he will come for cheese. The kids are still up. We told them he’s having a sleepover.', 's:puppy@50,40,1.3', {
      likes: 118, tags: ['community', 'cute', 'family'], valence: { dread: 5, spark: 4 }, group: PETS,
      comments: [c('ashley', 'Sharing in Lake Norman groups 💙', 14), c('jerry', 'Checked the boat house. Will check again at 2.', 41, { replies: 2 }), c('karenw', 'I have reviewed my camera footage from 8 to 11 PM. A dog matching this description crossed my lawn at 9:14 heading toward Oak.', 96, { replies: 7 })],
    }),
  },
  {
    app: 'facebook', at: 102, notify: { title: OAK, body: 'Deb from Oak Street: “WAIT.”', banner: true },
    item: post('facebook', 102, 'tn-deb-wait', 'deb', 'WAIT. Gary does the dog like CHEESE', null, {
      likes: 203, tags: ['community', 'cute'], valence: { spark: 11 }, group: OAK,
      comments: [c('gary', 'He took it out of my hand like a gentleman', 188, { replies: 5 }), c('sharon', 'WHAT DOES HIS LEFT EAR LOOK LIKE', 241, { replies: 3 }), c('gary', 'Folded over', 260), c('sharon', 'I AM GETTING IN THE CAR', 512, { replies: 9 })],
    }),
  },
  {
    app: 'facebook', at: 119, notify: { title: PETS, body: 'Sharon Lee: “HE’S HOME.”', banner: true },
    item: post('facebook', 119, 'tn-biscuit-home', 'sharon', 'HE’S HOME.\n\nHe was sitting in front of our OLD house. We moved off Oak Street in 2021. He walked back and waited for us there.\n\nGary Peterson sat on the curb with him for an hour and a half in his slippers. The kids are awake, everyone is awake, nobody cares. Thank you. Thank you.', 's:puppy@44,40,1.35', {
      likes: 1240, tags: ['cute', 'community', 'family', 'comfort'], valence: { spark: 15, dread: -8 }, group: PETS,
      comments: [c('gary', 'He’s a good dog. Reminded me what it’s like to have somebody wait up.', 902, { pinned: true, replies: 11 }), c('karenw', 'I am crying in my kitchen. The lawn is forgiven.', 644, { replies: 6 }), c('dave', 'Ok this one I believe', 580), c('jerry', 'Good. Going to bed.', 233), c('linda', 'Gary you are coming for supper Sunday and you are bringing Eileen', 412, { replies: 3 })],
    }),
  },
  {
    app: 'facebook', at: 186,
    item: post('facebook', 186, 'tn-gary-shelter', 'gary', 'Can’t sleep. Does the county shelter do visiting hours on weekdays. Asking for myself.', null, {
      likes: 391, tags: ['community', 'comfort', 'cute'], valence: { spark: 9 },
      comments: [c('sharon', '10 to 4. I’ll drive you.', 301, { replies: 4 }), c('trevor', 'I have a crate. Free. For real free.', 144), c('patty', 'Oh Gary 😭', 88)],
    }),
  },
  // ── Kenji and Ari ──────────────────────────────────────────────────────
  {
    app: 'tiktok', at: 38,
    item: reel('tiktok', 38, 'tn-kenji-two', 'kenji', 'igp-kenji-midnight@55,45,1.15', '…', 'cooking for two', {
      likes: 9100, tags: ['food', 'asmr', 'relationship'], valence: { spark: 12 }, sound: 'original sound - slurp.with.kenji',
      comments: [c('girl_dinner', 'TWO???', 4820, { pinned: true, replies: 13 }), c('soft_launch', 'he’s never plated two of anything before. I have watched every video.', 3110, { replies: 6 }), c('hannah', 'Well now.', 980, { creatorLiked: true }), c('caffeine_iv', 'two drinks. TWO. zoom in at 0:07 there’s a hand with black nail polish.', 2760, { replies: 21 })],
    }),
  },
  {
    app: 'instagram', at: 160,
    item: post('instagram', 160, 'tn-ari-bowl', 'ari', 'he made pancakes. I brought dumplings. nobody else was awake', 'igp-ari-dumplings@50,45,1.4', {
      likes: 6240, tags: ['food', 'relationship', 'comfort'], valence: { spark: 10, envy: 3 }, location: 'Brooklyn, NY',
      comments: [c('girl_dinner', 'I KNEW IT. THE NAIL POLISH.', 1930, { replies: 8 }), c('kenji', '…', 4410, { replies: 12 }), c('priya', 'so THAT’S what I smell through the ceiling', 1240, { creatorLiked: true }), c('maya', 'screaming quietly because it’s 2am', 610)],
    }),
  },
  // ── Mitch ──────────────────────────────────────────────────────────────
  {
    app: 'tiktok', at: 84,
    item: reel('tiktok', 84, 'tn-mitch-in', 'mitch', 'tt-mitch-10x@50,50,1.4', 'futures are open. I’m in. size: yes. #trading #overnight', 'I’m all in. watch this.', {
      likes: 2310, tags: ['finance', 'anxiety', 'career'], valence: { dread: 6, spark: 9, envy: 2 }, lines: ['futures just opened', 'I put in the whole account', 'this is not advice', 'this is destiny'],
      comments: [c('finance_gremlin', '“size: yes”', 840, { replies: 4 }), c('dev', 'Please don’t.', 512), c('laid_off_larry', 'bro you have a therapist for this exact thing', 1190, { replies: 5 })],
    }),
  },
  {
    app: 'tiktok', at: 233,
    item: reel('tiktok', 233, 'tn-mitch-out', 'mitch', 'igp-mitch-loss_2@50,40,1.4,c', 'closing the discord. not a bit.', 'ok. I’m done.', {
      likes: 38700, tags: ['finance', 'relatable', 'storytime'], valence: { dread: 4, spark: 8 }, lines: ['I turned four hundred into forty thousand', 'and then I turned that into this', 'I called my dad', 'he asked if I’d eaten'],
      comments: [c('finance_gremlin', '“he asked if I’d eaten” I’m on the floor', 12100, { replies: 7 }), c('priya', 'proud of you. genuinely. log out.', 6620, { creatorLiked: true }), c('owen', 'Bro DM me, agents fix this', 210, { replies: 31 }), c('jules', 'If money stuff ever gets dark, 1-800-GAMBLER is open right now. No judgement.', 8840, { pinned: true, creatorLiked: true })],
    }),
  },
  // ── One-offs ───────────────────────────────────────────────────────────
  {
    app: 'instagram', at: 21,
    item: post('instagram', 21, 'tn-sofia-cereal', 'sofia', 'told you about the 11 PM cereal', 's:bowl@50,50,1.4', {
      likes: 1820, tags: ['food', 'relatable'], valence: { spark: 9 },
      comments: [c('girl_dinner', 'balanced', 310, { replies: 2 }), c('kenji', 'milk first?', 540, { replies: 14 }), c('maya', 'come over I have the good spoon', 120, { creatorLiked: true })],
    }),
  },
  {
    app: 'tiktok', at: 118,
    item: reel('tiktok', 118, 'tn-claire-awake', 'claire', 'igp-claire-cortisol_3@50,50,1.4', 'if you’re seeing this after 1 AM it’s not insomnia it’s your ADRENALS', 'why you’re awake right now', {
      likes: 15300, tags: ['health', 'anxiety'], valence: { dread: 9, spark: 6 }, lines: ['if you’re awake right now', 'that’s not insomnia', 'that’s your adrenals', 'asking for help'],
      comments: [c('jules', 'It’s the phone. It’s in your hand. You’re holding it.', 28800, { pinned: false, replies: 17 }), c('sleepdeprived', 'my adrenals can ask for help in the morning', 9100), c('caffeine_iv', 'I had a coffee at 9 claire', 4120, { replies: 3 })],
    }),
  },
  {
    app: 'facebook', at: 146,
    item: post('facebook', 146, 'tn-dave-lights', 'dave', 'Power’s back on Oak. Utility guy said a squirrel. A SQUIRREL. You’re telling me one squirrel took out six blocks.', null, {
      likes: 97, tags: ['community', 'conspiracy'], valence: { spark: 5, dread: 1 },
      comments: [c('jerry', 'It was a squirrel Dave', 88, { replies: 5 }), c('carl', 'Who does the squirrel work for', 140, { replies: 4 }), c('rick', 'Cedar Grove Daily can confirm: squirrel.', 76)],
    }),
  },
  {
    app: 'instagram', at: 233,
    item: post('instagram', 233, 'tn-maya-awake', 'maya', 'the good kind of can’t sleep.\n\nI keep thinking about how scared I was that this part wouldn’t happen for me. I used to lie here at 3 AM and look at other people’s rings. If that’s you right now: put me on mute, I won’t be offended. Go to bed.', 'igp-maya-rooftop_3@50,45,1.5,c', {
      likes: 8200, tags: ['relationship', 'relatable', 'comfort'], valence: { spark: 8, envy: -3 }, location: 'Brooklyn, NY',
      comments: [c('sofia', 'I’m in the next room. go to sleep.', 1410, { creatorLiked: true, replies: 2 }), c('ceo_overthinking', 'I was literally looking at your ring', 2230, { creatorLiked: true, replies: 6 }), c('ines', '🤍', 220)],
    }),
  },
  {
    app: 'instagram', at: 266,
    item: post('instagram', 266, 'tn-luke-early', 'luke', 'up before the alarm. 41 people said they’re coming. I have made this a personality and now I have to live in it.', 's:coffee@40,50,1.4,c', {
      likes: 1430, tags: ['fitness', 'community', 'relatable'], valence: { spark: 6, envy: 2 },
      comments: [c('gym_ghost', 'I’m one of the 41. I haven’t slept.', 390, { replies: 5 }), c('matt', 'Pasta is already in a bag', 210, { creatorLiked: true })],
    }),
  },
  {
    app: 'tiktok', at: 296,
    item: reel('tiktok', 296, 'tn-dani-five', 'dani', 's:rain@50,50,1.3,c', 'it’s almost five. no hook.', 'hey. you again.', {
      likes: 11900, tags: ['meta', 'comfort', 'relatable'], valence: { spark: 5, dread: -2, focus: 2 }, lines: ['it’s almost five', 'I’m not going to tell you anything new', 'put it across the room', 'I’ll do it if you do it'],
      comments: [c('lurker_2049', 'ok dani. on three.', 7300, { replies: 9 }), c('kai', 'Three. 🤍', 5120, { creatorLiked: true }), c('npc_042', 'I typed “goodnight” four videos ago', 6410, { replies: 5 })],
    }),
  },
  {
    app: 'facebook', at: 338,
    item: post('facebook', 338, 'tn-linda-morning', 'linda', 'Good morning early birds ☕ Harold is already talking to the tomatoes.', null, {
      likes: 74, tags: ['family', 'comfort', 'community'], valence: { spark: 6 },
      comments: [c('robert', 'Good morning Linda. Robert', 31), c('brenda', 'Cinnamon rolls out in 20', 45, { replies: 3 }), c('deb', 'There is zucchini on my porch again', 66, { replies: 2 })],
    }),
  },
];

const BY_ID = new Map(TONIGHT.map((t) => [t.item.id, t]));
export const tonightById = (id: string) => BY_ID.get(id);

export const isLive = (t: TonightEntry, elapsed: number) => t.at <= elapsed && !(t.gone !== undefined && t.gone <= elapsed);

/** Everything visible in an app right now that was posted tonight, newest first. */
export function tonightFor(app: AppId, elapsed: number, kind?: 'post' | 'reel'): TonightEntry[] {
  return TONIGHT.filter((t) => t.app === app && isLive(t, elapsed) && (!kind || t.item.kind === kind)).sort((a, b) => b.at - a.at);
}

const s = (id: string, by: string, liveAt: number, img: string, overlay?: string, extra: Partial<StorySeed> = {}): StorySeed => ({ id, by, liveAt, media: resolveImage(img, PEOPLE[by], true), overlay, ...extra });

/** Stories that appear during the night, ahead of the ones that were up when you unlocked. */
export const TONIGHT_STORIES: Record<'instagram' | 'facebook', StorySeed[]> = {
  instagram: [
    s('st-luke-bed', 'luke', 14, 's:bedroom@50,60,1.4,c', 'in bed. phone down. goodnight.', { caption: 'alarm’s at 5:15' }),
    s('st-camille-time', 'camille', 40, 't:dark:Some of you have too much time.', undefined, { caption: '' }),
    s('st-ari-booth', 'ari', 57, 's:city_night@50,50,1.3', 'doors were an hour ago oops', { location: 'Bushwick' }),
    s('st-sofia-cat', 'sofia', 88, 'igp-sofia-cat_1@50,30,1.4,c', 'he heard the cereal box', { closeFriends: true }),
    s('st-luke-lie', 'luke', 126, 't:dark:ok so I’m still up', undefined, { closeFriends: true }),
    s('st-livia-quote', 'livia', 151, 't:cream:Loyalty is quiet.', undefined, { caption: 'unfollowed 1 account' }),
    s('st-claudia-moon', 'claudia', 198, 's:rain@50,40,1.4,c', 'can’t sleep. listening to this instead.', {}),
    s('st-ari-sunrise', 'ari', 318, 's:city_dusk@50,50,1.3,w', 'home. the joggers are out. I’m the villain.', { location: 'Brooklyn' }),
  ],
  facebook: [
    s('st-gary-curb', 'gary', 33, 's:puppy@42,38,1.6,c', 'Me and my new friend', {}),
    s('st-sharon-home', 'sharon', 122, 's:puppy@50,40,1.4,w', 'HE’S HOME 😭😭😭', {}),
    s('st-brenda-dough', 'brenda', 325, 's:cooking@50,60,1.4,w', 'Cinnamon rolls. Come by.', {}),
  ],
};

export function storiesFor(app: 'instagram' | 'facebook', base: StorySeed[], elapsed: number): StorySeed[] {
  const fresh = TONIGHT_STORIES[app].filter((x) => (x.liveAt || 0) <= elapsed);
  // One bubble per person: whoever posted last comes first, and each person's slides play oldest to newest.
  const people = [...new Set([...fresh].reverse().map((x) => x.by).concat(base.map((x) => x.by)))];
  return people.flatMap((by) => [...base, ...fresh].filter((x) => x.by === by));
}

/** Follower counts that move with the story instead of staying frozen. */
export function followerDrift(key: string, elapsed: number): number {
  const ramp = (from: number, to: number) => Math.max(0, Math.min(1, (elapsed - from) / (to - from)));
  if (key === 'camille') return -0.13 * ramp(15, 200) + 0.21 * ramp(210, 330);
  if (key === 'sienna') return 0.045 * ramp(12, 180) - 0.012 * ramp(212, 300);
  if (key === 'mitch') return -0.06 * ramp(90, 230) + 0.03 * ramp(236, 340);
  if (key === 'kenji' || key === 'ari') return 0.03 * ramp(40, 250);
  if (key === 'maya') return 0.02 * ramp(0, 300);
  return 0;
}
