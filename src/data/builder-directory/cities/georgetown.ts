// Georgetown, TX: editorial for /builders/in/georgetown/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details.
import type { BuilderCommunity, CityContext, DirectoryCity, PlanExample } from '../types';

const row = (ctx: CityContext, id: string) => ctx.rows.find((r) => r.id === id);
const inCommunity = (ctx: CityContext, name: string) => ctx.rows.filter((r) => r.communityName === name);
// "Priced From the $649s" reads as "from the $649s" inside a sentence.
const price = (r: BuilderCommunity) => {
	const p = r.startingPrice.published;
	if (!p) return 'no published starting price';
	const t = p.replace(/^Priced /, '');
	return t.charAt(0).toLowerCase() + t.slice(1);
};
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const figure = (published: string | null) => (published ?? '').replace(/^(Starting (at|from)|From) /i, '').replace(/ Starting From$/i, '');
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const word = (n: number) => WORDS[n] ?? String(n);
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const distinct = <T,>(items: T[]) => [...new Set(items)];
const exactAmount = (r: BuilderCommunity) => (typeof r.startingPrice.amount === 'number' && !r.startingPrice.approx ? r.startingPrice.amount : null);

const EAST_VIEW = 'highland-homes:east-view-farms';
const HIGHLAND_WOLF = 'highland-homes:wolf-ranch';

// One floor plan a builder sells in more than one Georgetown community. The gap is
// worked out from the rows, and a pair drops out when either row does.
const SAME_PLANS: { builderSlug: string; plan: string }[] = [
	{ builderSlug: 'chesmar-homes', plan: 'Oxford' },
	{ builderSlug: 'perry-homes', plan: 'Design 3095W' },
	{ builderSlug: 'westin-homes', plan: 'The Alden IX' },
	{ builderSlug: 'drb-homes', plan: 'Mahogany' },
	{ builderSlug: 'coventry-homes', plan: 'Asherton' },
	{ builderSlug: 'lennar', plan: 'Joplin' },
	{ builderSlug: 'ashton-woods', plan: 'Brodie' },
	{ builderSlug: 'pulte-homes', plan: 'Hewitt' },
];

interface PlanGap {
	builderSlug: string;
	plan: string;
	low: { rel: BuilderCommunity; plan: PlanExample };
	high: { rel: BuilderCommunity; plan: PlanExample };
	difference: number;
}

function planGaps(ctx: CityContext): PlanGap[] {
	const gaps: PlanGap[] = [];
	for (const spec of SAME_PLANS) {
		const found = ctx.rows
			.filter((r) => r.builderSlug === spec.builderSlug)
			.map((rel) => ({ rel, plan: rel.plans?.find((p) => p.name === spec.plan) }))
			.filter((x): x is { rel: BuilderCommunity; plan: PlanExample } => Boolean(x.plan && typeof x.plan.price.amount === 'number' && !x.plan.price.approx));
		if (found.length < 2) continue;
		// Only a true match counts: same size, bedrooms and baths as the builder prints them.
		if (distinct(found.map((x) => `${x.plan.sqft}|${x.plan.beds}|${x.plan.baths}`)).length !== 1) continue;
		const sorted = [...found].sort((a, b) => a.plan.price.amount! - b.plan.price.amount!);
		const low = sorted[0];
		const high = sorted[sorted.length - 1];
		const difference = high.plan.price.amount! - low.plan.price.amount!;
		if (difference > 0) gaps.push({ builderSlug: spec.builderSlug, plan: spec.plan, low, high, difference });
	}
	return gaps.sort((a, b) => b.difference - a.difference);
}

export const GEORGETOWN: DirectoryCity = {
	citySlug: 'georgetown',
	cityName: 'Georgetown',
	status: 'published',
	metaDescription: 'Home builders selling in Georgetown, TX by community, with each builder\'s published starting price, lot sizes and status, checked on its own page.',

	shortAnswer: (ctx) => {
		const closing = ctx.rows.filter((r) => r.status === 'final-opportunities').length;
		const lowPlaces = distinct(ctx.rows.filter((r) => typeof r.startingPrice.amount === 'number' && r.startingPrice.amount < 300_000).map((r) => r.communityName));
		const low = lowPlaces.length
			? ` Published starting prices begin under $300,000 at ${ctx.list(lowPlaces)}.`
			: ctx.lowestPrice ? ` The lowest published starting price ${ctx.lowestPrice.phrase}, at ${ctx.lowestPrice.row.communityName} from ${ctx.name(ctx.lowestPrice.row.builderSlug)}.` : '';
		const c = ctx.comparison;
		const gap = c ? ` The widest gap sits inside one builder: ${ctx.name(c.low.rel.builderSlug)} advertises the same ${c.spec.planName} plan for ${ctx.money(c.difference)} less at ${c.low.rel.communityName} than at ${c.high.rel.communityName}.` : '';
		return `Georgetown, Texas has ${ctx.builderNames.length} builders selling new homes across ${ctx.communityNames.length} communities, on builder pages checked ${ctx.checkedLabel}.${low}${gap}${closing ? ` Of the ${ctx.rows.length} listings, ${closing} ${closing === 1 ? 'is' : 'are'} down to final opportunities.` : ''}`;
	},

	scopeNote: 'This page covers builders selling homes in planned communities, including one 55+ community. Custom builders who build on land you own are not on this list.',

	observations: [
		{
			heading: 'The same floor plan, two prices, one city',
			body: (ctx) => {
				const gaps = planGaps(ctx);
				const advice = 'My read: in Georgetown the builder\'s name tells you less about price than the community does. The lot, the amenities and fees, the tax rate and what comes standard move the number more than the floor plan. Ask for each home quoted in writing with the same options.';
				if (!gaps.length) return `A builder can sell one floor plan in several communities at different starting prices. ${advice}`;
				const lines = gaps.map((g) => `${ctx.name(g.builderSlug)} prints its ${g.plan.replace(/^The /, '')} plan at ${figure(g.low.plan.price.published)} in ${g.low.rel.communityName} and ${figure(g.high.plan.price.published)} in ${g.high.rel.communityName}, ${ctx.money(g.difference)} apart`);
				const lead = ctx.comparison ? `${ctx.name(ctx.comparison.low.rel.builderSlug)} is not the only builder doing this. ` : '';
				return `${lead}On pages checked ${ctx.checkedLabel}, ${gaps.length === 1 ? 'one builder prints' : `${word(gaps.length)} ${ctx.comparison ? 'more ' : ''}builders print`} the same plan, at the same size and bedroom count, in two Georgetown communities at two starting prices. ${lines.join('. ')}. ${advice}`;
			},
		},
		{
			heading: 'The headline price is often not a floor plan price',
			body: (ctx) => {
				const parts = ['westin-homes:parmer-ranch', 'chesmar-homes:nolina', 'lennar:woodfield-preserve', EAST_VIEW]
					.map((id) => row(ctx, id))
					.filter((r): r is BuilderCommunity => Boolean(r?.priceNote && r.startingPrice.published))
					.map((r) => `${ctx.name(r.builderSlug)} prints "${r.startingPrice.published}" for ${r.communityName}. ${r.priceNote}`);
				const advice = 'A community headline can be a finished home, a plan that is not released yet, or a number that was not updated when the plans were. I would ask for the price of the exact plan on the exact lot, in writing, before comparing one community with another.';
				if (!parts.length) return `A builder page can print more than one starting price. ${advice}`;
				return `${parts.join(' ')} ${parts.length > 1 ? 'None of these is' : 'That is not'} an error I can call. ${advice}`;
			},
		},
		{
			heading: 'A Georgetown address does not settle the school district',
			body: (ctx) => {
				const advice = 'That is what each builder\'s page says, and school assignments can change. Confirm the district and the campuses for the exact address with the district before you write an offer.';
				const byDistrict = new Map<string, string[]>();
				for (const r of ctx.rows) {
					if (!r.schoolDistrict || / and /.test(r.schoolDistrict)) continue;
					byDistrict.set(r.schoolDistrict, distinct([...(byDistrict.get(r.schoolDistrict) ?? []), r.communityName]));
				}
				const others = [...byDistrict.entries()].filter(([d]) => d !== 'Georgetown ISD');
				if (!others.length) return `School district lines do not follow city limits here. ${advice}`;
				const park = inCommunity(ctx, 'Parkside on the River').filter((r) => r.schoolDistrict);
				const parkDistricts = distinct(park.map((r) => r.schoolDistrict!));
				const parkLine = parkDistricts.length > 1
					? ` At Parkside on the River the builders do not agree with each other: ${parkDistricts.map((d) => `${ctx.list(park.filter((r) => r.schoolDistrict === d).map((r) => ctx.name(r.builderSlug)))} ${park.filter((r) => r.schoolDistrict === d).length === 1 ? 'prints' : 'print'} ${d}`).join('; ')}.`
					: '';
				return `Most builders here print Georgetown ISD, but not all. Communities with a Georgetown address are also printed as ${ctx.list(others.map(([d, names]) => `${d} (${ctx.list(names)})`))}.${parkLine} ${advice}`;
			},
		},
		{
			heading: 'Wolf Ranch and Parkside on the River: ask which builder and which lot',
			body: (ctx) => {
				const advice = 'When someone quotes you a price in either community, confirm which builder and which lot width it belongs to.';
				const describe = (name: string) => {
					const rows = inCommunity(ctx, name).filter((r) => typeof r.startingPrice.amount === 'number').sort((a, b) => a.startingPrice.amount! - b.startingPrice.amount!);
					if (rows.length < 2) return '';
					const low = rows[0];
					const high = rows[rows.length - 1];
					return `${cap(word(rows.length))} builders are selling in ${name}, from ${ctx.name(low.builderSlug)} (${price(low)}) to ${ctx.name(high.builderSlug)} (${price(high)}).`;
				};
				const lines = ['Wolf Ranch', 'Parkside on the River'].map(describe).filter(Boolean);
				if (!lines.length) return `A master-planned community can hold several builders and several lot widths at very different prices. ${advice}`;
				return `${lines.join(' ')} Each builder there sells on its own lot widths, and the starting price changes with the width. ${advice}`;
			},
		},
		{
			heading: 'Few builder pages print the tax rate',
			body: (ctx) => {
				const taxed = ctx.rows.filter((r) => r.taxRate);
				const advice = 'Most Georgetown communities sit inside a utility or improvement district that adds to the tax rate, and the rate changes by community and by section. Ask for the total rate and the HOA dues in writing, and confirm the current year with the appraisal district before you budget.';
				if (!taxed.length) return `Builder pages here rarely print the tax rate. ${advice}`;
				const lines = taxed.map((r) => `${ctx.name(r.builderSlug)} prints a tax rate of ${r.taxRate} for ${r.communityName}${r.hoa ? `, with an HOA of ${r.hoa}` : ''}`);
				const rates = taxed.map((r) => parseFloat(r.taxRate!)).filter((n) => Number.isFinite(n));
				const spread = rates.length > 1 ? Math.max(...rates) - Math.min(...rates) : 0;
				const math = spread > 0.2 ? ` By my arithmetic, the difference between those rates is about ${ctx.money(Math.round((spread / 100) * 600_000 / 100) * 100)} a year on a $600,000 home.` : '';
				return `${lines.join('. ')}. The other builder pages I read print no tax rate, so I leave it blank instead of guessing.${math} ${advice}`;
			},
		},
	],

	comparison: {
		id: 'georgetown-mclaren',
		planName: 'McLaren',
		relationshipIds: [EAST_VIEW, HIGHLAND_WOLF],
		// Both rows are in Georgetown, and the question below assumes Wolf Ranch is the higher one.
		valid: (c) => c.elsewhere.length === 0 && c.high.rel.id === HIGHLAND_WOLF,
		headline: (c) => `Why does the same Highland plan start ${money(c.difference)} higher in ${c.high.rel.communityName}?`,
		explanation: (c) =>
			`Highland Homes sells a floor plan called ${c.spec.planName} in two Georgetown communities, on ${c.low.plan.collection ?? 'lots'} at ${c.low.rel.communityName} and ${c.high.plan.collection ?? 'lots'} at ${c.high.rel.communityName}. Its own pages print the same size range, bedroom count and bath count for both, and different starting prices: ${figure(c.low.plan.price.published)} at ${c.low.rel.communityName} and ${figure(c.high.plan.price.published)} at ${c.high.rel.communityName}.`,
		buyerQuestion:
			'I would ask Highland what the Wolf Ranch price includes that the East View Farms price does not: the lot, the community amenities and fees, the tax rate, or the features that come standard. Get both homes quoted in writing with the same options before deciding the address is worth the difference.',
	},

	faqs: (ctx) => {
		const c = ctx.comparison;
		const under = ctx.rows.filter((r) => { const a = exactAmount(r); return a !== null && a < 350_000; }).sort((a, b) => a.startingPrice.amount! - b.startingPrice.amount!);
		const bands = ctx.rows.filter((r) => r.startingPrice.approx && typeof r.startingPrice.amount === 'number' && r.startingPrice.amount < 350_000);
		const label = (r: BuilderCommunity) => `${ctx.name(r.builderSlug)} at ${r.communityName} (${price(r)})`;
		const wolf = inCommunity(ctx, 'Wolf Ranch');
		const park = inCommunity(ctx, 'Parkside on the River');
		const sunCity = row(ctx, 'del-webb:sun-city-texas');
		const districts = distinct(ctx.rows.map((r) => r.schoolDistrict).filter((d): d is string => Boolean(d) && !/ and /.test(d!)));
		const out = [
			{
				question: 'Which home builders are selling in Georgetown, TX?',
				answer: `On builder pages checked ${ctx.checkedLabel}, ${ctx.builderNames.length} builders show homes for sale in Georgetown: ${ctx.list(ctx.builderNames)}. They are spread across ${ctx.communityNames.length} communities. A builder is listed here only when its own community page shows it selling there.`,
			},
			{
				question: 'Which Georgetown builders publish a starting price under $350,000?',
				answer: under.length
					? `${under.map(label).join(', ')}, as each builder printed it when checked (${ctx.checkedLabel}).${bands.length ? ` ${ctx.list(bands.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName}`))} print${bands.length === 1 ? 's' : ''} a price band instead of a figure.` : ''}${sunCity && under.includes(sunCity) ? ' Sun City Texas is a 55+ community.' : ''} A starting price is before the lot premium, structural options and design selections, so the home you would actually build costs more.`
					: `None of the builders verified in Georgetown (checked ${ctx.checkedLabel}) printed an exact starting price under $350,000. Text me your budget and I will check which finished homes come closest.`,
			},
		];
		if (c) {
			out.push({
				question: `Why is the same Highland floor plan priced differently at ${c.high.rel.communityName} and ${c.low.rel.communityName}?`,
				answer: `Highland Homes advertised its ${c.spec.planName} plan from ${figure(c.low.plan.price.published)} at ${c.low.rel.communityName} and from ${figure(c.high.plan.price.published)} at ${c.high.rel.communityName} (pages checked ${c.verifiedLabel}), a difference of ${ctx.money(c.difference)} for a plan it lists at the same size and bedroom count. The builder does not publish the reason. Lot, community amenities and fees, tax rate and included features can all differ, which is why I would compare itemized written quotes for both.`,
			});
		}
		if (wolf.length) {
			out.push({
				question: 'Which builders are selling in Wolf Ranch in Georgetown?',
				answer: `${ctx.list(wolf.map((r) => `${ctx.name(r.builderSlug)} (${price(r)})`))}, on builder pages checked ${ctx.checkedLabel}. Each builder sells on its own lot widths, so confirm the builder and the lot width behind any price you are quoted.`,
			});
		}
		if (park.length) {
			const closing = park.filter((r) => r.status === 'final-opportunities');
			out.push({
				question: 'Which builders are selling in Parkside on the River?',
				answer: `${ctx.list(park.map((r) => `${ctx.name(r.builderSlug)} (${price(r)})`))}, on builder pages checked ${ctx.checkedLabel}.${closing.length ? ` ${ctx.list(closing.map((r) => ctx.name(r.builderSlug)))} ${closing.length === 1 ? 'describes' : 'describe'} what is left as a final opportunity.` : ''} Ask which specific homes remain before you plan a visit.`,
			});
		}
		if (districts.length > 1) {
			out.push({
				question: 'Which school district serves new homes in Georgetown?',
				answer: `It depends on the community. On pages checked ${ctx.checkedLabel}, builders printed ${ctx.list(districts)} for communities with a Georgetown address. District lines do not follow the city limits and assignments can change, so confirm the exact address with the district.`,
			});
		}
		if (sunCity) {
			out.push({
				question: 'Is there a 55+ community with new homes in Georgetown?',
				answer: `Yes. Del Webb is selling new homes at Sun City Texas, which it describes as a 55+ community. Its page printed a starting price of ${figure(sunCity.startingPrice.published)} when checked (${ctx.checkedLabel}).${sunCity.priceNote ? ` ${sunCity.priceNote.split(' Del Webb describes')[0]}` : ''} Text me before you visit and I will confirm which homes are still available.`,
			});
		}
		out.push({
			question: 'What should I do before visiting a model home in Georgetown?',
			answer: 'Contact your buyer\'s agent before the first visit. Some builders will not recognize an agent who was not registered when you first walked in, and the sales consultant in the model works for the builder. Text me the builder and community, and I will register you, check which homes are still available and ask for the current incentives in writing. Call or text (512) 766-3188.',
		});
		return out;
	},

	nearbyCitySlugs: ['leander', 'cedar-park'],
	comparisonSlugs: ['georgetown-vs-leander', 'georgetown-vs-round-rock'],
	relatedBlog: [
		{ id: 'new-construction-homes-georgetown-2026', label: 'Georgetown new construction guide' },
		{ id: 'georgetown-tx-development-projects', label: 'Georgetown development projects' },
	],
	contentUpdated: '2026-12-24',
};
