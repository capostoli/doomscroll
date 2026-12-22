import type { CommentFull, CommentSeed, Person, Valence } from '../types';

export const AV = (file: string) => `assets/avatars/${file}.jpg`;
export const MEDIA = (name: string) => `assets/media/${name}.jpg`;

export function personAvatar(p: Person): string {
  return p.avatarUrl || AV(p.avatar);
}

export const PEOPLE: Record<string, Person> = {
  you: { name: 'You', handle: 'night.scroller', avatar: 'm19', followers: '284', following: '319', bio: 'brooklyn · coffee · trying to read more' },
  // ── Creators & accounts ────────────────────────────────────────────────
  dailybrief: { name: 'Daily Brief Now', handle: 'dailybriefnow', avatar: 'm32', avatarUrl: MEDIA('ai_tt-news-alert'), verified: true, followers: '2.4M', bio: 'Breaking news, faster than your alarm.' },
  chloe: { name: 'Chloe', handle: 'chloe.talks', avatar: 'w33', followers: '881K', bio: 'overthinking out loud' },
  dre: { name: 'Dre', handle: 'rentgen.z', avatar: 'm22', avatarUrl: 'assets/avatars/ai_dre.jpg', followers: '122K', bio: 'rent is too high. that is the whole channel.' },
  sam: { name: 'Sam', handle: 'tech.burnout', avatar: 'm45', followers: '233K', bio: 'laid off. still online.' },
  weatherwire: { name: 'Weather Wire', handle: 'weatherwire', avatar: 'm52', avatarUrl: MEDIA('ai_tt-flood'), verified: true, followers: '1.1M', bio: 'Weather is getting weirder.' },
  deeppill: { name: 'Dee', handle: 'deeppill.podcast', avatar: 'm57', followers: '540K', bio: 'do your own research (but only on this app)' },
  livia: { name: 'Livia', handle: 'luxelivia', avatar: 'w82', verified: true, followers: '1.8M', bio: 'curating the life you wish you had' },
  tara: { name: 'Tara Chen', handle: 'fitwithtara', avatar: 'w68', verified: true, followers: '964K', bio: '5AM club. no excuses.' },
  cole: { name: 'Cole', handle: '4am.bro', avatar: 'm11', followers: '410K', bio: 'discipline > sleep' },
  nia: { name: 'Nia', handle: 'datingdiary', avatar: 'w35', followers: '302K', bio: 'dating in this economy' },
  len: { name: 'Dr. Len', handle: 'redflag.radio', avatar: 'w90', followers: '210K', bio: 'therapist. yes, that was a red flag.' },
  marco: { name: 'Marco', handle: 'chefmarco.cooks', avatar: 'm4', verified: true, followers: '1.2M', bio: 'restaurant food at home' },
  benny: { name: "Benny's mom", handle: 'goldenbenny', avatar: 'w26', avatarUrl: MEDIA('ai_tt-rain-dog'), followers: '3.1M', bio: 'my dog is my whole personality' },
  tax: { name: 'Tax the Cat', handle: 'catnamedtax', avatar: 'w48', avatarUrl: MEDIA('ai_tt-cat-rent'), followers: '2.2M', bio: 'he owes me money' },
  kai: { name: 'Kai', handle: 'calmwithkai', avatar: 'm41', followers: '440K', bio: 'soft reminders for hard days' },
  sana: { name: 'Sana', handle: 'studywithsana', avatar: 'w6', followers: '690K', bio: 'med school · notion · iced coffee' },
  nora: { name: 'Nora', handle: 'candlecorner.co', avatar: 'w55', followers: '88K', bio: 'I quit my job to pour wax' },
  nightdesk: { name: 'The Night Desk', handle: 'thenightdesk', avatar: 'm64', avatarUrl: MEDIA('ai_tt-4000-weeks'), verified: true, followers: '1.3M', bio: 'notes on the internet, written after midnight' },
  clara: { name: 'Clara', handle: 'coldcaseclara', avatar: 'w72', followers: '1.5M', bio: 'part 4 is always coming' },
  jules: { name: 'Jules, RN', handle: 'nightshift.jules', avatar: 'w71', followers: '320K', bio: 'nurse. tired. informative.' },
  brad: { name: 'Brad | AI Money', handle: 'ai.with.brad', avatar: 'm29', followers: '210K', bio: 'I made $47k last month. comment START.' },
  tess: { name: 'Tess', handle: 'shopwithtess', avatar: 'w5', followers: '500K', bio: 'I buy it so you don’t have to' },
  asmr: { name: 'Glass & Honey', handle: 'glassnhoney', avatar: 'w85', avatarUrl: MEDIA('ai_tt-pancakes'), followers: '1.9M', bio: 'satisfying things, every day' },

  // ── Instagram ──────────────────────────────────────────────────────────
  maya: { name: 'Maya Lin', handle: 'maya_lin', avatar: 'w26', verified: true, followers: '84.2K', bio: 'designing a life I don’t need a vacation from ✿' },
  claudia: { name: 'Claudia', handle: 'claudiasundays', avatar: 'w21', followers: '128K', bio: 'sunday reset • slow mornings • romanticize it' },
  ines: { name: 'Inès', handle: 'interiorsbyines', avatar: 'w14', followers: '310K', bio: 'Paris → Lisbon. my flat, my light.' },
  matt: { name: 'Matt Smallwood', handle: 'mattsmallwood', avatar: 'm86', followers: '112K', bio: 'marathon in April. mostly here for the pasta.' },
  rae: { name: 'Rae', handle: 'readwithrae', avatar: 'w36', followers: '74K', bio: '41 books behind schedule' },
  sofia: { name: 'Sofia', handle: 'sofia.eats', avatar: 'w32', followers: '96K', bio: 'what I eat in a day (unreasonably aesthetic)' },
  theo: { name: 'Theo', handle: 'theo.builds', avatar: 'm68', followers: '58K', bio: 'small spaces, big rent' },
  june: { name: 'June', handle: 'juneandthesea', avatar: 'w12', followers: '142K', bio: '35 countries. 4 outfits.' },
  amara: { name: 'Amara', handle: 'amara.glows', avatar: 'w17', followers: '205K', bio: 'skin first. everything else second.' },
  luke: { name: 'Luke', handle: 'luke.runs', avatar: 'm52', followers: '67K', bio: 'run club → coffee → repeat' },
  nina: { name: 'Nina', handle: 'nina.nests', avatar: 'w60', followers: '81K', bio: 'cozy corners & candlelight' },
  dato: { name: 'Dato', handle: 'dato.drinks', avatar: 'm9', followers: '44K', bio: 'matcha, negronis, and other personalities' },
  naomi: { name: 'Naomi', handle: 'naomi.unplugged', avatar: 'w40', followers: '230K', bio: 'productivity coach • boundaries • big feelings' },
  brand_aura: { name: 'Aura Skin', handle: 'aura.skin', avatar: 'w85', avatarUrl: MEDIA('ai_igp-sponsored-aura_1'), verified: true, followers: '1.2M', bio: 'Clinically proven calm.' },
  brand_fete: { name: 'Fête', handle: 'fete.dinner', avatar: 'm4', avatarUrl: MEDIA('ai_igp-sponsored-fete_1'), verified: true, followers: '480K', bio: 'Dinner, but make it effortless.' },
  brand_agency: { name: 'Agency', handle: 'agency.studio', avatar: 'm29', avatarUrl: MEDIA('ai_tt-owen-agents'), verified: true, followers: '92K', bio: 'The AI creative team.' },

  // ── Facebook ───────────────────────────────────────────────────────────
  linda: { name: 'Linda Whitmore', handle: 'linda.whitmore.52', avatar: 'w65', avatarUrl: 'assets/avatars/fb_linda.jpg', followers: '1.2K', bio: 'Proud mom & grandma ❤️' },
  gary: { name: 'Gary Peterson', handle: 'gary.peterson.71', avatar: 'm75', avatarUrl: 'assets/avatars/fb_gary.jpg', followers: '805', bio: 'Retired. Living the dream.' },
  brenda: { name: 'Brenda Sue', handle: 'brenda.sue.cooks', avatar: 'w79', followers: '14K', bio: 'Recipes, family, and a little gossip.' },
  dave: { name: 'Dave R.', handle: 'dave.r.1984', avatar: 'm82', followers: '640', bio: 'Just asking questions.' },
  patty: { name: 'Patty Ann', handle: 'pattyann.realtor', avatar: 'w25', followers: '3.4K', bio: 'Your local Realtor® 🏡' },
  rick: { name: 'Rick Sanders', handle: 'rick.sanders.news', avatar: 'm97', followers: '8.9K', bio: 'Local news. Weather. Sports.' },
  deb: { name: 'Deb from Oak Street', handle: 'deb.oakstreet', avatar: 'w19', followers: '920', bio: 'Neighborhood watch & lost cats.' },
  trevor: { name: 'Trevor Miller', handle: 'trevor.miller.94', avatar: 'm32', followers: '2.1K', bio: 'Dad. Grill guy. Realtor?' },
  karenw: { name: 'Karen Wallace', handle: 'karen.wallace.ny', avatar: 'w77', followers: '1.7K', bio: 'I will be contacting the manager.' },
  mike: { name: 'Mike Torres', handle: 'mike.torres.fit', avatar: 'm22', followers: '5.6K', bio: '10k steps a day. No days off.' },
  ashley: { name: 'Ashley Nicole', handle: 'ashley.nicole.xo', avatar: 'w44', followers: '4.2K', bio: 'Boy mom 💙 Engaged 💍' },
  robert: { name: 'Robert Hayes', handle: 'robert.hayes.65', avatar: 'm64', avatarUrl: 'assets/avatars/fb_robert.jpg', followers: '1.1K', bio: 'Vietnam-era something or other.' },
  sharon: { name: 'Sharon Lee', handle: 'sharon.lee.groups', avatar: 'w48', followers: '2.8K', bio: 'Admin of 6 local groups.' },
  jerry: { name: 'Jerry Olsen', handle: 'jerry.olsen.wood', avatar: 'm40', avatarUrl: 'assets/avatars/fb_jerry.jpg', followers: '1.9K', bio: 'Woodworking & weather.' },
  tina: { name: 'Tina Marie', handle: 'tinamarie.deals', avatar: 'w3', followers: '6.3K', bio: 'Sharing the best deals!' },
  carl: { name: 'Carl Bentley', handle: 'carl.bentley.speaks', avatar: 'm72', followers: '2.4K', bio: 'They don’t want you to know.' },

  // ── 2026 roster: new creators with full, realistic profiles ────────────
  claire: {
    name: 'Claire Ashby', handle: 'cortisol.claire', avatar: 'w33', verified: true, followers: '2.1M', following: '412',
    avatarUrl: 'assets/avatars/ai_claire.jpg',
    category: 'Health & wellness creator', location: 'Austin, TX', link: 'cortisolreset.co/quiz', linkLabel: 'Take the cortisol quiz — $197 reset',
    bio: 'certified nervous system coach • “cortisol face” is real • helping tired women sleep like babies (ironic, I’m awake)',
    archetype: 'wellness hustle / cortisol coach', platforms: ['tiktok', 'instagram'],
    postingPattern: 'Posts between 11 PM and 2 AM, when “cortisol face” anxiety peaks. Five to seven videos a week, always ending in a quiz.',
  },
  marcus: {
    name: 'Dr. Marcus Hale, MD', handle: 'dr.marcus.well', avatar: 'm33', verified: true, followers: '3.4M', following: '180',
    avatarUrl: 'assets/avatars/ai_marcus.jpg',
    category: 'Physician · Wellness creator', location: 'Beverly Hills, CA', link: 'drmarcuswell.com/gutreset', linkLabel: 'The Gut Reset — 40% off tonight',
    bio: 'double board-certified physician • talking about what your doctor won’t • seed oils • gut health • code GUT40',
    archetype: 'tiny-mic expert / supplement funnel', platforms: ['tiktok', 'instagram'],
    postingPattern: 'Clips podcast rants into 60-second warnings and posts them after midnight. Four to six a week, almost always with a discount code.',
  },
  hannah: {
    name: 'Hannah Brooks', handle: 'hearthandhannah', avatar: 'w60', verified: true, followers: '2.7M', following: '94',
    avatarUrl: 'assets/avatars/ai_hannah.jpg',
    category: 'Digital creator · Homestead', location: 'Bozeman, MT', link: 'hearthandhannah.com/sourdough', linkLabel: 'My sourdough starter guide',
    bio: 'wife, mama of 3, 28 chickens • making a home from scratch • we left the city and never looked back',
    archetype: 'tradwife / homestead', platforms: ['tiktok', 'instagram'],
    postingPattern: 'Posts at 5 AM (sourdough) and again at 10 PM (the “simpler life” reel). Never replies before sunrise.',
  },
  mitch: {
    name: 'Mitch Kowalski', handle: 'mitch.money.moves', avatar: 'm40', verified: false, followers: '890K', following: '27',
    avatarUrl: 'assets/avatars/ai_mitch.jpg',
    category: 'Finance · Self-taught investor', location: 'Miami, FL', link: 'discord.gg/moneymoves', linkLabel: 'Free Discord — 40,000 members',
    bio: 'turned $400 into $40k in 6 months • not financial advice • left my 9–5 at 24 • next 10x pinned',
    archetype: 'finance hype bro / market guru', platforms: ['tiktok', 'instagram'],
    postingPattern: 'Live-posts through market hours and again at 1 AM when Asian markets open. Six to eight videos a week; deletes the losses.',
  },
  yasmin: {
    name: 'Yasmin', handle: 'the.breakup.bestie', avatar: 'w72', verified: true, followers: '1.4M', following: '300',
    avatarUrl: 'assets/avatars/ai_yasmin.jpg',
    category: 'Dating coach', location: 'Los Angeles, CA', link: 'breakupbestie.com/detox', linkLabel: '7-Day Text Detox — free quiz',
    bio: 'dating coach • I’ll fix your love life or make you laugh trying • feminine energy • let them theory • text boundaries',
    archetype: 'dating coach / “if he wanted to, he would”', platforms: ['tiktok'],
    postingPattern: 'Posts Sunday to Thursday, 10 PM to 1 AM. Every fifth video is a quiz funnel; every sixth is an apology to men.',
  },
  cass: {
    name: 'Cass', handle: 'cleaningwithcass', avatar: 'w82', verified: true, followers: '1.9M', following: '512',
    avatarUrl: 'assets/avatars/ai_cass.jpg',
    category: 'Mom creator · Cleaning & restock', location: 'Nashville, TN', link: 'amzn.to/cass-fridge-bins', linkLabel: 'Everything in my fridge (affiliate links)',
    bio: 'mom of 4 • restock + clean with me • yes I have a favorite child, it’s the dishwasher',
    archetype: 'momfluencer / restock ASMR', platforms: ['tiktok', 'instagram'],
    postingPattern: 'Restocks before her kids wake up (4–6 AM) and posts the evidence after bedtime. Five videos a week, always with a link.',
  },
  sophie: {
    name: 'Sophie', handle: 'softlife.soph', avatar: 'w40', verified: false, followers: '760K', following: '688',
    avatarUrl: 'assets/avatars/ai_sophie.jpg',
    category: 'Digital creator', location: 'Toronto, ON', link: 'stan.store/softlifesoph', linkLabel: 'My 5–9 reset workbook — $29',
    bio: 'marketing 9–5 • soft life 5–9 • pilates, matcha, romanticizing my commute • 4:45 AM club',
    archetype: '“that girl” / 5-to-9 soft life', platforms: ['tiktok', 'instagram'],
    postingPattern: 'Films her 4:45 AM routine the night before and schedules it for 6 AM. Weekdays only; “soft” weekends off.',
  },
  owen: {
    name: 'Owen Grant', handle: 'ai.with.owen', avatar: 'm60', verified: true, followers: '560K', following: '120',
    avatarUrl: 'assets/avatars/ai_owen.jpg',
    category: 'Tech creator · AI educator', location: 'Austin, TX', link: 'aiwithowen.com/blueprint', linkLabel: 'DM “AGENCY” for the blueprint',
    bio: 'ex-agency owner → AI automation • I make $28k/mo while I sleep • 7 AI agents run my life • no code',
    archetype: 'AI grifter / course funnel', platforms: ['tiktok'],
    postingPattern: 'Posts Monday to Friday at 7 AM and 11 PM. Always in a rented office; always “just opened a new spot.”',
  },
  dani: {
    name: 'Dani', handle: 'digitaldetox.dani', avatar: 'w91', verified: true, followers: '980K', following: '214',
    avatarUrl: 'assets/avatars/ai_dani.jpg',
    category: 'Digital wellbeing coach', location: 'Brooklyn, NY', link: 'digitaldetoxdani.com/braindump', linkLabel: 'Free “Why am I still scrolling?” quiz',
    bio: 'screen-time coach • I help you get offline • posting from my phone at 2am (the irony is the point)',
    archetype: 'anti-doomscroll meta creator', platforms: ['tiktok'],
    postingPattern: 'Posts “put your phone down” videos between 11 PM and 2 AM, from her phone. Nightly.',
  },
  sienna: {
    name: 'Sienna Cole', handle: 'sienna.spills', avatar: 'w25', verified: true, followers: '2.2M', following: '350',
    avatarUrl: 'assets/avatars/ai_sienna.jpg',
    category: 'Pop culture commentator', location: 'New York, NY', link: 'youtube.com/siennaspills', linkLabel: 'Today’s 40-minute video essay',
    bio: 'the internet’s group chat • I watch the 3-hour apology video so you don’t have to • new spill every night',
    archetype: 'drama commentator / apology-video recapper', platforms: ['tiktok', 'instagram'],
    postingPattern: 'Goes live the moment a Notes-app apology drops, then posts the recap 20 minutes later. Three to five a week, usually after midnight.',
  },
  roman: {
    name: 'Roman Kale', handle: 'roman.lifts', avatar: 'm25', verified: true, followers: '1.1M', following: '76',
    avatarUrl: 'assets/avatars/ai_roman.jpg',
    category: 'Fitness · Looksmaxxing coach', location: 'Venice, CA', link: 'romanlifts.com/jawline', linkLabel: 'Escape the friend zone in 90 days',
    bio: 'looksmaxxing • 6’3 • helping men fix their jawline, sleep and aura • code ROMAN',
    archetype: 'looksmaxxing / hyper-masculine fitness', platforms: ['tiktok'],
    postingPattern: 'Posts gym content at 5 AM and jawline “proof” at 11 PM. Daily, except when the lighting is bad.',
  },
  kenji: {
    name: 'Kenji', handle: 'slurp.with.kenji', avatar: 'm72', verified: false, followers: '1.3M', following: '132',
    avatarUrl: 'assets/avatars/ai_kenji.jpg',
    category: 'Food creator', location: 'Los Angeles, CA', link: 'midnightplates.cooking', linkLabel: 'Midnight plates zine — 12 recipes',
    bio: 'midnight recipes for people who eat at 1am • no talking, just eating • 1am is a valid dinner time',
    archetype: 'comfort cooking / no-talking ASMR', platforms: ['tiktok', 'instagram'],
    postingPattern: 'Posts after 11 PM — when dinner becomes “content” — and never before noon. Four nights a week.',
  },
  camille: {
    name: 'Camille Laurent', handle: 'camille.curated', avatar: 'w14', verified: true, followers: '1.4M', following: '486',
    avatarUrl: 'assets/avatars/ai_camille.jpg',
    category: 'Digital creator · Quiet luxury', location: 'Paris → New York', link: 'camillecurated.com/journal', linkLabel: 'My packing list (and where I stayed)',
    bio: 'quiet luxury • Paris → NYC • collecting moments (and bags) • Gstaad photo diary is up',
    archetype: 'quiet luxury / old-money aesthetic', platforms: ['instagram'],
    postingPattern: 'Posts from whichever time zone makes the light look best. Three times a week, usually when New York is asleep.',
  },
  brooke: {
    name: 'Brooke', handle: 'brooke.balanced', avatar: 'w97', verified: true, followers: '428K', following: '1,204',
    avatarUrl: 'assets/avatars/ai_brooke.jpg',
    category: 'Wellness creator · Biohacking', location: 'Venice, CA → Bali', link: 'brooke-balanced.com/glucose', linkLabel: 'My $4,000 gut reset protocol',
    bio: 'sleepmaxxing • glucose tracking • my CGM is my only personality trait • 5am non-negotiables',
    archetype: 'biohacker / sleepmaxxer', platforms: ['instagram', 'tiktok'],
    postingPattern: 'Tracks her sleep on camera, edits it at midnight, posts before her 5 AM “non-negotiables.” Daily CGM updates.',
  },
  dev: {
    name: 'Dev Shah', handle: 'dev.builds', avatar: 'm2', verified: true, followers: '54K', following: '912',
    avatarUrl: 'assets/avatars/ai_dev.jpg',
    category: 'Entrepreneur · Founder', location: 'San Francisco, CA', link: 'devbuilds.substack.com', linkLabel: 'Building in public — week 47',
    bio: 'founder • 2x exited (one was a coffee cart) • raised $12M to fix meetings • writing checks @halcyon',
    archetype: 'startup founder / build-in-public', platforms: ['instagram'],
    postingPattern: 'Builds in public Monday to Friday, 9 AM to 11 PM. Funding news always breaks at 11:58 PM.',
  },
  priya: {
    name: 'Priya Nair', handle: 'priya.planted', avatar: 'w6', verified: false, followers: '86K', following: '1,480',
    avatarUrl: 'assets/avatars/ai_priya.jpg',
    category: 'Digital creator', location: 'New York, NY', link: 'linktr.ee/priyaplanted', linkLabel: 'What I spend in a week (full breakdown)',
    bio: 'marketing by day • content by night • nyc renter • what I spend in a week ↓ • unhinged captions, affordable taste',
    archetype: 'corporate UGC girl / “what I spend”', platforms: ['instagram', 'tiktok'],
    postingPattern: 'Posts her “what I spend” recaps on Sunday nights, then answers budget questions from work on Monday.',
  },
  zoe: {
    name: 'Zoe & Ziggy', handle: 'zoeandziggy', avatar: 'w17', verified: true, followers: '312K', following: '201',
    avatarUrl: 'assets/avatars/ai_zoe.jpg',
    category: 'Travel couple · Van life', location: 'Somewhere in Baja, Mexico', link: 'zoeandziggy.com/van-tour', linkLabel: 'Our van tour + budget breakdown',
    bio: 'we quit our jobs to see the world 🚐 34 countries • ziggy is the dog • yes we shower (sometimes)',
    archetype: 'van life couple / quit-your-job travel', platforms: ['instagram'],
    postingPattern: 'Posts from the road whenever the van finds signal — usually 9–11 PM Pacific. Two to three times a week.',
  },
  ari: {
    name: 'Ari', handle: 'ari.after.hours', avatar: 'm7', verified: false, followers: '204K', following: '731',
    avatarUrl: 'assets/avatars/ai_ari.jpg',
    category: 'DJ · Nightlife creator', location: 'Brooklyn, NY', link: 'ari-about.example/tour', linkLabel: 'Tour dates + dumpling map',
    bio: 'DJ • I only exist after 11pm • night in my life → 4am dumplings → 6am sunrise • nyc',
    archetype: 'nightlife DJ / after-hours', platforms: ['instagram'],
    postingPattern: 'Posts after her set ends, around 3–5 AM. Her only morning posts are the sunrises she hasn’t slept through.',
  },
  dylan: {
    name: 'Dylan', handle: 'dylan.lifts', avatar: 'm14', verified: false, followers: '196K', following: '311',
    avatarUrl: 'assets/avatars/ai_dylan.jpg',
    category: 'Fitness coach', location: 'Austin, TX', link: 'dylanlifts.co/75hard', linkLabel: '75 Hard-ish — free checklist',
    bio: 'coach • 75 hard, 4am, creatine maxxing • I’ll be nice to you at the gym',
    archetype: 'gym bro / 75 Hard', platforms: ['instagram', 'tiktok'],
    postingPattern: 'Morning gym clips at 6 AM, 75 Hard-ish confessions at 10 PM. Daily until he skips a day, then a “reset” post.',
  },

  // ── Facebook · 2026 additions ───────────────────────────────────────────
  denise: { name: 'Denise Carter', handle: 'denise.carter.72', avatar: 'w63', followers: '2.4K', bio: 'Retired teacher. Grandkids, gardening, and keeping it real.' },
  pastorjim: { name: 'Pastor Jim Hollis', handle: 'pastor.jim.cedar', avatar: 'm63', verified: true, followers: '3.1K', bio: 'Cedar Grove Community Church. All are welcome. Sunday 9 & 11.' },
  hoa: { name: 'Cedar Grove HOA Board', handle: 'cedar.grove.hoa', avatar: 'm35', followers: '1.8K', bio: 'Official updates from the Cedar Grove HOA board. Rules exist for a reason.' },
  crystal: { name: 'Crystal Ann', handle: 'crystal.clean.eats', avatar: 'w97', followers: '8.2K', bio: 'Wellness advocate 🌿 mom of 3 • ditching toxins one drop at a time • link in bio' },
  bob: { name: 'Bob Jensen', handle: 'bob.jensen.wood', avatar: 'm48', followers: '610', bio: 'Retired machinist. Ask me about my smoker.' },
  tammy: { name: 'Tammy Jo', handle: 'tammyjo.southern', avatar: 'w91', followers: '12K', bio: 'Southern cooking, big hair, bigger opinions. 🍑' },

  // ── Commenters & side characters ───────────────────────────────────────
  cortisol_coded: { name: 'cortisol-coded', handle: 'cortisol.coded', avatar: 'w5' },
  laid_off_larry: { name: 'laid off larry', handle: 'laid.off.larry', avatar: 'm91' },
  sleepmaxxer: { name: 'sleepmaxxer', handle: 'sleep.maxxer', avatar: 'm60' },
  tradwife_jen: { name: 'jen (unbothered)', handle: 'tradwife.jen', avatar: 'w25' },
  luckygirl_lex: { name: 'lucky girl lex', handle: 'lucky.girl.lex', avatar: 'w9' },
  recession_babe: { name: 'recession babe', handle: 'recession.babe', avatar: 'w12' },
  internet_auntie: { name: 'internet auntie', handle: 'internet.auntie', avatar: 'w65' },
  notmebrave: { name: 'not me, brave', handle: 'notmebrave', avatar: 'm55' },
  sleepdeprived: { name: 'sleep deprived', handle: 'sleepdeprived', avatar: 'm25' },
  caffeine_iv: { name: 'caffeine IV', handle: 'caffeine.iv', avatar: 'w9' },
  delulu_dani: { name: 'delulu dani', handle: 'delulu.dani', avatar: 'w50' },
  accountant_by_day: { name: 'accountant by day', handle: 'accountant.by.day', avatar: 'm7' },
  lurker_2049: { name: 'lurker_2049', handle: 'lurker.2049', avatar: 'm2' },
  monday_hater: { name: 'monday hater', handle: 'monday.hater', avatar: 'w55' },
  redflagdetector: { name: 'red flag detector', handle: 'redflag.detector', avatar: 'w6' },
  ceo_overthinking: { name: 'CEO of overthinking', handle: 'ceo.overthinking', avatar: 'w40' },
  npc_042: { name: 'npc_042', handle: 'npc.042', avatar: 'm14' },
  books_boba: { name: 'books & boba', handle: 'books.and.boba', avatar: 'w36' },
  matcha_maya: { name: 'matcha maya', handle: 'matcha.maya', avatar: 'w60' },
  finance_gremlin: { name: 'finance gremlin', handle: 'finance.gremlin', avatar: 'm6' },
  therapist_friend: { name: 'therapist friend', handle: 'therapist.friend', avatar: 'w48' },
  boomer_uncle: { name: 'boomer uncle', handle: 'boomer.uncle', avatar: 'm15' },
  catmom_84: { name: 'cat mom of 2', handle: 'catmom.84', avatar: 'w63' },
  dev_null: { name: 'dev_null', handle: 'dev.null', avatar: 'm33' },
  plant_parent: { name: 'plant parent (killing it)', handle: 'plant.parent', avatar: 'w32' },
  girl_dinner: { name: 'girl dinner enthusiast', handle: 'girl.dinner', avatar: 'w21' },
  gym_ghost: { name: 'gym ghost', handle: 'gym.ghost', avatar: 'm77' },
  ex_situ: { name: 'ex-situ', handle: 'ex.situ', avatar: 'm88' },
  soft_launch: { name: 'soft launch', handle: 'soft.launch', avatar: 'w12' },
  unemployed_but_cute: { name: 'unemployed but cute', handle: 'unemployed.but.cute', avatar: 'w26' },
  your_mom: { name: 'Mom', handle: 'mom', avatar: 'w85' },
};

/**
 * The original TikTok/Instagram roster predates the 19 full-profile 2026 creators.
 * These persona-specific fields give every legacy creator page the same depth as the
 * newer roster (category, location, link, posting pattern and "feed's file" archetype).
 */
const LEGACY_PROFILE_FIELDS: Record<string, Partial<Person>> = {
  dailybrief: {
    category: 'News media', location: 'New York, NY', following: '18', link: 'dailybriefnow.com/alerts', linkLabel: 'Get the 2 AM breaking-news push',
    archetype: 'breaking-news wire / doom engine', postingPattern: 'Posts every hour on the hour, and again the second something scary happens. Every alert is “developing.”',
  },
  chloe: {
    category: 'Storytime creator', location: 'Chicago, IL', following: '604', link: 'linktr.ee/chloetalks', linkLabel: 'My podcast (3 episodes, 2024)',
    archetype: 'overthinking storytime', postingPattern: 'Posts from bed between 11:30 PM and 2 AM, usually mid-thought. Three to five videos a week; never finishes a story in one part.',
  },
  dre: {
    category: 'Commentary · Rent', location: 'Brooklyn, NY', following: '221', link: 'rentgen.z/newsletter', linkLabel: 'The rent is too high newsletter',
    archetype: 'rent rant / tenant advocate', postingPattern: 'Films kitchen-table rants the night the landlord emails. Bursts of four videos in an hour, then radio silence for a week.',
  },
  sam: {
    category: 'Tech · Career', location: 'San Francisco, CA', following: '390', link: 'techburnout.substack.com', linkLabel: 'Laid off, still online',
    archetype: 'tech burnout / layoff diary', postingPattern: 'Posts between midnight and 3 AM, when the old work Slack goes quiet. Daily during layoff season; reposts company statements with commentary.',
  },
  weatherwire: {
    category: 'Weather news', location: 'National desk', following: '24', link: 'weatherwire.example/alerts', linkLabel: 'Follow the storm feed',
    archetype: 'weather alert / emergency wire', postingPattern: 'Always on. Posts the moment a watch or warning is issued — which is always just after you were about to put the phone down.',
  },
  deeppill: {
    category: 'Podcast · Commentary', location: 'Austin, TX', following: '112', link: 'deeppill.podcast/episodes', linkLabel: 'The episode they don’t want you to hear',
    archetype: 'conspiracy podcast clip', postingPattern: 'Clips the podcast into vertical rants after 1 AM and schedules them for the morning. Every clip ends with “do your own research.”',
  },
  livia: {
    category: 'Luxury lifestyle', location: 'Miami, FL', following: '148', link: 'luxelivia.com/links', linkLabel: 'Shop the quiet-luxury edit',
    archetype: 'luxury curator / aspirational feed', postingPattern: 'Posts around 9 PM for the evening crowd, then again at 1 AM from a hotel or a car. Always tagging a brand and never the price.',
  },
  tara: {
    category: 'Fitness creator', location: 'Los Angeles, CA', following: '266', link: 'fitwithtara.com/5am', linkLabel: 'The 5AM Club starter plan',
    archetype: '5 AM discipline coach', postingPattern: 'Posts at 5:03 AM local time daily, proof-of-life style. A second “you can still start today” clip lands at 11 PM for the people still awake.',
  },
  cole: {
    category: 'Fitness · Discipline', location: 'Phoenix, AZ', following: '88', link: '4ambro.example/store', linkLabel: 'Cold plunge guide — $19',
    archetype: '4 AM bro / discipline slogan', postingPattern: 'Posts before sunrise, mostly shirtless in cold rooms, with a white-text slogan. Weekdays at 4 AM; Sundays at 4 AM too, because “no days off.”',
  },
  nia: {
    category: 'Dating · Storytime', location: 'Atlanta, GA', following: '742', link: 'datingdiary.example/red-flags', linkLabel: 'Send me your red flag',
    archetype: 'dating diary / red-flag reactor', postingPattern: 'Posts from dates-that-went-wrong notes between 11 PM and 1 AM. Long storytime uploads on Thursdays; screenshots on Sundays.',
  },
  len: {
    category: 'Therapist · Mental health', location: 'Seattle, WA', following: '304', link: 'redflag.radio/quiz', linkLabel: 'Is it a red flag? Take the quiz',
    archetype: 'therapist reactor / red-flag radio', postingPattern: 'Reacts to viral relationship clips after dinner, then answers comments live around midnight. Four videos a week; never names the people.',
  },
  marco: {
    category: 'Food creator', location: 'Naples → New York, NY', following: '96', link: 'chefmarco.cooks/recipes', linkLabel: 'The 15-minute ragù (not 15 minutes)',
    archetype: 'restaurant-at-home chef', postingPattern: 'Films dinner service at home around 10 PM, when you are hungriest. Five videos a week; every one starts with “restaurant food at home.”',
  },
  benny: {
    category: 'Pet creator', location: 'Portland, OR', following: '41', link: 'goldenbenny.example/merch', linkLabel: 'Benny’s bandana shop',
    archetype: 'dog mom / wholesome pet account', postingPattern: 'Posts whenever Benny does something mildly cute, which is constantly. Peak engagement between 11 PM and 1 AM because dogs don’t know what time it is.',
  },
  tax: {
    category: 'Pet creator', location: 'Toronto, ON', following: '17', link: 'catnamedtax.example/rent', linkLabel: 'Tax’s rent ledger',
    archetype: 'cat with a rent problem', postingPattern: 'Posts the cat sitting on things he shouldn’t between midnight and 2 AM. Daily. The cat is allegedly behind on rent.',
  },
  kai: {
    category: 'Mindfulness creator', location: 'San Diego, CA', following: '520', link: 'calmwithkai.com/reminders', linkLabel: 'Free soft reminder wallpapers',
    archetype: 'soft reminder / gentle wellness', postingPattern: 'Posts slow, quiet reminders between 9 PM and midnight when people are winding down — or avoiding it. Four to six a week.',
  },
  sana: {
    category: 'Study creator', location: 'London, UK', following: '612', link: 'studywithsana.example/notion', linkLabel: 'My med-school Notion template',
    archetype: 'study-with-me / iced coffee grind', postingPattern: 'Live study streams from 10 PM to 2 AM, with a highlights clip the next morning. Posts nightly during exam season; weekly otherwise.',
  },
  nora: {
    category: 'Small business · Candles', location: 'Newcastle, UK', following: '402', link: 'candlecorner.co/shop', linkLabel: 'The quit-my-job launch sale',
    archetype: 'quit-my-job candle founder', postingPattern: 'Posts wax-pouring clips late at night after the shop closes, then packing orders at dawn. Five to seven a week; every caption mentions the rent.',
  },
  nightdesk: {
    category: 'Internet culture', location: 'The night desk', following: '64', link: 'thenightdesk.substack.com', linkLabel: 'Read the 2 AM essay',
    archetype: 'midnight essayist / internet notes', postingPattern: 'Posts longer text-drive notes between midnight and 3 AM, when the timeline slows down enough to read. Three to four a week.',
  },
  clara: {
    category: 'True crime', location: 'Denver, CO', following: '184', link: 'coldcaseclara.example/part-5', linkLabel: 'Part 5 (coming when it comes)',
    archetype: 'true-crime multi-part cliffhanger', postingPattern: 'Drops one part per week at 11 PM and promises the next part “soon.” Every part ends on the same unanswered question.',
  },
  jules: {
    category: 'Nurse · Health explainer', location: 'Boston, MA', following: '210', link: 'nightshiftjules.example/faq', linkLabel: 'Night-shift FAQ',
    archetype: 'night-shift nurse explainer', postingPattern: 'Posts on break between 1 AM and 4 AM, still in scrubs. Explains the thing you were about to Google at 2 AM, in 45 seconds.',
  },
  brad: {
    category: 'Finance · AI hype', location: 'Dubai (allegedly)', following: '44', link: 'aiwithbrad.example/start', linkLabel: 'Comment START for the blueprint',
    archetype: 'AI money grifter', postingPattern: 'Posts from a rented car between 11 PM and 1 AM, screenshots of “revenue” included. Daily; deletes the losses.',
  },
  tess: {
    category: 'Shopping · Reviews', location: 'Dallas, TX', following: '318', link: 'shopwithtess.example/deals', linkLabel: 'Tonight’s deals (affiliate)',
    archetype: 'deal hunter / haul engine', postingPattern: 'Posts flash deals after midnight when inhibition is low, always “for a limited time.” Six to ten videos a week.',
  },
  asmr: {
    category: 'ASMR · Satisfying', location: 'Nowhere in particular', following: '31', link: 'glassnhoney.example/shop', linkLabel: 'Satisfying things, delivered',
    archetype: 'satisfying loop / ASMR', postingPattern: 'Posts looping 15-second satisfying clips between 10 PM and 2 AM. Daily. Hard to stop watching; harder to stop scrolling.',
  },
  maya: {
    category: 'Lifestyle · Design', location: 'Brooklyn, NY', following: '612', link: 'mayalin.example/links', linkLabel: 'Rooftop playlist + links',
    archetype: 'romanticized city life', postingPattern: 'Posts golden-hour photo dumps and rooftop reels after 9 PM, when the night looks better than it is. Three to four a week.',
  },
  claudia: {
    category: 'Lifestyle · Sundays', location: 'London, UK', following: '498', link: 'claudiasundays.example/reset', linkLabel: 'The slow Sunday reset checklist',
    archetype: 'sunday reset / slow living', postingPattern: 'Posts the Sunday reset reel at 11 PM Saturday night, so it’s already waiting when you wake up. Weekends and Wednesday “midweek reset” remixes.',
  },
  ines: {
    category: 'Interiors · Home', location: 'Lisbon, PT', following: '326', link: 'interiorsbyines.example/shop', linkLabel: 'My Lisbon apartment tour + sources',
    archetype: 'Paris-to-Lisbon interiors', postingPattern: 'Posts apartment corners and sunlight timestamps between 11 PM and 1 AM, when you are looking at your own walls. Four to five a week.',
  },
  matt: {
    category: 'Running · Food', location: 'Chicago, IL', following: '288', link: 'mattsmallwood.example/marathon', linkLabel: 'Chicago Marathon fundraiser',
    archetype: 'marathon everyman / pasta honesty', postingPattern: 'Posts run-club content on weekdays at 9 PM and “I ate this” pasta honesty on weekends after midnight.',
  },
  rae: {
    category: 'Books · Reading', location: 'Toronto, ON', following: '418', link: 'readwithrae.example/reading-list', linkLabel: 'My 41-books-behind reading list',
    archetype: 'reading goal guilt / booktok', postingPattern: 'Posts cozy reading reels at 11 PM with the caption “just one chapter” at 1:40 AM. Four a week; every book ruins someone’s sleep.',
  },
  sofia: {
    category: 'Food · Lifestyle', location: 'Miami, FL', following: '590', link: 'sofiaeats.example/recipes', linkLabel: 'What I eat (the real version)',
    archetype: 'aesthetic what-I-eat-in-a-day', postingPattern: 'Posts the day’s meals at 10 PM, then again when she can’t sleep at 1 AM. Six videos a week; pancakes perform best after midnight.',
  },
  theo: {
    category: 'Tech · Workspace', location: 'Austin, TX', following: '212', link: 'theobuilds.example/desk', linkLabel: 'Desk setup links (cable situation pending)',
    archetype: 'small-space setup / desk porn', postingPattern: 'Posts desk and apartment setup videos around 11 PM, when people are shopping for a better life. Three to four a week.',
  },
  june: {
    category: 'Travel', location: 'Tokyo → everywhere', following: '702', link: 'juneandthesea.example/guides', linkLabel: 'My 35-country itinerary templates',
    archetype: '35 countries, 4 outfits', postingPattern: 'Posts travel dumps from wherever it is already morning, which is always 1 AM where you are. Daily while abroad.',
  },
  amara: {
    category: 'Beauty · Skincare', location: 'Lagos → London, UK', following: '544', link: 'amaraglows.example/routine', linkLabel: 'My 12-step night routine (sorry)',
    archetype: 'glass-skin routine / glow-up', postingPattern: 'Posts skincare routines at midnight, right when you are washing your face with regret. Five nights a week.',
  },
  luke: {
    category: 'Fitness · Running', location: 'Melbourne, AU', following: '396', link: 'lukeruns.example/club', linkLabel: 'Run club sign-up (6 AM, sorry)',
    archetype: 'run-club lifestyle / morning person', postingPattern: 'Posts run-club reels between 9 PM and 1 AM with a 6 AM call time. Four to five a week; every caption is a soft guilt trip.',
  },
  nina: {
    category: 'Home · Cozy interiors', location: 'Copenhagen, DK', following: '274', link: 'ninanests.example/cozy', linkLabel: 'Cozy corner sources — under $100',
    archetype: 'cozy corner / candlelight interiors', postingPattern: 'Posts candlelit corners between 10 PM and 1 AM, when your own room feels too bright. Five to six a week.',
  },
  dato: {
    category: 'Food · Drinks', location: 'Singapore', following: '188', link: 'datodrinks.example/list', linkLabel: 'My matcha and negroni map',
    archetype: 'café-hopping drinks personality', postingPattern: 'Posts matcha by day and negronis after 11 PM, when the feed gets thirsty. Four to five a week.',
  },
  naomi: {
    category: 'Productivity · Coaching', location: 'Los Angeles, CA', following: '638', link: 'naomiunplugged.example/planner', linkLabel: 'The boundaried planner — $34',
    archetype: 'productivity coach / boundaries', postingPattern: 'Posts morning routine content at 11 PM the night before, and “protect your energy” reminders at 1 AM. Weekdays.',
  },
  brand_aura: {
    category: 'Skincare brand', location: 'Direct-to-consumer', following: '86', link: 'auraskin.example/serum', linkLabel: 'The “eight hours of sleep” serum — 15% off',
    archetype: 'sponsored skincare ad', postingPattern: 'Buys late-night placement between 11 PM and 2 AM, when your resolve and your skin barrier are both weakest.',
  },
  brand_fete: {
    category: 'Meal-kit brand', location: 'Direct-to-consumer', following: '120', link: 'fetedinner.example/kit', linkLabel: 'Dinner kit — tonight’s price',
    archetype: 'sponsored dinner-kit ad', postingPattern: 'Runs dinner-kit ads every evening from 8 PM to midnight, targeting anyone who has opened a fridge and sighed.',
  },
  brand_agency: {
    category: 'AI agency', location: 'Remote', following: '31', link: 'agencystudio.example/apply', linkLabel: 'Book a strategy call (it’s a Calendly)',
    archetype: 'sponsored AI agency ad', postingPattern: 'Shows up in the feed between 12 AM and 2 AM, promising a six-figure agency while you are lying in the dark.',
  },
};
for (const [key, fields] of Object.entries(LEGACY_PROFILE_FIELDS)) {
  if (PEOPLE[key]) Object.assign(PEOPLE[key], fields);
}

export const commenterName = (key: string): string => {
  const p = PEOPLE[key];
  if (!p) return key.replace(/[._]/g, ' ');
  if (key === 'internet_auntie' || key.endsWith('_auntie')) return p.name;
  return p.name;
};

export function hydrateComment(seed: CommentSeed, index = 0): CommentFull {
  const p = PEOPLE[seed.by] || { name: seed.by, handle: seed.by, avatar: 'lego1' };
  return {
    ...seed,
    id: `${seed.by}-${index}-${seed.text.slice(0, 10)}`,
    name: p.name,
    handle: p.handle,
    avatarUrl: personAvatar(p),
  };
}

export const GENERIC_COMMENTS: Record<string, CommentSeed[]> = {
  dread: [
    { by: 'sleepdeprived', text: 'why did I open this app. genuinely asking', likes: 412, time: '38m' },
    { by: 'ceo_overthinking', text: 'me reading this at 2am like it’s going to help 😭', likes: 1290, time: '1h' },
    { by: 'npc_042', text: 'the way my chest literally got tight', likes: 88, time: '22m' },
  ],
  envy: [
    { by: 'unemployed_but_cute', text: 'must be nice', likes: 2310, time: '3h' },
    { by: 'girl_dinner', text: 'me watching this from my childhood bedroom', likes: 845, time: '1h' },
    { by: 'ex_situ', text: 'ok but what do you actually do for work', likes: 673, time: '2h' },
  ],
  relatable: [
    { by: 'internet_auntie', text: 'why is this so loud', likes: 5200, time: '4h' },
    { by: 'notmebrave', text: 'not me watching this at 3am and nodding', likes: 1800, time: '2h' },
    { by: 'monday_hater', text: 'I felt this in my bones', likes: 944, time: '5h' },
  ],
  cute: [
    { by: 'catmom_84', text: 'I would die for him', likes: 8800, time: '6h' },
    { by: 'soft_launch', text: 'the little face 😭😭', likes: 3100, time: '4h' },
    { by: 'plant_parent', text: 'protect this baby at all costs', likes: 1200, time: '3h' },
  ],
  food: [
    { by: 'girl_dinner', text: 'saving this and never making it', likes: 2300, time: '2h' },
    { by: 'matcha_maya', text: 'the way I ran to save this', likes: 1100, time: '1h' },
    { by: 'caffeine_iv', text: 'making this at 1am don’t test me', likes: 684, time: '44m' },
  ],
  outrage: [
    { by: 'redflagdetector', text: 'this is not normal and I need everyone to say it louder', likes: 12000, time: '5h' },
    { by: 'accountant_by_day', text: 'I’m sorry but HOW is this legal', likes: 4200, time: '3h' },
    { by: 'lurker_2049', text: 'reading the comments to feel less insane', likes: 1910, time: '1h' },
  ],
  fitness: [
    { by: 'gym_ghost', text: 'me liking this from my bed', likes: 3800, time: '2h' },
    { by: 'caffeine_iv', text: '5am?? I’m going to need a second personality', likes: 1400, time: '1h' },
    { by: 'monday_hater', text: 'starting Monday. definitely Monday.', likes: 809, time: '3h' },
  ],
  relationship: [
    { by: 'therapist_friend', text: 'the way I would simply pass away', likes: 2500, time: '4h' },
    { by: 'ceo_overthinking', text: 'checking my own messages after this brb', likes: 980, time: '2h' },
    { by: 'soft_launch', text: 'no because why is this actually so real', likes: 512, time: '1h' },
  ],
  news: [
    { by: 'boomer_uncle', text: 'Nobody is talking about this. Share before it gets removed.', likes: 3400, time: '2h' },
    { by: 'dave', text: 'I’ll believe it when I see the sources. The real ones.', likes: 1200, time: '1h' },
    { by: 'ceo_overthinking', text: 'genuinely cannot tell what’s real anymore', likes: 970, time: '46m' },
  ],
  default: [
    { by: 'lurker_2049', text: 'the algorithm really said “you’re not sleeping tonight”', likes: 690, time: '1h' },
    { by: 'delulu_dani', text: 'why is this my third time seeing this 😭', likes: 420, time: '32m' },
    { by: 'npc_042', text: 'scrolling past this so fast (I watched the whole thing twice)', likes: 311, time: '18m' },
  ],
};

export function commentsFor(item: { tags: string[]; comments: CommentSeed[]; valence?: Valence }): CommentSeed[] {
  const out: CommentSeed[] = [...item.comments];
  const seen = new Set(out.map((c) => c.by + c.text));
  const pools: string[] = [];
  if (item.tags.includes('news') || item.tags.includes('world') || item.tags.includes('outrage')) pools.push('news');
  if (item.tags.includes('cute')) pools.push('cute');
  if (item.tags.includes('food')) pools.push('food');
  if (item.tags.includes('fitness') || item.tags.includes('glowup')) pools.push('fitness');
  if (item.tags.includes('dating') || item.tags.includes('relationship')) pools.push('relationship');
  pools.push((item.valence?.envy || 0) >= 8 ? 'envy' : 'default');
  if ((item.valence?.dread || 0) >= 8) pools.push('dread');
  pools.push('relatable');
  for (const key of pools) {
    for (const c of GENERIC_COMMENTS[key] || []) {
      if (out.length >= 9) break;
      const k = c.by + c.text;
      if (!seen.has(k)) {
        out.push(c);
        seen.add(k);
      }
    }
  }
  return out;
}
