#!/usr/bin/env node
/**
 * DOOMSCROLL — automated playtest.
 *
 * Drives a real Chrome through a full night: research modal, all three feeds,
 * the Instagram Explore → reel fix, creator profiles, comments, DMs, search,
 * "Why am I seeing this?", reality checks, breathing pause, the cost recap and
 * the 6 AM alarm ending.
 *
 * Usage:
 *   npm run dev                 # in one terminal
 *   node scripts/playtest.mjs   # in another (or: npm run playtest)
 *
 * Env:
 *   BASE_URL=http://localhost:5173
 *   CHROME_PATH=/path/to/chrome     (auto-detected on Windows / macOS / Linux)
 *   BROWSER=firefox                 (default: chrome; uses Playwright Firefox)
 *   HEADED=1                        (watch the run)
 *   SHOT_DIR=./docs/playtest       (defaults to a temp folder)
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const playwright = require('playwright-core');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// PART=1 | 2 | 3 runs one independent third of the checks, so the parts can run side by side. Unset runs everything.
const PART = process.env.PART || '';
const runs = (n) => !PART || PART === String(n);
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const SHOT_DIR = process.env.SHOT_DIR || path.join(os.tmpdir(), `doomscroll-playtest${PART ? `-${PART}` : ''}`);
const HEADED = process.env.HEADED === '1' || process.env.HEADED === 'true';
// BROWSER=firefox runs the same checks in Playwright's Firefox build (requires `npx playwright-core install firefox`).
const BROWSER = (process.env.BROWSER || 'chrome').toLowerCase();

function findChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const candidates = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('No Chrome/Edge binary found. Set CHROME_PATH to your browser executable.');
}

fs.rmSync(SHOT_DIR, { recursive: true, force: true });
fs.mkdirSync(SHOT_DIR, { recursive: true });

const results = [];
const consoleErrors = [];
let shotN = 0;

function check(name, ok, extra = '') {
  results.push({ name, ok: !!ok, extra });
  console.log(`${ok ? '  ✓' : '  ✗'} ${name}${ok || !extra ? '' : ` — ${extra}`}`);
  return !!ok;
}

const browser = BROWSER === 'firefox'
  ? await playwright.firefox.launch({ headless: !HEADED })
  : await playwright.chromium.launch({ executablePath: findChrome(), headless: !HEADED });
// Headless Firefox throttles CSS animations to ~1 fps when its window is hidden, which makes
// forced clicks land on mid-transition elements. Emulate prefers-reduced-motion there so the
// functional flow is tested deterministically; Chrome still runs with normal motion.
const context = await browser.newContext({
  viewport: { width: 1600, height: 900 },
  deviceScaleFactor: 1,
  reducedMotion: BROWSER === 'firefox' ? 'reduce' : 'no-preference',
});
const page = await context.newPage();
page.setDefaultTimeout(6000);

page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(`[console.error] ${m.text()}`);
});
page.on('pageerror', (e) => consoleErrors.push(`[pageerror] ${e.message}`));

const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => {
  const file = path.join(SHOT_DIR, `${String(++shotN).padStart(2, '0')}-${name}.png`);
  await page.screenshot({ path: file });
  return file;
};
const c = async (sel) => {
  const loc = typeof sel === 'string' ? page.locator(sel).first() : sel.first();
  await loc.click({ force: true });
};
const count = (sel) => page.locator(sel).count();
const visible = (sel) => page.locator(sel).first().isVisible().catch(() => false);
const text = async (sel = '.phone-screen') => (await page.locator(sel).first().innerText()).replace(/\s+/g, ' ');
const stateOf = (expr) => page.evaluate((e) => {
  const s = window.__doom.getState();
  // eslint-disable-next-line no-new-func
  return Function('s', `return (${e})`)(s);
}, expr);

async function dismissBanner() {
  const close = page.locator('.phone-banner .pb-close').first();
  if (await close.isVisible().catch(() => false)) {
    await close.click({ force: true }).catch(() => {});
    await wait(160);
  }
}

/** Tap a control that lives under the iOS-style notification banner area. */
async function tapTop(sel) {
  const loc = typeof sel === 'string' ? page.locator(sel).first() : sel.first();
  await loc.waitFor({ state: 'attached' });
  // Clear and click in one step, so a banner that lands in between cannot swallow the tap.
  await loc.evaluate((el) => { window.__doom.setState({ banners: [] }); el.click(); });
}

async function dismissRealityIfOpen(choice = 'continue') {
  if (!(await visible('.reality-layer'))) return false;
  if (choice === 'continue') await c('.reality-btn-ghost');
  else await c('.reality-btn');
  await wait(350);
  return true;
}

async function ensurePhoneReady() {
  await dismissRealityIfOpen('continue');
}

async function openTab(app) {
  await ensurePhoneReady();
  await page.keyboard.press(app === 'tiktok' ? '1' : app === 'instagram' ? '2' : '3');
  await wait(900);
}

try {
  if (runs(1)) {
  /* ── 1. Title + research modal ─────────────────────────────────────── */
  console.log('\n1. Title screen & the danger of doomscrolling');
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await wait(700);
  await shot('title');
  check('title screen renders', (await text('.title-panel')).includes('DOOM') && (await visible('.title-cta')));
  check('title links to the danger of doomscrolling', (await text('.title-secondary')).toLowerCase().includes('danger of doomscrolling'));
  await c('.title-secondary');
  await wait(450);
  check('research modal opens on The danger tab', (await visible('.research-card')) && (await text('.research-card')).includes('Six ways the feed gets you'));
  const dangerText = await text('.research-card');
  check('danger tab has sourced stats & timeline', dangerText.includes('59%') && dangerText.includes('What one night of scrolling does') && dangerText.includes('Signs you’re in the doom loop'));
  await shot('research-danger');
  const tabLabels = ['Why it hooks us', 'The numbers', 'What helps', 'Sources'];
  for (let i = 0; i < tabLabels.length; i++) {
    await c(`.research-tabs button:nth-child(${i + 2})`);
    await wait(380);
    const t = await text('.research-card');
    const ok = i === 0 ? t.includes('How the feed decides what you see next')
      : i === 1 ? t.includes('The numbers behind the night') && t.includes('correlational')
        : i === 2 ? t.includes('four things that take under 20 seconds') && t.includes('Small, boring changes')
          : t.toLowerCase().includes('sources & further reading') && t.toLowerCase().includes('frontiers in psychology');
    check(`research tab “${tabLabels[i]}” renders`, ok);
    if (i === 1) await shot('research-numbers');
    if (i === 2) await shot('research-help');
  }
  await c('.research-close');
  await wait(300);

  /* ── 2. Unlock + Instagram ─────────────────────────────────────────── */
  console.log('\n2. Instagram: feed, Explore → Reels fix, creator pages, algorithm sheet');
  await c('.title-cta');
  await wait(700);
  check('unlock opens home screen', await visible('.home-screen'));
  await c('.home-indicator-hit').catch(() => {});
  await shot('home');

  // Firefox-safe phone corners: border-ring bumper (no content-box mask) + clip-path on the screen.
  const phoneCornerCss = await page.evaluate(() => {
    const bumper = getComputedStyle(document.querySelector('.phone-bumper'));
    const screen = getComputedStyle(document.querySelector('.phone-screen'));
    return { border: bumper.borderTopWidth, mask: bumper.maskImage, clip: screen.clipPath };
  });
  check('phone frame uses a border ring and clip-path (no Firefox square-corner mask bug)', phoneCornerCss.border === '1px' && phoneCornerCss.mask === 'none' && phoneCornerCss.clip.includes('round'), JSON.stringify(phoneCornerCss));

  const svgIcons = { grid: await count('.home-page-0 .home-app .os-svg'), dock: await count('.home-dock .os-svg') };
  check('home screen draws all 20 app icons as vector SVGs (crisp in Chrome & Firefox)', svgIcons.grid === 16 && svgIcons.dock === 4, JSON.stringify(svgIcons));

  // Home / OS realism: live calendar + clock icons, a working App Library (with Files & Health), read counts.
  const calIcon = (await text('.home-app[aria-label="Calendar"]')).replace(/\s+/g, ' ');
  const nowForIcon = new Date();
  const expectedWeekday = nowForIcon.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  check('home Calendar icon shows today’s real weekday and date', calIcon.includes(expectedWeekday) && calIcon.includes(String(nowForIcon.getDate())), calIcon);
  check('home page has two working page dots (no decorative third dot)', (await count('.home-dots button')) === 2);
  await c('.home-dots button:nth-child(2)');
  await wait(900);
  check('App Library lists all 22 apps including Files and Health', (await count('.app-library-app')) === 22 && (await count('.app-library-app[aria-label="Files"]')) === 1 && (await count('.app-library-app[aria-label="Health"]')) === 1);
  await shot('app-library');
  await c('.app-library-app[aria-label="Files"]');
  await wait(500);
  check('Files is reachable from the App Library', await visible('.mini-files'));
  await c('.home-indicator-hit');
  await wait(500);
  check('returning from an app remembers the Home page you left', (await page.locator('.home-page-1').getAttribute('style') || '').includes('-390px'));
  await c('.home-dots button:nth-child(1)');
  await wait(900);

  // Mail badge + header agree, and reading an unread email decrements both.
  await c('.home-app[aria-label="Mail"]');
  await wait(450);
  const mailHeadBefore = await text('.mail-head');
  await c('.mail-row');
  await wait(250);
  await c('.mail-detail-nav button');
  await wait(250);
  const mailHeadAfter = await text('.mail-head');
  check('Mail header and Home badge use the same unread count', mailHeadBefore.includes('23 unread') && mailHeadAfter.includes('22 unread'), `${mailHeadBefore} → ${mailHeadAfter}`);
  await c('.home-indicator-hit');
  await wait(400);
  check('reading an unread email decrements the Home badge', (await text('.home-app[aria-label="Mail"]')).includes('22'));

  // Photos library has no broken stock slots.
  await c('.home-app[aria-label="Photos"]');
  await wait(450);
  const brokenPhotos = await page.evaluate(() => [...document.querySelectorAll('.photo-cell img')].filter((im) => !(im.complete && im.naturalWidth > 0)).length);
  check('Photos library renders every image (no broken 404 tile)', brokenPhotos === 0 && (await count('.photo-cell')) === 24, `broken=${brokenPhotos}`);
  await c('.home-indicator-hit');
  await wait(400);
  await shot('home-after-library');

  await page.keyboard.press('2');
  await wait(1100);
  check('key 2 opens Instagram home', await visible('.ig-app.ig-tab-home'));
  check('feed has posts', (await count('.ig-post')) >= 2);
  await shot('ig-home');

  // The reported bug: magnifying glass → Explore → tap a tile → enter the reel.
  await c('.ig-nav-btn[aria-label="Search"]');
  await wait(500);
  check('magnifying glass opens Explore', await visible('.ig-explore'));
  const tileCount = await count('.ig-explore-tile');
  check('Explore grid is populated with real content', tileCount >= 20, `tiles=${tileCount}`);
  await shot('ig-explore');
  const firstTile = page.locator('.ig-explore-tile').first();
  const firstKind = await firstTile.getAttribute('data-kind');
  const firstId = await firstTile.getAttribute('data-item-id');
  await c(firstTile);
  await wait(900);
  const tabAfterTile = await stateOf('s.screen');
  check('tapping an Explore tile leaves Explore', tabAfterTile === 'instagram' && !(await visible('.ig-explore')));
  if (firstKind === 'reel') {
    check('Explore reel tile opens the Reels viewer', await visible('.ig-reels-view'));
    const centerId = await stateOf('s.feeds.igReels?.ids?.[s.feeds.igReels?.index]');
    check('Reels viewer is seeded to the exact tapped reel', centerId === firstId, `clicked=${firstId} center=${centerId}`);
  }
  await shot('ig-reel-from-explore');

  // ensure we're in Reels (if the first tile happened to be a post, close modal and go to Reels tab)
  if (!(await visible('.ig-reels-view'))) {
    if (await visible('.ig-post-modal')) { await tapTop('.ig-post-modal-top button'); await wait(300); }
    await c('.ig-nav-btn[aria-label="Reels"]');
    await wait(800);
  }

  // Follow state + creator profile from the reel header
  const reelLikedBefore = await stateOf('s.counters.likes');
  await c('.ig-rail-btn[aria-label="Like"]');
  await wait(250);
  check('liking an Instagram reel updates the store', (await stateOf('s.counters.likes')) === reelLikedBefore + 1);
  await c('.ig-reel-user-link');
  await wait(500);
  check('tapping the reel username opens a full creator profile', await visible('.ig-creator-page'));
  const profileTxt = await text('.ig-creator-page');
  check('creator profile shows stats inside the phone and the feed’s file beside it', profileTxt.includes('followers') && (await text('.side-rail')).includes('THE FEED’S FILE'));
  await shot('ig-creator-profile');
  const followBefore = await count('.ig-creator-follow.on');
  await c('.ig-creator-follow');
  await wait(300);
  const followChanged = await count('.ig-creator-follow.on');
  check('creator Follow button toggles and syncs', (followBefore === 0 && followChanged === 1) || (followBefore === 1 && followChanged === 0));
  check('following a creator is stored globally', ((await stateOf('s.followed.length')) >= 1) === (followChanged === 1));
  // toggle back to a known state if needed
  if ((followChanged === 1) !== (await stateOf('s.followed.length >= 1'))) { await c('.ig-creator-follow'); await wait(200); }

  // Open a post from the creator grid → post modal
  const gridCount = await count('.ig-creator-tile');
  check('creator grid lists their real posts/reels', gridCount >= 1, `tiles=${gridCount}`);
  if (gridCount > 0) {
    const postTile = page.locator('.ig-creator-tile').first();
    const badgeText = await postTile.innerText();
    await c(postTile);
    await wait(500);
    if (await visible('.ig-post-modal')) {
      check('post tile opens a post detail modal', (await text('.ig-post-modal')).includes('likes'));
      await shot('ig-post-modal');
      await tapTop('.ig-post-modal-top button');
      await wait(350);
      check('closing the post modal returns to the creator profile', await visible('.ig-creator-page'));
    } else {
      check('reel tile opens Reels from the creator profile', await visible('.ig-reels-view'), `badge=${badgeText}`);
    }
  }
  if (await visible('.ig-creator-page')) { await tapTop('.ig-creator-top button'); await wait(400); }
  if (!(await visible('.ig-reels-view'))) { await c('.ig-nav-btn[aria-label="Reels"]'); await wait(700); }

  // "Why am I seeing this?" from the reel More sheet
  await c('.ig-rail-btn[aria-label="More"]');
  await wait(350);
  check('Reels More sheet opens', await visible('.more-sheet'));
  const whyRow = page.locator('.more-row', { hasText: 'Why you’re seeing this' }).first();
  await c(whyRow);
  await wait(450);
  check('More → Why you’re seeing this opens the algorithm sheet', await visible('.why-sheet'));
  const whyText = await text('.why-sheet');
  check('algorithm sheet explains the feed’s signals & reasons', whyText.includes('Topics on this post') && whyText.includes('Not interested') && !/dread|numbness/i.test(whyText));
  await shot('ig-why-sheet');
  await tapTop('.why-sheet .sheet-x');
  await wait(300);
  check('algorithm sheet closes', !(await visible('.why-sheet')));

  // Swipe the reel deck with the mouse wheel
  const idxBefore = await stateOf('s.feeds.igReels.index');
  const deckBox = await page.locator('.ig-reels-view .reel-deck').boundingBox();
  if (deckBox) {
    await page.mouse.move(deckBox.x + deckBox.width / 2, deckBox.y + deckBox.height / 2);
    await page.mouse.wheel(0, 500);
    await wait(650);
  }
  const idxAfter = await stateOf('s.feeds.igReels.index');
  check('scrolling the reel deck advances to the next reel', idxAfter === idxBefore + 1, `before=${idxBefore} after=${idxAfter}`);
  await shot('ig-reel-next');

  // Search with a query: accounts + results, follow a TikTok-native creator from IG
  await c('.ig-nav-btn[aria-label="Search"]');
  await wait(450);
  await page.locator('.ig-explore-search input').fill('cortisol');
  await wait(350);
  check('searching shows matching accounts', (await count('.ig-search-account')) >= 1 && (await text('.ig-explore')).includes('cortisol.claire'));
  check('searching shows matching reels/posts', (await count('.ig-explore-tile')) >= 1);
  await shot('ig-search-results');
  await c('.ig-search-account');
  await wait(450);
  check('search account opens the creator profile', (await visible('.ig-creator-page')) && (await text('.ig-creator-top-title')).includes('cortisol.claire'));
  await shot('ig-creator-claire');
  await c('.ig-creator-follow');
  await wait(350);
  check('followed @cortisol.claire from her profile', (await stateOf('s.followed.includes("claire")')) === true);
  await tapTop('.ig-creator-top button');
  await wait(350);
  check('closing the profile returns to search results', await visible('.ig-explore'));
  // tap a result tile → opens the actual post/reel
  const resTile = page.locator('.ig-explore-tile').first();
  const resKind = await resTile.getAttribute('data-kind');
  const resId = await resTile.getAttribute('data-item-id');
  await c(resTile);
  await wait(600);
  if (resKind === 'post') {
    check('search post result opens that post', (await visible('.ig-post-modal')) && (await text('.ig-post-modal')).length > 60, `id=${resId}`);
    await shot('ig-post-from-search');
    await tapTop('.ig-post-modal-top button');
    await wait(300);
  } else {
    const cid = await stateOf('s.feeds.igReels?.ids?.[s.feeds.igReels?.index]');
    check('search reel result opens that exact reel', (await visible('.ig-reels-view')) && cid === resId, `clicked=${resId} center=${cid}`);
  }

  // Back home: like, comment, DM
  await c('.ig-nav-btn[aria-label="Home"]');
  await wait(700);
  if (!(await visible('.ig-home'))) { await c('.ig-nav-btn[aria-label="Home"]'); await wait(600); }
  await page.locator('.ig-act-btn[aria-label="Comment"]').first().click({ force: true });
  await wait(450);
  check('comment sheet opens', await visible('.comments-sheet'));
  await page.locator('.comment-input').first().fill('this is too real');
  await wait(150);
  await tapTop('.comment-send');
  await wait(350);
  check('posting a comment adds it to the thread', (await text('.comments-list')).includes('this is too real'));
  await shot('ig-comment');
  await page.locator('.comments-head .sheet-x').first().click({ force: true });
  await wait(350);

  // Instagram Notifications: real follow buttons + Likes filter.
  const igFollowBefore = await stateOf('s.followed.length');
  await tapTop('.ig-heart-btn');
  await wait(450);
  check('Instagram Notifications opens with All / Likes / Comments / Follows tabs', (await visible('.ig-overlay-panel')) && (await count('.ig-panel-tabs button')) === 4);
  const actPill = page.locator('.ig-activity-row .ig-follow-pill').first();
  const actLabelBefore = await actPill.innerText();
  await actPill.click({ force: true });
  await wait(300);
  const actLabelAfter = await page.locator('.ig-activity-row .ig-follow-pill').first().innerText();
  check('Notifications follow button actually follows and syncs with the store', actLabelBefore.includes('Follow') && actLabelAfter.includes('Following') && (await stateOf('s.followed.length')) === igFollowBefore + 1, `${actLabelBefore} → ${actLabelAfter}`);
  await page.locator('.ig-panel-tabs button', { hasText: 'Likes' }).click({ force: true });
  await wait(250);
  const likesOnly = await text('.ig-panel-list');
  check('Notifications Likes filter shows only like notifications', likesOnly.includes('liked your') && !likesOnly.includes('started following'), likesOnly.slice(0, 70));
  await shot('ig-notifications');
  await tapTop('.ig-overlay-panel .ig-sheet-top button');
  await wait(350);

  const dmBadgeBefore = await text('.ig-dm-btn');
  await c('.ig-dm-btn');
  await wait(450);
  check('Instagram DMs open', await visible('.ig-messages'));
  check('Instagram DM inbox shows Notes and a dynamic unread badge', (await count('.ig-dm-note')) >= 4 && Number(dmBadgeBefore) >= 5, `badge=${dmBadgeBefore}`);
  await page.locator('.ig-dm-row').first().click({ force: true });
  await wait(400);
  const bubblesBefore = await count('.ig-dm-bubble');
  await page.locator('.ig-dm-input-pill input').fill('okay going to sleep for real');
  await page.locator('.ig-dm-send').click({ force: true });
  await page.waitForFunction((n) => document.querySelectorAll('.ig-dm-bubble').length >= n, bubblesBefore + 2, { timeout: 9000 }).catch(() => {});
  const bubblesAfter = await count('.ig-dm-bubble');
  check('DM sends and receives a reply', bubblesAfter >= bubblesBefore + 2, `before=${bubblesBefore} after=${bubblesAfter}`);
  check('sent DM bubble is visible', (await text('.ig-dm-thread')).includes('okay going to sleep for real'));
  await shot('ig-dm');
  await tapTop('.ig-dm-panel .ig-sheet-top button');
  await wait(300);
  check('leaving a chat returns to the inbox', !(await visible('.ig-dm-panel')) && (await visible('.ig-messages')));
  check('opening a DM thread clears its unread messages from the badge', Number(await text('.ig-dm-btn')) < Number(dmBadgeBefore), await text('.ig-dm-btn'));

  // Cross-posted creators + collab post are searchable and openable.
  await c('.ig-nav-btn[aria-label="Search"]');
  await wait(450);
  await page.locator('.ig-explore-search input').fill('mitch');
  await wait(350);
  check('Instagram search finds newly cross-posted @mitch.money.moves', (await count('.ig-search-account')) === 1 && (await text('.ig-search-account')).includes('mitch.money.moves'));
  await page.locator('.ig-explore-search input').fill('sourdough pancakes');
  await wait(350);
  const collabTile = page.locator('.ig-search-section .ig-explore-tile').first();
  check('Instagram search finds the new Hannah × Kenji collab post', (await collabTile.count()) === 1);
  await collabTile.click({ force: true });
  await wait(650);
  check('collab post shows both creator handles and stacked avatars', (await count('.ig-avatar-collab')) === 1 && (await text('.ig-post-head')).includes('hearthandhannah'), await text('.ig-post-head'));
  await shot('ig-collab');
  await tapTop('.ig-post-modal-top button');
  await wait(300);

  /* ── 3. TikTok ─────────────────────────────────────────────────────── */
  console.log('\n3. TikTok: For You, Search → exact video, creator profile, Following, profile');
  await openTab('tiktok');
  check('key 1 opens TikTok For You', await visible('.tt-deck'));
  await shot('tt-feed');
  const ttCreator = await stateOf('(() => { const s = window.__doom.getState(); const id = s.feeds.ttForYou.ids[s.feeds.ttForYou.index]; return id; })()');
  check('TikTok deck has a center video', !!ttCreator);

  // Search → tile → exact video
  await c('.tt-top-icon[aria-label="Search"]');
  await wait(450);
  await page.locator('.tt-search-field input').fill('cortisol');
  await wait(400);
  check('TikTok search shows accounts incl. @cortisol.claire', (await count('.tt-search-account')) >= 1 && (await text('.tt-search-body')).includes('cortisol.claire'));
  const ttResultsCount = await count('.tt-search-tile');
  check('TikTok search shows matching videos', ttResultsCount >= 2, `tiles=${ttResultsCount}`);
  await shot('tt-search-results');
  const ttTile = page.locator('.tt-search-tile').first();
  const ttTileId = await ttTile.getAttribute('data-item-id');
  await c(ttTile);
  await wait(850);
  const ttCenter = await stateOf('s.feeds.ttForYou.ids[s.feeds.ttForYou.index]');
  check('tapping a TikTok search result opens that exact video', (await visible('.tt-deck')) && ttCenter === ttTileId && !(await visible('.tt-search-page')), `clicked=${ttTileId} center=${ttCenter}`);
  await shot('tt-reel-opened');

  // Creator profile from the rail avatar
  await c('.tt-rail-avatar');
  await wait(450);
  check('TikTok rail avatar opens the creator profile', await visible('.tt-creator-page'));
  await shot('tt-creator-profile');
  const creatorHandle = await text('.tt-creator-handle');
  check('creator profile is for the current video’s creator', creatorHandle.startsWith('@') && creatorHandle.length > 2, creatorHandle);
  check('the feed’s file on this creator is outside the phone', (await text('.side-rail')).includes('THE FEED’S FILE') && !(await text('.phone-screen')).toUpperCase().includes('FEED’S FILE'));
  const firstCreatorTile = page.locator('.tt-creator-grid .tt-profile-tile').first();
  const firstCreatorItem = await firstCreatorTile.getAttribute('data-item-id');
  await c(firstCreatorTile);
  await wait(800);
  const ttCenter2 = await stateOf('s.feeds.ttForYou.ids[s.feeds.ttForYou.index]');
  check('tapping a creator’s video opens that exact video', !(await visible('.tt-creator-page')) && ttCenter2 === firstCreatorItem, `clicked=${firstCreatorItem} center=${ttCenter2}`);

  // Following tab shows followed creators’ videos (claire was followed on IG)
  await tapTop(page.locator('.tt-tabs button', { hasText: 'Following' }).first());
  await wait(500);
  check('Following tab opens', await visible('.tt-following-page'));
  const followTiles = await count('.tt-following-tile');
  check('videos from followed creators appear in Following (cross-app follow synced)', followTiles >= 1, `tiles=${followTiles}`);
  await shot('tt-following');
  if (followTiles >= 1) {
    const ft = page.locator('.tt-following-tile').first();
    const ftId = await ft.getAttribute('data-item-id');
    await c(ft);
    await wait(850);
    const center3 = await stateOf('s.feeds.ttForYou.ids[s.feeds.ttForYou.index]');
    check('tapping a Following tile plays that exact video', center3 === ftId && (await visible('.tt-deck')), `clicked=${ftId} center=${center3}`);
  } else {
    await page.locator('.tt-top-tabs button, .tt-tabs button', { hasText: 'For You' }).first().click({ force: true }).catch(() => {});
    await page.keyboard.press('Escape').catch(() => {});
  }
  if (!(await visible('.tt-deck'))) {
    await c('.tt-nav-btn[aria-label="Home"]');
    await wait(700);
  }

  // Share → Why am I seeing this? on TikTok
  if (await visible('.tt-deck')) {
    await c('.tt-rail-btn[aria-label="Share"]');
    await wait(400);
    check('TikTok share sheet opens with a Why action', (await visible('.share-sheet')) && (await text('.share-sheet')).includes('Why am I seeing this?'));
    await page.locator('.share-action', { hasText: 'Why am I seeing this?' }).first().click({ force: true });
    await wait(450);
    check('TikTok algorithm sheet opens', await visible('.why-sheet'));
    await shot('tt-why-sheet');
    await tapTop('.why-sheet .sheet-x');
    await wait(300);
  }

  // TikTok realism: TikTok Shop anchor, inline Follow link, per-creator posting pattern, cross-posted creators.
  if (!(await visible('.tt-deck'))) {
    await c('.tt-nav-btn[aria-label="Home"]');
    await wait(550);
  }
  await stateOf("s.jumpToReel('ttForYou', 'ttForYou', 'tt-cortisol-signs')");
  await wait(700);
  check('TikTok Shop anchor renders above the caption on a shoppable reel', (await visible('.tt-shop-pill')) && (await text('.tt-shop-pill')).includes('$197'));
  const adsBeforeShop = await stateOf('s.counters.adsClicked');
  await c('.tt-shop-pill');
  await wait(250);
  check('tapping the TikTok Shop anchor records an ad click', (await stateOf('s.counters.adsClicked')) === adsBeforeShop + 1);
  await shot('tt-shop-anchor');
  const followMetaBefore = await stateOf("s.followed.includes('claire')");
  await c('.tt-meta-follow');
  await wait(300);
  const followMetaAfter = await stateOf("s.followed.includes('claire')");
  check('the username-row Follow link actually follows/unfollows the creator', followMetaBefore !== followMetaAfter, `${followMetaBefore} → ${followMetaAfter}`);
  await c('.tt-rail-avatar');
  await wait(500);
  const ttFileText = await text('.side-rail');
  check('the side rail shows a creator-specific posting pattern', ttFileText.includes('Posts between 11 PM and 2 AM'), ttFileText.slice(0, 220));
  await tapTop('.tt-creator-top button');
  await wait(350);

  await tapTop('.tt-top-icon');
  await wait(450);
  await page.locator('.tt-search-field input').fill('brooke');
  await wait(350);
  check('TikTok search now finds @brooke.balanced and her cross-posted videos', (await count('.tt-search-account')) === 1 && (await count('.tt-search-tile')) >= 2, (await text('.tt-search-body')).slice(0, 90));
  await c('.tt-search-account-open');
  await wait(550);
  check('cross-posted creator has a full TikTok profile with pinned videos', (await count('.tt-creator-grid .tt-profile-tile')) >= 2 && (await count('.tt-pin-badge')) >= 1);
  await shot('tt-brooke-profile');
  await tapTop('.tt-creator-top button');
  await wait(300);
  await tapTop('.tt-search-top button');
  await wait(450);

  // Data-driven own profile
  await c('.tt-nav-btn[aria-label="Profile"]');
  await wait(500);
  check('TikTok profile opens', await visible('.tt-profile-page'));
  check('profile Videos tab is honest (no fake posts)', (await text('.tt-profile-page')).includes('No videos yet'));
  await c('.tt-profile-tabs button:nth-child(3)');
  await wait(250);
  const likedTab = await text('.tt-profile-page');
  check('profile Liked tab reflects your real likes or an empty state', likedTab.includes('Nothing liked yet') || (await count('.tt-profile-grid .tt-profile-tile')) >= 1);
  await shot('tt-profile');
  await c('.tt-nav-btn[aria-label="Home"]');
  await wait(600);

  /* ── 4. Facebook ───────────────────────────────────────────────────── */
  console.log('\n4. Facebook: feed, reactions, Search → post, Reels, algorithm sheet');
  await openTab('facebook');
  check('key 3 opens Facebook', await visible('.fb-app'));
  check('Facebook feed has posts', (await count('.fb-post')) >= 2);
  await shot('fb-home');
  const reactionBefore = await stateOf('s.counters.likes');
  await tapTop('.fb-like-btn');
  await wait(300);
  check('reaction picker opens', await visible('.fb-reaction-picker'));
  await tapTop(page.locator('.fb-reaction-option').nth(1));
  await wait(350);
  check('picking a reaction updates the button & counters', (await stateOf('s.counters.likes')) === reactionBefore + 1 && (await text('.fb-reaction-summary')).includes('You'));

  // Facebook Messenger: real typed messages, typing indicator, one auto-reply, badge decrements.
  await ensurePhoneReady();
  const fbBadgeBefore = await page.locator('.fb-header-badge').innerText().catch(() => '0');
  await tapTop('.fb-msg-icon');
  await wait(450);
  check('Facebook Messenger opens with its chats', await visible('.fb-msg-overlay') && (await count('.fb-msg-list .ig-dm-row')) === 4);
  await page.locator('.fb-msg-list .ig-dm-row').first().click({ force: true });
  await wait(350);
  const fbBubblesBefore = await count('.ig-dm-bubble');
  await page.locator('.ig-dm-input-pill input').fill('love the ring');
  await wait(150);
  await c('.ig-dm-send');
  await page.waitForFunction((n) => document.querySelectorAll('.ig-dm-bubble').length >= n, fbBubblesBefore + 2, { timeout: 9000 }).catch(() => {});
  check('Messenger sends a typed message and gets one reply', (await count('.ig-dm-bubble')) === fbBubblesBefore + 2, `before=${fbBubblesBefore} after=${await count('.ig-dm-bubble')}`);
  await shot('fb-messenger');
  await tapTop('.dm-fb .ig-sheet-top button');
  await wait(300);
  await tapTop('.fb-msg-overlay .fb-overlay-top > button');
  await wait(400);
  await ensurePhoneReady();
  const fbBadgeAfter = await page.locator('.fb-header-badge').innerText().catch(() => '0');
  check('reading a chat decrements the Messenger header badge', Number(fbBadgeAfter) === Number(fbBadgeBefore) - 1, `${fbBadgeBefore} → ${fbBadgeAfter}`);

  await tapTop('.fb-header-icons button[aria-label="Search"]');
  await wait(400);
  await page.locator('.fb-search-field input').fill('water');
  await wait(400);
  const fbResults = await count('.fb-search-result');
  check('Facebook search returns real posts', fbResults >= 1, `results=${fbResults}`);
  await shot('fb-search');
  await c('.fb-search-result');
  await wait(650);
  check('tapping a Facebook search result opens that post', await visible('.fb-post-modal'));
  await shot('fb-post-modal');
  await ensurePhoneReady();
  await tapTop('.fb-post-modal .fb-overlay-top button');
  await wait(350);
  check('closing the post modal returns to Facebook', !(await visible('.fb-post-modal')));

  // AI slop is labeled the way Facebook labels it.
  await tapTop('.fb-header-icons button[aria-label="Search"]');
  await wait(400);
  await page.locator('.fb-search-field input').fill('72 hours');
  await wait(400);
  await c('.fb-search-result');
  await wait(600);
  check('AI-slop posts carry an AI info label and open from Search', (await count('.fb-ai-tag')) === 1 && (await text('.fb-post-modal')).includes('72 hours'), await text('.fb-post-modal').then((t) => t.slice(0, 80)));
  await ensurePhoneReady();
  await tapTop('.fb-post-modal .fb-ai-tag');
  await wait(320);
  const aiToast = await text('.phone-toast').catch(() => 'no toast');
  check('tapping AI info shows post-agnostic copy without crashing the app', (await visible('.fb-post-modal')) && aiToast.includes('labeled this content as AI-generated'), aiToast);
  await shot('fb-ai-info');
  await ensurePhoneReady();
  await tapTop('.fb-post-modal .fb-overlay-top button');
  await wait(350);
  check('closing the AI-labeled post returns to Facebook', !(await visible('.fb-post-modal')));

  await ensurePhoneReady();
  await page.locator('.fb-tabs button', { hasText: 'Reels' }).first().click({ force: true });
  await wait(800);
  check('Facebook Reels tab opens', await visible('.fb-reels-view'));
  await shot('fb-reels');
  await c('.fb-rail-btn[aria-label="More"]');
  await wait(350);
  await page.locator('.more-row', { hasText: 'Why am I seeing this?' }).first().click({ force: true });
  await wait(450);
  check('Facebook Reels algorithm sheet opens', (await visible('.why-sheet')) && (await text('.why-sheet')).includes('Topics on this post'));
  await tapTop('.why-sheet .sheet-x');
  await wait(250);

  /* ── 5. Reality checks & the cost of the night ─────────────────────── */
  console.log('\n5. Reality checks, breathing pause, put-down path & recap');
  await ensurePhoneReady();
  await stateOf('s.goHome()');
  await wait(500);
  const sideText0 = await text('.side-rail');
  check('HUD side rail shows live danger readout', sideText0.includes('WHAT THIS IS DOING TO YOU') && sideText0.includes('Doom ') && sideText0.includes('Sleep left tonight'));

  async function advanceToNextMilestone() {
    await page.evaluate(() => {
      const st = window.__doom.getState();
      const ms = [
        { id: 'rc-hour-one', elapsed: 40 }, { id: 'rc-spiral', elapsed: 135 },
        { id: 'rc-autopilot', elapsed: 225 }, { id: 'rc-dawn', elapsed: 318 },
      ];
      const next = ms.find((m) => !st.realityChecksSeen.includes(m.id));
      if (next) {
        const elapsed = st.timeMin - (23 * 60 + 47);
        st.advanceMin(Math.max(1, next.elapsed - elapsed + 1));
      }
    });
    await wait(450);
  }

  await advanceToNextMilestone();
  check('first reality check interrupts the loop', await visible('.reality-layer'));
  const rcText = (await text('.reality-layer')).toLowerCase();
  check('reality check shows research, doom index & live body readouts', rcText.includes('what the research says') && rcText.includes('doom index') && rcText.includes('sleep left tonight'));
  await shot('reality-check-1');
  await c('.reality-btn-primary');
  await wait(450);
  check('“Take a 12-second breath” opens the breathing pause', (await visible('.reality-breath')) && (await text('.reality-breath')).includes('Breathe in'));
  await shot('reality-breath');
  await c('.reality-btn-primary');
  await wait(450);
  check('finishing the breath closes the overlay and records it', !(await visible('.reality-layer')) && (await stateOf('s.breathsTaken')) === 1);
  await shot('home-after-check');
  check('side rail now reflects the lost hour', (await text('.side-rail')).includes('WHAT THIS IS DOING TO YOU') && (await text('.side-rail')).includes('Sleep left tonight'));

  await advanceToNextMilestone();
  check('second reality check appears', await visible('.reality-layer') && (await text('.reality-layer')).includes('REALITY CHECK'));
  await shot('reality-check-2');
  const yieldsBefore = await stateOf('s.realityChecksYielded.length');
  await c('.reality-btn-ghost');
  await wait(400);
  check('“Keep scrolling anyway” counts as yielding', (await stateOf('s.realityChecksYielded.length')) === yieldsBefore + 1);

  await advanceToNextMilestone();
  check('third reality check appears', await visible('.reality-layer') && (await text('.reality-layer')).includes('REALITY CHECK'));
  await c('.reality-btn:nth-child(2)');
  await wait(400);
  check('“End the night” opens the put-down confirmation', await visible('.modal-putdown-layer'));
  await c('.modal-btn-sleep');
  await wait(900);
  check('put-down confirmation ends the night', await visible('.ending-screen'));
  const endingHead = await text('.ending-hero');
  check('recap shows verdict, stats & doom index', endingHead.length > 80 && endingHead.includes('Doom index'));
  await shot('ending-top');
  await page.evaluate(() => { const el = document.querySelector('.ending-scroll'); if (el) el.scrollTo(0, 360); });
  await wait(300);
  const endingAll = (await text('.ending-screen')).toLowerCase();
  check('recap includes “What tonight cost you” with four cost rows', (await count('.ending-cost-row')) === 4 && endingAll.includes('what tonight cost you'));
  check('recap includes the algorithm insights, breathing note & trade', endingAll.includes('what the algorithm noticed') && endingAll.includes('you took a breath') && endingAll.includes('of attention could have been'));
  check('recap includes tomorrow’s forecast', endingAll.includes('tomorrow’s forecast'));
  check('morning-after facts show exact sleep and shift countdowns', endingAll.includes('sleep before your 6:00 am alarm') && endingAll.includes('starts in'));
  await shot('ending-cost');
  await page.evaluate(() => { const el = document.querySelector('.ending-scroll'); if (el) el.scrollTo(0, 900); });
  await wait(250);
  await shot('ending-columns');

  /* ── 6. Alarm ending ───────────────────────────────────────────────── */
  console.log('\n6. A full night: the 6 AM alarm ending');
  await page.evaluate(() => { const s = window.__doom.getState(); s.restartToTitle(); s.beginNight('tiktok'); });
  await wait(700);
  await stateOf('s.advanceMin(420)');
  await wait(700);
  check('scrolling until 6 AM triggers the alarm ending', (await stateOf('s.phase')) === 'ending' && (await stateOf('s.endedReason')) === 'alarm');
  check('alarm ending is The 6 A.M. Club', (await text('.ending-hero')).includes('The 6 A.M. Club'));
  await shot('ending-alarm');

  }

  if (runs(2)) {
  if (!runs(1)) { await page.goto(BASE_URL, { waitUntil: 'networkidle' }); await wait(500); }
  /* ── 7. Regression checks for this pass ────────────────────────────── */
  console.log('\n7. Regression checks: locks, badges, escape stack, audio, marketplace & mini apps');

  await page.evaluate(() => { const s = window.__doom.getState(); s.restartToTitle(); s.beginNight('home'); });
  await wait(700);

  // Honest home badges.
  const badgeState = await page.evaluate(() => {
    const st = window.__doom.getState();
    const domBadge = (label) => document.querySelector(`.home-app[aria-label="${label}"] .os-badge`)?.textContent?.trim() || '0';
    const unread = (t) => st.notifications.filter((n) => n.unread && (n.target === t || n.app === t)).length;
    return {
      dom: [domBadge('TikTok'), domBadge('Instagram'), domBadge('Facebook')],
      exp: [String(unread('tiktok')), String(unread('instagram')), String(unread('facebook'))],
    };
  });
  check('home badges equal real unread notification counts (no fake persistent base numbers)', JSON.stringify(badgeState.dom) === JSON.stringify(badgeState.exp) && badgeState.dom.join(',') === '2,2,1', JSON.stringify(badgeState));

  // Locked phone ignores shortcuts and HUD chips.
  await page.evaluate(() => window.__doom.getState().powerButton());
  await wait(280);
  const lockedClock = await stateOf('s.timeMin');
  await page.keyboard.press('1');
  await wait(300);
  check('key shortcuts cannot wake a locked / screen-off phone or advance its clock', (await stateOf('s.locked')) && (await stateOf('s.displayOff')) && (await stateOf('s.timeMin')) === lockedClock);
  check('HUD feed chips are disabled while the phone is paused', await page.evaluate(() => { const chips = Array.from(document.querySelectorAll('.hud-app-chip')); return chips.length === 3 && chips.every((b) => b.disabled); }));
  await page.evaluate(() => { const s = window.__doom.getState(); s.wakeFromTap(); s.unlockToHome(); });
  await wait(450);

  // Modal stack: Pause → Help → close returns to Pause → Esc resumes.
  await page.keyboard.press('Escape');
  await wait(350);
  check('Escape opens the pause card', await visible('.modal-pause-layer'));
  await page.locator('.modal-pause-layer .modal-btn', { hasText: 'How to play' }).click({ force: true });
  await wait(600);
  await page.locator('.modal-help-layer .modal-x').click({ force: true });
  await wait(420);
  check('closing How-to-play returns to the pause card (modal stack)', (await visible('.modal-pause-layer')) && !(await visible('.modal-help-layer')));
  await page.keyboard.press('Escape');
  await wait(300);
  check('Escape on the pause card resumes the night', !(await visible('.modal-pause-layer')));

  /* TikTok */
  await page.keyboard.press('1');
  await wait(800);
  await stateOf("s.jumpToReel('ttForYou', 'ttForYou', 'tt-cortisol-signs')");
  await wait(600);
  check('TikTok follow bubble is a real button (no clickable span inside the avatar button)', (await count('button.tt-follow-bubble')) === 1 && (await count('.tt-rail-avatar .tt-follow-bubble')) === 0);
  await c('.tt-rail-btn[aria-label="Share"]');
  await wait(320);
  await page.keyboard.press('Escape');
  await wait(300);
  check('Escape closes the TikTok share sheet', !(await visible('.share-sheet')));
  await c('.tt-rail-btn[aria-label="Share"]');
  await wait(320);
  await page.locator('.share-action', { hasText: 'Not interested' }).first().click({ force: true });
  await wait(320);
  check('Share → Not interested shows its toast and the app survives (eyeOff toast icon mapped)', !(await visible('.share-sheet')) && (await count('.tt-app')) === 1 && (await text('.phone-toast')).includes('fewer posts'), await text('.phone-toast').catch(() => 'no toast'));

  await c('.tt-create');
  await wait(300);
  await page.keyboard.press('Escape');
  await wait(300);
  check('Escape closes the TikTok create overlay', !(await visible('.tt-create-overlay')));
  await c('.tt-rail-avatar');
  await wait(380);
  check('TikTok rail avatar opens the creator page', await visible('.tt-creator-page'));
  await page.keyboard.press('Escape');
  await wait(340);
  check('Escape closes the TikTok creator page', !(await visible('.tt-creator-page')));
  await tapTop(page.locator('.tt-nav-btn[aria-label="Friends"]'));
  await wait(340);
  check('TikTok Friends badge clears after visiting Friends', (await count('.tt-nav-btn[aria-label="Friends"] .tt-nav-badge')) === 0);
  await tapTop(page.locator('.tt-nav-btn[aria-label="Inbox"]'));
  await wait(380);
  check('TikTok Inbox badge clears after visiting Inbox', (await count('.tt-nav-btn[aria-label="Inbox"] .tt-nav-badge')) === 0);

  /* Instagram */
  await page.evaluate(() => { const s = window.__doom.getState(); s.restartToTitle(); s.beginNight('instagram'); });
  await wait(750);
  const igBadgeBefore = await page.evaluate(() => document.querySelector('.ig-heart-btn .ig-notif-badge')?.textContent || '');
  await tapTop('.ig-heart-btn');
  await wait(380);
  await tapTop('.ig-overlay-panel .ig-sheet-top button');
  await wait(330);
  const igBadgeAfter = await page.evaluate(() => document.querySelector('.ig-heart-btn .ig-notif-badge')?.textContent || '');
  check('IG heart badge shows the real unread count and clears after Notifications is opened', igBadgeBefore === '2' && igBadgeAfter === '', `${igBadgeBefore} → ${igBadgeAfter}`);

  await tapTop('.ig-nav-btn[aria-label="Search"]');
  await wait(350);
  await page.locator('.ig-explore-search input').fill('zzzzzz');
  await wait(320);
  check('IG empty search shows a single no-results message (no duplicate blocks)', (await count('.ig-search-noresults')) === 1 && (await count('.ig-explore-empty')) === 0);
  await page.locator('.ig-explore-search input').fill('');
  await page.evaluate(() => document.querySelector('.ig-explore-search input')?.blur());
  await wait(280);

  await tapTop('.ig-nav-btn[aria-label="Profile"]');
  await wait(400);
  const igPostsSrc = await page.locator('.ig-profile-grid img').first().getAttribute('src');
  await c('.ig-profile-tabs button[aria-label="Reels"]');
  await wait(280);
  const igReelsSrc = await page.locator('.ig-profile-grid img').first().getAttribute('src');
  check('IG Profile Reels tab shows real reel media (different from Posts tab)', !!igReelsSrc && igReelsSrc !== igPostsSrc);

  await tapTop('.ig-nav-btn[aria-label="Reels"]');
  await wait(850);
  const audioTxt = await text('.ig-reel-audio-track span');
  const audioParts = audioTxt.split('·').map((s) => s.trim().toLowerCase()).filter(Boolean);
  check('IG Reels audio ticker no longer repeats the creator handle', audioParts.length >= 2 && audioParts.filter((p, i) => audioParts.indexOf(p) !== i).length === 0, audioTxt);

  await tapTop('.ig-nav-btn[aria-label="Search"]');
  await wait(400);
  await page.locator('.ig-explore-tile[data-kind="post"]').first().click({ force: true });
  await wait(520);
  if (await visible('.ig-post-modal')) {
    await page.locator('.ig-post-modal .ig-post-user strong').first().click({ force: true });
    await wait(450);
    check('tapping the author inside an IG post modal closes the modal and opens their creator page', (await visible('.ig-creator-page')) && !(await visible('.ig-post-modal')));
    await tapTop('.ig-creator-top button');
    await wait(320);
  } else {
    check('tapping the author inside an IG post modal closes the modal and opens their creator page', false, 'no post tile opened');
  }

  await tapTop('.ig-nav-btn[aria-label="Home"]');
  await wait(480);
  await tapTop('.ig-dm-btn');
  await wait(380);
  await page.locator('.ig-dm-row').first().click({ force: true });
  await wait(320);
  await page.locator('.ig-dm-input-pill input').fill('one');
  await c('.ig-dm-send');
  await wait(120);
  await page.locator('.ig-dm-input-pill input').fill('two');
  await c('.ig-dm-send');
  await wait(6200);
  const dmBubbles = await page.locator('.ig-dm-bubble').allInnerTexts();
  const dmReplies = dmBubbles.slice(-2);
  check('two rapid Instagram DMs receive two different auto-replies', dmReplies.length === 2 && dmReplies[0] !== dmReplies[1], dmReplies.join(' | '));

  /* Facebook */
  await page.evaluate(() => { const s = window.__doom.getState(); s.restartToTitle(); s.beginNight('facebook'); });
  await wait(750);
  const fbNotifBadge = '.fb-tabs button[aria-label="Notifications"] b';
  const fbBadgeFresh = await count(fbNotifBadge);
  await c('.fb-tabs button[aria-label="Notifications"]');
  await wait(400);
  check('Facebook Notifications badge shows on a fresh night and clears once opened', fbBadgeFresh === 1 && (await count(fbNotifBadge)) === 0);
  await c('.fb-tabs button[aria-label="Home"]');
  await wait(300);

  await tapTop('.fb-header-icons button[aria-label="Create"]');
  await wait(340);
  const composerDisabled = await page.locator('.fb-post-btn').isDisabled();
  await page.locator('.fb-composer-text').fill('hello from 3am');
  const composerEnabled = !(await page.locator('.fb-post-btn').isDisabled());
  check('Facebook composer Post is disabled until you write something', composerDisabled && composerEnabled);
  await c('.fb-composer-overlay .fb-overlay-top button');
  await wait(300);

  await page.locator('.fb-tabs button', { hasText: 'Marketplace' }).first().click({ force: true });
  await wait(380);
  await page.locator('.fb-mp-filters button', { hasText: 'Under $100' }).click({ force: true });
  await wait(280);
  const underPrices = await page.locator('.fb-listing-price').allInnerTexts();
  check('Facebook Marketplace “Under $100” excludes the $120 couch', underPrices.length === 6 && underPrices.includes('$40') && !underPrices.includes('$120'), underPrices.join(', '));
  check('Facebook Marketplace save buttons are real labeled buttons', (await count('.fb-listing-save')) === 6 && (await page.locator('.fb-listing-save').first().getAttribute('aria-label') || '').length > 3);

  await page.locator('.fb-tabs button', { hasText: 'Home' }).first().click({ force: true });
  await wait(450);
  await page.locator('.fb-story-card').nth(1).click({ force: true });
  await wait(480);
  const storyAria = await page.evaluate(() => Array.from(document.querySelectorAll('.story-head-actions button')).map((b) => b.getAttribute('aria-label')).join(','));
  check('Story viewer labels its controls (Story options / Close story)', storyAria.includes('Story options') && storyAria.includes('Close story'), storyAria);
  await page.keyboard.press('Escape');
  await wait(320);
  check('Escape closes the story viewer', !(await visible('.story-viewer')));

  /* Mini apps */
  await page.evaluate(() => { const s = window.__doom.getState(); s.restartToTitle(); s.beginNight('home'); });
  await wait(750);

  await page.locator('.home-app[aria-label="Weather"]').click({ force: true });
  await wait(450);
  check('Weather 10-day forecast really lists 10 days', (await count('.wd-row')) === 10, `rows=${await count('.wd-row')}`);

  await page.evaluate(() => window.__doom.getState().goHome());
  await wait(380);
  await page.locator('.home-app[aria-label="Photos"]').click({ force: true });
  await wait(450);
  await c('.photo-cell');
  await wait(320);
  const photoFoot = await text('.photo-lb-foot');
  const expectedClock = await stateOf("(() => { const m = ((s.timeMin % 1440) + 1440) % 1440; const h = Math.floor(m / 60); const mm = m % 60; const ap = h >= 12 ? 'PM' : 'AM'; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${ap}`; })()");
  check('Photos lightbox timestamp uses the live game clock', photoFoot.includes(expectedClock), `${photoFoot} vs ${expectedClock}`);

  await page.evaluate(() => window.__doom.getState().goHome());
  await wait(380);
  await page.locator('.home-app[aria-label="Reminders"]').click({ force: true });
  await wait(450);
  await c('.rem-add');
  await wait(90);
  await c('.rem-add');
  await wait(250);
  check('Reminders can add multiple items without duplicate-key errors and the count updates', (await count('.rem-row')) === 7 && (await text('.rem-section')).includes('7'), await text('.rem-section'));

  await page.evaluate(() => window.__doom.getState().goHome());
  await wait(380);
  await page.locator('.home-app[aria-label="Settings"]').click({ force: true });
  await wait(450);
  await c('.settings-row-btn');
  await wait(280);
  check('Settings Wi-Fi row is a real toggle that updates state and the status bar', (await stateOf('s.settings.wifi')) === false && (await count('.psb-net')) === 1, `wifi=${await stateOf('s.settings.wifi')}`);

  await page.evaluate(() => window.__doom.getState().goHome());
  await wait(380);
  await page.locator('.home-app[aria-label="Clock"]').click({ force: true });
  await wait(450);
  await page.locator('.clock-tabs button', { hasText: 'Stopwatch' }).click({ force: true });
  await wait(220);
  await c('.stopwatch-btn.start');
  await wait(360);
  await c('.stopwatch-btn.stop');
  await wait(180);
  const swText = await text('.stopwatch-time');
  check('Clock stopwatch actually runs and stops', /^00:00\.[0-9]{2}$/.test(swText) && swText !== '00:00.00', swText);

  }

  /* ── 8. The living night ───────────────────────────────────────────── */
  if (runs(3)) {
  console.log('\n8. The living night: posts, threads, LIVE, profiles, island');
  if (PART) { await page.goto(BASE_URL, { waitUntil: 'networkidle' }); await wait(500); }
  const quiet = () => page.evaluate(() => window.__doom.setState({ banners: [], toasts: [], realityCheck: null }));
  const fresh = async (app) => { await page.evaluate((a) => { const st = window.__doom.getState(); st.restartToTitle(); st.beginNight(a); }, app); await wait(650); };
  const advance = async (m) => { await page.evaluate((n) => window.__doom.getState().advanceMin(n), m); await wait(150); await quiet(); await wait(100); };

  await fresh('instagram');
  await advance(100);
  check('new posts wait behind a pill instead of jumping in', await visible('.new-posts-pill'));
  await tapTop('.new-posts-pill');
  await wait(350);
  check('tapping it puts Camille’s statement on top', (await text('.ig-post')).includes('camille.curated'));
  await page.evaluate(() => { const st = window.__doom.getState(); st.openNotification(st.notifications.find((n) => n.item === 'tn-camille-notes')); });
  await wait(450);
  check('its notification opens that exact post', (await text('.ig-post-modal')).includes('camille.curated'));
  await advance(40);
  check('the statement is gone after she deletes it', (await text('.ig-post-modal')).includes('Post unavailable'));
  await page.keyboard.press('Escape');
  await wait(200);
  await c('.ig-nav-btn[aria-label="Search"]');
  await wait(250);
  await page.locator('.ig-explore-search input').fill('camille');
  await wait(250);
  await c('.ig-search-account');
  await wait(450);
  check('a deep profile has a full grid and highlights', (await count('.ig-creator-tile')) >= 12 && (await count('.ig-creator-highlights .ig-highlight')) >= 3, `${await count('.ig-creator-tile')} tiles`);
  await c('.ig-creator-highlights .ig-highlight');
  await wait(300);
  check('a highlight opens in the story viewer', await visible('.story-viewer'));
  await page.keyboard.press('Escape');
  await wait(250);
  await c('.ig-creator-tabs button[aria-label="Tagged"]');
  await wait(250);
  await c('.ig-creator-tile');
  await wait(400);
  check('tagged photos open real posts by someone else', (await visible('.ig-post-modal')) && !(await text('.ig-post-modal-title')).includes('camille'));
  await c('.ig-post-modal .ig-act-btn[aria-label="Comment"]');
  await wait(450);
  if (await visible('.comment-replies')) {
    const rowsBefore = await count('.comment-row');
    await c('.comment-replies');
    await wait(300);
    check('“View replies” opens an actual thread', (await count('.comment-row.is-reply')) >= 1 && (await count('.comment-row')) > rowsBefore);
  }
  await page.locator('.comment-input').fill('where is this?');
  await c('.comment-send');
  await page.waitForFunction(() => Object.keys(window.__doom.getState().commentReplies).length > 0, null, { timeout: 16000 }).catch(() => {});
  await wait(350);
  check('someone answers your comment underneath it', (await count('.comment-row.is-new')) >= 1, `replies=${await count('.comment-row.is-reply')}`);
  await shot('living-comments');

  await fresh('instagram');
  await c('.ig-plus-btn');
  await wait(300);
  await c('.ig-create-next');
  await wait(200);
  await page.locator('.ig-create-caption').fill('cannot sleep');
  await c('.ig-create-next');
  await wait(500);
  check('you can publish a post and it leads your feed', (await text('.ig-post')).includes('cannot sleep'));

  await fresh('tiktok');
  await c('.tt-live');
  await wait(2600);
  const viewersA = await text('.tt-live-watchers');
  check('LIVE opens a room with a host, viewers and moving chat', (await visible('.tt-live-room')) && (await count('.tt-live-chat > div')) >= 5 && viewersA.length > 1, viewersA);
  await page.locator('.tt-live-bar input').fill('hello from bed');
  await c('.tt-live-bar .send');
  await wait(200);
  check('your message shows in the LIVE chat', (await text('.tt-live-chat')).includes('hello from bed'));
  await shot('living-live');
  await page.keyboard.press('Escape');
  await wait(300);
  check('leaving LIVE returns to For You', !(await visible('.tt-live-room')) && (await visible('.tt-deck')));
  await c('.tt-rail-btn[aria-label="Share"]');
  await wait(300);
  await c('.share-friend');
  await wait(200);
  check('sharing sends the video into a friend’s chat', (await stateOf("s.dms['tt:sofia'].msgs.some((m) => m.me && m.item)")) === true);
  await page.keyboard.press('Escape');

  await fresh('facebook');
  await advance(121);
  await tapTop('.new-posts-pill');
  await wait(300);
  check('Biscuit’s homecoming reaches the Facebook feed', (await text('.fb-content-scroll')).includes('HE’S HOME'));
  await c('.fb-head-photo.in-group');
  await wait(400);
  check('group posts lead to a real group page', (await text('.fb-group-page')).includes('members') && (await count('.fb-group-page .fb-post')) >= 1);
  await c('.fb-group-page .fb-meta-name');
  await wait(400);
  check('author names lead to a personal profile with a timeline', (await count('.fb-page .fb-post')) >= 2 && (await text('.fb-page')).includes('friends'));
  await shot('living-fb-profile');

  await page.keyboard.press('Escape');
  await wait(200);
  await c('.hw-vol-up');
  await wait(300);
  check('the Dynamic Island answers the side buttons', await visible('.dynamic-island.is-silent'));
  await c('.hw-vol-up');

  // Nothing inside the phone may wink at the player.
  const seen = [];
  for (const screen of ['settings', 'health', 'wallet', 'safari', 'notes', 'reminders', 'files', 'podcasts', 'calendar', 'music', 'home']) {
    await page.evaluate((sc) => { const st = window.__doom.getState(); if (sc === 'home') st.goHome(); else st.openApp(sc); }, screen);
    await wait(130);
    const t = (await text('.screen-content')).toLowerCase();
    if (/doomscroll|the algorithm|still awake|you will forget/.test(t)) seen.push(screen);
  }
  check('system apps stay straight-faced', seen.length === 0, seen.join(', '));
  }

  /* ── 9. Console errors ─────────────────────────────────────────────── */
  console.log('\n9. Runtime health');
  check('no uncaught page errors or console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
} catch (err) {
  console.error('\nPlaytest crashed:', err);
  try { await shot('crash'); } catch { /* ignore */ }
  results.push({ name: 'playtest completed without crashing', ok: false, extra: String(err && err.message || err) });
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${'─'.repeat(64)}`);
console.log(`PLAYTEST: ${results.length - failed.length}/${results.length} checks passed${failed.length ? ` — ${failed.length} FAILED` : ' — all good'}`);
if (failed.length) {
  for (const f of failed) console.log(`  ✗ ${f.name}${f.extra ? ` (${f.extra})` : ''}`);
}
console.log(`Screenshots: ${SHOT_DIR}`);
if (consoleErrors.length) {
  console.log('Console errors:');
  for (const e of consoleErrors.slice(0, 10)) console.log('  ' + e);
}
process.exit(failed.length ? 1 : 0);
