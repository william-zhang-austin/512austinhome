#!/usr/bin/env node
// Checks the BUILT builder directory (dist/) against the data and the rules.
// Run after a build:   npm run check:directory   (builds first), or
//                      node scripts/check-directory-output.mjs
// What it expects comes from the data itself (loaded through Vite), not from numbers
// typed here: which city pages exist, which are indexable today, which reviews exist.
// Exits 1 on any failure, so it can gate a deploy.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';

const DIST = 'dist';
const SITE = 'https://512austinhome.com';
const fails = [];
const notes = [];
const fail = (page, msg) => fails.push(`${page}: ${msg}`);

if (!existsSync(DIST)) {
	console.error('dist/ not found. Run `npm run build` first.');
	process.exit(1);
}

// ── Expectations, from the data ──────────────────────────────────────────────
const vite = await createServer({ root: process.cwd(), server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', configFile: false });
const lib = await vite.ssrLoadModule('/src/lib/builder-directory.ts');
const { RELATIONSHIPS } = await vite.ssrLoadModule('/src/data/builder-directory/index.ts');
const { BUILDERS } = await vite.ssrLoadModule('/src/data/builders.ts');
const asOf = lib.buildAsOf();
const expectedCities = lib.builtDirectoryCities().map((c) => ({ slug: c.citySlug, name: c.cityName, indexable: lib.isCityIndexable(c.citySlug, asOf), rows: lib.rowsForCity(c.citySlug, asOf) }));
const expectedReviews = BUILDERS.map((b) => b.slug);
const validation = lib.validateDirectory(asOf);
const evidenceHosts = [...new Set(RELATIONSHIPS.flatMap((r) => [r.evidence.source, ...(r.plans ?? []).map((p) => p.source).filter(Boolean)]).map((u) => new URL(u).hostname.replace(/^www\./, '')))];
const evidenceUrls = [...new Set(RELATIONSHIPS.flatMap((r) => [r.evidence.source, ...(r.plans ?? []).map((p) => p.source).filter(Boolean)]))];
await vite.close();
for (const e of validation.errors) fail('data', e);

// ── Helpers ──────────────────────────────────────────────────────────────────
function walk(dir) {
	return readdirSync(dir).flatMap((name) => {
		const p = join(dir, name);
		return statSync(p).isDirectory() ? walk(p) : p.endsWith('index.html') ? [p] : [];
	});
}
const read = (p) => readFileSync(p, 'utf8');
const urlOf = (file) => '/' + file.slice(DIST.length + 1).replace(/index\.html$/, '');
const fileOf = (url) => join(DIST, url, 'index.html');
const pick = (html, re) => (html.match(re) || [])[1];
const decode = (s = '') => s.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const text = (html) => decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const mainOf = (html) => pick(html, /<main[^>]*>([\s\S]*?)<\/main>/) || html;
const WILLIAM = /\(?512\)?[\s.-]?766[\s.-]?3188|william@512austinhome\.com/gi;
const PHONE = /(\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g;
const EMAIL = /[\w.+-]+@[\w-]+\.[a-z]{2,}/gi;

function jsonLd(html, url) {
	let graph = [];
	for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
		try {
			const j = JSON.parse(m[1]);
			graph = graph.concat(j['@graph'] || [j]);
		} catch (e) {
			fail(url, `JSON-LD does not parse: ${e.message}`);
		}
	}
	return graph;
}

/** No builder contact detail, link or research URL may appear in a directory block. */
function compliance(url, blockHtml, label) {
	const visible = text(blockHtml).replace(WILLIAM, '');
	const phones = visible.match(PHONE) || [];
	if (phones.length) fail(url, `${label}: phone number that is not William's (${[...new Set(phones)].join(', ')})`);
	const emails = visible.match(EMAIL) || [];
	if (emails.length) fail(url, `${label}: email that is not William's (${[...new Set(emails)].join(', ')})`);
	for (const m of blockHtml.matchAll(/href="(tel:|mailto:)([^"?]*)/g)) {
		const who = decodeURIComponent(m[2]);
		if (!/5127663188|\+?15127663188|william@512austinhome\.com/.test(who.replace(/[^\dA-Za-z@.+]/g, ''))) fail(url, `${label}: ${m[1]} link that is not William's (${who})`);
	}
	for (const host of evidenceHosts) if (blockHtml.includes(host)) fail(url, `${label}: a builder's web address (${host}) reached the page`);
	for (const u of evidenceUrls) if (blockHtml.includes(u)) fail(url, `${label}: a research URL reached the page`);
	const outbound = [...blockHtml.matchAll(/<a[^>]+href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]).filter((h) => !h.startsWith(SITE) && !/tidycal\.com|tally\.so|lifeinaustintx\.com|youtube\.com|share\.google/.test(h));
	if (outbound.length) fail(url, `${label}: outbound link (${[...new Set(outbound)].join(', ')})`);
}

const all = walk(DIST);
const built = new Set(all.map(urlOf));
const sitemap = readdirSync(DIST).filter((f) => /^sitemap-\d+\.xml$/.test(f)).map((f) => read(join(DIST, f))).join('');
const titles = new Map();
for (const f of all) {
	const t = decode(pick(read(f), /<title>([\s\S]*?)<\/title>/) || '');
	if (t) titles.set(t, [...(titles.get(t) || []), urlOf(f)]);
}

// ── Pages that must exist, and only those ────────────────────────────────────
const cityPagesBuilt = [...built].filter((u) => /^\/builders\/in\/[^/]+\/$/.test(u));
const reviewsBuilt = [...built].filter((u) => /^\/builders\/(?!in\/)[^/]+\/$/.test(u));
if (!built.has('/builders/')) fail('/builders/', 'hub page missing');
if (built.has('/builders/in/')) fail('/builders/in/', 'an index page was generated; there should be none');
for (const c of expectedCities) if (!built.has(`/builders/in/${c.slug}/`)) fail(`/builders/in/${c.slug}/`, 'city page is in the data but was not built');
for (const u of cityPagesBuilt) if (!expectedCities.some((c) => `/builders/in/${c.slug}/` === u)) fail(u, 'city page was built but is not in the data');
for (const slug of expectedReviews) if (!built.has(`/builders/${slug}/`)) fail(`/builders/${slug}/`, 'builder review missing');
for (const u of reviewsBuilt) if (!expectedReviews.some((s) => `/builders/${s}/` === u)) fail(u, 'unexpected page under /builders/');
if (!expectedCities.some((c) => c.indexable)) fail('/builders/', 'no directory city is indexable today');

// ── Shared page checks ───────────────────────────────────────────────────────
function pageBasics(url, html) {
	const title = decode(pick(html, /<title>([\s\S]*?)<\/title>/) || '');
	const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => text(m[1]));
	const desc = decode(pick(html, /<meta name="description" content="([^"]*)"/) || '');
	const canonical = pick(html, /<link rel="canonical" href="([^"]*)"/);
	if (h1s.length !== 1) fail(url, `expected one H1, found ${h1s.length}`);
	if (h1s[0] !== title) fail(url, `title "${title}" does not equal H1 "${h1s[0]}"`);
	if (title.length > 60) fail(url, `title is ${title.length} characters (max 60)`);
	if ((titles.get(title) || []).length > 1) fail(url, `title is shared with ${titles.get(title).filter((u) => u !== url).join(', ')}`);
	if (!desc) fail(url, 'no meta description');
	if (desc.length > 150) fail(url, `meta description is ${desc.length} characters (max 150)`);
	if (canonical !== `${SITE}${url}`) fail(url, `canonical is ${canonical}`);
	const main = mainOf(html);
	const mainText = text(main);
	if (/\p{Extended_Pictographic}/u.test(mainText.replace(/[▾▸▴►©®™↑↓→←]/g, ''))) fail(url, 'contains an emoji');
	if (/\b(null|undefined|NaN)\b/.test(mainText)) fail(url, 'prints a missing value ("null", "undefined" or "NaN")');
	for (const h of new Set([...html.matchAll(/<a[^>]+href="(\/[^"#?]*)/g)].map((m) => m[1]).filter((h) => !/\.(xml|txt|jpg|png|svg|pdf|ico|webp)$/.test(h)))) {
		if (!built.has(h.endsWith('/') ? h : `${h}/`)) fail(url, `broken internal link ${h}`);
	}
	for (const m of html.matchAll(/<a[^>]+href="#([^"]+)"/g)) if (!new RegExp(`id="${m[1]}"`).test(html)) fail(url, `link to #${m[1]} has no target on the page`);
	return { title, desc, main, mainText };
}

function faqCheck(url, html, graph, mainText) {
	const faq = graph.find((n) => n['@type'] === 'FAQPage' && String(n['@id'] || '').includes('/builders/in/'));
	const visible = (html.match(/<details class="bg-surface rounded-xl border border-border p-6 group"/g) || []).length;
	if (faq && faq.mainEntity.length !== visible) fail(url, `FAQ schema has ${faq.mainEntity.length} questions, the page shows ${visible}`);
	if (!faq && visible) fail(url, `page shows ${visible} FAQs with no FAQ schema`);
	for (const q of faq?.mainEntity || []) if (!mainText.includes(q.name)) fail(url, `FAQ in schema is not visible: "${q.name}"`);
	return faq;
}

// ── Hub ──────────────────────────────────────────────────────────────────────
if (built.has('/builders/')) {
	const url = '/builders/';
	const html = read(fileOf(url));
	const { title, desc, main, mainText } = pageBasics(url, html);
	const graph = jsonLd(html, url);
	if (/<meta name="robots" content="noindex/.test(html)) fail(url, 'hub is noindex');
	if (!sitemap.includes(`${SITE}${url}`)) fail(url, 'hub is missing from the sitemap');
	const builderList = graph.find((n) => n['@type'] === 'ItemList' && String(n['@id']).endsWith('/builders/#builders'));
	const cityList = graph.find((n) => n['@type'] === 'ItemList' && String(n['@id']).endsWith('/builders/#cities'));
	const reviewLinks = new Set([...main.matchAll(/href="\/builders\/((?!in\/)[^/"]+)\/"/g)].map((m) => m[1]));
	if (!builderList) fail(url, 'no builder ItemList');
	else if (builderList.numberOfItems !== expectedReviews.length || builderList.itemListElement.length !== expectedReviews.length) fail(url, `builder ItemList has ${builderList.numberOfItems}, the data has ${expectedReviews.length} reviews`);
	for (const slug of expectedReviews) if (!reviewLinks.has(slug)) fail(url, `no link to the ${slug} review`);
	const live = expectedCities.filter((c) => c.indexable);
	for (const c of expectedCities) {
		const linked = main.includes(`href="/builders/in/${c.slug}/"`);
		if (c.indexable && !linked) fail(url, `no link to the live city page ${c.slug}`);
		if (!c.indexable && linked) fail(url, `links to ${c.slug}, which is gated today`);
	}
	if (live.length && (!cityList || cityList.numberOfItems !== live.length)) fail(url, `city ItemList has ${cityList?.numberOfItems ?? 0}, expected ${live.length}`);
	if (!live.length && cityList) fail(url, 'city ItemList present with no live city');
	compliance(url, main, 'hub');
	notes.push(`${url}: ${expectedReviews.length} reviews, ${live.length} live city page(s), title ${title.length} chars, description ${desc.length} chars`);
}

// ── City pages ───────────────────────────────────────────────────────────────
for (const c of expectedCities) {
	const url = `/builders/in/${c.slug}/`;
	if (!built.has(url)) continue;
	const html = read(fileOf(url));
	const { title, desc, main, mainText } = pageBasics(url, html);
	const graph = jsonLd(html, url);
	const noindex = /<meta name="robots" content="noindex/.test(html);
	const inSitemap = sitemap.includes(`${SITE}${url}`);
	if (c.indexable && noindex) fail(url, 'passes the gate but is marked noindex');
	if (!c.indexable && !noindex) fail(url, 'fails the gate but is indexable');
	if (c.indexable && !inSitemap) fail(url, 'indexable but missing from the sitemap');
	if (!c.indexable && inSitemap) fail(url, 'gated but still in the sitemap');
	if (title !== `Home Builders in ${c.name}, TX`) fail(url, `unexpected title "${title}"`);

	const rows = [...html.matchAll(/<tr[^>]+data-rel="([^"]+)"/g)].map((m) => m[1]);
	const expectedRows = c.rows.map((r) => r.id);
	if (rows.length !== expectedRows.length || expectedRows.some((id) => !rows.includes(id))) fail(url, `table shows ${rows.length} rows, the data has ${expectedRows.length} current rows`);
	const rowBuilders = new Set(c.rows.map((r) => r.builderSlug));
	const list = graph.find((n) => n['@type'] === 'ItemList' && String(n['@id']).endsWith('#builders'));
	if (expectedRows.length && !list) fail(url, 'no builder ItemList');
	if (!expectedRows.length && list) fail(url, 'builder ItemList present with no rows');
	if (list && list.numberOfItems !== rowBuilders.size) fail(url, `ItemList says ${list.numberOfItems} builders, the data has ${rowBuilders.size}`);
	const faq = faqCheck(url, html, graph, mainText);
	for (const banned of ['AggregateRating', 'Product', 'RealEstateListing', 'LocalBusiness']) {
		if (JSON.stringify(graph.filter((n) => String(n['@id'] || '').includes('/builders/in/'))).includes(`"${banned}"`)) fail(url, `directory schema uses ${banned}`);
	}
	if (/[—–]/.test(mainText)) fail(url, 'contains an em or en dash');
	compliance(url, main, 'city page');
	if (!html.includes('id="how-checked"')) fail(url, 'no verification block');

	if (!c.indexable) {
		notes.push(`${url}: NOT indexable today (noindex, out of the sitemap), ${rows.length} row(s)`);
		continue;
	}
	const answer = text(pick(html, /The short answer<\/p>\s*<p[^>]*>([\s\S]*?)<\/p>/) || '');
	const words = answer ? answer.split(/\s+/).length : 0;
	if (words < 40 || words > 90) fail(url, `short answer is ${words} words (40 to 90)`);
	if (!faq || faq.mainEntity.length < 4) fail(url, 'fewer than 4 FAQs');
	if (!/Checked [A-Z][a-z]{2} \d{1,2}, \d{4}/.test(mainText)) fail(url, 'rows carry no "Checked" date');
	if (!html.includes('id="comparison"')) fail(url, 'no matched-plan comparison');
	notes.push(`${url}: ${rowBuilders.size} builders, ${rows.length} rows, ${faq?.mainEntity.length ?? 0} FAQs, answer ${words} words, title ${title.length} chars, description ${desc.length} chars`);
}

// ── Directory blocks on other pages ──────────────────────────────────────────
let reviewBlocks = 0;
for (const slug of expectedReviews) {
	const url = `/builders/${slug}/`;
	if (!built.has(url)) continue;
	const html = read(fileOf(url));
	const t = decode(pick(html, /<title>([\s\S]*?)<\/title>/) || '');
	if ((titles.get(t) || []).length > 1) fail(url, 'duplicate title');
	const block = pick(html, /(<section[^>]*id="where-selling"[\s\S]*?<\/section>)/);
	if (!block) continue;
	reviewBlocks++;
	compliance(url, block, 'where-selling block');
	if (/\b(null|undefined)\b/.test(text(block))) fail(url, 'where-selling block prints a missing value');
}
let communityBlocks = 0;
for (const f of all.filter((x) => urlOf(x).startsWith('/new-construction/communities/'))) {
	const html = read(f);
	// A buyer should reach William before a sales office: no sales-office address on any guide.
	if (/<dt[^>]*>\s*Sales Office\s*<\/dt>/i.test(html)) fail(urlOf(f), 'prints a "Sales Office" address block');
	if (html.includes('"streetAddress"') && jsonLd(html, urlOf(f)).some((n) => n['@type'] === 'Residence' && n.address?.streetAddress)) fail(urlOf(f), 'community schema carries a street address');
	const block = pick(html, /(<div[^>]*id="builder-prices"[\s\S]*?<\/div>)/);
	if (!block) continue;
	communityBlocks++;
	compliance(urlOf(f), block, 'builder-prices block');
}
notes.push(`directory blocks checked on ${reviewBlocks} builder review(s) and ${communityBlocks} community guide(s)`);
for (const w of validation.warnings) notes.push(`note: ${w}`);

console.log(notes.map((n) => `  ${n}`).join('\n'));
if (fails.length) {
	console.error(`\nFAILED (${fails.length}):\n${fails.map((f) => `  - ${f}`).join('\n')}`);
	process.exit(1);
}
console.log(`\nBuilder directory output OK (as of ${asOf}): hub + ${expectedCities.filter((c) => c.indexable).length} live city page(s) + ${expectedReviews.length} builder reviews.`);
