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
 *   HEADED=1                        (watch the run)
 *   SHOT_DIR=./docs/playtest       (defaults to a temp folder)
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const SHOT_DIR = process.env.SHOT_DIR || path.join(os.tmpdir(), 'doomscroll-playtest');
const HEADED = process.env.HEADED === '1' || process.env.HEADED === 'true';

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

const browser = await chromium.launch({ executablePath: findChrome(), headless: !HEADED });
const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();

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
  await dismissBanner();
  await (typeof sel === 'string' ? page.locator(sel).first() : sel.first()).click({ force: true });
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
    await wait(220);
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
  check('creator profile shows stats, bio and the feed’s file', profileTxt.includes('followers') && profileTxt.includes('WHAT THE FEED THINKS'));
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
  check('algorithm sheet explains the feed’s signals & reasons', whyText.includes('WHAT THE FEED HAS LEARNED') && whyText.includes('WHY THIS ONE SURFACED') && whyText.includes('YOUR STATE RIGHT NOW'));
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
  await page.locator('.comment-send').first().click({ force: true });
  await wait(350);
  check('posting a comment adds it to the thread', (await text('.comments-list')).includes('this is too real'));
  await shot('ig-comment');
  await page.locator('.comments-head .sheet-x').first().click({ force: true });
  await wait(350);

  await c('.ig-dm-btn');
  await wait(450);
  check('Instagram DMs open', await visible('.ig-dm-panel'));
  await page.locator('.ig-dm-row').first().click({ force: true });
  await wait(400);
  const bubblesBefore = await count('.ig-dm-bubble');
  await page.locator('.ig-dm-input-pill input').fill('okay going to sleep for real');
  await page.locator('.ig-dm-send').click({ force: true });
  await wait(2600);
  const bubblesAfter = await count('.ig-dm-bubble');
  check('DM sends and receives a reply', bubblesAfter >= bubblesBefore + 2, `before=${bubblesBefore} after=${bubblesAfter}`);
  check('sent DM bubble is visible', (await text('.ig-dm-thread')).includes('okay going to sleep for real'));
  await shot('ig-dm');
  await tapTop('.ig-sheet-top button');
  await wait(300);
  await tapTop('.ig-sheet-top button');
  await wait(350);
  check('closing DMs returns to feed', !(await visible('.ig-dm-panel')));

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
  const creatorHandle = await text('.tt-creator-top strong');
  check('creator profile is for the current video’s creator', creatorHandle.startsWith('@') && creatorHandle.length > 2, creatorHandle);
  await c('.tt-creator-tabs button:nth-child(2)');
  await wait(250);
  check('“The feed’s file” tab explains why the profile surfaces', (await text('.tt-creator-about')).includes('WHAT THE FEED THINKS'));
  await shot('tt-creator-file');
  await c('.tt-creator-tabs button:nth-child(1)');
  await wait(250);
  const firstCreatorTile = page.locator('.tt-creator-grid .tt-profile-tile').first();
  const firstCreatorItem = await firstCreatorTile.getAttribute('data-item-id');
  await c(firstCreatorTile);
  await wait(800);
  const ttCenter2 = await stateOf('s.feeds.ttForYou.ids[s.feeds.ttForYou.index]');
  check('tapping a creator’s video opens that exact video', !(await visible('.tt-creator-page')) && ttCenter2 === firstCreatorItem, `clicked=${firstCreatorItem} center=${ttCenter2}`);

  // Following tab shows followed creators’ videos (claire was followed on IG)
  await page.locator('.tt-tabs button', { hasText: 'Following' }).click({ force: true });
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
  await c('.fb-like-btn');
  await wait(300);
  check('reaction picker opens', await visible('.fb-reaction-picker'));
  await page.locator('.fb-reaction-option').nth(1).click({ force: true });
  await wait(350);
  check('picking a reaction updates the button & counters', (await stateOf('s.counters.likes')) === reactionBefore + 1 && (await text('.fb-reaction-summary')).includes('You'));

  await c('.fb-header-icons button[aria-label="Search"]');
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
  await tapTop('.fb-post-modal .fb-overlay-top button');
  await wait(350);
  check('closing the post modal returns to Facebook', !(await visible('.fb-post-modal')));

  await page.locator('.fb-tabs button', { hasText: 'Reels' }).first().click({ force: true });
  await wait(800);
  check('Facebook Reels tab opens', await visible('.fb-reels-view'));
  await shot('fb-reels');
  await c('.fb-rail-btn[aria-label="More"]');
  await wait(350);
  await page.locator('.more-row', { hasText: 'Why am I seeing this?' }).first().click({ force: true });
  await wait(450);
  check('Facebook Reels algorithm sheet opens', (await visible('.why-sheet')) && (await text('.why-sheet')).includes('WHY THIS ONE SURFACED'));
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
  check('“Take a 10-second breath” opens the breathing pause', (await visible('.reality-breath')) && (await text('.reality-breath')).includes('Breathe in'));
  await shot('reality-breath');
  await c('.reality-btn-primary');
  await wait(450);
  check('finishing the breath closes the overlay and records it', !(await visible('.reality-layer')) && (await stateOf('s.breathsTaken')) === 1);
  await shot('home-after-check');
  check('side rail now reflects the lost hour', (await text('.side-rail')).includes('WHAT THIS IS DOING TO YOU') && (await text('.side-rail')).includes('Sleep left tonight'));

  await advanceToNextMilestone();
  check('second reality check appears', await visible('.reality-layer') && (await text('.reality-layer')).includes('2:02 AM'));
  await shot('reality-check-2');
  await c('.reality-btn-ghost');
  await wait(400);
  check('“Keep scrolling anyway” counts as yielding', (await stateOf('s.realityChecksYielded.length')) === 1);

  await advanceToNextMilestone();
  check('third reality check appears', await visible('.reality-layer') && (await text('.reality-layer')).includes('3:32 AM'));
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

  /* ── 7. Console errors ─────────────────────────────────────────────── */
  console.log('\n7. Runtime health');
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
