# DOOMSCROLL — 100-iteration improvement log

This was a live-site audit → fix → verify loop across 100 iterations. Verification uses:

- `npm test` — **20 Vitest tests** (content integrity, AI-media coverage, avatar uniqueness, wallpapers, store, platform consistency, asset lists, read trackers, share guard)
- `npm run playtest` — **116 Playwright checks** in real Chrome and (with `BROWSER=firefox`) real Firefox (console-error gate included)
- `npm run build` + production preview smoke test (no dev-only debug hook)
- Targeted screenshots and DOM audits at 1600×900

| # | Area | Finding / change | Verified by |
|---|---|---|---|
| 1 | Live baseline | Opened the live GitHub Pages site at 1600×900 and captured title, home, Instagram, TikTok, Facebook, research, recap and alarm screens. | Live screenshots |
| 2 | Live baseline | Ran the existing playtest against the live URL; found the debug hook is dev-only, then re-ran the full baseline locally (85/85). | Playtest 85/85 |
| 3 | Baseline health | Ran `npm test` (12) and `npm run build` before changing anything. | 12/12 + build |
| 4 | OS audit | Opened every home-screen app via Playwright and captured text, overflow and image health. | Audit log |
| 5 | OS bug | Traced a console 404 and empty Photos tile to missing `friends.jpg` in the library list. | Console + audit |
| 6 | Time bug | Home Calendar icon was hard-coded `WED 18` while title/lock screen correctly showed `Thursday, December 17`. | Audit log |
| 7 | Weather bug | 10-day forecast always started `Today → Thu`, duplicating Thursday on a Thursday. | Audit log |
| 8 | Camera bug | Viewfinder timestamp was hard-coded to `1:14 AM` at 11:55 PM. | Audit log |
| 9 | Mail bug | Home Mail badge said 23 unread, Mail header said 37 unread, only 3 rows looked unread. | Audit log |
| 10 | Lock screen bug | Flashlight still lit up at ≤20% battery after the “unavailable” toast. | Code + screenshots |
| 11 | OS gap | Files and Health existed as mini apps but had no home-screen icon and were unreachable. | Code audit |
| 12 | FB Reels bug | `commentCount` was computed but the Reels rail still rendered the static `item.commentsCount`. | Code audit |
| 13 | FB Menu bug | “Your time on Facebook today” used `formatCount`, producing raw minute counts instead of durations. | Code audit |
| 14 | Recap gap | Morning-after facts said only “still possible” / “still ahead” instead of real remaining times. | Screenshot review |
| 15 | Influencer audit | IG creator profiles had static tagged photos, awkward truncated highlight labels and no posting-pattern depth. | Screenshot + code |
| 16 | TikTok bug | The `Follow` word beside a handle was a non-interactive `<span>`. | Code audit |
| 17 | IG audit | Notifications follow buttons only showed a toast and there was no Likes filter. | Code audit |
| 18 | IG DM bug | Top-bar DM badge was hard-coded to `2` while inbox threads held 5 unread messages. | Code audit |
| 19 | FB Messenger gap | Chat input was a non-editable `<span>`; quick replies only appended locally, with no replies or badge updates. | Code audit |
| 20 | Store bug | Repeated Share clicks kept incrementing share counters, interest weight and game time. | Code audit |
| 21 | Influencer bug | Six creators claimed platforms they had no content on: Brooke/Priya/Dylan (TikTok), Mitch/Cass/Sophie (Instagram). | Script audit |
| 22 | Data model | Content types lacked fields for AI labels, TikTok Shop anchors, collab posts and pinned posts. | Code audit |
| 23 | Copy bug | Ending/HUD/algorithm sheet could say “1 posts seen” and “1 app switches”. | Screenshot review |
| 24 | Accessibility | Icon-only buttons lacked names across IG/FB overlays and the fake keyboard. | DOM audit |
| 25 | Page metadata | `index.html` lacked Open Graph / Twitter descriptions and `color-scheme`. | Code audit |
| 26 | Docs drift | README still claimed 139 items, 47 TikTok reels, 85 checks and 12 tests. | README audit |
| 27 | Calendar icon | Added live weekday/day props to `OSAppIcon`; Home now derives them from the game date. | Screenshot + playtest |
| 28 | Clock icon | Clock app icon hands now rotate from `timeMin` (11:47 shows 11:47). | Screenshot |
| 29 | Home refactor | Rebuilt Home as a two-page horizontal surface with click dots, swipe handling and remembered page state. | Playtest |
| 30 | App Library | Added iOS-style App Library page grouping all 22 apps into six categories. | Playtest |
| 31 | Reachability | Files and Health are now first-class App Library apps and open correctly. | Playtest |
| 32 | Home memory | Returning from Files lands back on App Library page 2, matching iOS behaviour. | Playtest |
| 33 | Spotlight pill | Search pill now routes to the App Library instead of dead-ending. | UI review |
| 34 | Mail state | Added `readMailIds` + `markMailRead` to the store; Home badge reads from the same source. | Unit test + playtest |
| 35 | Mail header | Header count now starts at 23 and drops to 22 after reading an unread email, matching the Home badge. | Playtest |
| 36 | Photos fix | Replaced missing `friends` photo with existing `italy`; exported `PHOTO_LIBRARY`. | Asset test + audit |
| 37 | Photos test | Added unit test that every one of the 24 photo-library files exists under `public/assets/media/`. | Unit test |
| 38 | Weather | Forecast now maps tomorrow onward to real weekday names, so no duplicate weekday after “Today”. | Screenshot + audit |
| 39 | Weather | First hourly slot is “Now” with an active style; hourly rows derive labels from the clock. | Playtest/audit |
| 40 | Camera | Caption now shows live time and switches from “STILL IN BED” to “STILL AWAKE” after three hours. | Audit |
| 41 | Flashlight | Low-battery guard now returns before toggling the flashlight on. | Code review |
| 42 | Calendar rollover | Calendar app tracks its own today date; after midnight it selects the 18th and shows Wake up / Opening shift events. | Playwright audit |
| 43 | Calendar actions | “Today” button works; “+” shows a sleep-event toast instead of doing nothing. | Code + audit |
| 44 | Messages | Fixed Edit accidentally opening Alex’s thread; Edit/New message now explain themselves via toast. | Code review |
| 45 | Recap facts | Morning facts show exact “2h 27m still possible” and “starts in 3h 54m” values. | Playtest |
| 46 | IG search math | Similar-account sorting now uses `parseCount` instead of `parseInt` on “2.1M”. | Unit/type tests |
| 47 | Creator schema | Added optional `postingPattern` to `Person`. | Typecheck |
| 48 | Creator writing | Wrote 19 distinct, persona-specific posting patterns (one per new 2026 creator). | Unit test |
| 49 | TikTok profile | “The feed’s file” now shows each creator’s specific posting pattern. | Playtest |
| 50 | IG profile | “What the feed thinks” card now includes the posting-pattern line. | Screenshot |
| 51 | IG social proof | Added “Followed by @…, @… and N others” row with stacked avatars. | Screenshot + audit |
| 52 | IG highlights | Added friendly highlight labels (Gym, Reset, Relatable, Home, Family, …) instead of raw tags. | Screenshot |
| 53 | IG tagged tab | Tagged grids now vary per creator using their own media plus rotated fallbacks. | Audit screenshot |
| 54 | IG pinned | Pinned items sort first and show a pin badge on creator grids and own profile. | Playtest/screenshot |
| 55 | TikTok pinned | Pinned TikToks sort first and show a “Pinned” badge on creator grids. | Playtest/screenshot |
| 56 | TikTok follow | Username-row Follow is now a real button that toggles follow state and syncs globally. | Playtest |
| 57 | TikTok Shop | Added `product` anchors to seven reels (cortisol reset, gut reset, sourdough kit, fridge bins, workbook, zine, Bali protocol). | Typecheck + playtest |
| 58 | TikTok Shop UI | Styled the product pill above captions and wired clicks to `adsClicked` and a shop toast. | Playtest |
| 59 | AI labels | Added `aiGenerated` to reel/post models. | Typecheck |
| 60 | TikTok AI path | Added styled AI-generated label to TikTok metadata rendering. | Typecheck |
| 61 | IG AI path | Added “AI info” tag support to Instagram post headers. | Typecheck |
| 62 | FB AI labels | Labeled the two AI-slop Facebook posts and added clickable AI info pills + styling. | Playtest |
| 63 | Collab posts | Added `collabWith` rendering: stacked ring avatars, `handle and handle`, second handle opens the collaborator. | Playtest |
| 64 | New collab | Published Hannah × Kenji sourdough-pancakes collab carousel. | Playtest |
| 65 | Cross-posting | Published 6 TikTok reels for Brooke/Priya/Dylan and 4 Instagram posts: 3 for Mitch/Cass/Sophie plus 1 collab. | Unit test |
| 66 | Platform truth | Added a unit test asserting every claimed platform has at least one real item. | Unit test |
| 67 | IG Notifications | Rebuilt Notifications with All/Likes/Comments/Follows tabs; follow pills now toggle the real store. | Playtest |
| 68 | IG Notes | Added an Instagram Notes strip with four note bubbles/shortcuts in the DM inbox. | Playtest + screenshot |
| 69 | IG DM unread | Added `dmRead` to the store; DM badge starts at 5 and drops to 3 after reading Claudia. | Playtest |
| 70 | IG DM extras | Added reply bubble handling, Seen state, working call/video buttons and accessible back/new buttons. | Playtest |
| 71 | FB Messenger | Rewrote Messenger with typed input, typing indicator, one auto-reply, Seen state, quick replies. | Playtest |
| 72 | FB badges | Added `fbChatsRead`; Messenger header badge starts at 3 and decrements as chats are read. | Playtest |
| 73 | FB keyboard | Mounted the on-screen `FakeKeyboard` in Messenger and wired it to send. | Screenshot |
| 74 | StrictMode bug | Moved reply-index side effects out of a state updater after finding a duplicate reply in dev. | Playtest |
| 75 | Following grid | TikTok Following grid now shows up to nine followed-creator videos instead of six. | Code review |
| 76 | TikTok inbox | Follow back now actually follows; follower avatars open the creator profile. | Code review |
| 77 | Share consistency | Share counts once per item; TikTok/IG rail counts add +1 when shared. | Unit test |
| 78 | IG a11y | Added aria labels to avatar rings, Create close/shutter, Reels camera, DM controls and clear-search. | DOM audit |
| 79 | FB a11y | Added aria labels to overlay back buttons, composer, photo/tag/feeling buttons, media cells and clear-search. | DOM audit |
| 80 | Profile a11y | Labeled IG profile top icons, tabs, plus button, own post tiles and creator “similar accounts”. | DOM audit |
| 81 | Keyboard a11y | Added Shift and Emoji labels in `FakeKeyboard`; Messages new-message button labeled. | DOM audit |
| 82 | Grammar polish | Singular/plural for posts seen and app switches in HUD, recap, copied recap and algorithm sheet. | Playtest/screenshot |
| 83 | Social meta | Added OG/Twitter title/description/url, color-scheme dark. | Build output |
| 84 | Layout check | Verified the two-page home keeps widgets, coach, dots, Search pill and dock clear of each other. | Screenshots |
| 85 | Midnight QA | Verified 12:08 AM states: FRI 18 icon, calendar events, weather Today→Sat, camera 12:08 AM. | Playwright audit |
| 86 | IG visual QA | Verified collab header, stacked avatars, 3-tile Hannah grid, pinned badge, followed-by row. | Screenshots |
| 87 | TikTok visual QA | Verified Shop pill, inline Following state, cortisol posting pattern, Brooke search + profile. | Screenshots |
| 88 | FB visual QA | Verified Messenger reply appears once, badge drops 3→2, AI info pill in search-opened post. | Playtest + screenshots |
| 89 | Unit tests | Added 5 Vitest tests: posting patterns, platform coverage, new content/collab/shop/AI, Photos assets, read trackers/share guard. | 17/17 tests |
| 90 | Playtest home | Added checks for live Calendar icon, 2 dots, 22-app App Library, Files reachability, page memory, Mail sync, Photos. | Playtest |
| 91 | Playtest IG | Added checks for Notifications tabs/follow, DM Notes/badge, cross-posted search and collab post. | Playtest |
| 92 | Playtest TikTok | Added checks for Shop anchor, follow toggle, posting pattern, Brooke search + pinned profile. | Playtest |
| 93 | Playtest FB | Added checks for Messenger typed send/reply/badge and AI info label. | Playtest |
| 94 | Playtest resilience | Made Reality Check checks sequence-agnostic after added interactions shifted which milestone fires first. | Playtest |
| 95 | Playtest run | Full browser run: **114/114 checks passed**, no console errors. | Playtest log |
| 96 | Static checks | Final `npm run typecheck`, `npm test` (17/17) and `npm run build` all pass. | Command output |
| 97 | Bundle check | Production build generated new hashed JS/CSS; bundle size 812 KB minified (241 KB gzip). | Build output |
| 98 | Production smoke | Served `dist/` without dev hook: Health opens from App Library, IG DM badge = 5, 3 Messenger chats, 0 console errors, 0 failed responses. | Preview smoke test |
| 99 | Documentation | README updated to 149 items, 53 TikTok reels, 32 IG posts, App Library, Messenger, 114 checks, 17 tests. | README diff |
| 100 | Wrap-up | Recorded this log and queued the verified build for GitHub Pages deployment. | Playtest + docs |

## Post-deploy Firefox fix (iteration 101)

The browser-reported square/copper corners at the bottom of the phone were caused by `.phone-bumper` using a CSS `mask` (`content-box` + `exclude`) to draw a ring. Chromium respects the rounded outer mask; Firefox renders that mask with square outer corners, leaving copper wedges around the rounded screen. Replaced it with a real `border` ring (no mask) and added `clip-path: inset(0 round 42px)` to `.phone-screen` / `.screen-content` so composited/transformed children stay clipped in Gecko. Verified with real Firefox (Playwright Firefox, DPR 1 / 1.5 / 2 and forced GPU prefs) and Chrome at the same time; added a playtest regression check. The 100-iteration table above now maps to **115** browser checks.

## Post-deploy iOS icon + dual-browser pass (iterations 102–108)

1. Replaced every Lucide/CSS home-screen icon with a hand-built 64×64 vector SVG icon (`IOSAppIcons.tsx`): continuous-corner squircle, vector gradients, top sheen, custom glyphs for TikTok, Instagram, Facebook, Messages, Photos (overlapping pinwheel petals), Camera, Mail, Calendar (clipped red header + live weekday/day), Clock (live hands + ticks), Weather, Notes, Reminders, Music, Maps, Calculator key grid, Settings gear, Phone, Safari compass, Wallet, Podcasts, Files and Health.
2. Removed the white coach rings around TikTok/Instagram/Facebook and restyled badges to borderless iOS red pills so the icons read cleanly in screenshots.
3. Measured and removed a full-page `backdrop-filter` blur on the sliding App Library page (slow in Firefox software rendering).
4. Added `prefers-reduced-motion` support and optional `BROWSER=firefox` playtest mode so the full 116-check flow runs in both engines.
5. Fixed test timing/banner handling for headless Firefox; both browsers now pass 116/116 checks.
6. Added a 20-icon vector regression check (`16 grid + 4 dock .os-svg`) and visual DPR-2 screenshot comparisons of page 1, App Library, lock-screen icons, and title screen in Firefox 162 and Chrome.
7. Confirmed Chrome and Firefox screenshots are visually identical for all 22 icons at 22–57px; `npm test` 17/17, `npm run build` passes.

## Photorealistic image-library pass (iterations 109–118)

The goal: make the feed look like a real 2026 phone, not a template with reused stock photos.

| # | Area | Change | Verified by |
|---|---|---|---|
| 109 | AI stills | Generated **118 new Nano Banana 3 images** (`opencode/gemini-nano-banana-3`): 117 feed stills + 1 new portrait (`ai_dre.jpg`). Brings the library to **175 AI stills + 20 AI portraits + 6 motion reels**. | Image contact-sheet review + file audit |
| 110 | TikTok | Every original TikTok reel (24) now has its own bespoke 720×1280 editorial still. `tt-rent` is a stressed renter at a kitchen table, `tt-news-alert` a glowing emergency phone, `tt-truecrime` a reflected figure in a window, `tt-candles` wax pouring in a midnight studio, etc. **All 53 TikTok reels use AI stills.** | Playtest screenshot + unit test |
| 111 | Instagram | All 14 original IG Reels and 18 original IG posts now use bespoke stills; carousels were completed to their real counts (`igp-patagonia` 5, `igp-maya-rooftop` 3, `igp-ines-lisbon` 4, `igp-theo-desk` 3, `igp-claudia-lifeupdate` 6) — 33 new original slides. **All 32 IG posts and their 80+ slides use AI stills.** | Unit test: media length === carousel |
| 112 | 2026 carousels | Filled every 2026 carousel with bespoke follow-up slides (Gstaad fireplace/terrace/fondue, apology-pipeline jet/ring-light/poolside, team meeting/demo day/rooftop toast, Bali poolside/canning/chalet, van interior/camp breakfast, fridge restock, midnight burgers, etc.) — 38 new slides; removed all stock alternates. | Contact sheets + carousel test |
| 113 | Facebook & stories | All 8 original Facebook Reels got bespoke stills (rain-window dog, potluck casserole, glowing-lemon slop, garage spin bike, dam release, diner proposal, church window). Older FB posts/stories were upgraded to AI stills where a matching scene existed (proposal, pancakes, spin bike, neighborhood night, receipt, dock, potluck, Japan alley, latte, run club, ring). **10 legacy local stock slots remain** (nine older Facebook local-news / house / pet / weather posts or second slides + one story, `fbst-jerry`); image balance ran out mid-pass, so those keep local stock photos. Reels remain 89/89 AI. | Screenshot review + file audit |
| 114 | Avatars | All **80 main accounts** now have a unique portrait — no duplicate faces among main creators. New `ai_dre.jpg`; brand accounts (`dailybrief`, `weatherwire`, `nightdesk`, `asmr`, Aura, Fête, Agency) and pet accounts (Benny, Tax) use art from the new still library. All 5 LEGO placeholder commenter avatars replaced; contact chats Alex/Daniel no longer share faces with main creators; Trevor no longer shares the player's face. | Unit test: unique main portraits, zero LEGO |
| 115 | Phone wallpapers | Replaced flat gradient-only lock/home backgrounds with **6 photographic wallpapers** drawn from the AI library (city dusk, Atlantic sunset, alpine terrace, dreamy bedroom, misty forest, neon night) plus tuned gradient scrims and real photo thumbnails in the customize panel. | Screenshot matrix of all 6 + unit test |
| 116 | In-app surfaces | Photos library (24 tiles), Camera preview, Music art, Podcasts art, Safari favorites, FB Groups, FB Marketplace (8 listings), IG Create preview, IG profile grid + highlights, IG creator tagged/highlight fallbacks, TikTok inbox thumbs, notification thumbs and Explore/Home all draw from the new AI library. | Playtest + screenshots |
| 117 | Performance | Next two reels are pre-warmed in the browser cache (image + video metadata) so swipes do not flash; new JPEGs centre-cropped and compressed (q82, 720×1280 / 900×1125; avatars 320×320 q86) cutting raw generation output from ~86 MB to ~22 MB added. | Production smoke test + asset totals |
| 118 | Verification | `npm run typecheck` clean; `npm test` **20/20** (3 new tests: AI coverage/carousel completeness, unique main avatars/no placeholders, wallpapers); `npm run playtest` **116/116** with 0 console errors; `npm run build` passes (JS 833.72 KB / 245.81 KB gzip, CSS 257.10 KB / 46.81 KB gzip); production preview smoke test: 0 errors, 0 failed requests, all visible images loaded. | Commands + logs |

## Real-app reference pass (iterations 119–126)

A phone-width Chrome session was used to browse live Instagram (Home, Reels, Explore/Search, Stories, creators, Notifications, DMs) and TikTok (For You, search, comments, photo-mode carousels, Explore, creator profile) for UI and content-format reference. Reference screenshots were kept in a temp folder only; nothing from real accounts is committed. The audit found the game’s main realism gaps were **format templating** (nearly every reel had a pill chip + editorial headline + dark glass subtitle) and **missing 2026 UI chrome**, not missing features.

| # | Area | Finding → change | Verified by |
|---|---|---|---|
| 119 | Overlay system | Added five native text-on-video styles to `OverlayStyle` / `ReelVideo`: `caption` (white text, hard black outline), `sticker` (black text in stacked white rounded boxes), `redbox` (all-caps white text on red boxes), `banner` (full-width black clip-channel bar), `autocap` (yellow word highlight). Restyled `headline` and `subtitle` to use the same raw outlined-text treatment; removed the dark glass subtitle pill. | Typecheck + reel screenshots |
| 120 | Content diversity | Ran a deterministic per-reel pass over all 89 existing reels: removed the category chip on ~half, redistributed headlines across caption/sticker/redbox/banner/headline, converted editorial quotes to text stickers and some subtitles to highlighted auto-captions. Feeds now read like different creators’ videos rather than one template. | Diff audit + screenshots |
| 121 | TikTok photo mode | `ReelItem.slides` + `ReelVideo` auto-advancing photo carousel with dots. Added 3 cross-posted TikTok photo-mode reels (Claudia, Brooke, Claire) reusing their matching Instagram slides, with caption beats that change per slide. | `npm test` + slide screenshots |
| 122 | TikTok chrome | Username-row Follow is now the real red **Follow pill**; sound row is a single-line ticker with ellipsis (fixed duplicated `sound · sound`); AI label is a bottom pill reading “Creator labeled as AI-generated”; “… more” spacing; search results rebuilt as a 2-column card grid (cover with ♥ count, caption + @handle below); comments input uses the pink circular send arrow and drops the avatar. | Playtest + screenshots |
| 123 | Instagram chrome | Feed header gets the wordmark chevron and compact post age (`· 3h`); carousel dots moved directly under the media with the blue active dot; carousel count pill removed; action row now has inline counts and a **Repost** button (heart / comment / repost / share + bookmark), matching 2026 IG; Reels rail adds Repost; post detail keeps the classic “X likes” line. | Playtest + screenshots |
| 124 | Instagram Explore | Removed the filter chips, “Trending tonight”, “Recent searches”, heading copy, like-count badges and own avatar. Explore is now the search pill plus a full-bleed 3-column grid with subtle Reels/carousel glyphs top-right; added a back chevron in search mode; fixed Explore to fill the screen so its grid scrolls properly. | Playtest + screenshots |
| 125 | Content & tests | Added 3 reels (53 → 56 TikTok reels; 149 → 152 items; 89 → 92 total reels). Added a 21st Vitest checking photo-mode slides exist locally and all five new overlay styles ship. README counts and notes updated. | `npm test` 21/21 |
| 126 | Verification | `npm run typecheck` clean; `npm test` **21/21**; `npm run playtest` **116/116** with 0 console errors; phone-width screenshot review of IG Home/Explore/Reels, TikTok For You/photo mode, comments and search. | Commands + screenshots |

## Live audit + 100 more iterations (127–226)

A fresh audit of the live build (Chrome + Firefox at 1600×900, plus DOM, accessibility and interaction probes across every app and mini app) found real logic bugs, copy drift, accessibility gaps and dead-end controls. This pass fixes them and adds regression coverage: **32 Vitest tests** and **148 Playwright checks** (32 new checks in a regression section), run in both real Chrome and Playwright Firefox.

| # | Area | Finding → change | Verified by |
|---|---|---|---|
| 127 | Lock bug | Pressing 1/2/3 on a locked or screen-off phone called `openApp()`, which unlocked it and resumed the clock. Shortcuts now only fire while the phone is unlocked and awake. | Playtest: locked shortcut guard |
| 128 | Pause UI | HUD feed chips stayed clickable while the phone was paused and also bypassed the lock. They are now disabled with paused tooltip/copy, `:disabled` styling and a clearer frozen-clock hint. | Playtest: HUD chips disabled |
| 129 | Modal nav | Closing How-to-play / Customize / Research opened from Pause dropped you out of Pause. Added `modalReturn` to the store: sub-screens opened from the pause card return to it, with contextual close labels. | Unit + playtest: Pause → Help → close |
| 130 | Escape | Escape handling diverged between modal X buttons and the keyboard. Escape now consistently closes the top panel, and App shortcuts respect `defaultPrevented` so the overlay stack owns Escape first. | Unit + playtest |
| 131 | Feed mix | `computeFeedMix` double-counted items in overlapping tag buckets and rounded independently, so the feed-mix bar could exceed 100%. Items now land in exactly one exclusive bucket (dread → envy → comfort → meta) with largest-remainder rounding that sums to exactly 100. | Unit: exclusive mix test |
| 132 | Recap math | The ending chart used a separate local calculation from the written insight, producing “45% dread-coded” next to a 28% bar. The recap now uses the shared `computeFeedMix`; insight #1 quotes the same percentage as the chart. | Unit + screenshot review |
| 133 | Copy | Algorithm reason copy read “liked, saved, rewatched shared” (missing comma). Breath insight now names how many pauses included a breath. | Unit: interest copy assertion |
| 134 | Algorithm labels | Time-window titles said “before 12:40 AM” while the picker threshold is 12:42 AM, and last-hours said 4:32 AM. Titles are now derived from the real thresholds (12:42 AM, 2:17 AM, 4:27 AM) and match pickNextId. | Unit: time window titles |
| 135 | Engagement farm | Repeated “Not interested” taps kept subtracting interest every time. It now applies once per item, with honest “already applied” toast and AlgorithmSheet label. | Unit + playtest Not interested toast |
| 136 | Engagement farm | Repeated taps on the same ad/shop tag kept incrementing `adsClicked`, adding interest and advancing the clock. Ad clicks now count once per item. | Unit: repeated taps guard |
| 137 | Engagement farm | Copying a link repeatedly kept incrementing `linksCopied` and advancing time. Copy-link now counts once per item while the clipboard action still works every time. | Unit: repeated taps guard |
| 138 | Reality checks | `markBreath` ignored every check after the first (`breathsTaken > 0` guard), so a second breathing pause wasn’t counted in the recap. It now counts a breath for each reality check and the insight reports “at 2 of them”. | Unit: breaths per check |
| 139 | Copy accuracy | The “10-second breath” button actually ran a 12-second 4-4-4 timer. All UI copy now says 12 seconds; README updated. | Playtest + README audit |
| 140 | Helpers | `creatorsForApp('facebook')` matched every post item, leaking Instagram authors into Facebook’s creator list. Facebook now checks only the Facebook pools. | Unit: Facebook creator scoping |
| 141 | Collab profiles | `instagramItemsBy` only matched `author`, so the collaborator (Kenji) never saw the Hannah × Kenji collab on his profile. Collab posts now appear on both creators’ profiles. | Unit: collab profile test |
| 142 | Badges | Home app badges were hard-coded bases (2/1/2) plus notifications, so they never reached zero. They now equal the live unread notification counts (fresh night: 2/2/1). | Playtest: honest home badges |
| 143 | Badges | The Instagram heart badge always read 1 after opening the app. It now shows real unread notifications and clears when Notifications (ActivityPanel) is opened, which marks them read. | Playtest: IG heart badge |
| 144 | Notifications | Opening an app silently marked all its notifications read, making real badges meaningless. `openApp` no longer clears them; new `markNotificationsRead` / `markNotificationRead` actions clear a notification only when its surface is actually viewed. | Unit + playtest |
| 145 | Facebook | The Menu unread dot never appeared because notifications were cleared on app open. It now shows on a fresh night and clears when Menu is opened. | Playtest: FB menu dot |
| 146 | Lock screen | Tapping a lock-screen notification didn’t mark it read, and “N more notifications” jumped to Messages. Taps mark that notification read, the more button expands the full scrollable list inline, and app-to-target fallback mapping covers settings/health/mail. | Code review + audit |
| 147 | TikTok badges | TikTok’s Inbox badge had a permanent base of 4 and the Friends badge was always 1. Added `ttInboxRead` / `ttFriendsSeen` store flags, tied inbox unread dots to read state, clear them when each tab is visited, and clear TikTok notifications when Inbox opens. | Playtest: Friends & Inbox badges |
| 148 | TikTok a11y | The follow bubble was a clickable `<span>` nested inside the avatar `<button>` (invalid and keyboard-inaccessible). It is now a sibling real button with dynamic Follow/Unfollow label, wrapper CSS and unfollow toast. | Playtest: follow bubble semantics |
| 149 | TikTok a11y | Profile tabs (Videos/Reposts/Liked), Share profile, Settings, Add friends, Inbox new-chat, search Back/Clear buttons were icon-only with no accessible name. All now carry clear labels. | DOM a11y audit |
| 150 | TikTok cleanup | Create overlay icon buttons labeled (close, record); removed dead `localForyouSeed` state and a no-op effect left from earlier builds. | Typecheck + a11y audit |
| 151 | TikTok Escape | Escape did nothing on the create overlay/creator page and couldn’t back out of search. TikTok now closes the topmost surface (sheet → creator → create → non-feed tab) via the shared escape stack. | Playtest: create/creator/sheet Escape |
| 152 | Escape system | Added `useEscapeKey`, a LIFO escape stack: only the topmost active overlay handles Escape, inputs keep first-Escape keyboard dismissal, and App shortcuts skip handled events. | Playtest: all Escape checks |
| 153 | Sheets | Comment, Share, More and Algorithm sheets ignored Escape entirely (App intentionally defers to overlays). All now close on Escape; cleaned dead variables and redundant toast ternary in CommentSheet. | Playtest: share sheet Escape |
| 154 | Story viewer | The “more” button in stories toggled pause instead of opening options. It now shows an honest options toast and leaves playback alone. | Code review + audit |
| 155 | Story viewer a11y | Story options, Close, Like/Unlike, Share-to-story, Send reply and React buttons were unlabeled icon buttons. All now have descriptive labels. | Playtest: story control labels |
| 156 | Story viewer | Escape didn’t close stories, Escape in reply fields didn’t blur, and StrictMode double-counted story views/time. Added Escape/blur handling and a single-view-per-story guard. | Playtest: story Escape |
| 157 | Share sheet | Copy link used a fake example URL, silently ignored clipboard failures, and Not interested always said “fewer posts” even when already applied. Uses the shared clipboard helper, real permalink + success/failure toast, and state-aware toast. | Code review + unit |
| 158 | Instagram copy link | Home, Reels and post-modal More menus duplicated clipboard code and always toasted success. All use `copyText` + `shareLink` with failure toast. | Typecheck + audit |
| 159 | Facebook copy link | Feed, Reels and post-modal More menus had the same duplicate/fake-success copy. Unified to the shared clipboard helper. | Typecheck + audit |
| 160 | Utilities | Added `src/utils/clipboard.ts` (`copyText` with async Clipboard API + textarea fallback; `shareLink` permalink builder) used by EndingScreen and all share menus. | Unit/typecheck |
| 161 | Recap copy | “Copy recap” fired an un-awaited clipboard promise with no error handling and always said “Recap copied”. It is now async, reports “Copy failed” when the clipboard is blocked, and avoids unhandled rejections. | Code review |
| 162 | Algorithm sheet | Added Escape close and reflected the “already applied” state on the Not interested button instead of re-applying silently. | Playtest Escape + audit |
| 163 | IG double-like | Double-tapping an IG photo played the like sound twice (engage + explicit sound). Now only the already-liked case plays the sound. | Code review |
| 164 | IG inline follow | Inline “· Follow” had no toast and played a duplicate pop sound. Added a Following toast and removed the duplicate sound. | Code review |
| 165 | IG reel previews | Clicking a Reel-preview post navigated into Reels on the first click, making double-click-to-like impossible. Single clicks now wait 230 ms; a second click cancels navigation and likes in place with the heart burst. | Code review + audit |
| 166 | IG search | A zero-result search rendered two stacked “no results” blocks. Removed the duplicate; the single empty state now includes suggestions. | Playtest: single empty state |
| 167 | IG search keyboard | Escape/blur didn’t dismiss the Explore on-screen keyboard when tapping away. Search now handles Escape (dismiss keyboard → clear query) and blurs on focus loss. | Playtest + audit |
| 168 | IG profile | Posts, Reels and Tagged tabs all rendered the same 12 thumbnails. Reels now shows real Instagram Reel media, Tagged uses distinct curated media, and the post count matches the Posts tab. | Playtest: Reels tab differs |
| 169 | IG Escape | Creator page, post modal, Create flow and Profile had no Escape handling. Added Escape closures (Profile returns Home, panels close topmost). | Playtest + audit |
| 170 | IG post modal | Tapping an author inside a post-detail modal opened the creator page underneath the still-mounted modal. The handler now clears `postId`/sheet/why first so the creator profile is visible. | Playtest: modal author navigation |
| 171 | IG creator profile | Tagged-photo selection used a stride of 3 that could repeat when the pool length shared a factor. Stride and pool length are now checked (coprime or +1) to guarantee distinct tiles. | Unit/typecheck |
| 172 | IG DMs | Two rapid sends both received the same auto-reply because reply index was read from stale state. Reply counting now uses a ref at delivery time, and typing stays active until all pending replies land. | Playtest: two rapid DMs |
| 173 | IG Reels audio | Every IG reel’s audio ticker appended the creator handle again (“original audio · luke.runs · luke.runs”). Added `reelAudioLabel` dedupe and used it in the ticker. | Unit + playtest: audio ticker |
| 174 | Live overlays | Breaking-news overlays always said “DOOMSCROLL WIRE · 11:47 PM DESK” regardless of the clock. The lower third now reads the live game clock. | Typecheck + audit |
| 175 | Live overlays | Every tweet overlay showed identical static engagement (12.4K / 3,201 / 842). Counts are now derived from the item’s own likes so each card is plausible. | Code review |
| 176 | Reels keyboard | Space could toggle pause behind an open sheet/creator page/post modal. The reel deck now ignores Space when any app overlay is open. | Code review |
| 177 | Facebook AI label | The AI info toast said “The tomato is real” even on the “Earth for 72 hours” post. Replaced with post-agnostic copy and added a playtest regression for the toast. | Playtest: AI info copy |
| 178 | Facebook photos | Multi-photo posts rendered permanently static carousel dots and always toasted “tapped the second photo”. Removed the dead dots; each labeled photo now reports its own position. | Code review + audit |
| 179 | Facebook share | The Share action always said “Shared” even when already shared. Toast now reflects the already-shared state (store already guarded the count). | Code review |
| 180 | Marketplace filter | “Under $100” was implemented as `price !== '$900'`, wrongly including the $120 couch. Extracted a unit-tested `filterListings` with numeric price parsing (Free = 0). | Unit + playtest: $120 excluded |
| 181 | Marketplace a11y | Listing cards nested a decorative `<i>` as the save control inside a `<button>`. Cards are now keyboard-operable `role="button"` divs with a real labeled save `<button>` (aria-pressed), focus styles and keydown target guard. | Playtest + a11y audit |
| 182 | Facebook friends | “People you may know” reused Jason Pike’s portrait for Chris P., and the See-all buttons were dead. Portrait swapped to a unique avatar; See-all buttons now show toasts. | Audit + code review |
| 183 | Messenger header | Chat-list header icons were bare SVGs with no button semantics. Converted to real labeled buttons (New message / Chat settings) with toasts. | Audit + a11y audit |
| 184 | Facebook Escape | Search, Messenger, Menu, Composer and Post modal had partial/missing Escape handling (Search’s duplicate listener conflicted with modals). All use the shared escape stack; Messenger backs out of a chat first, inputs blur on Escape. | Playtest Escape + audit |
| 185 | Composer | The Post button was enabled with an empty post. It is now disabled until text is entered, textarea blurs on Escape, and disabled styling is explicit. | Playtest: composer disabled state |
| 186 | FB Reels a11y | Camera and Search icon buttons in Reels had no accessible names. Added aria-labels. | A11y audit |
| 187 | Photos | The lightbox always said “11:48 PM” and Like/Share/More had no actions; grid controls were unlabeled. Lightbox now uses the live game clock, buttons are labeled and wired (like sound, share/options toasts), and photos get descriptive labels/alt text. | Playtest: live clock |
| 188 | Weather | The “10-DAY FORECAST” only listed 7 days, and weekday names would collide as React keys after 7 days. Added the missing 3 days with index-qualified keys — now a real 10 rows. | Playtest: 10 rows |
| 189 | Weather scale | Home/Lock said “H 50° L 41°” while the forecast showed highs of 7–13° on the same night. Unified the winter scale (H 12° L 4°) across Home, Lock, Weather hero and Today forecast. | Screenshot + audit |
| 190 | Weather details | Hourly icons showed sun before 5:42 AM sunrise, and forecast bar widths were unrelated to temperature. Icons switch only at sunrise; bars now plot each day’s hi–lo range against the min/max across the 10 days. | Code review |
| 191 | World clock | City day labels used an arbitrary `abs(h-12)>4` rule. Each city now computes its real day shift (yesterday/today/tomorrow) from the base date and shows the actual weekday + AM/PM. | Code review |
| 192 | Stopwatch | The Clock stopwatch was static text (“00:04:xx.42”). Replaced with a working Start/Resume/Stop/Reset stopwatch with centisecond timing and styled controls. | Playtest: stopwatch runs |
| 193 | Calendar | If midnight passed while Calendar was open, “today” stayed on the previous day. Added a rollover effect that keeps today selected, and empty grid cells are disabled, non-tabbable and aria-hidden. | Code review + a11y audit |
| 194 | Settings | Wi-Fi, Bluetooth and Focus rows looked like toggles but were inert divs; README promised working toggles. They are now real buttons with aria-pressed that change settings and values (Home 5G/Off, On/Off, Sleep/Off). | Playtest: Wi-Fi toggle + audit |
| 195 | Battery | Low Power Mode could be switched off below 20% until the next tick silently turned it back on. Toggling it off at ≤20% is now refused with a warn toast + error sound. | Code review |
| 196 | Status bar | The Wi-Fi glyph never reflected Settings. Turning Wi-Fi off now replaces the Wi-Fi icon with a “5G” cellular indicator in the status bar. | Playtest: Wi-Fi toggle + status bar |
| 197 | Reminders | Adding two new reminders produced duplicate React keys and the “Tomorrow · 5” header never updated. Keys are index-safe, the count is dynamic, added items are numbered, and rows expose aria-pressed. | Playtest: add two reminders |
| 198 | Mail | Archive/Trash/Compose icons in email detail were non-interactive SVGs. They are now labeled buttons that archive/delete (row removed, toast) or explain compose; an empty inbox gets a note. | Audit + a11y audit |
| 199 | Mail header | New message and Search mail buttons only played a tap sound. Both now show toasts and have labels (also on compose/detail). | Code review + a11y audit |
| 200 | Notes | Folders, Done and all four toolbar buttons did nothing. Folders explains itself, Done saves and returns home, Checklist appends a toggle item, photo/markup/new-note show contextual toasts; all labeled. | A11y audit + audit |
| 201 | Music | Queue, Shuffle, Repeat, Previous/Next and Play controls were unlabeled/unwired. Added aria-labels, active-state styling/toasts for shuffle/repeat, queue and no-next-track behavior, and AirPlay label. | A11y audit + audit |
| 202 | Camera | Thumbnail was inert, shutter always toasted “Saved to Photos”, and controls lacked labels. Thumb explains the last ceiling shot, shutter/recording copy adapts to VIDEO/PORTRAIT/PHOTO, controls labeled. | A11y audit + audit |
| 203 | Phone | The dialer call toast always said “it’s 1 AM” regardless of the clock; dial controls were unlabeled. It now uses the live clock label and labels delete/call/backspace. | Code review + a11y audit |
| 204 | Maps | Start button always promised leaving in “8 hours and 59 minutes”. It now computes the real remaining time until the 9:00 AM shift from the game clock. | Code review |
| 205 | Health | Resting heart rate was an alarming 142 bpm, the sleep bar labels always ended on Saturday, and a dead ternary remained. Now 78 bpm, weekday letters end on today’s real weekday, and cleanup done. | Audit + code review |
| 206 | Messages | Thread video-call and “+” buttons were unnamed/no-op. Added labels and contextual toasts (FaceTime / attachments). | A11y audit |
| 207 | Creator profiles | The 23 original TikTok and 14 original IG creators (plus 3 brand accounts) lacked category, location, link, following count and posting pattern, so their creator pages fell back to defaults. Added persona-specific profiles for all 40 accounts via a merged field map. | Unit: complete reachable profiles |
| 208 | Story timeline | `STORY_EVENTS` declared the 4:00 AM battery notification before the 3:40 AM Maya post; crossing both queued banners/notifications out of order. Events are now processed chronologically sorted by elapsed minutes. | Unit: banner/notification order |
| 209 | Copy timeline | Daniel’s 12:52 AM reminder said “opening tomorrow at 9:00 AM” (now today). Fixed notification/chat copy to “opening at 9:00 AM”; README aligned. | Typecheck + copy audit |
| 210 | Reactions | Removing or swapping a Facebook reaction still advanced the clock and granted +1.1 spark (with the same single-reaction count), allowing infinite time/spark farming. Only a brand-new reaction now gives the hit and moves the clock. | Unit: reaction toggle test |
| 211 | Messages replies | Two quick texts to Mom/Alex/Daniel both matched the first bot reply because the reply index was computed at send time. Delivery now counts existing `bot-` replies in the live thread, producing distinct sequential replies. | Unit: rapid texts + fake timers |
| 212 | Night isolation | A bot reply queued just before restarting could land in the next night’s fresh chats. `sendMessage` captures the night id and drops replies from a previous session. | Unit: no cross-night leak |
| 213 | Session reset | Starting a new night inherited the previous App Library page because the module-level home page memory persisted. Added monotonic `nightId` and per-night reset so Home always starts on page 1 while app returns still remember the page. | Unit + playtest app-library memory |
| 214 | Session reset | Instagram Home’s remembered scroll offset persisted across nights; the reset now keys off `nightId` while still preserving offset across tab switches within the same night. | Code review |
| 215 | Session reset | Facebook feed scroll offsets (home/friends/groups) persisted across nights. Per-feed night tracking resets each feed to the top on a new night only. | Code review |
| 216 | Firefox/tap fix | The comments sheet animated its height over 280 ms when the keyboard opened, so a quick tap on Post could miss in slower engines (the Firefox baseline failed “posting a comment”). Removed the height transition so the composer is immediately stable. | Firefox playtest: comment posting |
| 217 | Crash fix | Toast icon names `eyeOff`, `video` and `archive` were missing from `ICONS`, so clicking “Not interested” in Share/Algorithm sheets, Video call, or Archive Mail crashed the React tree. Added the icons and made `<Icon>` return null on unknown names instead of throwing. | Playtest: Not interested toast survives |
| 218 | A11y batch 1 | Secondary a11y audit fixes: TikTok Inbox edit button label, CommentSheet send button label (“Post comment”), Facebook Marketplace create-listing label, Photos grid/more labels. | A11y audit + playtest |
| 219 | A11y batch 2 | More audit fixes: alarm/settings switches labeled (Clock rows + Settings toggles), Music AirPlay label, Messages thread video/plus labels, Calendar empty cells hidden from the accessibility tree. | A11y audit |
| 220 | Social meta | Added `og:image` / `og:image:alt`, `twitter:image` and upgraded `twitter:card` to `summary_large_image` pointing at the local home-screen hero image. | Build output + meta audit |
| 221 | Unit tests | Expanded Vitest from 21 to **32 tests**: exclusive feed mix, time windows, repeated-tap guards, reaction toggle, breaths per check, modal stack, notification read rules, chronological story queue, rapid bot replies + night guard, audio dedupe/collab/FB creators, complete reachable profiles and marketplace filters. | `npm test` 32/32 |
| 222 | Playwright | Added a dedicated regression section (32 new checks, 116 → **148**) covering locks, HUD chips, modal stack, Escape stack, badges, audio ticker, rapid DMs, Marketplace filter, composer, story labels, Weather, Photos clock, Reminders, Settings and stopwatch. | Chrome playtest 148/148 |
| 223 | Firefox | Re-ran the full 148-check playtest in Playwright Firefox after the comment-sheet transition fix and animation-aware modal wait; **148/148** passed with zero console/page errors (baseline had one Firefox failure). | Firefox playtest 148/148 |
| 224 | Static/build | `npx tsc --noEmit` clean; `npm run build` production build succeeds (typecheck + Vite). | Commands |
| 225 | Docs | README updated to 32 tests / 148 checks, 12-second breath copy, new regression coverage and profile/toggle descriptions. | README diff |
| 226 | Live verification | Pushed all commits to GitHub, waited for the Pages workflow, verified the deployed bundle hash matches the local build and re-ran live Chrome + Firefox checks (page boot, title, home, feeds, mini apps, console/404 gate). | Live deploy + browser checks |
