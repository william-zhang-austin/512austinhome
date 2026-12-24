#!/usr/bin/env node
// Checks a change to 512austinhome.com before it is pushed. Run: npm run verify
//   npm run verify                         changed pages are found by comparing with origin/main
//   npm run verify -- /builders/ /sell/    also open these pages in the browser
//   npm run verify -- --base <commit>      compare with another commit
//
// 1. Builds this folder and the live version (origin/main) side by side; lists the pages that differ.
// 2. Checks every built page. Only problems the change ADDED fail; old ones are counted.
// 3. Flags new sentences that touch a site rule, for a person to read.
// 4. Opens the changed pages in a real browser, desktop and phone, and takes screenshots.
// 5. Fills in every lead form. Nothing leaves this computer: outside requests are blocked,
//    /api/ is answered here, and the lead handler runs against a fake Follow Up Boss.
// Exits 1 on any failure. Report and screenshots: node_modules/.cache/verify/
import { execFileSync, spawn } from 'node:child_process';
import { constants, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(import.meta.dirname, '..');
process.chdir(ROOT);
const SITE = 'https://512austinhome.com';
const OUT = join(ROOT, 'node_modules/.cache/verify');
const SHOTS = join(OUT, 'shots');
const MAX_PAGES = 12;
const args = process.argv.slice(2);
const baseRef = args.includes('--base') ? args[args.indexOf('--base') + 1] : 'origin/main';
const extraPages = args.filter((a) => a.startsWith('/')).map((a) => (a.endsWith('/') ? a : `${a}/`));
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
const started = Date.now();

const fails = [];
const review = [];
const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
const fail = (where, msg) => fails.push(`${where}: ${msg}`);
const uniq = (a) => [...new Set(a)];

mkdirSync(OUT, { recursive: true });
rmSync(SHOTS, { recursive: true, force: true });
mkdirSync(SHOTS, { recursive: true });

// ── 1. Build both versions ───────────────────────────────────────────────────
function run(cmd, argv, cwd) {
	return new Promise((done) => {
		const p = spawn(cmd, argv, { cwd, env: { ...process.env, DIRECTORY_AS_OF: today, ASTRO_TELEMETRY_DISABLED: '1' } });
		let out = '';
		p.stdout.on('data', (d) => (out += d));
		p.stderr.on('data', (d) => (out += d));
		p.on('error', (e) => done({ code: 1, out: String(e) }));
		p.on('close', (code) => done({ code, out }));
	});
}
const git = (...a) => execFileSync('git', a, { maxBuffer: 1 << 30 });
const baseSha = git('rev-parse', '--verify', `${baseRef}^{commit}`).toString().trim();
const BASE = join(OUT, `base-${baseSha.slice(0, 10)}-${today}`);

// Both versions are built in temporary copies: dist/, git state and anything another session is
// editing stay untouched, and files saved halfway through a run cannot mix into it.
const temps = [];
process.on('exit', () => temps.forEach((d) => rmSync(d, { recursive: true, force: true })));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(1));
function tempCopy(fillIn) {
	const dir = realpathSync(mkdtempSync(join(tmpdir(), '512verify-')));
	temps.push(dir);
	fillIn(dir);
	mkdirSync(join(dir, 'node_modules'));
	for (const n of readdirSync('node_modules')) if (!['.astro', '.vite', '.cache'].includes(n)) symlinkSync(join(ROOT, 'node_modules', n), join(dir, 'node_modules', n));
	if (existsSync('node_modules/.astro/assets')) cpSync('node_modules/.astro/assets', join(dir, 'node_modules/.astro/assets'), { recursive: true, mode: constants.COPYFILE_FICLONE });
	return dir;
}
const build = (dir) => run(process.execPath, [join(ROOT, 'node_modules/astro/bin/astro.mjs'), 'build'], dir);

const WORK = tempCopy((dir) => {
	for (const f of git('ls-files', '-coz', '--exclude-standard').toString().split('\0')) if (f && existsSync(f)) cpSync(f, join(dir, f), { mode: constants.COPYFILE_FICLONE });
});
async function buildBase() {
	if (existsSync(join(BASE, 'index.html'))) return { code: 0, out: '' };
	const dir = tempCopy((d) => execFileSync('tar', ['-x', '-C', d], { input: git('archive', baseSha), maxBuffer: 1 << 30 }));
	const r = await build(dir);
	if (r.code === 0) {
		for (const old of readdirSync(OUT).filter((n) => n.startsWith('base-'))) rmSync(join(OUT, old), { recursive: true, force: true });
		cpSync(join(dir, 'dist'), `${BASE}.tmp`, { recursive: true });
		renameSync(`${BASE}.tmp`, BASE);
	}
	return r;
}

const [mine, base] = await Promise.all([build(WORK), buildBase()]);
if (mine.code !== 0) {
	console.error(`BUILD FAILED\n${mine.out.slice(-4000)}`);
	process.exit(1);
}
if (base.code !== 0) {
	console.error(`The comparison version (${baseRef}) did not build:\n${base.out.slice(-3000)}`);
	process.exit(1);
}
const buildSecs = Math.round((Date.now() - started) / 1000);

// ── Reading the built pages ──────────────────────────────────────────────────
const decode = (s = '') => s.replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const noCode = (h) => h.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ');
const oneLine = (h) => decode(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const blocks = (h) => noCode(h).replace(/<\/?(p|li|h[1-6]|td|th|tr|div|section|summary|details|dt|dd|label|button|option|figcaption|blockquote|br|title)\b[^>]*>/g, '\n').split('\n').map(oneLine).filter(Boolean);
const pick = (h, re) => (h.match(re) || [])[1];

function load(dir) {
	const pages = new Map();
	const files = new Set();
	(function walk(d) {
		for (const n of readdirSync(d)) {
			const p = join(d, n);
			if (statSync(p).isDirectory()) walk(p);
			else {
				files.add(`/${p.slice(dir.length + 1)}`);
				if (n.endsWith('.html')) pages.set(`/${p.slice(dir.length + 1)}`.replace(/index\.html$/, ''), readFileSync(p, 'utf8'));
			}
		}
	})(dir);
	const sitemap = [...files].filter((f) => /^\/sitemap-\d+\.xml$/.test(f)).map((f) => readFileSync(join(dir, f), 'utf8')).join('');
	return { dir, pages, files, sitemap };
}
const now = load(join(WORK, 'dist'));
const was = load(BASE);
// File hashes and the Google Maps key (only present locally) are not real differences.
const same = (h) => h.replace(/(\/_astro\/[^"'\s)]*?)\.[\w-]{8}(?=[._])/g, '$1').replace(/(\/_astro\/[^"'\s)]*?)_\w{4,8}(\.\w+)/g, '$1$2').replace(/AIza[\w-]{35}/g, '');
const css = (t) => [...t.files].filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(t.dir, f), 'utf8')).sort().join('\n');
const added = [...now.pages.keys()].filter((u) => !was.pages.has(u));
const removed = [...was.pages.keys()].filter((u) => !now.pages.has(u));
const edited = [...now.pages.keys()].filter((u) => was.pages.has(u) && same(now.pages.get(u)) !== same(was.pages.get(u)));
const cssChanged = css(now) !== css(was);
const changed = [...added, ...edited];

// ── 2. Every page: problems the change added ─────────────────────────────────
const redirects = JSON.parse(readFileSync(join(WORK, 'vercel.json'), 'utf8')).redirects.map((r) => r.source).filter((s) => s !== '/(.*)');
const redirected = (p) => redirects.some((s) => (/[:(*]/.test(s) ? p.startsWith(s.split(/[:(*]/)[0]) : s === p || s === p.replace(/\/$/, '')));

function problems(t) {
	const list = new Map();
	const ids = new Map([...t.pages].map(([u, h]) => [u, new Set([...h.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))]));
	for (const [url, html] of t.pages) {
		const add = (m) => list.set(`${url} :: ${m}`, { url, msg: m });
		const body = noCode(html);
		if (!oneLine(pick(html, /<title>([\s\S]*?)<\/title>/) || '')) add('no title');
		if (!pick(html, /<meta name="description" content="([^"]+)"/)) add('no meta description');
		const h1 = (body.match(/<h1\b/g) || []).length;
		if (h1 !== 1) add(`${h1} H1 headings (should be 1)`);
		const canonical = pick(html, /<link rel="canonical" href="([^"]*)"/);
		if (url !== '/404.html' && canonical !== SITE + url) add(`canonical is ${canonical}`);
		for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
			try { JSON.parse(m[1]); } catch { add('structured data (JSON-LD) does not parse'); }
		}
		const bad = oneLine(body).match(/\b(undefined|NaN|\[object Object\])|\$null\b/);
		if (bad) add(`prints "${bad[0]}"`);
		for (const m of body.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(m[0])) add(`image without alt text: ${pick(m[0], /src="([^"]*)"/)}`);
		const refs = [...html.matchAll(/<(a|link|img|script|source|iframe)\b[^>]*?\s(?:href|src)="([^"]+)"/g)].map((m) => m[2]);
		for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) refs.push(...m[1].split(',').map((s) => s.trim().split(/\s+/)[0]));
		for (const raw of uniq(refs)) {
			let u;
			try { u = new URL(decode(raw), SITE + url); } catch { add(`link that is not a valid address: ${raw}`); continue; }
			if (u.origin !== SITE || !/^https?:$/.test(u.protocol)) continue;
			const p = decodeURIComponent(u.pathname);
			if (p.startsWith('/api/')) continue;
			const isPage = t.pages.has(p) || t.pages.has(`${p}/`);
			if (!isPage && !t.files.has(p)) {
				add(redirected(p) ? `link goes through a redirect: ${p}` : `broken link: ${p}`);
				continue;
			}
			if (u.hash.length > 1 && isPage && !ids.get(t.pages.has(p) ? p : `${p}/`).has(decodeURIComponent(u.hash.slice(1)))) add(`link to a missing section: ${p}${u.hash}`);
		}
	}
	return list;
}
const before = problems(was);
const after = problems(now);
const fresh = [...after].filter(([k]) => !before.has(k)).map(([, v]) => v);
const byMsg = new Map();
for (const { url, msg } of fresh) byMsg.set(msg, [...(byMsg.get(msg) || []), url]);
for (const [msg, urls] of byMsg) fail(urls.length > 3 ? `${urls.slice(0, 3).join(', ')} and ${urls.length - 3} more` : urls.join(', '), msg);
const oldProblems = [...after].filter(([k]) => before.has(k)).map(([, v]) => v);

const noindex = (h) => /<meta name="robots" content="[^"]*noindex/.test(h);
for (const u of removed) if (!redirected(u)) fail(u, 'page is live today and gone in this version, with no redirect in vercel.json');
for (const u of edited) {
	if (noindex(now.pages.get(u)) && !noindex(was.pages.get(u))) fail(u, 'page would drop out of Google (now noindex)');
	else if (was.sitemap.includes(`<loc>${SITE}${u}</loc>`) && !now.sitemap.includes(`<loc>${SITE}${u}</loc>`)) fail(u, 'page dropped out of the sitemap');
	const t = (tree) => oneLine(pick(tree.pages.get(u), /<title>([\s\S]*?)<\/title>/) || '');
	if (t(now) !== t(was)) review.push(`${u}: title changed from "${t(was)}" to "${t(now)}"`);
}

// ── 3. New sentences that touch a site rule ──────────────────────────────────
const OWN_NUMBERS = /5127663188|7373588883|5125550123/;
const RULES = [
	['em dash (house style: none)', (s) => /—/.test(s)],
	['agent pay (never publish)', (s) => /\b(commissions?|BTSA|co-?op|(realtor|agent|broker) bonus)\b/i.test(s)],
	['interest rate without its APR', (s) => /\b\d\.\d{1,3}%/.test(s) && /\b(rate|fixed|interest|buydown|ARM)\b/i.test(s) && !/APR/.test(s)],
	['MLS-derived figure? (never publish)', (s) => /\b(MLS|days on market)\b/i.test(s) && /\d/.test(s)],
	['reads like contract or warranty advice', (s) => /\b(contracts?|addend(um|a)|clauses?|warrant(y|ies))\b/i.test(s)],
	["phone number that is not William's", (s) => (s.match(/\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g) || []).some((n) => !OWN_NUMBERS.test(n.replace(/\D/g, '')))],
	['Chinese text (this site is English)', (s) => /[\u4e00-\u9fff]/.test(s)],
];
const oldText = new Set([...was.pages.values()].flatMap(blocks));
const seen = new Map();
for (const u of changed) for (const s of blocks(now.pages.get(u))) if (!oldText.has(s)) seen.set(s, seen.get(s) || u);
for (const [s, u] of seen) for (const [name, hit] of RULES) if (hit(s)) review.push(`${u}: ${name}: "${s.length > 220 ? `${s.slice(0, 220)}...` : s}"`);

// ── The existing directory checker ───────────────────────────────────────────
const directory = run(process.execPath, ['scripts/check-directory-output.mjs'], WORK);

// ── 4. Browser ───────────────────────────────────────────────────────────────
const kind = (u) => (u.match(/^\/(builders\/in|new-construction\/communities|[^/]+)\/[^/]+/) || [, u])[1];
const find = (needle) => changed.find((u) => now.pages.get(u).includes(needle)) || [...now.pages.keys()].find((u) => now.pages.get(u).includes(needle));
const byKind = new Map();
for (const u of cssChanged ? [...changed, ...now.pages.keys()] : changed) byKind.set(kind(u), [...(byKind.get(kind(u)) || []), u]);
const queue = [];
for (let i = 0; queue.length < MAX_PAGES && [...byKind.values()].some((l) => l[i]); i++) for (const l of byKind.values()) if (l[i] && queue.length < MAX_PAGES) queue.push(l[i]);
for (const u of extraPages) if (!now.pages.has(u)) fail(u, 'you asked to open this page, but it was not built');
const opened = uniq([...extraPages.filter((u) => now.pages.has(u)), '/', ...queue]);

async function browserLib() {
	const roots = [join(ROOT, 'package.json')];
	try {
		const g = execFileSync('npm', ['root', '-g']).toString().trim();
		roots.push(join(g, '@playwright/cli/package.json'), join(g, 'playwright/package.json'));
	} catch {}
	for (const r of roots) {
		try { return (await import(pathToFileURL(createRequire(r).resolve('playwright-core')).href)).default; } catch {}
	}
	return null;
}

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf' };
function serve(dir) {
	return new Promise((done) => {
		const s = createServer((req, res) => {
			const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
			const f = join(dir, p.endsWith('/') ? `${p}index.html` : p);
			if (!f.startsWith(dir) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
			res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
			res.end(readFileSync(f));
		}).listen(0, '127.0.0.1', () => done(s));
	});
}

const SIZES = { desktop: { viewport: { width: 1440, height: 900 } }, phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } };
const why = (e) => [e.message.split('\n')[0], (e.message.match(/waiting for [^\n]+/) || [])[0]].filter(Boolean).join(' ').replace(/\x1b\[\d+m/g, '');
const payloads = [];
let formsTested = 0;

/** A page that cannot reach the internet. api(body) answers /api/ calls; events holds analytics calls. */
async function sandbox(browser, origin, size, api) {
	const ctx = await browser.newContext(SIZES[size]);
	const posts = [];
	await ctx.route('**/*', async (route) => {
		const r = route.request();
		const u = new URL(r.url());
		if (!/^https?:$/.test(u.protocol)) return route.continue();
		if (u.origin !== origin) return route.abort('blockedbyclient');
		if (!u.pathname.startsWith('/api/')) return route.continue();
		posts.push({ path: u.pathname, method: r.method(), body: r.postDataJSON() });
		await new Promise((ok) => setTimeout(ok, 150));
		return route.fulfill({ status: api ? api() : 200, contentType: 'application/json', body: '{"ok":true}' });
	});
	await ctx.addInitScript(() => {
		window.plausible = (n, o) => { const k = '__ev'; sessionStorage.setItem(k, JSON.stringify([...JSON.parse(sessionStorage.getItem(k) || '[]'), n])); };
	});
	const page = await ctx.newPage();
	page.setDefaultTimeout(8000);
	const events = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('__ev') || '[]'));
	return { ctx, page, posts, events };
}

/** Screen after screen, laid out left to right on sheets small enough to read. (One tall image breaks past 16,000px.) */
async function contactSheets(page, size, name) {
	const { width, height } = SIZES[size].viewport;
	const [cols, rows] = size === 'phone' ? [4, 2] : [2, 3];
	const w = Math.floor(1560 / cols);
	const h = Math.round((height * w) / width);
	const step = height - 80; // overlap, so the sticky header hides nothing
	const total = await page.evaluate(() => document.documentElement.scrollHeight);
	const tiles = [];
	for (let y = 0; y === 0 || y + 80 < total; y += step) {
		await page.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), y);
		tiles.push(await sharp(await page.screenshot({ type: 'jpeg', quality: 80, scale: 'css' })).resize(w, h).toBuffer());
	}
	for (let i = 0; i < tiles.length; i += cols * rows) {
		const part = tiles.slice(i, i + cols * rows);
		await sharp({ create: { width: cols * w, height: Math.ceil(part.length / cols) * h, channels: 3, background: '#888' } })
			.composite(part.map((input, n) => ({ input, left: (n % cols) * w, top: Math.floor(n / cols) * h })))
			.jpeg({ quality: 75 })
			.toFile(join(SHOTS, `${name}-${i / (cols * rows) + 1}.jpg`));
	}
}

async function look(browser, origin, url, size, shot) {
	const found = [];
	const { ctx, page } = await sandbox(browser, origin, size);
	page.on('pageerror', (e) => found.push(`script error: ${e.message.split('\n')[0]}`));
	page.on('console', (m) => { if (m.type() === 'error' && !/ERR_BLOCKED_BY_CLIENT|ERR_FAILED|Failed to load resource/.test(m.text())) found.push(`console error: ${m.text().slice(0, 200)}`); });
	page.on('response', (r) => { if (r.url().startsWith(origin) && r.status() >= 400) found.push(`file missing: ${new URL(r.url()).pathname}`); });
	try {
		await page.goto(origin + url, { waitUntil: 'load' });
		// Scroll through once so lazy images load and the slide-in can appear.
		await page.evaluate(async () => {
			for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); }
		});
		await page.waitForLoadState('networkidle').catch(() => {});
		found.push(...(await page.evaluate(() => {
			const out = [];
			const w = document.documentElement.clientWidth;
			if (document.documentElement.scrollWidth > w + 1) {
				const el = [...document.querySelectorAll('body *')].find((e) => {
					const r = e.getBoundingClientRect();
					if (r.right <= w + 1 || !r.width || getComputedStyle(e).position === 'fixed') return false;
					for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return false;
					return true;
				});
				out.push(`page scrolls sideways (${document.documentElement.scrollWidth}px wide on a ${w}px screen)${el ? `, caused by <${el.tagName.toLowerCase()}> "${(el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60)}"` : ''}`);
			}
			for (const i of document.images) if (i.currentSrc.startsWith(location.origin) && i.complete && !i.naturalWidth) out.push(`image does not show: ${new URL(i.currentSrc).pathname}`);
			const h1 = document.querySelector('h1');
			if (!h1 || !h1.getBoundingClientRect().height) out.push('no visible main heading');
			return out;
		})));
		if (shot) {
			await page.evaluate(() => document.getElementById('ic')?.classList.add('hidden'));
			await contactSheets(page, size, `${url.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home'}--${size}`);
		}
	} catch (e) {
		found.push(`page did not load: ${why(e)}`);
	}
	await ctx.close();
	return uniq(found);
}

/** Fill one lead form the ways people and bots do. p = id prefix (ii, ic, hs). */
async function leadForm(browser, origin, { name, url, p, size = 'desktop', open, next, event, expect }) {
	const where = `form "${name}" on ${url} (${size})`;
	let status = 200;
	const s = await sandbox(browser, origin, size, () => status);
	const { page, posts } = s;
	const check = (ok, msg) => { if (!ok) fail(where, msg); };
	const field = (f) => page.locator(`#${p}-${f}`);
	const fill = async (n, e, t) => { await field('name').fill(n); await field('email').fill(e); await field('phone').fill(t); };
	const submit = () => field('submit').click();
	const errorShown = () => field('error').waitFor({ state: 'visible', timeout: 3000 }).then(() => true, () => false);
	const start = async () => {
		await page.goto(`${origin}${url}?utm_source=verify&utm_campaign=verify-test`, { waitUntil: 'load' });
		if (open) await open(page);
		await field('name').waitFor({ state: 'visible' });
	};
	try {
		await start();
		check(!(await field('consent').isChecked()), 'the text-message consent box is already ticked');
		check(!(await field('website').evaluate((e) => { const r = e.getBoundingClientRect(); return r.right > 0 && r.width > 1; })), 'people can see the hidden bot-trap field');
		for (const [label, n, e, t] of [['empty form', '', '', ''], ['bad email', 'Test Verify', 'nope@', '5125550123'], ['9-digit phone', 'Test Verify', 'verify@example.com', '512555012']]) {
			await fill(n, e, t);
			await submit();
			check(await errorShown(), `${label}: no error message`);
			check(posts.length === 0, `${label}: was sent anyway`);
		}
		status = 500;
		await fill('Test Verify', 'verify@example.com', '(512) 555-0123');
		await submit();
		check(await errorShown(), 'server error: visitor sees no message');
		check(await field('submit').isEnabled(), 'server error: the button stays dead, so they cannot try again');
		check(posts.length === 1, `server error: sent ${posts.length} times`);

		status = 200;
		posts.length = 0;
		await field('submit').evaluate((b) => { b.click(); b.click(); });
		if (next) await page.waitForURL((u) => u.pathname === next);
		else await field('done').waitFor({ state: 'visible' });
		check(posts.length === 1, `double click sent the lead ${posts.length} times`);
		if (next) check((await page.locator('h1').count()) === 1, `the page after signup (${next}) looks broken`);
		const b = posts[0]?.body || {};
		check(b.phone === '5125550123' && b.email === 'verify@example.com' && b.name === 'Test Verify', 'name, email or phone did not arrive as typed');
		check(b.page === url, `lead says it came from ${b.page}`);
		check(b.utm_campaign === 'verify-test', 'campaign tag was lost');
		check(b.sms_consent === false, 'lead says they agreed to texts, but the box was not ticked');
		if (event) check((await s.events()).includes(event), `analytics goal "${event}" did not fire`);
		payloads.push({ where, body: b, expect });

		// A bot that fills the hidden field must not count as a signup.
		await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
		posts.length = 0;
		await start();
		await fill('Bot', 'bot@example.com', '5125550123');
		await field('website').evaluate((e) => { e.value = 'http://spam.example'; });
		await field('consent').check();
		await submit();
		if (next) await page.waitForURL((u) => u.pathname === next);
		else await field('done').waitFor({ state: 'visible' });
		check(posts[0]?.body.website, 'bot trap value was not sent, so the server cannot drop it');
		check(posts[0]?.body.sms_consent === true, 'consent box was ticked but not recorded');
		if (event) check(!(await s.events()).includes(event), 'a trapped bot counts as a signup in analytics');
		formsTested++;
	} catch (e) {
		fail(where, `could not finish: ${why(e)}`);
	}
	await s.ctx.close();
}

async function valuationForm(browser, origin, size) {
	const where = `form "home value" on /home-value/ (${size})`;
	const s = await sandbox(browser, origin, size);
	const { page } = s;
	try {
		await page.goto(`${origin}/home-value/?utm_source=verify&utm_campaign=verify-test`, { waitUntil: 'load' });
		await page.locator('#hv-step1 button[type=submit]').click();
		if (!(await page.locator('#hv-error').isVisible())) fail(where, 'empty address: no error message');
		await page.locator('#hv-address').fill('100 E Main St, Pflugerville, TX 78660');
		await page.locator('#hv-step1 button[type=submit]').click();
		await page.locator('#hv-step2').waitFor({ state: 'visible' });
		const src = await page.locator('#hv-tally iframe').getAttribute('data-tally-src');
		const q = new URL(src).searchParams;
		if (q.get('address') !== '100 E Main St, Pflugerville, TX 78660') fail(where, 'the address does not reach step 2');
		if (q.get('utm_campaign') !== 'verify-test') fail(where, 'campaign tag was lost on the way to step 2');
		if (!(await s.events()).includes('Valuation Started')) fail(where, 'analytics goal "Valuation Started" did not fire');
		await page.locator('#hv-change').click();
		if (!(await page.locator('#hv-address').isVisible())) fail(where, '"Change" does not bring the address box back');
		formsTested++;
	} catch (e) {
		fail(where, `could not finish: ${why(e)}`);
	}
	await s.ctx.close();
}

/** Run up to n jobs at a time. */
async function pool(jobs, n) {
	const left = [...jobs];
	await Promise.all(Array.from({ length: n }, async () => { while (left.length) await left.shift()(); }));
}

const pw = await browserLib();
if (!pw) fail('browser', 'Playwright was not found, so no page or form was opened. Install it: npm i -g @playwright/cli');
else {
	const [server, baseServer] = await Promise.all([serve(now.dir), serve(was.dir)]);
	const origin = `http://127.0.0.1:${server.address().port}`;
	const baseOrigin = `http://127.0.0.1:${baseServer.address().port}`;
	const browser = await pw.chromium.launch().catch(() => pw.chromium.launch({ channel: 'chrome' }));
	const openSlideIn = (phone) => async (page) => {
		await page.evaluate(async () => {
			const box = document.getElementById('ic');
			for (let y = 0; y < document.body.scrollHeight && box.classList.contains('hidden'); y += 250) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
		});
		await page.locator('#ic').waitFor({ state: 'visible' });
		if (phone) await page.locator('#ic-bar').click();
	};
	const inline = { p: 'ii', next: '/builder-incentives/', event: 'Incentives Signup' };
	const slide = { name: 'incentives slide-in', p: 'ic', next: '/builder-incentives/', event: 'Incentives Signup', expect: ['Incentives List'] };
	const first = (re) => [...changed, ...now.pages.keys()].find((u) => re.test(u));
	const cityUrl = first(/^\/builders\/in\/[^/]+\/$/);
	const reviewUrl = first(/^\/builders\/(?!in\/)[^/]+\/$/);
	const guideUrl = find('data-form="negotiation-guide"');
	const forms = [
		cityUrl && { ...inline, name: 'city homes list', url: cityUrl, size: 'phone', expect: ['Incentives List', `Builder Directory: ${cityUrl.split('/')[3]}`] },
		reviewUrl && { ...inline, name: 'builder incentives', url: reviewUrl, expect: ['Incentives List', `builders: ${reviewUrl.split('/')[2]}`] },
		guideUrl && { p: 'ii', name: 'negotiation guide', url: guideUrl, next: '/negotiation-guide/', event: 'Negotiation Guide Signup', expect: ['Negotiation Guide'] },
		reviewUrl && { ...slide, url: reviewUrl, open: openSlideIn(false) },
		reviewUrl && { ...slide, url: reviewUrl, size: 'phone', open: openSlideIn(true) },
		{ p: 'hs', name: 'home search', url: '/home-search/', size: 'phone', expect: ['Home Search Form'] },
	];
	for (const [n, f] of [['city homes list', cityUrl], ['builder incentives', reviewUrl], ['negotiation guide', guideUrl]]) if (!f) fail(`form "${n}"`, 'not found on any page');
	const pageJobs = opened.flatMap((url) => Object.keys(SIZES).map((size) => async () => {
		const found = await look(browser, origin, url, size, true);
		if (!found.length) return;
		// Seen on the live version too? Then it is not this change.
		const old = was.pages.has(url) ? await look(browser, baseOrigin, url, size, false) : [];
		for (const f of found) old.includes(f) ? oldProblems.push({ url, msg: `${size}: ${f}` }) : fail(`${url} (${size})`, f);
	}));
	await pool([...forms.filter(Boolean).map((f) => () => leadForm(browser, origin, f)), () => valuationForm(browser, origin, 'desktop'), () => valuationForm(browser, origin, 'phone'), ...pageJobs], 5);
	await browser.close();
	server.close();
	baseServer.close();
}

// ── 5. The lead handler, with what the browser sent and a fake Follow Up Boss ──
{
	const realFetch = globalThis.fetch;
	const saved = process.env.FUB_API_KEY;
	const realError = console.error;
	let sent = [];
	let fub = 200;
	process.env.FUB_API_KEY = 'verify-fake-key';
	globalThis.fetch = async (u, o) => { sent.push({ url: String(u), body: JSON.parse(o.body) }); return new Response('{}', { status: fub }); };
	console.error = () => {};
	try {
		const { default: handler } = await import(pathToFileURL(join(WORK, 'api/lead-fub.js')).href);
		const call = async (body, { method = 'POST', origin = SITE } = {}) => {
			sent = [];
			const res = { code: 200, status(c) { this.code = c; return this; }, json(j) { this.body = j; return this; } };
			await handler({ method, headers: { origin }, body }, res);
			return res.code;
		};
		const good = { name: 'Test Verify', email: 'verify@example.com', phone: '5125550123', page: '/' };
		for (const { where, body, expect } of payloads) {
			const code = await call(body);
			const tags = sent[0]?.body.person.tags || [];
			if (code !== 200 || sent.length !== 1) fail(where, `the lead handler answered ${code} and made ${sent.length} Follow Up Boss calls (should be 200 and 1)`);
			for (const t of [...expect, 'No SMS Consent']) if (sent.length && !tags.includes(t)) fail(where, `lead is missing the tag "${t}" (got: ${tags.join(', ')})`);
		}
		const cases = [
			['a filled bot trap', { ...good, website: 'x' }, {}, 200, 0],
			['a bad email', { ...good, email: 'nope' }, {}, 400, 0],
			['a short phone number', { ...good, phone: '512555' }, {}, 400, 0],
			['a request from another website', good, { origin: 'https://evil.example' }, 403, 0],
			['a GET request', good, { method: 'GET' }, 405, 0],
		];
		for (const [label, body, opt, want, calls] of cases) {
			const code = await call(body, opt);
			if (code !== want || sent.length !== calls) fail('api/lead-fub', `${label}: answered ${code} with ${sent.length} Follow Up Boss calls (should be ${want} and ${calls})`);
		}
		fub = 500;
		const code = await call(good);
		if (code < 500) fail('api/lead-fub', `Follow Up Boss is down: answered ${code}, so the visitor is told it worked and the lead is lost`);
	} catch (e) {
		fail('api/lead-fub', `could not run: ${e.message}`);
	} finally {
		globalThis.fetch = realFetch;
		console.error = realError;
		if (saved === undefined) delete process.env.FUB_API_KEY;
		else process.env.FUB_API_KEY = saved;
	}
}

const dir = await directory;
if (dir.code !== 0) fail('builder directory', (dir.out.split(/FAILED[^\n]*\n/)[1] || dir.out.slice(-1500)).trim().replace(/\n\s*/g, '\n    '));

// ── Report ───────────────────────────────────────────────────────────────────
const cap = (a, n = 15) => [...a.slice(0, n), ...(a.length > n ? [`... and ${a.length - n} more`] : [])];
say(`Compared with ${baseRef} (${baseSha.slice(0, 7)}): ${added.length} new, ${edited.length} edited, ${removed.length} removed of ${now.pages.size} pages${cssChanged ? '; styles changed (affects every page)' : ''}`);
for (const u of cap(changed)) say(`  ${was.pages.has(u) ? 'edited' : 'new   '} ${u}`);
say(`Opened in a browser, desktop + phone: ${pw ? opened.join(' ') : 'none'}`);
if (changed.some((u) => !opened.includes(u))) say(`  NOT opened: ${changed.filter((u) => !opened.includes(u)).length} changed page(s); add paths to open more`);
say(`Lead forms completed: ${formsTested} of 8 (no real leads; outside requests blocked)`);
say(`Problems already live, not from this change: ${oldProblems.length} (listed in old-problems.txt)`);
if (review.length) { say(`\nREAD THESE (${review.length}), the script cannot judge them:`); for (const r of cap(review, 40)) say(`  - ${r}`); }
say(fails.length ? `\nFAILED (${fails.length}):` : '\nPASSED');
for (const f of cap(fails, 40)) say(`  - ${f}`);
say(`\nScreenshots: ${SHOTS}\n${Math.round((Date.now() - started) / 1000)}s (builds ${buildSecs}s)`);
writeFileSync(join(OUT, 'report.txt'), [...lines, '', 'ALL FAILURES', ...fails, '', 'ALL TO READ', ...review, '', 'ALL CHANGED PAGES', ...changed].join('\n'));
writeFileSync(join(OUT, 'old-problems.txt'), oldProblems.map((p) => `${p.url}: ${p.msg}`).join('\n'));
process.exit(fails.length ? 1 : 0);
