// Leander, TX: editorial for /builders/in/leander/.
//
// Every number and every count in this file comes from the verified rows (ctx),
// never typed in by hand, so the text cannot disagree with the table and a claim
// disappears when the row behind it does. Facts are the builders' own. Anything that
// is William's judgment says so ("my read", "I would").
// No em dashes. No builder phone, email, address or link.
import type { BuilderCommunity, CityContext, DirectoryCity } from '../types';

const row = (ctx: CityContext, id: string) => ctx.rows.find((r) => r.id === id);
const inCommunity = (ctx: CityContext, name: string) => ctx.rows.filter((r) => r.communityName === name);
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const price = (r: BuilderCommunity) => (r.startingPrice.published ? lower(r.startingPrice.published) : 'a starting price it does not publish');
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const bare = (published: string | null) => (published ?? '').replace(/^Starting at /, '');

export const LEANDER: DirectoryCity = {
	citySlug: 'leander',
	cityName: 'Leander',
	status: 'published',
	metaDescription: 'Home builders selling in Leander, TX by community, with each builder\'s published starting price, home sizes and status, checked on its own page.',

	shortAnswer: (ctx) => {
		const closing = ctx.rows.filter((r) => r.status === 'final-opportunities').length;
		const low = ctx.lowestPrice;
		const c = ctx.comparison;
		const gap = c ? ` The widest gap sits inside one builder: ${ctx.name(c.low.rel.builderSlug)} advertises the same ${c.spec.planName} plan for ${ctx.money(c.difference)} less in ${c.low.rel.communityName} than in ${c.high.rel.communityName}.` : '';
		return `Leander, Texas has ${ctx.builderNames.length} builders selling new homes, on builder pages checked ${ctx.checkedLabel}: ${ctx.list(ctx.builderNames)}.${low ? ` The lowest published starting price ${low.phrase}, at ${low.row.communityName} from ${ctx.name(low.row.builderSlug)}.` : ''}${gap}${closing ? ` Of the ${ctx.rows.length} listings, ${closing} ${closing === 1 ? 'is' : 'are'} down to final opportunities.` : ''}`;
	},

	scopeNote: 'This page covers builders selling homes in planned communities. If you already own land and want a custom builder to build on it, this is not that list.',

	observations: [
		{
			heading: 'Palmera Ridge is closing out',
			body: (ctx) => {
				const rows = inCommunity(ctx, 'Palmera Ridge');
				const closing = rows.filter((r) => r.status === 'final-opportunities');
				if (!rows.length || !closing.length) return 'When a community reaches its last homes, the choice is mostly among homes already built or under way, so the floor plan, lot and selections are largely set. Ask each builder which homes are left and what each one will finish before closing.';
				const who = closing.length === rows.length ? (rows.length === 1 ? 'it now prints' : 'all of them now print') : `${closing.length} of them now print${closing.length === 1 ? 's' : ''}`;
				return `${ctx.list(rows.map((r) => ctx.name(r.builderSlug)))} ${rows.length === 1 ? 'is' : 'are'} still listed in Palmera Ridge, and ${who} "final opportunities" on the builder's own page. Published starting prices there: ${rows.map((r) => `${ctx.name(r.builderSlug)} ${price(r)}`).join(', ')}. My read: at a closeout the choice is mostly among homes already built or under way, so the floor plan, lot and selections are largely set. Ask each builder which homes are left and what each one will finish before closing.`;
			},
		},
		{
			heading: 'Two prices on one builder page',
			body: (ctx) => {
				const parts = ['mi-homes:edgewood-leander', 'david-weekley-homes:leander-estates']
					.map((id) => row(ctx, id))
					.filter((r): r is BuilderCommunity => Boolean(r?.priceNote && r.startingPrice.published))
					.map((r) => `${ctx.name(r.builderSlug)} prints "${r.startingPrice.published}" for ${r.communityName}. ${r.priceNote}`);
				const advice = 'A community headline and a single plan are different numbers, and they are updated at different times. I would ask for the price of the exact plan on the exact lot, in writing, before comparing one community with another.';
				if (!parts.length) return `A builder page can print more than one starting price. ${advice}`;
				return `${parts.join(' ')} ${parts.length > 1 ? 'Neither is' : 'That is not'} an error I can call. ${advice}`;
			},
		},
		{
			heading: 'Leander Estates is a different kind of home',
			body: (ctx) => {
				const dw = row(ctx, 'david-weekley-homes:leander-estates');
				if (!dw || !dw.lot) return 'Compare lot sizes before comparing starting prices. A one-acre homesite and a 50 ft lot are different purchases, and so are their HOA dues and tax rates. Ask for both in writing.';
				const size = dw.sqft ? `, with homes of ${dw.sqft} square feet` : '';
				const costs = dw.hoa && dw.taxRate
					? `Its page also prints the carrying costs, which most builder pages here do not: an HOA of ${dw.hoa} and a total tax rate of ${dw.taxRate}, as the builder lists them. Where a builder publishes neither, I leave it blank instead of guessing. Confirm the current year's rate with the appraisal district before you budget.`
					: 'Ask for the HOA dues and the total tax rate in writing, because most builder pages here do not print them.';
				return `${ctx.name(dw.builderSlug)} describes Leander Estates as ${lower(dw.lot)}${size}. That makes its starting price a poor match for a 50 or 60 ft lot elsewhere in Leander. ${costs}`;
			},
		},
		{
			heading: 'Travisso: check which builder and which collection',
			body: (ctx) => {
				const rows = inCommunity(ctx, 'Travisso');
				const toll = rows.find((r) => r.builderSlug === 'toll-brothers');
				const tm = rows.find((r) => r.builderSlug === 'taylor-morrison');
				const advice = 'When someone quotes you a Travisso price, confirm which builder and which collection it belongs to.';
				if (!rows.length) return `A master-planned community can hold several builders and many collections at very different prices. ${advice}`;
				const lines: string[] = [];
				if (toll) lines.push(`Toll Brothers lists several collections at Travisso, ${price(toll)} for the lowest${toll.priceNote ? ` (${toll.priceNote.replace(/\.$/, '')})` : ''}`);
				if (tm) lines.push(`Taylor Morrison's ${tm.collection ?? 'collection'} there is priced ${price(tm)}`);
				const shared = toll && tm ? ' Both builders use the names Siena and Naples for their own, different collections in the same community.' : '';
				return `${lines.join('. ')}.${shared} ${advice}`;
			},
		},
	],

	comparison: {
		id: 'leander-avemore',
		planName: 'Avemore',
		relationshipIds: ['toll-brothers:travisso', 'toll-brothers:wildspring'],
		// Both rows are in Leander, and the text names the low and high rows from the data.
		valid: (c) => c.elsewhere.length === 0,
		headline: (c) => `Why does the same ${c.spec.planName} plan cost ${money(c.difference)} more in ${c.high.rel.communityName}?`,
		explanation: (c) =>
			`Toll Brothers sells a floor plan called ${c.spec.planName} in ${c.rows.length} Leander communities. Its own pages print the same size, bedroom count and bath count for each, and different starting prices: ${bare(c.low.plan.price.published)} in ${c.low.rel.communityName} and ${bare(c.high.plan.price.published)} in ${c.high.rel.communityName}.`,
		buyerQuestion:
			'I would ask Toll Brothers for the price of each home with the same structural options, on comparable lots, with the finishes you actually want, in writing. The starting price narrows the search. The itemized quotes show what the difference buys: the lot, the community and its fees, or the features included.',
	},

	faqs: (ctx) => {
		// Exact prices only: a band like "from the $740s" cannot be ranked against a dollar figure.
		const under = ctx.rows.filter((r) => typeof r.startingPrice.amount === 'number' && !r.startingPrice.approx && r.startingPrice.amount < 600_000).sort((a, b) => a.startingPrice.amount! - b.startingPrice.amount!);
		const bands = ctx.rows.filter((r) => r.startingPrice.approx && typeof r.startingPrice.amount === 'number' && r.startingPrice.amount < 600_000);
		const palmera = inCommunity(ctx, 'Palmera Ridge');
		const ready = ctx.quickMoveInRows;
		const c = ctx.comparison;
		const out = [
			{
				question: 'Which home builders are selling in Leander, TX?',
				answer: `On builder pages checked ${ctx.checkedLabel}, ${ctx.builderNames.length} builders show homes for sale in Leander: ${ctx.rows.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName}`).join(', ')}. A builder is listed here only when its own community page shows it selling there.`,
			},
			{
				question: 'Which Leander builders publish a starting price under $600,000?',
				answer: under.length
					? `${under.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName} (${price(r)})`).join(', ')}, as each builder printed it when checked (${ctx.checkedLabel}).${bands.length ? ` ${ctx.list(bands.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName}`))} print${bands.length === 1 ? 's' : ''} a price band instead of a figure.` : ''} A starting price is before the lot premium, structural options and design selections, so the home you would actually build costs more.`
					: `None of the builders verified in Leander (checked ${ctx.checkedLabel}) printed an exact starting price under $600,000. Text me your budget and I will check which finished homes come closest.`,
			},
		];
		if (c) {
			out.push({
				question: `Why is the same Toll Brothers floor plan priced differently at ${c.high.rel.communityName} and ${c.low.rel.communityName}?`,
				answer: `Toll Brothers advertised its ${c.spec.planName} plan from ${bare(c.low.plan.price.published)} in ${c.low.rel.communityName} and from ${bare(c.high.plan.price.published)} in ${c.high.rel.communityName} (pages checked ${c.verifiedLabel}), a difference of ${ctx.money(c.difference)} for a plan it lists at the same size and bedroom count. The builder does not publish the reason. Lot, community amenities and fees, and included features can all differ, which is why I would compare itemized written quotes for both.`,
			});
		}
		if (palmera.length) {
			const closing = palmera.filter((r) => r.status === 'final-opportunities').length;
			out.push({
				question: 'Which builders are still selling in Palmera Ridge?',
				answer: `${ctx.list(palmera.map((r) => `${ctx.name(r.builderSlug)} (${price(r)})`))}, on builder pages checked ${ctx.checkedLabel}.${closing === palmera.length ? ' Each describes what is left as final opportunities.' : closing ? ` ${closing} of them describe${closing === 1 ? 's' : ''} what is left as final opportunities.` : ''} Ask which specific homes remain before you plan a visit.`,
			});
		}
		out.push({
			question: 'Which Leander builders have move-in ready homes?',
			answer: ready.length
				? `These builders listed homes that are finished or close to it when checked (${ctx.checkedLabel}): ${ctx.list([...new Set(ready.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName}`))])}. Finished homes sell and get repriced week to week, so send me the address and I will confirm it is still available and what the builder will put in writing.`
				: `None of the Leander builder pages listed a move-in ready home when checked (${ctx.checkedLabel}).`,
		});
		out.push({
			question: 'What should I do before visiting a model home in Leander?',
			answer: 'Contact your buyer\'s agent before the first visit. Some builders will not recognize an agent who was not registered when you first walked in, and the sales consultant in the model works for the builder. Text me the builder and community, and I will register you, check which homes are still available and ask for the current incentives in writing. Call or text (512) 766-3188.',
		});
		return out;
	},

	nearbyCitySlugs: ['cedar-park', 'georgetown'],
	comparisonSlugs: ['leander-vs-cedar-park', 'georgetown-vs-leander'],
	relatedBlog: [{ id: 'leander-tx-development-projects', label: 'Leander development projects' }],
	contentUpdated: '2026-12-24',
};
