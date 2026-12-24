// Builder directory: data access, freshness and the publish gate.
//
// Pages never read the relationship files directly. They ask this module, which
// drops anything stale and decides whether a city has enough verified rows to be
// indexed. The daily rebuild (see vercel.json cron) re-runs these checks, so a row
// nobody has re-read falls off the page on its own.

import { BUILDERS } from '../data/builders';
import { COMMUNITIES, priceRangeLabel, type Community } from '../data/communities';
import { CITIES } from '../data/cities';
import { CURRENT_OFFERS } from '../data/current-offers';
import { identity } from '../data/builder-directory/identities';
import { DIRECTORY_CITIES, RELATIONSHIPS } from '../data/builder-directory';
import type { BuilderCommunity, CityContext, ComparisonResult, DirectoryCity, ISODate, PlanExample } from '../data/builder-directory/types';

// ── Freshness ────────────────────────────────────────────────────────────────
// Re-read every builder page about once a month, with the offers refresh.
// A row is shown for fewer than EXPIRE_DAYS days after it was read: on day 45 it is
// gone. Closeouts move faster, so "final opportunities" rows expire sooner.
export const RECHECK_DAYS = 30;
export const EXPIRE_DAYS = 45;
export const RECHECK_DAYS_FINAL = 14;
export const EXPIRE_DAYS_FINAL = 30;

/** Today's calendar date in Austin, as YYYY-MM-DD. */
export function austinToday(now = new Date()): ISODate {
	return now.toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
}

/** A real calendar date in YYYY-MM-DD form (rejects 2026-11-31). */
export function isRealDate(iso: string) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
	const d = new Date(`${iso}T12:00:00Z`);
	return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

/**
 * The one "today" for a whole build. astro.config.mjs sets DIRECTORY_AS_OF when it
 * loads, so the sitemap filter and every page agree even if the build crosses midnight.
 */
export function buildAsOf(): ISODate {
	const env = typeof process !== 'undefined' ? process.env.DIRECTORY_AS_OF : undefined;
	return env && isRealDate(env) ? env : austinToday();
}

export function daysBetween(fromIso: ISODate, toIso: ISODate) {
	return Math.round((Date.parse(`${toIso}T12:00:00Z`) - Date.parse(`${fromIso}T12:00:00Z`)) / 86_400_000);
}

export function expiresAfterDays(rel: BuilderCommunity) {
	return rel.status === 'final-opportunities' ? EXPIRE_DAYS_FINAL : EXPIRE_DAYS;
}

export function recheckAfterDays(rel: BuilderCommunity) {
	return rel.status === 'final-opportunities' ? RECHECK_DAYS_FINAL : RECHECK_DAYS;
}

/** A row is active when the builder shows it selling and the page was read recently enough. */
export function isActive(rel: BuilderCommunity, asOf: ISODate = buildAsOf()) {
	if (rel.status !== 'selling' && rel.status !== 'final-opportunities') return false;
	if (rel.evidence.sourceKind !== 'builder-page') return false;
	if (!isRealDate(rel.evidence.verifiedOn)) return false;
	const age = daysBetween(rel.evidence.verifiedOn, asOf);
	return age >= 0 && age < expiresAfterDays(rel);
}

// ── Formatting ───────────────────────────────────────────────────────────────
export function longDate(iso: ISODate) {
	return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

export function shortDate(iso: ISODate) {
	return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/** One date when every row was read the same day, otherwise "December 24 to December 30, 2026". */
export function dateRangeLabel(dates: ISODate[]) {
	const sorted = [...new Set(dates)].sort();
	if (!sorted.length) return '';
	const first = sorted[0];
	const last = sorted[sorted.length - 1];
	if (first === last) return longDate(first);
	const sameYear = first.slice(0, 4) === last.slice(0, 4);
	return `${sameYear ? longDate(first).replace(/, \d{4}$/, '') : longDate(first)} to ${longDate(last)}`;
}

export function money(n: number) {
	return `$${Math.round(n).toLocaleString('en-US')}`;
}

export function list(items: string[]) {
	if (items.length <= 1) return items.join('');
	if (items.length === 2) return `${items[0]} and ${items[1]}`;
	return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

export function lowerFirst(text: string) {
	return text.charAt(0).toLowerCase() + text.slice(1);
}

export const NOT_PUBLISHED = 'not published by the builder';

export const STATUS_LABEL: Record<BuilderCommunity['status'], string> = {
	selling: 'Selling',
	'final-opportunities': 'Final opportunities',
	'coming-soon': 'Coming soon',
	'sold-out': 'Sold out',
	unclear: 'Unclear',
};

export function builderName(slug: string) {
	return identity(slug).name;
}

export function reviewHref(slug: string) {
	const id = identity(slug);
	return id.reviewSlug ? `/builders/${id.reviewSlug}/` : null;
}

export function communityHref(rel: BuilderCommunity) {
	return rel.communitySlug && COMMUNITIES.some((c) => c.slug === rel.communitySlug) ? `/new-construction/communities/${rel.communitySlug}/` : null;
}

/** Community plus collection, as one label: "Travisso, Siena Collection". */
export function placeLabel(rel: BuilderCommunity) {
	return rel.collection ? `${rel.communityName}, ${rel.collection}` : rel.communityName;
}

/** The published price inside a sentence ("starting at $824,900"), or the plain fallback. */
export function priceInSentence(rel: BuilderCommunity) {
	return rel.startingPrice.published ? lowerFirst(rel.startingPrice.published) : 'a starting price it does not publish';
}

export function citySlugOf(cityName: string) {
	return cityName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// ── Queries ──────────────────────────────────────────────────────────────────
export function activeRelationships(asOf: ISODate = buildAsOf()) {
	return RELATIONSHIPS.filter((r) => isActive(r, asOf));
}

export function rowsForCity(citySlug: string, asOf: ISODate = buildAsOf()) {
	return activeRelationships(asOf)
		.filter((r) => r.citySlug === citySlug)
		.sort((a, b) => builderName(a.builderSlug).localeCompare(builderName(b.builderSlug)) || placeLabel(a).localeCompare(placeLabel(b)));
}

export function rowsForBuilder(builderSlug: string, asOf: ISODate = buildAsOf()) {
	return activeRelationships(asOf)
		.filter((r) => r.builderSlug === builderSlug)
		.sort((a, b) => a.citySlug.localeCompare(b.citySlug) || placeLabel(a).localeCompare(placeLabel(b)));
}

export function rowsForCommunity(communitySlug: string, asOf: ISODate = buildAsOf()) {
	return activeRelationships(asOf).filter((r) => r.communitySlug === communitySlug);
}

export function distinct<T>(items: T[]) {
	return [...new Set(items)];
}

export function directoryCity(citySlug: string) {
	return DIRECTORY_CITIES.find((c) => c.citySlug === citySlug);
}

/** Rows that carry a sortable price (exact or the bottom of a band), cheapest first. */
function byPrice(rows: BuilderCommunity[]) {
	return rows.filter((r) => typeof r.startingPrice.amount === 'number' && r.startingPrice.published).sort((a, b) => a.startingPrice.amount! - b.startingPrice.amount!);
}

/**
 * The matched-plan comparison for a city, or null. It is strict on purpose: every
 * configured row must be current and carry the plan with an exact price, the rows
 * must be one builder's, the plan must be printed with the same size, beds and baths
 * everywhere, and at least one row must sit in this city. Anything less and the page
 * shows no comparison (and fails its gate) instead of a comparison that no longer holds.
 */
export function comparisonFor(city: DirectoryCity, asOf: ISODate = buildAsOf()): ComparisonResult | null {
	const spec = city.comparison;
	if (!spec || spec.relationshipIds.length < 2) return null;
	const active = activeRelationships(asOf);
	const rows: { rel: BuilderCommunity; plan: PlanExample }[] = [];
	for (const id of spec.relationshipIds) {
		const rel = active.find((r) => r.id === id);
		const plan = rel?.plans?.find((p) => p.name === spec.planName);
		if (!rel || !plan || typeof plan.price.amount !== 'number' || plan.price.approx || !plan.price.published) return null;
		rows.push({ rel, plan });
	}
	if (distinct(rows.map((r) => r.rel.builderSlug)).length !== 1) return null;
	const spec3 = (p: PlanExample) => `${p.sqft ?? ''}|${p.beds ?? ''}|${p.baths ?? ''}`;
	if (distinct(rows.map((r) => spec3(r.plan))).length !== 1) return null;
	const local = rows.filter((r) => r.rel.citySlug === city.citySlug);
	if (!local.length) return null;
	const sorted = [...rows].sort((a, b) => a.plan.price.amount! - b.plan.price.amount!);
	const low = sorted[0];
	const high = sorted[sorted.length - 1];
	const difference = high.plan.price.amount! - low.plan.price.amount!;
	if (difference <= 0) return null;
	const dates = rows.map((r) => r.rel.evidence.verifiedOn);
	const result: ComparisonResult = {
		spec,
		rows,
		low,
		high,
		difference,
		local,
		elsewhere: rows.filter((r) => r.rel.citySlug !== city.citySlug),
		verifiedOn: [...dates].sort()[0],
		verifiedLabel: dateRangeLabel(dates),
	};
	if (spec.valid && !spec.valid(result)) return null;
	return result;
}

export function cityContext(city: DirectoryCity, asOf: ISODate = buildAsOf()): CityContext {
	const rows = rowsForCity(city.citySlug, asOf);
	const cheapest = byPrice(rows)[0];
	return {
		cityName: city.cityName,
		rows,
		builderNames: distinct(rows.map((r) => builderName(r.builderSlug))),
		communityNames: distinct(rows.map((r) => r.communityName)),
		checkedLabel: dateRangeLabel(rows.map((r) => r.evidence.verifiedOn)),
		comparison: comparisonFor(city, asOf),
		lowestPrice: cheapest
			? { row: cheapest, phrase: cheapest.startingPrice.approx ? `reads "${cheapest.startingPrice.published}"` : `is ${money(cheapest.startingPrice.amount!)}` }
			: null,
		quickMoveInRows: rows.filter((r) => r.quickMoveIn === true),
		name: builderName,
		money,
		list,
	};
}

/**
 * What a community guide should print as its price when the directory has current
 * rows for it: the lowest starting price a builder publishes there, with the date.
 */
export function verifiedCommunityPrice(communitySlug: string, asOf: ISODate = buildAsOf()) {
	const rows = rowsForCommunity(communitySlug, asOf);
	const cheapest = byPrice(rows)[0] ?? rows.find((r) => r.startingPrice.published);
	if (!cheapest?.startingPrice.published) return null;
	const p = cheapest.startingPrice;
	return {
		/** Short label for cards and stat tiles: "From $394,995" or "From the $740s". */
		label: typeof p.amount === 'number' && !p.approx ? `From ${money(p.amount)}` : p.published!,
		/** Inside a sentence: "from $394,995" or "from the $740s". */
		inSentence: typeof p.amount === 'number' && !p.approx ? `from ${money(p.amount)}` : lowerFirst(p.published!),
		builder: builderName(cheapest.builderSlug),
		builders: distinct(rows.map((r) => builderName(r.builderSlug))),
		checked: dateRangeLabel(rows.map((r) => r.evidence.verifiedOn)),
		/** Reads naturally after "the lowest builder-published starting price there": 'is $394,995' or 'reads "From the $740s"'. */
		phrase: typeof p.amount === 'number' && !p.approx ? `is ${money(p.amount)}` : `reads "${p.published}"`,
		/** Number for structured data: the exact figure, or the bottom of the band the builder prints. */
		sortAmount: p.amount,
	};
}

/** Price label for a community anywhere it is listed: verified when the directory has it, else the stored band. */
export function communityPriceLabel(c: Community, asOf: ISODate = buildAsOf()) {
	return verifiedCommunityPrice(c.slug, asOf)?.label ?? priceRangeLabel(c);
}

// ── The publish gate ─────────────────────────────────────────────────────────
// Same gate for every city. Never lower it to add a page.
export interface GateResult {
	pass: boolean;
	reasons: string[];
}

export function cityGate(city: DirectoryCity, asOf: ISODate = buildAsOf()): GateResult {
	const reasons: string[] = [];
	const ctx = cityContext(city, asOf);
	if (city.status !== 'published') reasons.push(`status is "${city.status}"`);
	if (ctx.builderNames.length < 2) reasons.push(`needs 2 selling builders, has ${ctx.builderNames.length}`);
	if (ctx.communityNames.length < 3) reasons.push(`needs 3 communities, has ${ctx.communityNames.length}`);
	if (ctx.rows.length < 3) reasons.push(`needs 3 verified rows, has ${ctx.rows.length}`);
	const priced = ctx.rows.filter((r) => r.startingPrice.published).length;
	if (priced < 2) reasons.push(`needs 2 builder-published prices, has ${priced}`);
	if (!ctx.comparison) reasons.push('needs one current matched-plan comparison that includes this city');
	if (city.observations.length < 3) reasons.push(`needs 3 local observations, has ${city.observations.length}`);
	const faqCount = ctx.rows.length ? city.faqs(ctx).length : 0;
	if (faqCount < 4) reasons.push(`needs 4 FAQs, has ${faqCount}`);
	if (ctx.rows.length) {
		const words = city.shortAnswer(ctx).trim().split(/\s+/).length;
		if (words < 40 || words > 90) reasons.push(`short answer is ${words} words (40 to 90)`);
	}
	return { pass: reasons.length === 0, reasons };
}

/** Cities that get a page built: published or paused, with data. Draft cities build nothing. */
export function builtDirectoryCities() {
	return DIRECTORY_CITIES.filter((c) => c.status !== 'draft');
}

/** Cities that are live in search: they pass the gate today. */
export function publishedDirectoryCities(asOf: ISODate = buildAsOf()) {
	return DIRECTORY_CITIES.filter((c) => cityGate(c, asOf).pass);
}

export function isCityIndexable(citySlug: string, asOf: ISODate = buildAsOf()) {
	const city = directoryCity(citySlug);
	return Boolean(city && cityGate(city, asOf).pass);
}

/** Directory cities where this builder has a verified, current row. */
export function directoryCitiesForBuilder(builderSlug: string, asOf: ISODate = buildAsOf()) {
	const slugs = distinct(rowsForBuilder(builderSlug, asOf).map((r) => r.citySlug));
	return publishedDirectoryCities(asOf).filter((c) => slugs.includes(c.citySlug));
}

/** Latest date anything shown on a city page changed: editorial review, or a fact re-read (comparison rows in other cities included). */
export function cityModified(city: DirectoryCity, asOf: ISODate = buildAsOf()): ISODate {
	const comparison = comparisonFor(city, asOf);
	const dates = [city.contentUpdated, ...rowsForCity(city.citySlug, asOf).map((r) => r.evidence.verifiedOn), ...(comparison ? comparison.rows.map((r) => r.rel.evidence.verifiedOn) : [])];
	return dates.sort()[dates.length - 1];
}

// ── Validation ───────────────────────────────────────────────────────────────
// Runs at build. A broken record fails the build instead of reaching a page.
// A city that merely went stale is NOT an error: it builds as a noindex page.
const WILLIAM = /\(512\)\s?766-3188|512[-.\s]766[-.\s]3188|william@512austinhome\.com|512austinhome\.com/gi;
const PHONE = /(\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/;
const EMAIL = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i;
const URL_LIKE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|co|io|homes|us|biz|info)\b)/i;
const STREET = /\b\d{2,6}\s+(?:[NSEW]\.?\s+)?[A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+){0,3}\s+(?:St|Street|Rd|Road|Dr|Drive|Ln|Lane|Blvd|Boulevard|Way|Ave|Avenue|Trl|Trail|Ct|Court|Pkwy|Parkway|Cir|Circle|Hwy|Highway|Loop|Pass|Cv|Cove|Bend|Path|Run|Pl|Place)\b/;

/** Why a public string may not be published, or null when it is clean. */
export function contactLeak(text: string): string | null {
	const t = text.replace(WILLIAM, '');
	if (EMAIL.test(t)) return 'an email address';
	if (URL_LIKE.test(t)) return 'a web address';
	if (PHONE.test(t)) return 'a phone number';
	if (STREET.test(t)) return 'a street address';
	return null;
}

function publicStrings(r: BuilderCommunity): [string, string | null | undefined][] {
	return [
		['communityName', r.communityName],
		['collection', r.collection],
		['statusQuote', r.statusQuote],
		['locationAsPublished', r.locationAsPublished],
		['startingPrice.published', r.startingPrice.published],
		['priceNote', r.priceNote],
		['remainingNote', r.remainingNote],
		['quickMoveInNote', r.quickMoveInNote],
		['beds', r.beds],
		['sqft', r.sqft],
		['lot', r.lot],
		['schoolDistrict', r.schoolDistrict],
		['hoa', r.hoa],
		['taxRate', r.taxRate],
		['evidence.sourceLabel', r.evidence.sourceLabel],
		...(r.plans ?? []).flatMap((p, i): [string, string | null | undefined][] => [
			[`plans[${i}].name`, p.name],
			[`plans[${i}].collection`, p.collection],
			[`plans[${i}].price.published`, p.price.published],
			[`plans[${i}].sqft`, p.sqft],
			[`plans[${i}].beds`, p.beds],
			[`plans[${i}].baths`, p.baths],
		]),
	];
}

function hostOf(url: string) {
	try {
		return new URL(url).hostname.replace(/^www\./, '');
	} catch {
		return '';
	}
}

export function validateDirectory(asOf: ISODate = buildAsOf()) {
	const errors: string[] = [];
	const warnings: string[] = [];
	const ids = new Set<string>();
	const hubSlugs = new Set(CITIES.map((c) => c.slug));
	const directorySlugs = new Set(DIRECTORY_CITIES.map((c) => c.citySlug));
	const reviewed = new Set(BUILDERS.map((b) => b.slug));

	for (const r of RELATIONSHIPS) {
		const at = `relationship "${r.id}"`;
		if (ids.has(r.id)) errors.push(`${at}: duplicate id`);
		ids.add(r.id);

		let domains: string[] | undefined;
		try {
			domains = identity(r.builderSlug).domains;
		} catch (e) {
			errors.push(`${at}: ${(e as Error).message}`);
		}
		if (!directorySlugs.has(r.citySlug)) errors.push(`${at}: citySlug "${r.citySlug}" is not a directory city`);

		if (!isRealDate(r.evidence.verifiedOn)) errors.push(`${at}: verifiedOn "${r.evidence.verifiedOn}" is not a real YYYY-MM-DD date`);
		else if (r.evidence.verifiedOn > asOf) errors.push(`${at}: verifiedOn is in the future`);

		if (r.evidence.sourceKind !== 'builder-page') errors.push(`${at}: a relationship needs a builder-page source`);
		const host = hostOf(r.evidence.source);
		if (!/^https:\/\//.test(r.evidence.source) || !host) errors.push(`${at}: evidence.source must be an https URL`);
		else if (!domains?.length) errors.push(`${at}: no domain is listed for builder "${r.builderSlug}" in identities.ts`);
		else if (!domains.some((d) => host === d || host.endsWith(`.${d}`))) errors.push(`${at}: evidence is on ${host}, not on the builder's own site (${domains.join(', ')})`);
		for (const p of r.plans ?? []) {
			if (p.source && !domains?.some((d) => hostOf(p.source!) === d || hostOf(p.source!).endsWith(`.${d}`))) errors.push(`${at}: plan "${p.name}" source is not on the builder's own site`);
			if (p.price.amount !== undefined && !p.price.published) errors.push(`${at}: plan "${p.name}" has an amount but no published wording`);
		}

		if (!r.statusQuote.trim()) errors.push(`${at}: statusQuote is empty`);
		if (!r.locationAsPublished.trim()) errors.push(`${at}: locationAsPublished is empty`);
		if (r.startingPrice.amount !== undefined && !r.startingPrice.published) errors.push(`${at}: a price amount needs the published wording`);

		if (r.communitySlug) {
			const community = COMMUNITIES.find((c) => c.slug === r.communitySlug);
			if (!community) errors.push(`${at}: communitySlug "${r.communitySlug}" is not in communities.ts`);
			else if (citySlugOf(community.city) !== r.citySlug) errors.push(`${at}: communities.ts files "${community.name}" under ${community.city}, but this row says ${r.citySlug}`);
		}

		for (const [field, value] of publicStrings(r)) {
			if (!value) continue;
			const leak = contactLeak(value);
			if (leak) errors.push(`${at}: ${field} contains ${leak}. Builder contact details and links are never published`);
			if (/[—–]/.test(value)) errors.push(`${at}: ${field} contains an em or en dash`);
		}

		if (isActive(r, asOf) && daysBetween(r.evidence.verifiedOn, asOf) >= recheckAfterDays(r)) {
			warnings.push(`${at}: re-check due (read ${r.evidence.verifiedOn}, drops off ${expiresAfterDays(r)} days after that)`);
		}
		if (!reviewed.has(r.builderSlug)) warnings.push(`${at}: builder has no review page yet (shown as plain text)`);
	}

	// Offers that can appear on a city page are public text too.
	for (const o of CURRENT_OFFERS) {
		if (!o.scope) continue;
		for (const [field, value] of [['headline', o.headline], ['source', o.source]] as const) {
			const leak = contactLeak(value);
			if (leak) errors.push(`offer "${o.builderSlug}: ${o.headline.slice(0, 40)}...": ${field} contains ${leak}`);
		}
	}

	for (const c of DIRECTORY_CITIES) {
		const at = `city "${c.citySlug}"`;
		if (!hubSlugs.has(c.citySlug)) warnings.push(`${at}: no /new-construction/${c.citySlug}/ hub exists to link to`);
		if (!isRealDate(c.contentUpdated)) errors.push(`${at}: contentUpdated is not a real YYYY-MM-DD date`);
		else if (c.contentUpdated > asOf) errors.push(`${at}: contentUpdated is in the future`);
		if (c.metaDescription.length > 150) errors.push(`${at}: metaDescription is ${c.metaDescription.length} characters (max 150)`);
		if (c.status === 'draft') continue;

		const ctx = cityContext(c, asOf);
		const gate = cityGate(c, asOf);
		if (!gate.pass) warnings.push(`${at}: NOT indexable today (built as noindex, out of the sitemap): ${gate.reasons.join('; ')}`);
		if (!ctx.rows.length) continue;

		const comparison = ctx.comparison;
		const prose = [
			c.shortAnswer(ctx),
			c.scopeNote,
			...c.observations.map((o) => `${o.heading} ${o.body(ctx)}`),
			...c.faqs(ctx).map((f) => `${f.question} ${f.answer}`),
			...(comparison ? [comparison.spec.headline(comparison), comparison.spec.explanation(comparison), comparison.spec.buyerQuestion] : []),
		].join(' ');
		// These are real defects in the copy, so they fail the build even for a gated city.
		if (/[—–]/.test(prose)) errors.push(`${at}: copy contains an em or en dash`);
		if (/\b(null|undefined|NaN)\b/.test(prose)) errors.push(`${at}: copy prints a missing value ("null" or "undefined"). Use the not-published fallback`);
		const leak = contactLeak(prose);
		if (leak) errors.push(`${at}: copy contains ${leak} other than William's`);
	}

	return { errors, warnings };
}
