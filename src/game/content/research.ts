export interface ResearchSource {
  id: string;
  title: string;
  publisher: string;
  year: string;
  url: string;
  takeaway: string;
}

export const RESEARCH_SOURCES: ResearchSource[] = [
  {
    id: 'wikipedia-doomscrolling',
    title: 'Doomscrolling',
    publisher: 'Wikipedia',
    year: '2026',
    url: 'https://en.wikipedia.org/wiki/Doomscrolling',
    takeaway:
      'Doomscrolling is compulsive consumption of negative online content. Research links it to negativity bias, FOMO, anxiety, loss of control and platform algorithms that amplify emotionally stimulating posts. The term was first documented in a 2018 tweet and rose during the COVID-19 pandemic.',
  },
  {
    id: 'merriam-webster',
    title: 'On “Doomsurfing” and “Doomscrolling”',
    publisher: 'Merriam-Webster',
    year: '2023',
    url: 'https://www.merriam-webster.com/wordplay/doomsurfing-doomscrolling-words-were-watching',
    takeaway:
      'After three years on its “watching” list, “doomscrolling” was added to Merriam-Webster’s dictionary in September 2023 — a sign of how normal the habit had become.',
  },
  {
    id: 'morning-consult',
    title: 'How Americans Feel About Doomscrolling',
    publisher: 'Morning Consult (reported via Wikipedia)',
    year: '2024',
    url: 'https://pro.morningconsult.com/analysis/doomscrolling-impact-users-mood-2024',
    takeaway:
      'About 31% of US adults reported doomscrolling regularly. The share rises to 46% among millennials and 51% among Gen Z. Many people say it affects their mood, yet keep doing it.',
  },
  {
    id: 'american-brain-foundation',
    title: 'Doomscrolling and Its Effects on the Brain',
    publisher: 'American Brain Foundation',
    year: '2024',
    url: 'https://www.americanbrainfoundation.org/doomscrolling-and-its-effects-on-the-brain/',
    takeaway:
      'Threatening content activates the amygdala and the body’s stress response. Scrolling from one alarming post to another keeps cortisol and adrenaline circulating, which can leave you anxious, exhausted and unable to concentrate.',
  },
  {
    id: 'mayo-clinic',
    title: 'Doomscrolling: Stop the scroll, protect your mental health',
    publisher: 'Mayo Clinic Press',
    year: '2023',
    url: 'https://mcpress.mayoclinic.org/mental-health/doom-scrolling-and-mental-health/',
    takeaway:
      'Doomscrolling often starts with a reasonable goal — understanding a threat so you can prepare for it. The brain is wired to notice novelty and danger, and endless feeds turn that survival instinct into a loop that never feels resolved.',
  },
  {
    id: 'sharma-2022',
    title: 'The Dark at the End of the Tunnel: Doomscrolling on Social Media Newsfeeds',
    publisher: 'Sharma, Lee & Johnson · Technology, Mind, and Behavior',
    year: '2022',
    url: 'https://tmb.apaopen.org/pub/nn9uaqsz/release/3',
    takeaway:
      'Across two studies, doomscrolling was associated with anxiety, fear of missing out and a diminished sense of control over one’s media use — especially during uncertain times.',
  },
  {
    id: 'doomscrolling-scale-2022',
    title: 'Doomscrolling Scale: Personality Traits, Psychological Distress, Social Media Use, and Wellbeing',
    publisher: 'Psychiatry Investigation / PMC',
    year: '2022',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9580444/',
    takeaway:
      'In a sample of 419 adults, doomscrolling was strongly connected to social media addiction, FOMO, neuroticism and lower wellbeing. The researchers developed a 12-item scale to measure the habit.',
  },
  {
    id: 'harvard-health',
    title: 'Doomscrolling dangers',
    publisher: 'Harvard Health',
    year: '2022',
    url: 'https://www.harvardhealth.org/mind-and-mood/doomscrolling-dangers',
    takeaway:
      'Clinicians describe doomscrolling as a way to try to manage uncertainty that backfires: people feel their “brain is popping” from overstimulation, yet feel unsafe stepping away from the feed.',
  },
  {
    id: 'guardian-2022',
    title: 'Doomscrolling linked to poor physical and mental health, study finds',
    publisher: 'The Guardian',
    year: '2022',
    url: 'https://www.theguardian.com/society/2022/sep/06/doomscrolling-linked-to-poor-physical-and-mental-health-study-finds',
    takeaway:
      'A survey of more than 1,100 US adults found that even after accounting for other factors, doomscrolling was associated with worse physical and mental health, including stress, sleep problems and loneliness.',
  },
  {
    id: 'infinite-scrolling',
    title: 'Infinite scrolling',
    publisher: 'Wikipedia (citing Aza Raskin and CHI research)',
    year: '2026',
    url: 'https://en.wikipedia.org/wiki/Doomscrolling#Infinite_scrolling',
    takeaway:
      'Infinite scroll removes natural stopping points. Its inventor, Aza Raskin, later said it was designed to keep people online as long as possible. Studies link no-stop feeds to problematic smartphone use and reduced wellbeing.',
  },
  {
    id: 'frontiers-meta-2026',
    title: 'Doomscrolling, mental health, and psychological well-being in adolescents and adults: a systematic review and meta-analysis',
    publisher: 'Li & Yin · Frontiers in Psychology',
    year: '2026',
    url: 'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1893800/full',
    takeaway:
      'Across 44 studies, doomscrolling was associated with anxiety (r = 0.35), depression (r = 0.35), psychological distress (r = 0.51), lower psychological well-being (r = −0.29) and lower life satisfaction (r = −0.25). The authors stress that the evidence is largely correlational and does not establish causation.',
  },
  {
    id: 'aasm-2026',
    title: 'Americans are ‘doomscrolling’ at bedtime, prioritizing screen time over sleep',
    publisher: 'American Academy of Sleep Medicine',
    year: '2026',
    url: 'https://aasm.org/americans-are-doomscrolling-at-bedtime-prioritizing-screen-time-over-sleep/',
    takeaway:
      'In a survey of 2,007 US adults, 38% said bedtime doomscrolling makes their sleep worse (46% of 18–24-year-olds), 26% regularly prioritize screen time over the sleep they need, and 50% use a screen in bed every day. AASM recommends 7+ hours of sleep and avoiding handheld screens 30–60 minutes before bed.',
  },
  {
    id: 'frontiers-sleep-2025',
    title: 'How and when screens are used: comparing different screen activities and sleep in Norwegian university students',
    publisher: 'Frontiers in Psychiatry',
    year: '2025',
    url: 'https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2025.1548273/full',
    takeaway:
      'Among 45,202 full-time students, each additional hour of screen time after going to bed was associated with 59% higher odds of insomnia symptoms and 24 fewer minutes of sleep.',
  },
  {
    id: 'ucsd-2026',
    title: 'Doomscrolling again? Expert explains why we’re wired for worry',
    publisher: 'UC San Diego Today',
    year: '2026',
    url: 'https://today.ucsd.edu/story/doomscrolling-again-expert-explains-why-were-wired-for-worry',
    takeaway:
      'Spending hours immersed in distressing news can fuel anxiety and depression and interfere with sleep, especially for people already prone to anxiety or low mood. Stepping away is hard because the brain treats the next update as a possible source of certainty.',
  },
  {
    id: 'meta-ranking-2026',
    title: 'Explaining ranking: Instagram Feed, Stories, Reels, Explore and Search',
    publisher: 'Meta Transparency Center',
    year: '2026',
    url: 'https://transparency.meta.com/features/explaining-ranking/',
    takeaway:
      'Meta publishes system cards saying each surface ranks posts by predicted actions: liking, commenting, sharing in a DM, watching most of a reel, following the author, saving or tapping “Not interested.” Watch time, likes and sends are among the signals named most often.',
  },
  {
    id: 'vogue-trends-2026',
    title: 'From Optimization to “2016”: The TikTok Trends That Defined 2026',
    publisher: 'Vogue Business',
    year: '2026',
    url: 'https://vogue.com/article/from-optimization-to-slopaganda-the-tiktok-trends-that-defined-2026',
    takeaway:
      '2026’s feed was shaped by tiny-mic “experts,” self-optimization and a wellness reckoning, “slopaganda,” 2016 nostalgia and unplugging culture. Even anti-scrolling content — #ScreenZen, “put your phone down” videos — spreads through the same endless feeds it warns about.',
  },
];

export function getSource(id: string): ResearchSource {
  return RESEARCH_SOURCES.find((s) => s.id === id) || RESEARCH_SOURCES[0];
}

/* ─────────────────────────  The danger of doomscrolling  ───────────────────────── */

export interface DangerZone {
  key: string;
  title: string;
  stat: string;
  statLabel: string;
  body: string;
  source: string;
  sourceId: string;
}

export const DANGER_ZONES: DangerZone[] = [
  {
    key: 'stress',
    title: 'Your body treats headlines like a physical threat',
    stat: 'Amygdala + cortisol',
    statLabel: 'the stress loop that never gets an “all clear”',
    body:
      'Threatening content activates the amygdala and the body’s stress response. Scrolling from one alarming post to another keeps cortisol and adrenaline circulating, so you end the night wired and exhausted at the same time. The brain keeps waiting for resolution — and the feed never gives one.',
    source: 'American Brain Foundation',
    sourceId: 'american-brain-foundation',
  },
  {
    key: 'sleep',
    title: 'Sleep is the first thing the feed spends',
    stat: '59%',
    statLabel: 'higher odds of insomnia symptoms per extra hour of screen time in bed',
    body:
      'In a study of 45,202 Norwegian students, each extra hour of screen time after going to bed was linked to 24 fewer minutes of sleep. In a 2025 US survey, 38% of adults said bedtime doomscrolling makes their sleep worse (46% of 18–24-year-olds), and 26% regularly chose screen time over the sleep they needed. Blue light plus emotionally charged content tells your body it is daytime.',
    source: 'AASM 2026 · Frontiers in Psychiatry 2025',
    sourceId: 'frontiers-sleep-2025',
  },
  {
    key: 'mood',
    title: 'More anxious, lower mood, a thinner sense of control',
    stat: 'r = .35',
    statLabel: 'association with anxiety across a 44-study meta-analysis',
    body:
      'A 2026 systematic review and meta-analysis found doomscrolling associated with anxiety (r = .35), depression (r = .35), psychological distress (r = .51) and lower wellbeing (r = −.29). The authors stress these are correlations, not proof of cause — but the pattern is consistent, and the loop is hard to break precisely because it feels like “staying informed.”',
    source: 'Li & Yin (2026), Frontiers in Psychology',
    sourceId: 'frontiers-meta-2026',
  },
  {
    key: 'attention',
    title: 'Attention gets shredded — and never fully comes back',
    stat: 'No stopping cue',
    statLabel: 'why infinite scroll is so hard to put down',
    body:
      'Pagination creates a stopping point; infinite scroll removes it. Its inventor, Aza Raskin, later said it was designed to keep people online as long as possible. Every alarm, outrage or cliffhanger leaves “attention residue” behind, making it harder to focus on the next thing — even after you close the app. Just 3 minutes of negative morning news made people 27% more likely to report a bad day in one study.',
    source: 'Wikipedia / Aza Raskin · negativity-bias research',
    sourceId: 'infinite-scrolling',
  },
  {
    key: 'comparison',
    title: 'Comparison becomes the default setting',
    stat: 'FOMO',
    statLabel: 'linked to lower wellbeing and less control over your media use',
    body:
      'Watching everyone else’s edited highlight reel in the dark turns connection into comparison. Doomscrolling research links heavy feed use with FOMO, anxiety and a reduced sense of control over how much you scroll. The feed learns which comparison makes you linger — the perfect vacation, the glow-up, the engagement ring — and serves more of it.',
    source: 'Sharma, Lee & Johnson (2022) · Doomscrolling Scale (2022)',
    sourceId: 'sharma-2022',
  },
  {
    key: 'misinformation',
    title: 'You end up less informed, not more',
    stat: 'Threat-search loop',
    statLabel: 'a survival instinct turned into a product',
    body:
      'Doomscrolling often starts with a reasonable goal: understand the threat so you can prepare. But the brain is wired to notice novelty and danger, and endless feeds turn that instinct into a loop that never feels resolved. Ranking systems reward whatever holds attention, so outrage, fear and vague “just asking questions” content travel furthest.',
    source: 'Mayo Clinic Press · Morning Consult (2024)',
    sourceId: 'mayo-clinic',
  },
];

export interface DangerStage {
  window: string;
  title: string;
  feed: string;
  body: string;
}

export const DANGER_TIMELINE: DangerStage[] = [
  {
    window: '11:47 PM – 12:15 AM',
    title: 'The low-friction warm-up',
    feed: 'Relatable, cute, food and storytime posts are weighted up early — easy likes that start the habit.',
    body: 'You feel awake but calm. The feed hasn’t asked much of you yet. This is the part you’ll remember as “just checking my phone.”',
  },
  {
    window: '12:15 – 1:30 AM',
    title: 'The first hook',
    feed: 'Threat, comparison and unresolved stories start replacing easy content.',
    body: 'Dopamine hits shrink as tolerance builds, so the feed needs stronger material to get the same pause. Your midnight wind-down alarm becomes a notification you swipe away.',
  },
  {
    window: '1:30 – 3:30 AM',
    title: 'The spiral',
    feed: 'Dread, envy, outrage, conspiracy and “just one more” cliffhangers get boosted; you linger, so it brings more.',
    body: 'Cortisol and adrenaline are still circulating from a hundred small alarms. You feel tense without a single reason — there were forty. Your brain is tired, but it has been trained to expect another hit.',
  },
  {
    window: '3:30 – 5:00 AM',
    title: 'Autopilot',
    feed: 'Comfort, nostalgia, cute pets and meta “put your phone down” videos creep in. Even the relief still counts as engagement.',
    body: 'You stop reading captions. You are not entertained and not informed — just buffering. Twenty minutes later you cannot remember a single post. The thumb keeps going without asking you.',
  },
  {
    window: '5:00 – 6:00 AM',
    title: 'The morning after, before it starts',
    feed: 'The feed is endless. It does not need you to enjoy it. It only needs you to stay.',
    body: 'The sky turns grey. Your 6:00 AM alarm is minutes away and your 9:00 AM shift is still on the calendar. You lost the night, and tomorrow will be paid for out of a tired brain.',
  },
];

export const WARNING_SIGNS: string[] = [
  'You checked the time and can’t remember the last ten things you saw.',
  'You feel tense or low without being able to name one specific reason.',
  'You switched apps “to clear your head” and kept scrolling.',
  'You opened the comments to find out how you’re supposed to feel.',
  'You thought “one more” at least three times — and meant it less each time.',
  'You’re comparing your real night to someone’s edited highlight reel.',
  'You’re refreshing news you cannot act on right now.',
  'You’re reading a video that tells you to put your phone down — on your phone.',
];

export interface InTheMomentTip {
  title: string;
  seconds: string;
  body: string;
}

export const IN_THE_MOMENT_TIPS: InTheMomentTip[] = [
  {
    title: 'Box breathing',
    seconds: '16 seconds',
    body: 'Breathe in for 4, hold for 4, out for 4, hold for 4. Repeat four times. It gives your body a clear “all clear” signal — the one the feed never sends.',
  },
  {
    title: 'Look 20 feet away for 20 seconds',
    seconds: '20 seconds',
    body: 'Every 20 minutes, look at something about 20 feet away for 20 seconds. It releases the focus lock that keeps your eyes and attention pinned to the screen.',
  },
  {
    title: 'Name the need underneath',
    seconds: '5 seconds',
    body: 'Ask: am I bored, lonely, anxious, avoiding something, or looking for certainty? Naming it moves you from autopilot back into choice. Then address that need directly.',
  },
  {
    title: 'Put the phone out of arm’s reach',
    seconds: '10 seconds',
    body: 'The single most effective move is physical distance. Plug it in across the room, or in another room altogether. If you use it as an alarm, a cheap clock is cheaper than a lost night.',
  },
];

/* ─────────────────────────  Quick facts (sourced)  ───────────────────────── */

export interface FactCard {
  stat: string;
  label: string;
  detail: string;
  source: string;
}

export const FACT_CARDS: FactCard[] = [
  {
    stat: '38%',
    label: 'of US adults say bedtime doomscrolling makes their sleep worse',
    detail: 'That rises to 46% among 18–24-year-olds. 26% say they regularly choose screen time over the sleep they need.',
    source: 'AASM, 2025 survey of 2,007 US adults',
  },
  {
    stat: '24 min',
    label: 'less sleep per extra hour of screen time in bed',
    detail: 'In a survey of 45,202 Norwegian students, each extra hour was also linked to 59% higher odds of insomnia symptoms.',
    source: 'Frontiers in Psychiatry, 2025',
  },
  {
    stat: '.35',
    label: 'correlation between doomscrolling and anxiety',
    detail:
      'A 2026 meta-analysis of 44 studies found similar links with depression (r = .35) and lower wellbeing (r = −.29). The evidence is correlational — it cannot prove doomscrolling causes these outcomes.',
    source: 'Li & Yin (2026), Frontiers in Psychology',
  },
  {
    stat: '~31%',
    label: 'of US adults doomscroll regularly',
    detail: '46% of millennials and 51% of Gen Z say they do. About 1 in 3 people keep returning to a feed they know makes them feel worse.',
    source: 'Morning Consult, 2024',
  },
  {
    stat: '1 in 2',
    label: 'US adults use a screen in bed every day',
    detail: 'Sleep specialists recommend 7+ hours of sleep and no handheld screens for 30–60 minutes before bed.',
    source: 'AASM, 2025',
  },
  {
    stat: '0',
    label: 'stopping cues built into an infinite feed',
    detail: 'Infinite scroll was designed to keep people online as long as possible, says its inventor Aza Raskin. The end of the feed is a design choice someone left out.',
    source: 'Wikipedia / Aza Raskin (CHI research)',
  },
];

/* Keep the classic string list for compact spots / legacy callers. */
export const QUICK_FACTS: string[] = [
  'Doomscrolling = compulsive consumption of negative online content that leaves you feeling worse.',
  'Roughly 1 in 3 US adults doomscroll regularly — and about half of Gen Z and millennials say they do.',
  'Your brain treats threatening headlines like physical danger. An endless feed means the “all clear” never comes.',
  'Infinite scroll has no stopping cue. Algorithms rank what holds attention, and outrage, fear and envy hold attention.',
  'A 2019 PNAS study found people react more strongly to negative news than positive news — across countries and languages.',
  'Each extra hour of screen time in bed was linked to 24 fewer minutes of sleep and 59% higher odds of insomnia symptoms.',
  'Switching apps does not reset the loop. New platform, same nervous system.',
  'Even short news exposure can shape your mood for hours: one study found 3 minutes of negative morning news made people 27% more likely to report a bad day.',
];

export const WIND_DOWN_TIPS: Array<{ title: string; body: string }> = [
  {
    title: 'Create a stopping cue',
    body: 'Infinite feeds have no end. Make one: an alarm, a charger across the room, or a hard “phone goes face-down at 11:30” rule. The cue has to exist outside the app.',
  },
  {
    title: 'Keep the bedroom boring',
    body: 'Charge the phone outside arm’s reach — ideally in another room. If it’s your alarm, a $12 clock is cheaper than a lost night’s sleep.',
  },
  {
    title: 'Curate ruthlessly',
    body: 'Unfollow or mute accounts that reliably leave you angry, envious or anxious. “Not interested” works better when you also stop clicking. The feed follows your feet.',
  },
  {
    title: 'Name the need underneath',
    body: 'Ask: am I bored, lonely, anxious, avoiding something, or looking for certainty? The scroll is often a stand-in for one of those. Address that directly — text a friend, write the worry down, do the scary task for five minutes.',
  },
  {
    title: 'Replace, don’t just remove',
    body: 'A gap filled with nothing tends to get refilled by the phone. Line up something low-effort and pleasurable: a paperback, a podcast, a shower, stretching, a real call.',
  },
  {
    title: 'Try a pause before the app',
    body: 'Before opening a feed, take one breath and ask “what am I about to feel?” That two-second gap can loosen the automatic hand-reaches-for-phone habit.',
  },
  {
    title: 'Notice the threat-search loop',
    body: 'If you’re scrolling to feel informed, set a limit — read one reputable update, then close the tab. More refreshing does not equal more control.',
  },
  {
    title: 'Be kind to yourself',
    body: 'The apps are engineered by teams optimizing for your attention. Slipping is not a character flaw. The goal is not perfect abstinence — it’s noticing sooner and choosing what you actually want to do with the night.',
  },
];

export const DISCLAIMER =
  'DOOMSCROLL is a work of satirical interactive fiction. All feeds, accounts, posts, comments, messages, ads and news items are fictional and were written for this game. It is not affiliated with, endorsed by, or sponsored by TikTok, ByteDance, Instagram, Facebook, or Meta. Their names and recognizable interface conventions are referenced for commentary and parody; all trademarks belong to their respective owners. This game is not a clinical tool or a substitute for professional mental-health advice.';

export const CRISIS_NOTE =
  'This game is a satirical simulation, not a diagnosis or a treatment. If doomscrolling is affecting your sleep or mental health, talking to a trusted person or a mental-health professional can help. If you are in immediate distress or crisis, contact your local emergency number or a crisis line in your country (for example, call or text 988 in the US and Canada).';
