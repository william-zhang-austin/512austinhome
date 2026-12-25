// Shared wording for city editorial (cities added after Georgetown, 2026-12-24).
//
// A city file still owns its page: which observations it shows, its featured
// comparison, its extra FAQs. These helpers only keep the rules in one place:
// numbers and names come from the verified rows, a sentence disappears when the row
// behind it does, judgment is labeled as William's, no em dashes, no builder
// contact details.
import type { BuilderCommunity, CityContext, ComparisonResult, ComparisonSpec, DirectoryCity, DirectoryFAQ, PlanExample } from '../types';

export const distinct = <T,>(items: T[]) => [...new Set(items)];
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const word = (n: number) => WORDS[n] ?? String(n);
export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** "a Manor address", "an Elgin address". */
export const a = (name: string) => `${/^[AEIOU]/i.test(name) ? 'an' : 'a'} ${name}`;
export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const row = (ctx: CityContext, id: string) => ctx.rows.find((r) => r.id === id);
export const inCommunity = (ctx: CityContext, name: string) => ctx.rows.filter((r) => r.communityName === name);

/** A starting price as it reads inside a sentence: "from $301,995", "from the $620s", "$417,990+". */
export const price = (r: BuilderCommunity) => {
	const p = r.startingPrice.published;
	if (!p) return 'no published starting price';
	const t = p.replace(/^Priced /, '');
	return t.charAt(0).toLowerCase() + t.slice(1);
};
/** The figure alone: "Starting at $499,900" reads as "$499,900". */
export const figure = (published: string | null) => (published ?? '').replace(/^(Starting (at|from)|Plans from|From) /i, '').replace(/ Starting From$/i, '');
export const exactAmount = (r: BuilderCommunity) => (typeof r.startingPrice.amount === 'number' && !r.startingPrice.approx ? r.startingPrice.amount : null);
const sortable = (rows: BuilderCommunity[]) => rows.filter((r) => typeof r.startingPrice.amount === 'number' && r.startingPrice.published).sort((a, b) => a.startingPrice.amount! - b.startingPrice.amount!);

const cityLabel = (slug: string) => slug.split('-').map(cap).join(' ');
/** "Wolf Ranch", or "Wolf Ranch in Georgetown" when the row sits in another city than the page. */
export const placeIn = (rel: BuilderCommunity, homeSlug: string) => (rel.citySlug === homeSlug ? rel.communityName : `${rel.communityName} in ${cityLabel(rel.citySlug)}`);

export interface PlanGap {
	builderSlug: string;
	plan: string;
	low: { rel: BuilderCommunity; plan: PlanExample };
	high: { rel: BuilderCommunity; plan: PlanExample };
	difference: number;
}

/**
 * Every floor plan one builder prints in two of this city's communities at the same
 * size, bedrooms and baths and at two exact prices. Widest gap first. Worked out from
 * the rows, so a pair drops out when either row does.
 */
export function planGaps(ctx: CityContext): PlanGap[] {
	const found = new Map<string, { rel: BuilderCommunity; plan: PlanExample }[]>();
	for (const rel of ctx.rows) {
		for (const plan of rel.plans ?? []) {
			if (typeof plan.price.amount !== 'number' || plan.price.approx || !plan.price.published) continue;
			const key = `${rel.builderSlug}|${plan.name}`;
			found.set(key, [...(found.get(key) ?? []), { rel, plan }]);
		}
	}
	const gaps: PlanGap[] = [];
	for (const [key, hits] of found) {
		if (distinct(hits.map((h) => h.rel.communityName)).length < 2) continue;
		if (distinct(hits.map((h) => `${h.plan.sqft}|${h.plan.beds}|${h.plan.baths}`)).length !== 1) continue;
		const sorted = [...hits].sort((a, b) => a.plan.price.amount! - b.plan.price.amount!);
		const low = sorted[0];
		const high = sorted[sorted.length - 1];
		const difference = high.plan.price.amount! - low.plan.price.amount!;
		if (difference > 0) gaps.push({ builderSlug: key.split('|')[0], plan: key.split('|')[1], low, high, difference });
	}
	return gaps.sort((a, b) => b.difference - a.difference);
}

type Observation = DirectoryCity['observations'][number];

/** One plan, two prices, inside this city. Skips the plan the page's comparison block already shows. */
export const samePlanObservation = (cityName: string): Observation => ({
	heading: 'The same floor plan, two prices, one city',
	body: (ctx) => {
		const featured = ctx.comparison && ctx.comparison.elsewhere.length === 0 ? ctx.comparison : null;
		const fb = featured?.low.rel.builderSlug;
		const gaps = planGaps(ctx).filter((g) => !(featured && g.builderSlug === fb && g.plan === featured.spec.planName));
		const advice = `My read: in ${cityName} the builder's name tells you less about price than the community does. The lot, the amenities and fees, the tax rate and what comes standard move the number more than the floor plan. Ask for each home quoted in writing with the same options.`;
		if (!gaps.length) return `A builder can sell one floor plan in several communities at different starting prices. ${advice}`;
		const short = (g: PlanGap) => g.plan.replace(/^The /, '');
		const detail = (g: PlanGap) => (g.low.plan.detail && g.high.plan.detail && g.low.plan.detail !== g.high.plan.detail ? ` (${g.low.plan.detail} at ${g.low.rel.communityName}, ${g.high.plan.detail} at ${g.high.rel.communityName})` : '');
		const parts: string[] = [];
		// The featured builder's other plans, when they sit in the same two communities: one compact sentence.
		const pair = featured ? [featured.low.rel.communityName, featured.high.rel.communityName] : [];
		const same = gaps.filter((g) => g.builderSlug === fb && pair.includes(g.low.rel.communityName) && pair.includes(g.high.rel.communityName));
		if (featured && same.length) {
			const flips = same.filter((g) => g.low.rel.communityName !== featured.low.rel.communityName);
			parts.push(`Beyond the ${featured.spec.planName.replace(/^The /, '')} plan, ${ctx.name(fb!)} prints ${word(same.length)} more ${same.length === 1 ? 'plan' : 'plans'} in both ${pair[0]} and ${pair[1]}, and the gap is not the same on each: ${same.map((g) => `${short(g)} ${ctx.money(g.difference)}${detail(g)}`).join(', ')}.${flips.length ? ` On ${ctx.list(flips.map(short))} the order flips, and ${featured.low.rel.communityName} is the more expensive one.` : ''}`);
		}
		const rest = gaps.filter((g) => !same.includes(g));
		if (rest.length) {
			const lines = rest.map((g) => `${ctx.name(g.builderSlug)} prints its ${short(g)} plan at ${figure(g.low.plan.price.published)} in ${g.low.rel.communityName} and ${figure(g.high.plan.price.published)} in ${g.high.rel.communityName}, ${ctx.money(g.difference)} apart${detail(g)}`);
			const builders = distinct(rest.map((g) => g.builderSlug)).length;
			const lead = featured && !same.length ? `${ctx.name(fb!)} is not the only builder doing this. ` : '';
			parts.push(`${lead}On pages checked ${ctx.checkedLabel}, ${builders === 1 ? `one ${featured ? 'other ' : ''}builder prints` : `${word(builders)} ${featured ? 'other ' : ''}builders print`} the same plan, at the same size and bedroom count, in two ${cityName} communities at two starting prices. ${lines.join('. ')}.`);
		}
		return `${parts.join(' ')} ${advice}`;
	},
});

/** Where the published starting prices sit, low to high. */
export const priceLadderObservation = (cityName: string): Observation => ({
	heading: `Where starting prices in ${cityName} begin and end`,
	body: (ctx) => {
		const sorted = sortable(ctx.rows);
		const advice = 'A starting price is the smallest plan on a standard lot before the lot premium, structural options and design selections. I would compare finished homes, or itemized written quotes, instead of headline prices.';
		if (sorted.length < 3) return `Builders publish a starting price for the community, not for the home you would build. ${advice}`;
		const low = sorted.slice(0, 3).map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName} (${price(r)})`);
		const high = sorted[sorted.length - 1];
		const unpriced = ctx.rows.filter((r) => !r.startingPrice.published);
		const none = unpriced.length ? ` ${cap(word(unpriced.length))} ${unpriced.length === 1 ? 'listing prints' : 'listings print'} no starting price at all.` : '';
		return `On pages checked ${ctx.checkedLabel}, the three lowest published starting prices in ${cityName} are ${ctx.list(low)}. The highest is ${ctx.name(high.builderSlug)} at ${high.communityName} (${price(high)}).${none} ${advice}`;
	},
});

/** School district as each builder prints it. `home` = the district most people expect for this city. */
export const schoolDistrictObservation = (cityName: string, home: string): Observation => ({
	heading: `${cap(a(cityName))} address does not settle the school district`,
	body: (ctx) => {
		const advice = 'That is what each builder\'s page says, and school assignments can change. Confirm the district and the campuses for the exact address with the district before you write an offer.';
		const byDistrict = new Map<string, string[]>();
		for (const r of ctx.rows) {
			if (!r.schoolDistrict || / (and|or) /.test(r.schoolDistrict)) continue;
			byDistrict.set(r.schoolDistrict, distinct([...(byDistrict.get(r.schoolDistrict) ?? []), r.communityName]));
		}
		const others = [...byDistrict.entries()].filter(([d]) => d !== home);
		const silent = ctx.communityNames.filter((name) => ctx.rows.filter((r) => r.communityName === name).every((r) => !r.schoolDistrict));
		const silentLine = silent.length ? ` ${cap(word(silent.length))} ${silent.length === 1 ? 'community page prints' : 'community pages print'} no district at all.` : '';
		if (!others.length) return `School district lines do not follow city limits here.${byDistrict.has(home) ? ` The builder pages I read that name a district print ${home}.` : ''}${silentLine} Confirm the district and the campuses for the exact address with the district before you write an offer.`;
		const lead = byDistrict.has(home) ? `Most builders here print ${home}, but not all. Communities with ${a(cityName)} address are also printed as` : `Builders print these districts for communities with ${a(cityName)} address:`;
		return `${lead} ${ctx.list(others.map(([d, names]) => `${d} (${ctx.list(names)})`))}.${silentLine} ${advice}`;
	},
});

/** Master-planned communities with more than one builder. */
export const masterPlanObservation = (names: string[]): Observation => ({
	heading: `${names.length > 2 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names.join(' and ')}: ask which builder and which lot`,
	body: (ctx) => {
		const advice = `When someone quotes you a price in ${names.length === 1 ? names[0] : 'one of these communities'}, confirm which builder and which lot width it belongs to.`;
		const describe = (name: string) => {
			const all = inCommunity(ctx, name);
			const rows = sortable(all);
			if (all.length < 2 || rows.length < 2) return '';
			const low = rows[0];
			const high = rows[rows.length - 1];
			const unpriced = all.filter((r) => !rows.includes(r));
			const silent = unpriced.length ? ` ${ctx.list(unpriced.map((r) => ctx.name(r.builderSlug)))} ${unpriced.length === 1 ? 'prints' : 'print'} no community starting price there.` : '';
			return `${cap(word(all.length))} builders are selling in ${name}. Published starting prices run from ${ctx.name(low.builderSlug)} (${price(low)}) to ${ctx.name(high.builderSlug)} (${price(high)}).${silent}`;
		};
		const lines = names.map(describe).filter(Boolean);
		if (!lines.length) return `A master-planned community can hold several builders and several lot widths at very different prices. ${advice}`;
		return `${lines.join(' ')} Each builder there sells on its own lot sizes, and the starting price changes with the lot. ${advice}`;
	},
});

/** Rows whose price note explains that the headline is not a floor plan price. */
export const headlineObservation = (ids: string[]): Observation => ({
	heading: 'The headline price is often not a floor plan price',
	body: (ctx) => {
		const parts = ids.map((id) => row(ctx, id))
			.filter((r): r is BuilderCommunity => Boolean(r?.priceNote && r.startingPrice.published))
			.map((r) => `${ctx.name(r.builderSlug)} prints "${r.startingPrice.published}" for ${r.communityName}. ${r.priceNote}`);
		const advice = 'A community headline can be a finished home, a discounted home or a number from a different page. I would ask for the price of the exact plan on the exact lot, in writing, before comparing one community with another.';
		if (!parts.length) return `A builder page can print more than one starting price. ${advice}`;
		return `${parts.join(' ')} ${parts.length > 1 ? 'None of these is' : 'That is not'} an error I can call. ${advice}`;
	},
});

/** Tax rate, HOA and fee statements, only where a builder prints them. */
export const taxRateObservation = (cityName: string): Observation => ({
	heading: 'Few builder pages print the tax rate',
	body: (ctx) => {
		const taxed = ctx.rows.filter((r) => r.taxRate);
		const fees = ctx.rows.filter((r) => r.feeNote).map((r) => r.feeNote!);
		const advice = `Many ${cityName} communities sit inside a utility or improvement district that adds to the tax rate, and the rate changes by community and by section. Ask for the total rate, any assessment and the HOA dues in writing, and confirm the current year with the appraisal district before you budget.`;
		if (!taxed.length && !fees.length) return `None of the builder pages I read for ${cityName} prints a total tax rate, so I leave it blank instead of guessing. ${advice}`;
		const lines = taxed.map((r) => `${ctx.name(r.builderSlug)} prints a tax rate of ${r.taxRate} for ${r.communityName}${r.hoa ? `, with an HOA of ${r.hoa}` : ''}.`);
		const rates = taxed.map((r) => parseFloat(r.taxRate!)).filter((n) => Number.isFinite(n));
		const spread = rates.length > 1 ? Math.max(...rates) - Math.min(...rates) : 0;
		const math = spread > 0.2 ? ` By my arithmetic, the difference between those rates is about ${ctx.money(Math.round(((spread / 100) * 400_000) / 100) * 100)} a year on a $400,000 home.` : '';
		const rest = taxed.length < ctx.rows.length ? ` The other builder pages I read print no ${taxed.length ? 'tax ' : 'total tax '}rate, so I leave it blank instead of guessing.` : '';
		return `${[...lines, ...fees].join(' ')}${rest}${math} ${advice}`;
	},
});

/** Communities a builder describes as closing out. */
export const closeoutObservation = (): Observation => ({
	heading: 'Check what is actually left before you drive out',
	body: (ctx) => {
		const closing = ctx.rows.filter((r) => r.status === 'final-opportunities');
		const advice = 'My read: in a closeout the headline price describes the community\'s history more than the homes you can still buy. Ask for the list of remaining homes with each one\'s price and completion date.';
		if (!closing.length) return `When a community is in its last homes, the headline price can describe homes that are already sold. ${advice}`;
		const parts = closing.map((r) => `${ctx.name(r.builderSlug)} prints "${r.statusQuote}" for ${r.communityName}${r.remainingNote ? `. ${r.remainingNote}` : '.'}`);
		return `${parts.join(' ')} ${advice}`;
	},
});

/** Listings that show finished or nearly finished homes. */
export const quickMoveInObservation = (cityName: string): Observation => ({
	heading: 'Finished homes are where the price moves',
	body: (ctx) => {
		const quick = ctx.quickMoveInRows.filter((r) => r.quickMoveInNote);
		const advice = 'My read: a builder negotiates hardest on a home that is already built, because it costs money every month it sits. Ask for the full list of finished and nearly finished homes with each price, and what the builder will put in writing on that specific home.';
		if (!quick.length) return `Builder pages in ${cityName} list homes to be built and, at times, homes that are already finished. ${advice}`;
		const top = quick.slice(0, 6).map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName} (${r.quickMoveInNote})`);
		return `On pages checked ${ctx.checkedLabel}, ${ctx.quickMoveInRows.length} of the ${ctx.rows.length} ${cityName} listings showed homes ready now or under construction, including ${ctx.list(top)}. Those counts change weekly. ${advice}`;
	},
});

// ── Short answer ─────────────────────────────────────────────────────────────
/** The lift-out block: builders, communities, lowest price, the featured gap, closeouts. 40 to 90 words. */
export function shortAnswer(ctx: CityContext, cityName: string, homeSlug: string) {
	const closing = ctx.rows.filter((r) => r.status === 'final-opportunities').length;
	const low = ctx.lowestPrice ? ` The lowest published starting price ${ctx.lowestPrice.phrase}, at ${ctx.lowestPrice.row.communityName} from ${ctx.name(ctx.lowestPrice.row.builderSlug)}.` : '';
	const c = ctx.comparison;
	const gap = c ? ` ${ctx.name(c.low.rel.builderSlug)} advertises the same ${c.spec.planName.replace(/^The /, '')} plan for ${ctx.money(c.difference)} less at ${placeIn(c.low.rel, homeSlug)} than at ${placeIn(c.high.rel, homeSlug)}.` : '';
	return `${cityName}, Texas has ${ctx.builderNames.length} builders selling new homes across ${ctx.communityNames.length} communities, on builder pages checked ${ctx.checkedLabel}.${low}${gap}${closing ? ` Of the ${ctx.rows.length} listings, ${closing} ${closing === 1 ? 'is' : 'are'} down to final opportunities.` : ''}`;
}

// ── Featured comparison ──────────────────────────────────────────────────────
/**
 * One plan, one builder, two (or more) communities. `highId` is the row that was the
 * most expensive when the page was written; if that stops being true the comparison
 * is dropped instead of printing a question that no longer fits.
 */
export function planComparison(o: { id: string; builder: string; planName: string; relationshipIds: string[]; highId: string; homeSlug: string; lowPlace: string; highPlace: string; lowId?: string }): ComparisonSpec {
	const plan = o.planName.replace(/^The /, '');
	const place = (c: ComparisonResult, side: 'low' | 'high') => placeIn(c[side].rel, o.homeSlug);
	// `lowId` set = the page's own community is the cheapest row and the others sit in other cities.
	const across = Boolean(o.lowId);
	return {
		id: o.id,
		planName: o.planName,
		relationshipIds: o.relationshipIds,
		valid: (c) => c.high.rel.id === o.highId && (!o.lowId || c.low.rel.id === o.lowId),
		headline: (c) =>
			across
				? `The same ${o.builder} plan starts ${money(c.difference)} lower at ${c.low.rel.communityName} than at ${place(c, 'high')}`
				: `Why does the same ${o.builder} plan start ${money(c.difference)} higher at ${place(c, 'high')}?`,
		explanation: (c) => {
			const detail =
				c.low.plan.detail && c.high.plan.detail
					? c.low.plan.detail === c.high.plan.detail
						? ` Both plan cards also print ${c.low.plan.detail}.`
						: ` The plan cards differ in one printed detail: ${c.low.plan.detail} at ${c.low.rel.communityName} and ${c.high.plan.detail} at ${c.high.rel.communityName}.`
					: '';
			if (c.rows.length > 2) {
				const sorted = [...c.rows].sort((a, b) => a.plan.price.amount! - b.plan.price.amount!);
				return `${o.builder} sells a floor plan called ${plan} in ${word(c.rows.length)} of the communities in this directory. Its own pages print the same size, bedroom count and bath count for each, and different starting prices: ${sorted.map((r) => `${figure(r.plan.price.published)} at ${placeIn(r.rel, o.homeSlug)}`).join(', ')}.${detail}`;
			}
			return `${o.builder} sells a floor plan called ${plan} at ${place(c, 'low')} and at ${place(c, 'high')}. Its own pages print the same size, bedroom count and bath count for both, and different starting prices: ${figure(c.low.plan.price.published)} at ${c.low.rel.communityName} and ${figure(c.high.plan.price.published)} at ${c.high.rel.communityName}.${detail}`;
		},
		buyerQuestion: across
			? `I would not read the lower price as a discount by itself. I would ask ${o.builder} what the higher-priced communities include that ${o.lowPlace.replace(/^The /, '')} does not: the lot, the community amenities and fees, the tax rate, or the features that come standard. Get the homes you are choosing between quoted in writing with the same options.`
			: `I would ask ${o.builder} what the ${o.highPlace.replace(/^The /, '')} price includes that the ${o.lowPlace.replace(/^The /, '')} price does not: the lot, the community amenities and fees, the tax rate, or the features that come standard. Get both homes quoted in writing with the same options before deciding the address is worth the difference.`,
	};
}

// ── FAQs ─────────────────────────────────────────────────────────────────────
export const faqWhichBuilders = (ctx: CityContext, cityName: string): DirectoryFAQ => ({
	question: `Which home builders are selling in ${cityName}, TX?`,
	answer: `On builder pages checked ${ctx.checkedLabel}, ${ctx.builderNames.length} builders show homes for sale in ${cityName}: ${ctx.list(ctx.builderNames)}. They are spread across ${ctx.communityNames.length} communities. A builder is listed here only when its own community page shows it selling there.`,
});

export function faqUnder(ctx: CityContext, cityName: string, threshold: number): DirectoryFAQ {
	const under = ctx.rows.filter((r) => { const a = exactAmount(r); return a !== null && a < threshold; }).sort((a, b) => a.startingPrice.amount! - b.startingPrice.amount!);
	const bands = ctx.rows.filter((r) => r.startingPrice.approx && typeof r.startingPrice.amount === 'number' && r.startingPrice.amount < threshold);
	const label = (r: BuilderCommunity) => `${ctx.name(r.builderSlug)} at ${r.communityName} (${price(r)})`;
	return {
		question: `Which ${cityName} builders publish a starting price under ${money(threshold)}?`,
		answer: under.length
			? `${under.map(label).join(', ')}, as each builder printed it when checked (${ctx.checkedLabel}).${bands.length ? ` ${ctx.list(bands.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName}`))} print${bands.length === 1 ? 's' : ''} a price band instead of a figure.` : ''} A starting price is before the lot premium, structural options and design selections, so the home you would actually build costs more.`
			: bands.length
				? `No builder verified in ${cityName} (checked ${ctx.checkedLabel}) printed an exact starting price under ${money(threshold)}. ${ctx.list(bands.map(label))} print${bands.length === 1 ? 's' : ''} a price band that starts below it. Text me your budget and I will check which finished homes come closest.`
				: `None of the builders verified in ${cityName} (checked ${ctx.checkedLabel}) printed a starting price under ${money(threshold)}. Text me your budget and I will check which finished homes come closest.`,
	};
}

export function faqComparison(ctx: CityContext, homeSlug: string): DirectoryFAQ | null {
	const c = ctx.comparison;
	if (!c) return null;
	const builder = ctx.name(c.low.rel.builderSlug);
	const plan = c.spec.planName.replace(/^The /, '');
	return {
		question: `Why is the same ${builder} floor plan priced differently at ${c.high.rel.communityName} and ${c.low.rel.communityName}?`,
		answer: `${builder} advertised its ${plan} plan from ${figure(c.low.plan.price.published)} at ${placeIn(c.low.rel, homeSlug)} and from ${figure(c.high.plan.price.published)} at ${placeIn(c.high.rel, homeSlug)} (pages checked ${c.verifiedLabel}), a difference of ${ctx.money(c.difference)} for a plan it lists at the same size and bedroom count. The builder does not publish the reason. Lot, community amenities and fees, tax rate and included features can all differ, which is why I would compare itemized written quotes for both.`,
	};
}

export function faqCommunity(ctx: CityContext, cityName: string, name: string): DirectoryFAQ | null {
	const rows = inCommunity(ctx, name);
	if (rows.length < 2) return null;
	const closing = rows.filter((r) => r.status === 'final-opportunities');
	return {
		question: `Which builders are selling in ${name} in ${cityName}?`,
		answer: `${ctx.list(rows.map((r) => `${ctx.name(r.builderSlug)} (${price(r)})`))}, on builder pages checked ${ctx.checkedLabel}.${closing.length ? ` ${ctx.list(closing.map((r) => ctx.name(r.builderSlug)))} ${closing.length === 1 ? 'describes' : 'describe'} what is left as a final opportunity.` : ''} Each builder sells its own homes on its own lots there, so confirm the builder behind any price you are quoted.`,
	};
}

export function faqDistrict(ctx: CityContext, cityName: string): DirectoryFAQ | null {
	const districts = distinct(ctx.rows.map((r) => r.schoolDistrict).filter((d): d is string => Boolean(d) && !/ (and|or) /.test(d!)));
	if (!districts.length) return null;
	return {
		question: `Which school district serves new homes in ${cityName}?`,
		answer: districts.length > 1
			? `It depends on the community. On pages checked ${ctx.checkedLabel}, builders printed ${ctx.list(districts)} for communities with ${a(cityName)} address. District lines do not follow the city limits and assignments can change, so confirm the exact address with the district.`
			: `On pages checked ${ctx.checkedLabel}, every builder that named a district for a ${cityName} community printed ${districts[0]}. District lines do not follow the city limits and assignments can change, so confirm the exact address with the district.`,
	};
}

export function faqQuickMoveIn(ctx: CityContext, cityName: string): DirectoryFAQ | null {
	const quick = ctx.quickMoveInRows;
	if (!quick.length) return null;
	return {
		question: `Which ${cityName} builders have homes ready to move into?`,
		answer: `On pages checked ${ctx.checkedLabel}, ${ctx.list(distinct(quick.map((r) => ctx.name(r.builderSlug))))} listed finished or under-construction homes in ${cityName}. That list changes every week. My read: the strongest pricing usually shows up on homes that are already built. Text me the community and I will check what is still available and what the builder will put in writing.`,
	};
}

export const faqBeforeVisit = (cityName: string): DirectoryFAQ => ({
	question: `What should I do before visiting a model home in ${cityName}?`,
	answer: 'Contact your buyer\'s agent before the first visit. Some builders will not recognize an agent who was not registered when you first walked in, and the sales consultant in the model works for the builder. Text me the builder and community, and I will register you, check which homes are still available and ask for the current incentives in writing. Call or text (512) 766-3188.',
});

/** Rows whose collection says townhomes. */
export function faqTownhomes(ctx: CityContext, cityName: string): DirectoryFAQ | null {
	const rows = ctx.rows.filter((r) => /townhome/i.test(r.collection ?? ''));
	if (!rows.length) return null;
	return {
		question: `Are there new townhomes for sale in ${cityName}?`,
		answer: `Yes. On builder pages checked ${ctx.checkedLabel}, ${ctx.list(rows.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName}`))} ${rows.length === 1 ? 'lists' : 'list'} townhomes in ${cityName}. Their published starting prices are in the table on this page. Ask what the HOA dues cover, since a townhome's dues often include exterior and yard upkeep that a detached home's do not.`,
	};
}

/** Rows whose collection says 55+ (an age-restricted community). */
export function faq55(ctx: CityContext, cityName: string): DirectoryFAQ | null {
	const rows = ctx.rows.filter((r) => /55\+/.test(r.collection ?? ''));
	if (!rows.length) return null;
	return {
		question: `Is there a 55+ community with new homes in ${cityName}?`,
		answer: `Yes. On builder pages checked ${ctx.checkedLabel}, ${ctx.list(rows.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName} (${price(r)})`))} ${rows.length === 1 ? 'is' : 'are'} sold as 55+ or active-adult. Age rules, dues and what they cover differ from a standard community, so ask for them in writing. Text me before you visit and I will confirm which homes are still available.`,
	};
}

export interface LotPair {
	rel: BuilderCommunity;
	low: PlanExample;
	high: PlanExample;
	difference: number;
}
/** One plan a builder prints twice inside one community, on two lot widths or collections, at two exact prices. */
export function lotPairs(ctx: CityContext): LotPair[] {
	const out: LotPair[] = [];
	for (const rel of ctx.rows) {
		const exact = (rel.plans ?? []).filter((p) => typeof p.price.amount === 'number' && !p.price.approx && p.collection);
		for (const name of distinct(exact.map((p) => p.name))) {
			const hits = exact.filter((p) => p.name === name);
			if (hits.length < 2 || distinct(hits.map((p) => `${p.sqft}|${p.beds}|${p.baths}`)).length !== 1) continue;
			const sorted = [...hits].sort((a, b) => a.price.amount! - b.price.amount!);
			const difference = sorted[sorted.length - 1].price.amount! - sorted[0].price.amount!;
			if (difference > 0) out.push({ rel, low: sorted[0], high: sorted[sorted.length - 1], difference });
		}
	}
	return out.sort((a, b) => b.difference - a.difference);
}

export const present = <T,>(items: (T | null | undefined)[]) => items.filter((x): x is T => Boolean(x));
