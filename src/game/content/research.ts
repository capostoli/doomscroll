export interface ResearchSource {
  title: string;
  publisher: string;
  year: string;
  url: string;
  takeaway: string;
}

export const RESEARCH_SOURCES: ResearchSource[] = [
  {
    title: 'Doomscrolling',
    publisher: 'Wikipedia',
    year: '2026',
    url: 'https://en.wikipedia.org/wiki/Doomscrolling',
    takeaway:
      'Doomscrolling is compulsive consumption of negative online content. Research links it to negativity bias, FOMO, anxiety, loss of control and platform algorithms that amplify emotionally stimulating posts. The term was first documented in a 2018 tweet and rose during the COVID-19 pandemic.',
  },
  {
    title: 'On “Doomsurfing” and “Doomscrolling”',
    publisher: 'Merriam-Webster',
    year: '2023',
    url: 'https://www.merriam-webster.com/wordplay/doomsurfing-doomscrolling-words-were-watching',
    takeaway:
      'After three years on its “watching” list, “doomscrolling” was added to Merriam-Webster’s dictionary in September 2023 — a sign of how normal the habit had become.',
  },
  {
    title: 'How Americans Feel About Doomscrolling',
    publisher: 'Morning Consult (reported via Wikipedia)',
    year: '2024',
    url: 'https://pro.morningconsult.com/analysis/doomscrolling-impact-users-mood-2024',
    takeaway:
      'About 31% of US adults reported doomscrolling regularly. The share rises to 46% among millennials and 51% among Gen Z. Many people say it affects their mood, yet keep doing it.',
  },
  {
    title: 'Doomscrolling and Its Effects on the Brain',
    publisher: 'American Brain Foundation',
    year: '2024',
    url: 'https://www.americanbrainfoundation.org/doomscrolling-and-its-effects-on-the-brain/',
    takeaway:
      'Threatening content activates the amygdala and the body’s stress response. Scrolling from one alarming post to another keeps cortisol and adrenaline circulating, which can leave you anxious, exhausted and unable to concentrate.',
  },
  {
    title: 'Doomscrolling: Stop the scroll, protect your mental health',
    publisher: 'Mayo Clinic Press',
    year: '2023',
    url: 'https://mcpress.mayoclinic.org/mental-health/doom-scrolling-and-mental-health/',
    takeaway:
      'Doomscrolling often starts with a reasonable goal — understanding a threat so you can prepare for it. The brain is wired to notice novelty and danger, and endless feeds turn that survival instinct into a loop that never feels resolved.',
  },
  {
    title: 'The Dark at the End of the Tunnel: Doomscrolling on Social Media Newsfeeds',
    publisher: 'Sharma, Lee & Johnson · Technology, Mind, and Behavior',
    year: '2022',
    url: 'https://tmb.apaopen.org/pub/nn9uaqsz/release/3',
    takeaway:
      'Across two studies, doomscrolling was associated with anxiety, fear of missing out and a diminished sense of control over one’s media use — especially during uncertain times.',
  },
  {
    title: 'Doomscrolling Scale: Personality Traits, Psychological Distress, Social Media Use, and Wellbeing',
    publisher: 'Psychiatry Investigation / PMC',
    year: '2022',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9580444/',
    takeaway:
      'In a sample of 419 adults, doomscrolling was strongly connected to social media addiction, FOMO, neuroticism and lower wellbeing. The researchers developed a 12-item scale to measure the habit.',
  },
  {
    title: 'Doomscrolling dangers',
    publisher: 'Harvard Health',
    year: '2022',
    url: 'https://www.harvardhealth.org/mind-and-mood/doomscrolling-dangers',
    takeaway:
      'Clinicians describe doomscrolling as a way to try to manage uncertainty that backfires: people feel their “brain is popping” from overstimulation, yet feel unsafe stepping away from the feed.',
  },
  {
    title: 'Doomscrolling linked to poor physical and mental health, study finds',
    publisher: 'The Guardian',
    year: '2022',
    url: 'https://www.theguardian.com/society/2022/sep/06/doomscrolling-linked-to-poor-physical-and-mental-health-study-finds',
    takeaway:
      'A survey of more than 1,100 US adults found that even after accounting for other factors, doomscrolling was associated with worse physical and mental health, including stress, sleep problems and loneliness.',
  },
  {
    title: 'Infinite scrolling',
    publisher: 'Wikipedia (citing Aza Raskin and CHI research)',
    year: '2026',
    url: 'https://en.wikipedia.org/wiki/Doomscrolling#Infinite_scrolling',
    takeaway:
      'Infinite scroll removes natural stopping points. Its inventor, Aza Raskin, later said it was designed to keep people online as long as possible. Studies link no-stop feeds to problematic smartphone use and reduced wellbeing.',
  },
];

export const QUICK_FACTS: string[] = [
  'Doomscrolling = compulsive consumption of negative online content that leaves you feeling worse.',
  'Roughly 1 in 3 US adults doomscroll regularly — and about half of Gen Z and millennials say they do.',
  'Your brain treats threatening headlines like physical danger. An endless feed means the “all clear” never comes.',
  'Infinite scroll has no stopping cue. Algorithms rank what holds attention, and outrage, fear and envy hold attention.',
  'A 2019 PNAS study found people react more strongly to negative news than positive news — across countries and languages.',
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
