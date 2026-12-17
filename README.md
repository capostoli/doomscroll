# DOOMSCROLL

**A game about losing time.** It's 11:47 PM. You're just checking your phone. One hand, one phone, three feeds engineered to keep you here.

[**▶ Play DOOMSCROLL in your browser**](https://capostoli.github.io/doomscroll/) — best on a laptop/desktop with sound on. Takes about 5–12 minutes to lose a night.

![DOOMSCROLL title screen](docs/screenshots/01-title.jpg)

---

## What is this?

DOOMSCROLL is an ultra-realistic, research-informed browser game about doomscrolling. You look at a real phone held in a real hand, in a dark bedroom at 11:47 PM. The phone is alive: it has a lock screen, live widgets, notifications, a battery that dies, a home screen, 19 built-in mini apps, and fully interactive, satirical replicas of **TikTok**, **Instagram** and **Facebook** that you can switch between at any time.

There is no score and no winning move inside the feed. The only way out is to **put the phone down** — or keep scrolling until the 6:00 AM alarm does it for you. At the end, you get a night recap that shows what the algorithm noticed, how your feed changed you, what the research says, and one small thing to try tomorrow night.

Everything is local and client-side. No account, no backend, no tracking, no network calls at runtime.

![Home screen with live widgets, app badges, the coachmark, and the HUD](docs/screenshots/06-home.jpg)

---

## The three feeds

Each app has its own visual language, navigation, gestures, micro-interactions, loading behaviour and content voice. Cross-posted memes exist, but the apps don't feel like reskins.

| | What you can do |
|---|---|
| **TikTok** | Vertical **For You** pager with 24 hand-written reels. Tap to pause, double-tap to like (with heart burst), swipe or scroll between videos, follow creators, open profiles, like/comment/save/share/repost/not-interested, marquee sounds, spinning audio disc, LIVE/Following tabs, Following interstitial, Friends page, Inbox, Search (trending, live results, on-screen keyboard), your Profile, and a fake Create camera. |
| **Instagram** | Scrollable **Home feed** with 16 posts (photos, carousels, sponsored posts, suggested posts, reel previews), story tray with a full Stories viewer, double-tap-to-like, carousel arrows/dots, verified badges, "You're all caught up" divider, Activity, Direct messages with a chat view, **Reels** pager (14 reels), Explore/Search with filters and keyboard, Create flow, and a Profile with highlights and dynamic bio that reflects your hand/phone customization. |
| **Facebook** | Scrollable **For you** feed with 19 posts mixing text rants, group posts, link previews, local news, memories, marketplace listings, sponsored posts, engagement bait and AI slop. Six-reaction picker (Like/Love/Haha/Wow/Sad/Angry), photo grids, link cards, featured comments, **Friends** (requests, people you may know, friend feed), **Groups**, **Marketplace** grid with filters, **Reels** (8 reels), Story cards, Search, Messenger with quick replies, a slide-in Menu, and a Create Post composer with idea prompts. |

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/03-instagram.jpg" alt="Instagram Home feed on the phone" /></td>
    <td width="50%"><img src="docs/screenshots/04-facebook.jpg" alt="Facebook Home feed with stories, reaction picker, and HUD" /></td>
  </tr>
</table>

### 81 hand-written content items, zero lorem ipsum

- **24 TikTok reels**, **14 Instagram Reels**, **16 Instagram posts**, **19 Facebook posts**, **8 Facebook Reels**, **11 stories** and **3 message threads**.
- Each reel has its own layered "video": generated-from-stock photography with cinematic motion (zoom, pan, handheld), colour grade, grain, timed kinetic text, Notes cards, message bubbles, tweet cards, breaking-news lower thirds, live tickers, subtitles and kinetic captions that enter and exit on cue.
- Every item has a curated comment section, plus realistic generic comments woven in by topic. Comments can be liked and replied to.
- Posts have real copy — rent hikes, AI layoffs, flood alerts, conspiracy bait, private-jet envy, 5 AM routines, dating storytimes, true crime "Part 4", grocery receipts, study routines, quit-your-job candles, "I made $47k with AI" grifters, health-anxiety nurse videos, meta "4,000 weeks" posts… and on Facebook: neighborhood watch drama, engagement-bait country quizzes, Realtor humblebrags, group recipes, boomer rants, moving sales, "Daily Buzz Wire" AI news slop, and a dog named Biscuit.

<img src="docs/screenshots/02-tiktok.jpg" alt="TikTok-style For You feed: landlord rent increase POV reel with timed message overlay" width="100%" />

---

## The phone in your hand

The centrepiece is a real photograph of a hand holding a phone, with the interactive display mapped and calibrated onto the blank screen. The feed UI is not a video — it is live DOM running inside the phone, clipped by the phone's real corners and notch.

### Customize both the hand and the phone — live

From the title screen (or Pause → *Customize hand & phone*, or Settings, or the Facebook menu):

- **Your hand:** 5 realistic skin tones (Fair, Sand, Bronze, Umber, Espresso) and **Left hand / Right hand** (the entire hand-and-phone photograph mirrors around the screen so the UI stays aligned).
- **Your phone:** 5 finishes (Graphite, Copper, Sage, Cobalt, Ivory) that recolour the metal bumper ring and ambient glow; 6 lock-screen wallpapers (Midnight, Ember, Aurora, Bloom, Mono, Noir); 3 clock styles (iOS, Editorial, Minimal).
- Changes appear instantly on the phone beside the panel. Preferences are saved in `localStorage`.

### The OS shell around the apps

- **Lock screen** with date, live clock in your chosen style, weather and "Up next" widgets, stacked glass notifications, flashlight/camera controls, unread indicators, and a hint to swipe up.
- **Power button** (click the right edge of the phone): turns the screen off / wakes to lock screen; the HUD explains what's happening; time pauses when the phone is down.
- **Home screen** with live Weather and Screen Time widgets (your screen time climbs as the night goes on), 16 apps + 4-app dock, red notification badges, page dots, Spotlight pill, and a first-time spotlight coachmark pointing at the three feeds.
- **Notifications** arrive as frosted banners *below the notch* (light or dark, adapting to the app underneath), queue up properly, auto-dismiss, and open the right app/thread when tapped. Tapping a notification on the lock screen unlocks straight to it.
- **Home indicator**: click/tap the bar at the bottom of the screen to go home, or to unlock from the lock screen.
- **Built-in mini apps**: Messages (threads with Mom, Alex and Daniel from work; iMessage-style bubbles; auto-replies; typing indicator), Photos (library + lightbox), Settings (working toggles for Low Power Mode, Bedtime Alarm, Wi-Fi, Bluetooth, Focus, plus Screen Time), Clock (Alarms, World Clock, Stopwatch), Calendar (working month view with events), Weather (hourly + 10-day forecast + sunrise arc), Camera (shutter flash and saved count), Music (interactive now-playing player), Notes (editable), Calculator (working), Reminders (checkable), Mail (inbox + message detail), Phone (working keypad + recents), Safari (start page; search suggestions open the research), Wallet (stacked cards + transactions), Podcasts, Files, Maps, Health.

---

## The game underneath

DOOMSCROLL is not just a mock-up; it is a small systemic game about how an endless feed and a tired nervous system interact.

- **One clock, 11:47 PM → 6:00 AM.** Game time advances while you're unlocked (1 in-game minute per 6 real seconds) and jumps forward on every new post you view, every comment you post, every save/share/follow/reaction. 6:00 AM ends the night automatically. Or end it whenever you like via **Put the phone down**.
- **Battery.** Starts at 55% and drains with elapsed night time: 20% at 4:00 AM, 10% at 5:12 AM, ~3% when the alarm rings. Low Power Mode kicks in automatically and subtly dims the screen. A status bar battery and HUD/IRL cards reflect it.
- **Four live inner-state meters** in the HUD (plus a live Dopamine/spark readout — the short-term hit that keeps you scrolling):
  - **Dread** — rises with breaking news, outrage, health scares, true crime, conspiracy, finance anxiety and AI layoffs.
  - **Envy** — rises with travel dumps, home tours, luxury, glow-ups, engagement announcements and "if he wanted to, he would".
  - **Numbness** — accumulates with every post; it dampens how much Dopamine you can get from later content. The more numb you are, the more the feed serves quick hits.
  - **Focus** — erodes with time, app switches and dread. Starts at 92.
  - Deltas are applied asymptotically so the night is an arc, not a sprint to 100 at 12:15 AM.
- **A real adaptive feed.** Each post has tags and a valence profile. A seeded weighted picker balances your engagement history ("what you liked, saved, commented on or followed"), your current stats, the hour of the night, and exploration. Save/share/follow/repost/comment/reaction/clicked-ad weights multiple tags per tag. If it's 2:30 AM and your Dread and Envy are high, dread/envy-coded posts get boosted. If you're numb, high-spark posts get boosted. Late-night meta, nostalgic and comfort content starts creeping in, and comfort content still counts as engagement. The feed never runs out: when a pool is exhausted it samples among recently-unseen items.
- **Algorithmic feedback is made visible.** Feed cards and reels carry "Suggested for you", "Based on posts you've interacted with", "Why you're seeing this" sheets, fake sponsored ads and "Not interested" buttons that are honest about how little they change.
- **A story told through notifications.** Ten timed beats fire on the clock across the night:
  1. 12:00 AM — Bedtime "Wind down" alarm goes off.
  2. 12:18 AM — Mom: "Did you see the news? Are you okay? Call me tomorrow xx".
  3. 12:52 AM — Daniel (Work): "Quick reminder — you're opening tomorrow at 9:00 AM. Don't be late."
  4. 1:34 AM — Alex: "bro you up?"
  5. 2:15 AM — Daily Brief Now news push.
  6. 3:40 AM — "maya_lin posted for the first time in a while."
  7. 4:00 AM — Low Battery 20% · Low Power Mode.
  8. 4:44 AM — Screen Time report: average up 47%. (The fictional in-game report is played for satire; real-world stats are in the research modal.)
  9. 5:12 AM — Low Battery 10%.
  10. 5:47 AM — Mom: "Sweetheart, are you awake? I made too much coffee… I love you."
  Then 6:00 AM: the alarm triggers the ending.
  Message notifications open the thread; you can reply from the Messages app. Mom, Alex and Daniel reply back. Your replies are remembered in the ending recap ("You still texted Mom back tonight. The phone didn't have all of you.").
- **The night changes around you.** Phase titles and inner monologue shift across the night (8 chapters), the HUD's *Tonight's Slide* tracks progress to 6:00 AM, the IRL card changes from "The room is dark and quiet" to birds and grey skies, the Weather app and lock screen glow shift toward dawn, and the scene backdrop warms with first light.
- **Endings.** Different verdicts based on when and why you stopped and what your dominant loop was: *The Quick Escape*, *The Early Exit*, *The Spiral*, *The Comparison Trap*, *The Numb Scroll*, *You Put It Down*, and *The 6 A.M. Club* (with Dread, Envy, Numb and balanced variants), plus *Just Five More Minutes*.
- **The recap is personal and data-driven.** Every recap computes your feed mix (dread-coded / comparison fuel / comfort / relatable-meta), peak and final stats, top engagement signals, number of app switches, what you texted, actions by type, and a dynamic list of "What the algorithm noticed". It pairs that with tailored, evidence-informed suggestions and sources for your dominant loop, and a "morning after" card that changes based on how long you scrolled.

<p align="center"><img src="docs/screenshots/05-ending.jpg" alt="DOOMSCROLL night recap ending screen: The Spiral" width="100%" /></p>

---

## Research behind the game

Doomscrolling is the compulsive consumption of negative online content that elicits negative emotions. The term was first documented in a 2018 tweet, spread during the COVID-19 pandemic, and entered Merriam-Webster's dictionary in September 2023. The game's design — infinite feeds, algorithmic amplification, the stress loop, notifications that pull you back, the "just one more" inner voice — is built around the actual research and reporting below. Everything is also readable in-game from the title screen or Pause → **Read the research**, with clickable sources, quick facts, practical wind-down tips, and a crisis-support note.

| Source | Why it matters in the game |
|---|---|
| [Doomscrolling — Wikipedia](https://en.wikipedia.org/wiki/Doomscrolling) | Definition, history, negativity bias, infinite scroll, algorithmic amplification, health effects. The article cites a 2024 Morning Consult survey: ~31% of US adults doomscroll regularly (46% of millennials, 51% of Gen Z). |
| [On "Doomsurfing" and "Doomscrolling" — Merriam-Webster](https://www.merriam-webster.com/wordplay/doomsurfing-doomscrolling-words-were-watching) | The word entered the dictionary in September 2023 after three years on the "watching" list. |
| [Doomscrolling and Its Effects on the Brain — American Brain Foundation](https://www.americanbrainfoundation.org/doomscrolling-and-its-effects-on-the-brain/) | Threatening content activates the amygdala and the stress response; scrolling from one alarming post to another keeps stress hormones circulating. |
| [Doomscrolling: Stop the scroll, protect your mental health — Mayo Clinic Press](https://mcpress.mayoclinic.org/mental-health/doom-scrolling-and-mental-health/) | Doomscrolling often starts as an attempt to understand a threat and prepare; novelty and threat detection turn that into a loop without resolution. |
| [The Dark at the End of the Tunnel: Doomscrolling on Social Media Newsfeeds — Sharma, Lee & Johnson (2022), *Technology, Mind, and Behavior*](https://tmb.apaopen.org/pub/nn9uaqsz/release/3) | Links doomscrolling with anxiety, FOMO and reduced sense of control over media use. |
| [Doomscrolling Scale: Personality Traits, Psychological Distress, Social Media Use, and Wellbeing (2022), PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9580444/) | 419 adults: doomscrolling strongly connected to social media addiction, FOMO, neuroticism and lower wellbeing. |
| [Doomscrolling dangers — Harvard Health](https://www.harvardhealth.org/mind-and-mood/doomscrolling-dangers) | Clinicians describe the overstimulation and "unsafe to step away" feeling that keeps people scrolling. |
| [Doomscrolling linked to poor physical and mental health, study finds — The Guardian (2022)](https://www.theguardian.com/society/2022/sep/06/doomscrolling-linked-to-poor-physical-and-mental-health-study-finds) | Survey of 1,100+ US adults: associations with stress, sleep problems and loneliness. |
| [How Americans Feel About Doomscrolling — Morning Consult (2024)](https://pro.morningconsult.com/analysis/doomscrolling-impact-users-mood-2024) | Regular doomscrolling share by generation and self-reported mood effects. |
| [Infinite scrolling — Wikipedia (Aza Raskin, CHI research)](https://en.wikipedia.org/wiki/Doomscrolling#Infinite_scrolling) | Infinite scroll removes stopping cues; Raskin later said it was designed to keep people online as long as possible. |

The in-game suggestions are informed by the sources above: create an external stopping cue; keep the bedroom boring and charge the phone away from arm's reach; curate/unfollow accounts that leave you worse; name the need underneath (boredom, loneliness, uncertainty, avoidance); replace rather than just remove; pause and ask what you're about to feel; set a limit on threat-searching; and be kind to yourself — the apps are engineered by teams optimizing for attention.

> **Note:** DOOMSCROLL is a satirical, research-informed interactive fiction and is **not** a clinical tool or a substitute for professional mental-health advice. If doomscrolling is affecting your sleep or wellbeing, talking to a trusted person or a professional can help. If you are in immediate distress, contact your local emergency number or a crisis line in your country (for example, call or text 988 in the US and Canada).

---

## Controls

| Input | Action |
|---|---|
| **Scroll / swipe / drag** in a vertical feed | Move between reels (TikTok For You, Instagram Reels, Facebook Reels). On Instagram/Facebook Home feeds, scroll normally. |
| **Click the video** (TikTok / Reels) or **Space** | Pause / resume playback. |
| **Double-click / double-tap** a reel or photo | Like (with heart burst / reaction burst). |
| **1 / 2 / 3** | Switch to TikTok / Instagram / Facebook (also works from the title screen to start straight in that app). |
| **Esc** | Pause / close panels. In-app sheets and overlays intercept Escape first. |
| **M** | Mute / unmute sound. |
| **Home indicator** (bottom bar inside the phone) | Go home. On lock screen / title: unlock. |
| **Power hit zone** (right edge of the phone) | Lock / turn screen off; click again to wake to lock screen. |
| **Volume hit zones** (left edge) | Toggle media volume with a toast. |
| **HUD left panel** | Live clock, chapter, stats, feed switcher chips, Pause, Put the phone down. |
| **Title screen swatches** or **Pause → Customize** | Customize hand and phone live. |
| **Final ending screen** | Copy recap, start another night, change hand/phone, read the research. |

The whole game uses a fixed cinematic 1600×900 stage scaled to fit your viewport. On a portrait phone, the game asks you to rotate or use a laptop instead — and points out the irony.

---

## Run locally

```bash
# Node 20+ recommended
npm install
npm run dev        # Vite dev server at http://localhost:5173
npm run build      # type-check + production build to dist/
npm run preview    # serve the production build
npm run typecheck  # tsc --noEmit
```

No environment variables, API keys, backend, or runtime network requests are required. Everything — images, fonts, audio synthesis and game logic — is local.

### Tech stack

- **React 19 + TypeScript + Vite 6**
- **Zustand 5** for the game store (session state, adaptive feed selection, notifications, chat threads, interactions, preferences)
- Hand-authored CSS (no UI framework, no Tailwind) for the OS shell and the three app replicas
- **lucide-react** for UI glyphs; hand-built SVG marks for brand-style app icons, Facebook reactions, and custom mini-app icons
- **Web Audio API** for a procedural sound engine (room-tone brown noise, tap/click, like pop, scroll whoosh, message send/receive tones, iOS-style notification chime, camera shutter, lock/unlock) — no bundled audio files
- **@fontsource-variable/inter** and **@fontsource/grand-hotel** (the Instagram-style script wordmark)
- No analytics, no cookies, no server. Customization and sound preference persist via `localStorage`.

### Project structure

```text
public/
  assets/
    hero/       5 calibrated hero photographs (one per skin tone)
    media/      51 stock photos used for posts, reels, stories, mini apps
    avatars/    creator + commenter portraits
  favicon.svg
src/
  App.tsx             stage scaling, global shortcuts, idle clock, rotate hint
  main.tsx
  components/
    phoneGeometry.ts  photo-screen calibration constants
    PhoneRig.tsx      hero image, mirrored right hand, screen glow, bumper ring, hardware hit zones, scene backdrop
    PhoneUI.tsx       screen content router, status bar, notch, banners, home indicator, toasts, screen-off
    apps/             TikTokApp.tsx, InstagramApp.tsx, FacebookApp.tsx
    os/               LockScreen.tsx, HomeScreen.tsx, MiniApps.tsx (19 mini apps)
    shared/           ReelVideo.tsx, useReelDeck.ts (swipe/drag/wheel pager), Sheets.tsx (comments/share/more), FakeKeyboard.tsx, StoryViewer.tsx, Icons.tsx, NotifIcon.tsx
    ui/               TitleScreen.tsx, CustomizeControls.tsx, HUD.tsx, Modals.tsx (pause/customize/help/put-down/research), EndingScreen.tsx
  game/
    types.ts          data model
    store.ts          Zustand store: clock, battery, events, stats, adaptive feed, interactions, messages, endings, preferences
    helpers.ts        phase arc, monologues, verdicts, ending insights
    content/          tiktok.ts, instagram.ts, facebook.ts, people.ts, story.ts, research.ts, config.ts
  styles/             base.css, phone.css, sheets.css, tiktok.css, instagram.css, facebook.css, os.css, modals.css
  utils/              time.ts, sound.ts
docs/screenshots/     README screenshots
.github/workflows/    GitHub Pages deployment
```

### How the adaptive feed picks the next post

`store.ts → pickNextId()` filters out items already in the current feed (falling back to recently-unseen items when a pool is exhausted), then assigns each candidate a weight from:

- 1.0 base
- engagement interest: `sum(interests[tag]) × 0.085` (likes, saves, follows, shares, reposts, comments, reactions, ad clicks, "not interested" adjust these)
- time-of-night and mood boosts: early-night relatable/food/cute/comfort, mid-night dread/envy alignment when those stats are high, high-spark hits when numb, late-night meta/true crime/conspiracy, final-hours comfort/meta and dread, low-spark rescue hits, plus a small exploration noise term

A seeded PRNG makes the draw deterministic per state, and the chosen seed advances each time.

### Adding or editing content

All feed content lives in `src/game/content/`. A `ReelItem` needs `creator` (a key in `PEOPLE`), `caption`, `sound`, stats, `media`, `overlays`, `tags`, `valence` and `comments`. Overlay styles available: `chip`, `headline`, `quote`, `note`, `message`, `tweet`, `breaking`, `lowerThird`, `ticker`, `subtitle`, `meme`; overlays with the same style replace each other sequentially, and `at` controls when they appear (0–1 across `duration` seconds). A `PostItem` is used for Instagram/Facebook feeds and supports photo, carousel, reel preview, link preview, marketplace, sponsored and text-only styles. Pools, skins/finishes/wallpapers and story lists are registered in `content/config.ts`.

Story beats (notifications and incoming chat messages) are in `content/story.ts`. The help modal's numbers in `src/game/helpers.ts → getPhase()` define chapter boundaries.

---

## Accuracy, realism & design notes

- **What's intentionally faithful:** aspect ratios, bottom navigation structure, button placement, iconography, header treatments, interaction patterns (double-tap like, reaction picker, story progress bars, comment sheets expanding with the keyboard, link previews, marketplace grids, notification banners), system-level chrome (status bar, notch, Dynamic Island-style cut-out, home indicator, lock screen widgets, app badges) and the emotional texture of each feed's content.
- **What's intentionally satirical / fictional:** every account, post, comment, headline, message, ad, statistic within a post, and product. No real news events, people, or brands are depicted. The "Daily Brief Wire" AI-slop posts, the "47% screen time" alert use fictional or clearly framed comedic numbers; research figures cited in the research modal come from the sources listed above.
- **Trademarks & affiliation:** DOOMSCROLL is a work of commentary and parody. It is **not affiliated with, endorsed by, or sponsored by** TikTok, ByteDance, Instagram, Facebook, or Meta. Names and recognizable interface conventions are referenced to depict and critique the real-world experience; all trademarks belong to their respective owners.
- **Images:** hero photograph is Pexels photo #6278759 ("Person Holding Black iPhone" by Artem Podrez). Additional stock photographs are from Pexels and Unsplash. Creator/commenter avatars are from randomuser.me. All are used under their respective free licenses for this demo; see credits below.
- **Audio:** fully procedural via Web Audio API — no samples, music, or third-party audio files.
- **Performance:** one scaled 1600×900 stage, CSS transforms/animations for motion, lazy image decoding in long feeds. The app is a single static bundle; the JS is ~620 KB minified (~185 KB gzip) and all media is local.

---

## Credits & licenses

- **Code, game design, writing, UI/CSS, content, calibration & build:** built for this project, 2026. Code released under the [MIT License](LICENSE).
- **Hero photograph:** [Pexels #6278759 — "Person Holding Black iPhone"](https://www.pexels.com/photo/person-holding-black-iphone-6278759/) by Artem Podrez, used under the Pexels license. Five hand-skin-tone variants were derived from this photo for customization.
- **Stock photography:** [Pexels](https://www.pexels.com/license/) and [Unsplash](https://unsplash.com/license) images used under their respective free licenses. A full mapping of which stock photo belongs to which post is in `src/game/content/` and `src/components/os/MiniApps.tsx`.
- **Avatars:** [randomuser.me](https://randomuser.me/) portraits and generated LEGO-style placeholder faces.
- **Fonts:** [Inter](https://fonts.google.com/specimen/Inter) and [Grand Hotel](https://fonts.google.com/specimen/Grand+Hotel), both SIL Open Font License, bundled via Fontsource.
- **Icons:** [Lucide](https://lucide.dev/) (ISC license) plus original SVG marks drawn for this project.
- **Research sources:** linked in the table above and in `src/game/content/research.ts`.

If you or a friend are stuck in a doomscroll loop: put the phone down, charge it across the room, and go get a glass of water. The feed will still be there tomorrow. The night won't.
