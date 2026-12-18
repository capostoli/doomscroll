# DOOMSCROLL

**A game about losing time.** It's 11:47 PM. You're just checking your phone. One hand, one phone, three feeds engineered to keep you here.

[**▶ Play DOOMSCROLL in your browser**](https://capostoli.github.io/doomscroll/) — best on a laptop/desktop with sound on. Takes about 5–12 minutes to lose a night.

![DOOMSCROLL title screen](docs/screenshots/01-title.jpg)

---

## What is this?

DOOMSCROLL is an ultra-realistic, research-informed browser game about doomscrolling. You look at a real phone held in a real hand, in a dark bedroom at 11:47 PM. The phone is alive: it has a lock screen, live widgets, notifications, a battery that dies, a home screen, 19 built-in mini apps, and fully interactive, satirical replicas of **TikTok**, **Instagram** and **Facebook** that you can switch between at any time.

Inside them: **152 hand-written content items** across the three apps — now backed by **175 bespoke AI-generated editorial stills** so every reel (92/92), every Instagram post slide and every carousel has its own cinematic image (including three cross-posted TikTok photo-mode carousels) — and laid out with native-feeling 2026 UI details: white-outlined text-on-video captions, white-box text stickers, red-box headlines, clip-channel banners, word-highlighted auto-captions, red Follow pills, inline IG action counts with Repost, a clean 3-column Explore grid, and real photo-mode dots that auto-advance — **19 new 2026 creator personas** with full profile pages (bios, categories, locations, links, follower counts, real post grids, creator-specific posting patterns, and a satirical “what the feed thinks of you” file), working Search → result → exact reel/post navigation, functional Instagram DMs and Facebook Messenger with auto-replies, a **working iOS App Library** for all 22 apps, photographic lock-screen wallpapers, a cross-app Following feed, and a **“Why am I seeing this?”** algorithm explainer on every reel and post.

There is no score and no winning move inside the feed. The only way out is to **put the phone down** — or keep scrolling until the 6:00 AM alarm does it for you. Along the way, **reality checks** interrupt the loop to show you what the night is doing to your sleep, stress and attention, and at the end you get a night recap with **what tonight cost you**, what the algorithm noticed, and one small thing to try tomorrow night.

Everything is local and client-side. No account, no backend, no tracking, no network calls at runtime.

![Home screen with live widgets, app badges, the coachmark, and the HUD](docs/screenshots/06-home.jpg)

---

## The danger of doomscrolling — front and center

The research isn’t a disclaimer buried in a menu; it is part of the night.

### Reality checks interrupt the loop
At four points across the night (around 12:27 AM, 2:02 AM, 3:32 AM and 5:05 AM), the feed freezes behind a **Reality Check** card. It shows how much time you’ve lost, your current **Doom Index**, your feed mix, and four live body/brain readouts — then pairs them with one sourced fact and gives you three honest choices:

1. **Take a 12-second breath** — a guided 4-4-4 breathing pause. Returning to the night lowers the spark penalty and is remembered in your recap.
2. **End the night — put the phone down** — jumps straight to the put-down confirmation.
3. **Keep scrolling anyway** — the game notes that you yielded. Most people do; the feed is counting on it.

![Reality check overlay showing the Doom Index, sleep left, feed mix and live body readouts](docs/screenshots/10-reality-check.jpg)

### The Doom Index and the live readout in the HUD
- **Doom Index (0–100)** combines time lost, sleep spent and the mood of what you scrolled, with bands from *Low* to *Severe*. It lives under the HUD meters, in every Reality Check, in the ending recap and in the copyable recap text.
- The right-hand **What this is doing to you** card replaces generic stats with four live readouts: *Sleep left tonight*, *Stress response*, *Attention*, and *Comparison* — each with a concrete detail (e.g. “Not a night. A nap with consequences.”) and a link straight into the research.
- The right-hand *Tonight’s Slide*, inner monologue, IRL details, notification story beats and ending recap all still track the same 11:47 PM → 6:00 AM arc.

### The research modal, rebuilt around the danger
The title-screen button now opens **“The danger of doomscrolling — what the research says”**: a five-tab modal with *The danger*, *Why it hooks us*, *The numbers*, *What helps* and *Sources*, plus a live Doom Index readout while you’re playing. The Danger tab contains:

- A no-nonsense **short version** and four headline stats.
- **Six ways the feed gets you** — the stress loop (amygdala + cortisol), sleep theft, anxiety/depression/loss of control, attention shredding, comparison as default, and the threat-search loop that leaves you less informed. Each card links to its source.
- **What one night of scrolling does, hour by hour** — five stages from the low-friction warm-up to 5–6 AM, with what happens in the feed and in your body.
- **Signs you’re in the doom loop right now** — eight uncomfortable checks, many of which the game itself just made you do.

![The Danger tab of the research modal: six sourced danger zones, headline stats and a timeline](docs/screenshots/07-danger-research.jpg)

### The night recap now shows the invoice
The ending screen adds **“What tonight cost you”**: a Doom Index ring, the equivalent of the time you spent (pages of a paperback, episodes, 90-minute sleep cycles), how much sleep is still possible before 6:00 AM, four cost rows (*Sleep, Focus, Nervous system, Numbness*), and a **Tomorrow’s forecast** inside the morning-after card. The Algorithm Insights list also notices whether you took a breath, how many Reality Checks you yielded to, how many creators you heard from, and how many times you asked the feed to explain itself.

![Ending recap with the What tonight cost you section](docs/screenshots/12-ending-cost.jpg)

---

## The three feeds

Each app has its own visual language, navigation, gestures, micro-interactions, loading behaviour and content voice. Cross-posted memes exist, but the apps don't feel like reskins.

| | What you can do |
|---|---|
| **TikTok** | Vertical **For You** pager with **56 hand-written reels**, including **3 photo-mode carousels** (auto-advancing slides with photo dots, like the real photo dump format). Tap to pause, double-tap to like (with heart burst), swipe or scroll between videos, follow creators (red username-row **Follow** pill, rail plus, creator page), like/comment/save/share/repost, single-line sound ticker + spinning audio disc, LIVE button, **TikTok Shop product anchors** on shoppable reels, **“Creator labeled as AI-generated”** pill label, **Following tab that shows real videos from creators you actually follow** (with functional Follow buttons and suggested accounts), Friends page, Inbox with working Follow back, **Search with matching accounts, hashtags and a 2-column card grid — tapping any video opens that exact video** — data-driven own Profile (Videos / Reposts / Liked), **Pinned** creator videos, full **creator pages** with stats, bio, category, location, link pill, real video grid and a **“The feed’s file”** tab with a creator-specific posting pattern, Share → *Why am I seeing this?*, and a multi-mode fake Create camera. |
| **Instagram** | Scrollable **Home feed** with **32 posts** (photos, carousels, **collab posts** with stacked avatars, sponsored posts, suggested posts, playable reel previews), story tray with a full Stories viewer, inline “Why am I seeing this?” link, double-tap-to-like, carousel arrows/dots, verified badges, "You're all caught up" divider, **Notifications** (All / Likes / Comments / Follows with real follow buttons), **Direct messages with Notes, dynamic unread badges, typing indicator, send and auto-replies**, **Reels pager (24 reels)** with More → algorithm sheet, **Explore/Search where every tile is real content and tapping a reel opens that exact reel, tapping a post opens a post detail modal, and searches return accounts, hashtags and matching reels/posts**, Create flow, a **full creator profile page** (avatar ring, stats, “Followed by …” social proof, category, bio, location, link, labeled highlights, Posts/Reels/Tagged grid with pinned badges, Follow/Message, “What the feed thinks of you” file with posting pattern and similar accounts), your own Profile with highlights, and Home scroll-position preservation across tab switches. |
| **Facebook** | Scrollable **For you** feed with **28 posts** mixing text rants, group posts, link previews, local news, memories, marketplace listings, sponsored posts, engagement bait and AI slop labeled **AI info**. Six-reaction picker (Like/Love/Haha/Wow/Sad/Angry), photo grids, link cards, featured comments, **Friends** (requests, people you may know, friend feed), **Groups**, **Marketplace** grid with filters, **Reels (12 reels)**, Story cards, **Search that opens the actual post in a detail modal**, **interactive Messenger** with typed messages, quick replies, typing indicator, auto-replies and dynamic unread badges, a slide-in Menu, a Create Post composer with idea prompts, and *Why am I seeing this?* sheets on posts and reels. |

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/03-instagram.jpg" alt="Instagram Home feed on the phone" /></td>
    <td width="50%"><img src="docs/screenshots/04-facebook.jpg" alt="Facebook Home feed with stories, reaction picker, and HUD" /></td>
  </tr>
</table>

### 152 hand-written content items, zero lorem ipsum

- **56 TikTok reels** (including 3 photo-mode carousels), **24 Instagram Reels**, **32 Instagram posts**, **28 Facebook posts**, **12 Facebook Reels**, **10 stories** and **3 message threads** — every item has its own copy, overlays, tags, mood profile, curated comments and a place in the adaptive feed.
- **Every reel and every Instagram post slide is a bespoke AI editorial still.** 175 local AI images fill the feeds: all 56 TikTok reels, all 24 Instagram Reels, all 12 Facebook Reels, every Instagram post and every carousel slide (5/5 Patagonia, 6/6 Ericeira, 5/5 Gstaad, 6/6 apology pipeline, 5/5 van tour, 4/4 etc.), plus most Facebook posts and stories. (Three cross-posted TikTok photo-mode carousels reuse their matching Instagram slides, the way real creators cross-post; every reel still resolves to a bespoke AI still.) Only 10 legacy local stock photo slots remain alongside them (older Facebook local-news / house / pet / weather photos and one story); nothing is hotlinked.
- **Native-feeling text-on-video overlays.** Alongside the game’s editorial cards, reels now use the visual language real TikTok and Instagram feeds are built on: centered white captions with a hard black outline, black text in stacked white rounded boxes (text stickers), all-caps white condensed text on red boxes, clip-channel black banners, word-highlighted auto-captions (`autocap`), and raw white caption punchlines instead of dark glass pills. About half the category chips were removed and headlines re-styled per reel so the feed reads like different creators’ posts, not one template.
- **Cross-posted where the bios say they post.** Brooke, Priya and Dylan now have TikTok reels, Mitch, Cass and Sophie have Instagram posts, and Hannah × Kenji have a proper Instagram collab post — every creator who claims a platform actually has content there (guarded by `npm test`).
- Each reel has its own layered "video": photography with cinematic motion (zoom, pan, handheld), colour grade, grain, timed overlays that enter and exit on cue — chip, headline, Notes card, message bubbles, tweet card, quote, breaking-news lower third, live ticker, subtitle, **interactive-style Poll card** (with vote bars) and **big-number Stat card** — plus catch-all meme cards.
- **Six flagship 2026 reels are real motion videos.** `tt-dani-sign`, `tt-dani-40min`, `tt-tradwife-bread`, `tt-kenji-burger`, `igr-camille-gstaad` and `igr-zoe-vanlife` play local, looping 720×1280 5-second clips (AI-generated with Muse Video 2 from their editorial stills) inside the same graded `.reel-media-wrap` that powers still reels, complete with poster/thumbnail stills, overlays and play/pause sync (tap-to-pause pauses the actual `<video>`; off-centre deck slots stay paused). Everything is a local file — no streaming, no runtime requests.
- Every item has a curated comment section, plus realistic generic comments woven in by topic. Comments can be liked and replied to; the on-screen keyboard works in comments, search, DMs and Messenger quick replies.
- The 2026 additions keep the same satirical specificity as the originals: a **cortisol coach** selling a $197 reset, a **tiny-mic doctor** warning about seed oils and “94% of kitchens,” a **tradwife homesteader** waking at 5 AM for sourdough, a **finance hype bro** whose AI stock is “about to 10x,” a **dating coach** with a 47-point test, a **momfluencer** doing a 4 AM fridge restock, a **5-to-9 “that girl”** routine, an **AI automation grifter** with seven agents, an **anti-doomscroll creator** posting “put your phone down” videos at 2 AM (the feed serves them anyway), a **drama commentator** explaining the influencer apology pipeline, a **looksmaxxing coach**, and **midnight comfort cooking** for people eating at 1 AM.
- On Instagram: **quiet luxury in Gstaad**, a **glucose-monitor biohacker** in Bali, a **van-life couple** who quit their jobs, a **nightlife DJ’s** 4 AM dumplings, a **corporate “what I spend in a week”** breakdown, a **$12M seed round to fix meetings**, and **carousel commentary** on the apology pipeline.
- On Facebook: HOA gnome violations, a **boil-water advisory** and neighbors hearing helicopters, a water-taste conspiracy thread, an **oils MLM** recruitment post, a **pastor’s 2 AM “put the phone down”** note, a **“this one vegetable kills parasites”** AI-slop share, smoked-jerky recipes, a “6 years ago today” lake memory, and four new Reels (HOA lawn standoff, bedtime prayer, toxin-free oils, 4 AM brisket watch).
- The three apps cross-reference the same people: following **@cortisol.claire** from her Instagram profile immediately fills your TikTok Following tab with her videos.

<img src="docs/screenshots/02-tiktok.jpg" alt="TikTok-style For You feed: landlord rent increase POV reel with timed message overlay" width="100%" />

![Instagram Explore: trending searches, filters, recent searches and a real-content grid where every tile opens the exact reel or post](docs/screenshots/08-explore.jpg)

### Bespoke AI editorial media for the whole feed

No reel or Instagram post borrows a generic stock photo any more. This build ships:

- **175 AI-generated editorial stills** under `public/assets/media/ai_*.jpg` — 117 new stills were added in this pass on top of the original 58. Every one of the **92 reels** (56 TikTok + 24 Instagram + 12 Facebook) has its own 720×1280 portrait hero; every **Instagram post** has bespoke 900×1125 heroes and every carousel slide is populated (no more looping back to stock). New images include the landlord-email kitchen table, emergency-alert bedroom, flooded street, true-crime window reflection, midnight candles workshop, 5AM green smoothie, private-jet sunset, smug rent-free cat, the full 34-slide original Instagram feed, every extra 2026 carousel slide (Gstaad fireplace, alpine terrace, apology-video ring-light setup, Bali poolside PR haul, van-life interior, canning day, etc.), and all eight original Facebook Reels (dog waiting at the door, church-potluck casserole, glowing-lemon AI slop, garage Peloton, dam release, diner proposal, sunrise church). Reels and posts were generated with **Nano Banana 3** (`opencode/gemini-nano-banana-3`) from hand-written prompts per fictional creator/story beat, reviewed, centre-cropped and compressed to local JPEGs (q82, 720×1280 / 900×1125).
- **20 fictional creator portraits + bespoke brand/pet art** — each 2026 creator still has their bespoke AI portrait (`public/assets/avatars/ai_<key>.jpg`), plus new AI portrait for `dre`; media/brand accounts (`@dailybriefnow`, `@weatherwire`, `@thenightdesk`, `@glassnhoney`, Aura Skin, Fête, Agency) and the two pet accounts (Benny, Tax the Cat) use art from the new still library. **All 80 main accounts now have a unique portrait** (no duplicate faces among main creators), and all LEGO placeholder commenter avatars were replaced with local portraits. They are composites of fictional personas — no real influencers or celebrities are depicted.
- **6 real looping motion reels** — generated with **Muse Video 2** from their matching stills and saved as local muted MP4s in `public/assets/video/ai_*.mp4`. The still image remains the poster/thumbnail everywhere (Explore tiles, creator grids, Following tiles, search results, algorithm sheets).
- **6 photographic lock-screen / home-screen wallpapers** — Midnight, Ember, Aurora, Bloom, Mono and Noir now layer real editorial photographs (city dusk, Atlantic sunset, snowy alpine terrace, dreamy bedroom, misty forest, neon night) under a tuned gradient scrim, with photo thumbnails in the customize panel. The UI stays fully legible; all six are local assets.
- **Smoother, more realistic playback** — the reel deck warms the next two reels (image + video metadata) before you swipe, so there is no blank frame between videos; Photos, Music, Podcasts, Safari favorites, FB Groups, Marketplace, IG Create/Highlights/Explore/creator tagged grids and notification stacks now all draw from the new library too.

Total local asset weight: 175 AI stills + 51 legacy stock images (~33.9 MB), 20 AI portraits + 73 local legacy portraits (~1.2 MB), 5 hero photographs (~3 MB), 6 motion reels (~40 MB) — about 78 MB, all checked into the repo, no external media hosts involved. (Remaining legacy stock imagery is limited to 10 feed/story slots: older Facebook local-news / house / pet / weather photos and one story. Every main account has a unique local or AI portrait, and every commenter uses a real local portrait — zero LEGO faces.)

![A flagship 2026 motion reel (@digitaldetox.dani): local looping video with timed overlays and AI-generated creator avatar](docs/screenshots/13-motion-reel.jpg)

### 19 new creator profiles, built like the real thing

Each new creator has a full **person-schema profile**: display name, handle, verified flag, follower count, following count, category, location, bio, link + link label, platform list, and an internal **archetype** used by the game’s satire (“wellness hustle / cortisol coach”, “tiny-mic expert / supplement funnel”, “finance hype bro / market guru”, “tradwife / homestead”, “anti-doomscroll meta creator”, “quiet luxury / old-money aesthetic”, “startup founder / build-in-public”, and more).

On **TikTok**, the creator page shows a real follower/following/likes header, Follow + Message buttons, bio, category, location, link pill, a grid of **only that creator’s videos** with play counts (tap one to open that exact video), and a second tab — **The feed’s file** — written in the game’s voice: what the feed files them under, their top engagement tags, why the profile keeps surfacing, and their posting pattern.

On **Instagram**, tapping a post author or reel username opens a full profile page with an avatar ring, posts/followers/following stats, category, bio, location, link, likes-across-recent-posts, story highlights, **Posts / Reels / Tagged** tabs with a real grid of that creator’s posts and reels, Follow/Message buttons, a **“What the feed thinks of @handle”** card, and a **You may also like** list of similar accounts computed from shared tags. Post tiles open a **post detail modal** with working like, comment, share, save, carousel and More → algorithm sheet; reel tiles jump straight into the Reels viewer on that exact reel.

![A creator profile on Instagram with real post grid and the feed’s notes](docs/screenshots/09-ig-creator.jpg)

### “Why am I seeing this?” — the algorithm explains itself

Every app’s More / Share menu has a **Why am I seeing this?** sheet powered by the same signals the adaptive feed actually uses:

- **What the feed has learned about you tonight** — your live interest scores with bars (e.g. Travel +6.0, Envy +5.2), how many posts you’ve seen, and the tags on this item (matched tags highlighted).
- **Why this one surfaced** — is it a paid placement? An interest match with the exact weighted score? An exploration pick because you haven’t engaged with these tags yet? The early-night warm-up, prime-time escalation, late-night drift or last-hours comfort window? A threat match from high Dread, a comparison match from high Envy, a quick-hit boost when Numbness is high, or a dopamine rescue when spark is low? Plus the small seeded randomness term that keeps a feed feeling unpredictable.
- **Your state right now** — Dread, Envy, Numbness, Focus and Dopamine, plus the current chapter and clock.
- **Two controls** — *Not interested* (adjusts one signal, honestly labelled “For now”) and **Reset suggested content tonight**, which actually clears the interests the feed has learned and shows a toast. The sheet footer explains why the reset only lasts so long: the night keeps running on what holds your attention.

![TikTok algorithm sheet with interest bars, reasons and your current state](docs/screenshots/11-why-sheet.jpg)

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
- **Home screen** with live Weather and Screen Time widgets (your screen time climbs as the night goes on), 16 apps + 4-app dock, red notification badges, a live Calendar icon and a live Clock icon that match the game clock, and a first-time spotlight coachmark pointing at the three feeds.
- **Crisp vector iOS app icons (Chrome + Firefox):** all 22 app icons are hand-built 64×64 SVGs with continuous-corner squircles, vector gradients and custom glyphs (Photos pinwheel, Camera, Mail, Clock, Weather, Notes, Reminders, Music, Maps, Calculator, Settings gear, Safari compass, Wallet, Podcasts, Files, Health, and the social apps). They replace the old Lucide/CSS-mask icons so both engines rasterise the same sharp artwork at 22–57px. The phone corner fix (border-ring bumper + clip-path) also keeps the rounded frame clean in Firefox.
- **App Library (home page 2):** swipe or tap the second page dot to reach every app grouped like iOS — Social, Entertainment, Daily, Connect, Utilities and Money & Health. This also fixes Files and Health, which previously existed but had no home-screen icon. Returning from an app remembers the page you left. The Spotlight pill routes here instead of dead-ending.
- **Consistent phone state:** reading an unread email decrements both the Mail header and the home-screen Mail badge; reading an Instagram DM clears its unread badge; reading a Facebook chat decrements the Messenger badge; the Calendar app and its home icon roll over correctly at midnight; Weather starts with “Now” and real weekday names; Camera timestamps are live; the flashlight refuses to turn on under 20% battery; the $58 candle remains in the budget.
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
- **Reality checks & the Doom Index.** Four timed reality checks (12:27 AM, 2:02 AM, 3:32 AM, 5:05 AM) pause the loop with a live summary and sourced fact; each can be answered with a 12-second breathing pause, ending the night, or "keep scrolling anyway." The Doom Index (0–100) is derived from time lost, sleep spent and mood; alongside it, the HUD side rail shows four live body/brain readouts that shift from "Mostly yours" to "Buffering."
- **Algorithmic feedback is made visible — for real.** Feed cards and reels carry "Suggested for you", "Based on posts you've interacted with", fake sponsored ads, "Not interested" buttons, and a **“Why am I seeing this?”** sheet in every app. The sheet is computed from the actual picker inputs: your interest scores with bars, mood matches (Dread/Envy/Numbness/Dopamine), the current time-of-night window, exploration, ad status, and the random term. **Reset suggested content tonight** actually clears those interests; **Not interested** honestly reduces one signal.
- **Cross-app continuity.** Author keys are the single source of truth for follows across every surface: following someone on an Instagram profile or reel updates TikTok's Following tab, creator pages and reel buttons immediately. Search → result opens the exact reel/post in all three apps; Explore tiles are built from real content; creator pages link to real post/reel grids; and feed scroll positions are preserved when you switch tabs.
- **Instagram DMs that talk back.** Direct messages have a chat view with sent/received bubbles, typing indicator, auto-replies from Claudia, Luke, Theo, Inès and Camille, and the on-screen keyboard. The comment sheet remains fully functional (liking comments, replying with @handles, posting as “you,” keyboard).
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
- **The night changes around you.** Phase titles and inner monologue shift across the night (8 chapters), the HUD's *Tonight's Slide* tracks progress to 6:00 AM, the live readout card shifts from a dark, quiet room to birds and grey skies at dawn, the Weather app and lock screen glow shift toward dawn, and the scene backdrop warms with first light.
- **Endings.** Different verdicts based on when and why you stopped and what your dominant loop was: *The Quick Escape*, *The Early Exit*, *The Spiral*, *The Comparison Trap*, *The Numb Scroll*, *You Put It Down*, and *The 6 A.M. Club* (with Dread, Envy, Numb and balanced variants), plus *Just Five More Minutes*.
- **The recap is personal and data-driven.** Every recap computes your feed mix (dread-coded / comparison fuel / comfort / relatable-meta), peak and final stats, lowest focus, Doom Index, top engagement signals, number of app switches, what you texted, actions by type, and a dynamic list of "What the algorithm noticed" — including whether you took a breath at a Reality Check, how many you yielded to, how many distinct creators you heard from, and how many times you opened “Why am I seeing this?”. The **“What tonight cost you”** section turns the night into an invoice: equivalent pages/episodes/sleep cycles, sleep still possible before 6 AM, four cost rows (Sleep, Focus, Nervous system, Numbness) and **Tomorrow’s forecast**. It pairs all of that with tailored, evidence-informed suggestions and sources for your dominant loop, and a "morning after" card that changes based on how long you scrolled.

<p align="center"><img src="docs/screenshots/05-ending.jpg" alt="DOOMSCROLL night recap ending screen: The Spiral" width="100%" /></p>

---

## Research behind the game

Doomscrolling is the compulsive consumption of negative online content that elicits negative emotions. The term was first documented in a 2018 tweet, spread during the COVID-19 pandemic, and entered Merriam-Webster's dictionary in September 2023. The game's design — infinite feeds, algorithmic amplification, the stress loop, notifications that pull you back, the "just one more" inner voice, Reality Checks and the Doom Index — is built around the actual research and reporting below. Everything is readable in-game from the title screen or Pause → **Read the research**: five tabs (*The danger*, *Why it hooks us*, *The numbers*, *What helps*, *Sources*), 16 clickable sources, sourced stat cards, six practical in-the-moment tips, eight wind-down tips, and a crisis-support note.

The 2026 additions keep the nuance honest: the 44-study meta-analysis behind the headline correlations (anxiety r = .35, depression r = .35, distress r = .51, lower wellbeing r = −.29) is explicitly described as **correlational evidence that cannot establish causation**. The numbers are alarming enough without overclaiming.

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
| [Doomscrolling, mental health, and psychological well-being in adolescents and adults: a systematic review and meta-analysis — Li & Yin (2026), *Frontiers in Psychology*](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1893800/full) | 44 studies: doomscrolling associated with anxiety (r = .35), depression (r = .35), psychological distress (r = .51), lower wellbeing (r = −.29) and lower life satisfaction (r = −.25); the authors stress the evidence is largely correlational. Powers the *Numbers* tab, Reality Check #3 and the Doom Index framing. |
| [Americans are ‘doomscrolling’ at bedtime, prioritizing screen time over sleep — American Academy of Sleep Medicine (2026)](https://aasm.org/americans-are-doomscrolling-at-bedtime-prioritizing-screen-time-over-sleep/) | Survey of 2,007 US adults: 38% say bedtime doomscrolling makes their sleep worse (46% of 18–24s), 26% regularly prioritize screen time over sleep, 50% use a screen in bed daily. AASM recommends 7+ hours and no handheld screens 30–60 minutes before bed. |
| [How and when screens are used: comparing different screen activities and sleep in Norwegian university students — *Frontiers in Psychiatry* (2025)](https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2025.1548273/full) | 45,202 students: each extra hour of screen time after going to bed was linked to 59% higher odds of insomnia symptoms and 24 fewer minutes of sleep. |
| [Doomscrolling again? Expert explains why we’re wired for worry — UC San Diego Today (2026)](https://today.ucsd.edu/story/doomscrolling-again-expert-explains-why-were-wired-for-worry) | Distressing news fuels anxiety and depression and interferes with sleep, especially for people already prone to worry; the next update feels like a possible source of certainty. |
| [Explaining ranking: Instagram Feed, Stories, Reels, Explore and Search — Meta Transparency Center (2026)](https://transparency.meta.com/features/explaining-ranking/) | Meta’s system cards list the actions each surface predicts (like, comment, DM share, watching most of a reel, follow, save, Not interested). Backs the “Why am I seeing this?” sheet and the *Why it hooks us* tab. |
| [From Optimization to “2016”: The TikTok Trends That Defined 2026 — Vogue Business (2026)](https://vogue.com/article/from-optimization-to-slopaganda-the-tiktok-trends-that-defined-2026) | The 2026 culture the new roster satirizes: tiny-mic “experts,” wellness reckoning and unplugging culture, “slopaganda,” 2016 nostalgia, and anti-scroll content (#ScreenZen) spreading through the same feeds it warns about. |

The in-game suggestions are informed by the sources above: create an external stopping cue; keep the bedroom boring and charge the phone away from arm's reach; curate/unfollow accounts that leave you worse; name the need underneath (boredom, loneliness, uncertainty, avoidance); replace rather than just remove; pause and ask what you're about to feel; set a limit on threat-searching; and be kind to yourself — the apps are engineered by teams optimizing for attention.

> **Note:** DOOMSCROLL is a satirical, research-informed interactive fiction and is **not** a clinical tool or a substitute for professional mental-health advice. If doomscrolling is affecting your sleep or wellbeing, talking to a trusted person or a professional can help. If you are in immediate distress, contact your local emergency number or a crisis line in your country (for example, call or text 988 in the US and Canada).

---

## Controls

| Input | Action |
|---|---|
| **Scroll / swipe / drag** in a vertical feed | Move between reels (TikTok For You, Instagram Reels, Facebook Reels). On Instagram/Facebook Home feeds, scroll normally. |
| **Click the video** (TikTok / Reels) or **Space** | Pause / resume playback. |
| **Double-click / double-tap** a reel or photo | Like (with heart burst / reaction burst). |
| **Search / Explore** (magnifying glass in any app) | Type a query with your keyboard or the on-screen keys. Every result is live: tap an account to open its full creator profile, tap a hashtag to refine, tap a reel or post to open that exact reel/post. In Instagram Explore, every tile opens the real reel or post it shows. |
| **Tap a handle, avatar, or reel username** | Open the creator’s full profile — stats, bio, link, real post grid, Follow, similar accounts, and the feed’s satirical “file” on them. On Instagram, post tiles in a profile open a post detail modal. |
| **More (…) or Share → “Why am I seeing this?”** | Open the algorithm sheet: live interest scores, the exact reasons this item surfaced, your current state, *Not interested*, and *Reset suggested content tonight*. |
| **Comments / DMs** | Open comments to like, reply (auto-prefixes @handle), and post with the on-screen keyboard. Instagram DMs accept typed messages and auto-reply; Facebook Messenger has quick replies. |
| **Reality Check** (appears at four milestones) | Take a 12-second breath (4-4-4 animation), end the night via the put-down confirmation, or tap “Keep scrolling anyway.” Keys are ignored while a Reality Check is open. |
| **1 / 2 / 3** | Switch to TikTok / Instagram / Facebook (also works from the title screen to start straight in that app). |
| **Esc** | Pause / close panels. In-app sheets, creator pages, post modals and overlays intercept Escape first. |
| **M** | Mute / unmute sound. |
| **Home indicator** (bottom bar inside the phone) | Go home. On lock screen / title: unlock. |
| **Power hit zone** (right edge of the phone) | Lock / turn screen off; click again to wake to lock screen. |
| **Volume hit zones** (left edge) | Toggle media volume with a toast. |
| **HUD left panel** | Live clock, chapter, stats, Doom Index, feed switcher chips, Pause, Put the phone down. |
| **Right side rail** | Tonight’s Slide, rotating inner monologue, and the live “What this is doing to you” card (sleep left, stress response, attention, comparison; Doom Index bar; button into the research). |
| **Title screen swatches** or **Pause → Customize** | Customize hand and phone live. |
| **Final ending screen** | Copy recap (now includes Doom Index and sleep math), read *What tonight cost you*, start another night, change hand/phone, read the research. |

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
npm test           # Vitest unit/content-integrity checks (32 tests)
npm run playtest   # automated browser playthrough (148 checks) - with the dev server running
```

No environment variables, API keys, backend, or runtime network requests are required. Everything — images, fonts, audio synthesis and game logic — is local.

### Automated playtest

`scripts/playtest.mjs` drives a real Chrome (via `playwright-core`) through a full night and saves 148 screenshots-backed checks: it opens the research tabs, unlocks the phone, checks the live Calendar icon, the two-page App Library (including Files and Health), Mail badge/header sync and the Photos library, verifies the **Instagram magnifying-glass → Explore → exact Reel** fix, exercises Notifications follow buttons, Notes, dynamic DM badges, DMs with auto-reply, the new collab post and cross-posted creators, checks creator profiles and the post modal, opens *Why am I seeing this?*, scrolls the reel deck, posts a comment, tests TikTok Shop anchors, inline Follow, creator posting patterns and new cross-posted creators, follows a creator on Instagram and verifies her videos appear in TikTok’s Following tab, exercises Facebook reactions, interactive Messenger (typed message → typing → single auto-reply → badge decrement), search-to-post, AI info labels and Reels algorithm sheet, triggers the Reality Checks (breath pause, “keep scrolling anyway,” and “end the night”), checks the recap’s cost rows, forecast and exact morning-after countdowns, and finally scrolls to 6:00 AM to test *The 6 A.M. Club* alarm ending. A second regression section (32 additional checks) covers the locked-phone shortcut guard, disabled HUD chips while paused, the Pause → Help → close modal stack, Escape closing sheets/creator pages/create overlays/story viewer, honest notification badges and clearing (TikTok Inbox/Friends, IG Notifications, Facebook Menu), the TikTok follow-bubble button semantics, the “Not interested” toast icon regression, IG Profile Reels media, IG Reels audio-handle dedupe, post-modal author navigation, rapid-send distinct DM replies on IG, Facebook’s composer disabled state, Marketplace “Under $100” price math and save-button semantics, story viewer labels, Weather’s real 10-day list, Photos’ live-clock lightbox, Reminders duplicate keys, Settings’ Wi-Fi toggle/status-bar integration and the working stopwatch.

```bash
# terminal 1
npm run dev
# terminal 2
npm run playtest
# options: BROWSER=firefox (full run in Playwright Firefox), HEADED=1 (watch it), SHOT_DIR=./docs/playtest, CHROME_PATH=/path/to/chrome, BASE_URL=http://localhost:5173
```

The playtest fails on any console error or uncaught page error. `npm test` separately guards content integrity: unique item IDs, every referenced media file present under `public/`, real author/commenter keys, valid overlays, rich profiles for all 19 new creators, plus store logic (follow sync, `jumpToReel`, Reality Check milestones, ending snapshots, Doom Index math, feed mix and algorithm reasoning).

### Tech stack

- **React 19 + TypeScript + Vite 6**
- **Zustand 5** for the game store (session state, adaptive feed selection, notifications, chat threads, interactions, preferences)
- Hand-authored CSS (no UI framework, no Tailwind) for the OS shell and the three app replicas
- **lucide-react** for UI glyphs; hand-built SVG marks for brand-style app icons, Facebook reactions, and custom mini-app icons
- **Web Audio API** for a procedural sound engine (room-tone brown noise, tap/click, like pop, scroll whoosh, message send/receive tones, iOS-style notification chime, camera shutter, lock/unlock) — no bundled audio files
- **@fontsource-variable/inter** and **@fontsource/grand-hotel** (the Instagram-style script wordmark)
- **playwright-core** (dev) for the automated browser playtest; **Vitest** (dev) for unit & content-integrity tests
- No analytics, no cookies, no server. Customization and sound preference persist via `localStorage`.

### Project structure

```text
public/
  assets/
    hero/       5 calibrated hero photographs (one per skin tone)
    media/      175 AI editorial stills (ai_*.jpg, 720×1280 / 900×1125) + 51 legacy stock images (10 slots still referenced)
    video/      6 AI motion-reel clips (ai_*.mp4, 720×1280, 5s loops) for flagship 2026 reels
    avatars/    creator + commenter portraits (73 local legacy portraits + 20 AI portraits ai_*.jpg)
  favicon.svg
scripts/
  playtest.mjs      automated 148-check Chrome & Firefox playthrough (screenshots, console-error gate)
src/
  App.tsx             stage scaling, global shortcuts, idle clock, Reality Check mount, rotate hint
  main.tsx
  components/
    phoneGeometry.ts  photo-screen calibration constants
    PhoneRig.tsx      hero image, mirrored right hand, screen glow, bumper ring, hardware hit zones, scene backdrop
    PhoneUI.tsx       screen content router, status bar, notch, banners, home indicator, toasts, screen-off
    apps/             TikTokApp.tsx, InstagramApp.tsx, FacebookApp.tsx, IGCreatorProfile.tsx (full IG creator page)
    os/               LockScreen.tsx, HomeScreen.tsx, MiniApps.tsx (19 mini apps)
    shared/           ReelVideo.tsx (incl. poll/stat overlays), useReelDeck.ts, Sheets.tsx, AlgorithmSheet.tsx (“Why am I seeing this?”), FakeKeyboard.tsx, StoryViewer.tsx, Icons.tsx, NotifIcon.tsx
    ui/               TitleScreen.tsx, CustomizeControls.tsx, HUD.tsx (+ SideRail danger readout), Modals.tsx (5-tab research), RealityCheck.tsx, EndingScreen.tsx
  game/
    types.ts          data model
    store.ts          Zustand store: clock, battery, events, stats, adaptive feed, follows, jumpToReel, Reality Checks, algorithm/searches, endings, preferences
    helpers.ts        phase arc, monologues, verdicts, ending insights, algorithm reasoning, creator item queries
    store.test.ts     Vitest: content integrity + store/danger/algorithm logic
    content/          tiktok.ts, tiktok-2026.ts, instagram.ts, instagram-2026.ts, facebook.ts, facebook-2026.ts,
                      people.ts (new creator profiles), danger.ts (Reality Checks, Doom Index, body readout, night cost),
                      research.ts (danger zones, timeline, warning signs, fact cards, 16 sources), story.ts, config.ts
  styles/             base.css, phone.css, sheets.css, tiktok.css, instagram.css, facebook.css, os.css, modals.css
  utils/              time.ts, sound.ts
docs/screenshots/     README screenshots (incl. new danger/reality-check/creator/why/cost shots)
.github/workflows/    GitHub Pages deployment
```

### How the adaptive feed picks the next post

`store.ts → pickNextId()` filters out items already in the current feed (falling back to recently-unseen items when a pool is exhausted), then assigns each candidate a weight from:

- 1.0 base
- engagement interest: `sum(interests[tag]) × 0.085` (likes, saves, follows, shares, reposts, comments, reactions, ad clicks, "not interested" adjust these)
- time-of-night and mood boosts: early-night relatable/food/cute/comfort, mid-night dread/envy alignment when those stats are high, high-spark hits when numb, late-night meta/true crime/conspiracy, final-hours comfort/meta and dread, low-spark rescue hits, plus a small exploration noise term

A seeded PRNG makes the draw deterministic per state, and the chosen seed advances each time.

### Adding or editing content

All feed content lives in `src/game/content/` — the original pools in `tiktok.ts`, `instagram.ts`, `facebook.ts` and the 2026 roster in `tiktok-2026.ts`, `instagram-2026.ts`, `facebook-2026.ts`, concatenated in `config.ts` (`ALL_TT_REELS`, `ALL_IG_REELS`, `ALL_IG_POSTS`, `ALL_FB_POSTS`, `ALL_FB_REELS`). A `ReelItem` needs `creator` (a key in `PEOPLE`), `caption`, `sound`, stats, `media`, `overlays`, `tags`, `valence` and `comments`.

Overlay styles: `chip`, `headline`, `quote`, `note`, `message`, `tweet`, `breaking`, `lowerThird`, `ticker`, `subtitle`, `meme`, plus **`poll`** (uses `text`, optional `sub`, and `options: [{ label, pct }]` for vote bars) and **`stat`** (uses `sub` for the big number, `text` for the caption, optional `kicker`). Overlays with the same style replace each other sequentially, and `at` controls when they appear (0–1 across `duration` seconds); center overlays of *different* styles would overlap, so use one center style per beat or chain the same style.

A `PostItem` is used for Instagram/Facebook feeds and supports photo, carousel, reel preview, link preview, marketplace, sponsored and text-only styles. Pools, skins/finishes/wallpapers and story lists are registered in `content/config.ts`.

**Adding a creator with a full profile:** add an entry to `PEOPLE` in `people.ts` with `name`, `handle`, `avatar` (fallback file under `public/assets/avatars/`), optional `avatarUrl` (exact local avatar path, e.g. `assets/avatars/ai_<key>.jpg`), `verified`, `followers`, `following`, `category`, `location`, `link`, `linkLabel`, `bio`, `archetype`, and `platforms`; give at least one item the matching `creator`/`author` key. Search, creator pages, similar-account lists, the “feed’s file,” TikTok Following, and the build-time integrity tests all pick the person up automatically. Avatars are loaded locally from `assets/avatars/`; `npm test` fails if any referenced media/video file is missing, if IDs collide, or if a commenter key isn’t in `PEOPLE`. It also asserts that the flagship video reels each have a valid local `video` path under `assets/video/` and a local poster `media` image.

**Video reels:** set an optional `video: 'assets/video/<name>.mp4'` on a `ReelItem` to use a looping motion background; keep `media` as the matching poster/thumbnail image. `ReelVideo.tsx` renders a muted, looping, playsInline `<video>` and syncs play/pause with the deck state. `nano-banana-3` / `muse-video-2.0` generation is not part of the runtime — the assets are already local.

Story beats (notifications and incoming chat messages) are in `content/story.ts`. Reality Check timings and sourced copy are in `content/danger.ts → REALITY_MILESTONES`; the five research tabs and the Danger content live in `components/ui/Modals.tsx` and `content/research.ts`. The chapter boundaries in `src/game/helpers.ts → getPhase()` match the help modal.

---

## Accuracy, realism & design notes

- **What's intentionally faithful:** aspect ratios, bottom navigation structure, button placement, iconography, header treatments, interaction patterns (double-tap like, reaction picker, story progress bars, comment sheets expanding with the keyboard, link previews, marketplace grids, notification banners), system-level chrome (status bar, notch, Dynamic Island-style cut-out, home indicator, lock screen widgets, app badges) and the emotional texture of each feed's content.
- **What's intentionally satirical / fictional:** every account, post, comment, headline, message, ad, statistic within a post, and product — including all 19 new creators, their bios, courses, follower counts, archetypes, and the “feed’s file” notes on their profiles. No real news events, people, influencers, or brands are depicted. The “Daily Brief Wire” AI-slop posts and the “47% screen time” alert use fictional or clearly framed comedic numbers; research figures cited in the research modal, Reality Checks, stat cards and ending recap come from the sources listed above. The 2026 roster’s personas (cortisol coach, tiny-mic doctor, tradwife homesteader, finance hype bro, dating coach, momfluencer restock, “that girl” 5-to-9, AI automation grifter, anti-doomscroll creator, drama recapper, looksmaxxing coach, quiet-luxury travel, glucose biohacker, van-life couple, DJ, founder, corporate UGC, midnight comfort cooking, gym 75-Hard) are satirical composites inspired by the broader 2026 creator-culture reporting cited in the sources — not portraits of real people.
- **Trademarks & affiliation:** DOOMSCROLL is a work of commentary and parody. It is **not affiliated with, endorsed by, or sponsored by** TikTok, ByteDance, Instagram, Facebook, or Meta. Names and recognizable interface conventions are referenced to depict and critique the real-world experience; all trademarks belong to their respective owners.
- **Images & media:** hero photograph is Pexels photo #6278759 ("Person Holding Black iPhone" by Artem Podrez). Additional legacy stock photographs are from Pexels and Unsplash (10 slots still referenced in older Facebook posts and one story; unused leftovers remain in the repo). The 175 bespoke editorial stills, the 20 fictional creator portraits, and the 6 looping motion reels were generated for this game with **Nano Banana 3** (images) and **Muse Video 2** (videos) via the OpenCode API from hand-written prompts, then stored locally under `public/assets/` — they are fictional illustrations of fictional personas, not photographs of real people, events, products or brands. Legacy creator/commenter portraits are local photos from randomuser.me; all LEGO placeholders have been replaced. No runtime network requests are made.
- **Audio:** fully procedural via Web Audio API — no samples, music, or third-party audio files.
- **Performance:** one scaled 1600×900 stage, CSS transforms/animations for motion, lazy image decoding in long feeds. The app is a single static bundle; the JS is ~780 KB minified (~231 KB gzip) and all media is local.

---

## Credits & licenses

- **Code, game design, writing, UI/CSS, content, calibration, 2026 depth expansion & build:** built for this project, 2026. Code released under the [MIT License](LICENSE).
- **Automation & verification:** `scripts/playtest.mjs` (playwright-core driving local Chrome through a full night, 148 assertions + screenshots) and `src/game/store.test.ts` (32 Vitest content-integrity, AI-media-coverage, photo-mode-carousel, native-overlay, avatar-uniqueness, wallpaper, profile-completeness, feed-mix, engagement-guard, notification, modal-stack and logic tests).
- **Hero photograph:** [Pexels #6278759 — "Person Holding Black iPhone"](https://www.pexels.com/photo/person-holding-black-iphone-6278759/) by Artem Podrez, used under the Pexels license. Five hand-skin-tone variants were derived from this photo for customization.
- **Stock photography:** [Pexels](https://www.pexels.com/license/) and [Unsplash](https://unsplash.com/license) images used under their respective free licenses. A full mapping of which stock photo belongs to which post is in `src/game/content/` and `src/components/os/MiniApps.tsx`.
- **AI-generated editorial imagery & motion reels:** 175 stills (`public/assets/media/ai_*.jpg`), 20 fictional creator portraits (`public/assets/avatars/ai_*.jpg`), and 6 looping 5-second clips (`public/assets/video/ai_*.mp4`, played muted) generated for this project with Google **Nano Banana 3** and **Muse Video 2** via the OpenCode API. All depict fictional people, scenes and personas; no real individuals, brands, logos or readable text are depicted.
- **Avatars:** [randomuser.me](https://randomuser.me/) portraits for legacy creators/commenters (all LEGO-style placeholders replaced) and the 20 AI-generated fictional portraits above (19 new 2026 creators + Dre); brand and pet accounts use bespoke art from the AI still library.
- **Fonts:** [Inter](https://fonts.google.com/specimen/Inter) and [Grand Hotel](https://fonts.google.com/specimen/Grand+Hotel), both SIL Open Font License, bundled via Fontsource.
- **Icons:** [Lucide](https://lucide.dev/) (ISC license) plus original SVG marks drawn for this project.
- **Research sources:** linked in the table above and in `src/game/content/research.ts`.

If you or a friend are stuck in a doomscroll loop: put the phone down, charge it across the room, and go get a glass of water. The feed will still be there tomorrow. The night won't.
