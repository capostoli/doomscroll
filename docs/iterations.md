# DOOMSCROLL — 100-iteration improvement log

This was a live-site audit → fix → verify loop across 100 iterations. Verification uses:

- `npm test` — **17 Vitest tests** (content integrity, store, platform consistency, asset lists, read trackers, share guard)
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
