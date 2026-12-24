// Cedar Park, TX: editorial for /builders/in/cedar-park/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details.
import type { BuilderCommunity, CityContext, DirectoryCity } from '../types';

const row = (ctx: CityContext, id: string) => ctx.rows.find((r) => r.id === id);
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const price = (r: BuilderCommunity) => (r.startingPrice.published ? lower(r.startingPrice.published) : 'a starting price it does not publish');
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const bare = (published: string | null) => (published ?? '').replace(/^Starting at /, '');
const NOT_PUBLISHED = 'not published by the builder';

const CROSS_CREEK = 'brohn-homes:cross-creek-cedar-park';
const CRESTLINE = 'toll-brothers:crestline-at-brushy-creek';
const HIDDEN_CREEKS = 'toll-brothers:hidden-creeks-at-lakewood-park';

export const CEDAR_PARK: DirectoryCity = {
	citySlug: 'cedar-park',
	cityName: 'Cedar Park',
	status: 'published',
	metaDescription: 'Home builders selling in Cedar Park, TX by community, with published starting prices, school district and what is still available, dated.',

	shortAnswer: (ctx) => {
		const closing = ctx.rows.filter((r) => r.status === 'final-opportunities').length;
		const c = ctx.comparison;
		// The comparison is only valid when the Cedar Park row is the most expensive (see `valid` below).
		const gap = c ? ` Toll Brothers advertises its ${c.spec.planName} plan from ${bare(c.high.plan.price.published)} at ${c.high.rel.communityName}, ${ctx.money(c.difference)} more than the same plan at ${c.low.rel.communityName} in Leander.` : '';
		return `Cedar Park has a short list of new-home builders. On builder pages checked ${ctx.checkedLabel}, ${ctx.builderNames.length} ${ctx.builderNames.length === 1 ? 'builder shows' : 'builders show'} homes for sale: ${ctx.rows.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName}`).join(', ')}.${closing ? ` Of the ${ctx.rows.length} listings, ${closing} ${closing === 1 ? 'is' : 'are'} down to final opportunities.` : ''}${gap}`;
	},

	scopeNote: 'This page covers builders selling homes in planned communities. Cedar Park also has custom builders who build on land you own, and they are not on this list.',

	observations: [
		{
			heading: 'Check what is actually left before you drive out',
			body: (ctx) => {
				const closing = ctx.rows.filter((r) => r.status === 'final-opportunities');
				const advice = 'My read: in a closeout the headline price describes the community\'s history more than the homes you can still buy. Ask for the list of remaining homes with each one\'s price and completion date.';
				if (!closing.length) return `When a community is in its last homes, the headline price can describe homes that are already sold. ${advice}`;
				const parts = closing.map((r) => `${ctx.name(r.builderSlug)} prints "${r.statusQuote}" for ${r.communityName}${r.remainingNote && r.startingPrice.published ? `, and its page still shows "${r.startingPrice.published}". ${r.remainingNote}` : '.'}`);
				return `${parts.join(' ')} ${advice}`;
			},
		},
		{
			heading: 'A Cedar Park address does not settle the school district',
			body: (ctx) => {
				const byDistrict = new Map<string, string[]>();
				for (const r of ctx.rows) {
					if (!r.schoolDistrict) continue;
					byDistrict.set(r.schoolDistrict, [...(byDistrict.get(r.schoolDistrict) ?? []), r.communityName]);
				}
				if (byDistrict.size < 2) return 'School district lines do not follow city limits here. Confirm the district and the campuses for the exact address with the district itself before you write an offer.';
				return `The builders print different districts for communities that all carry a Cedar Park address: ${[...byDistrict.entries()].map(([d, names]) => `${ctx.list(names)} as ${d}`).join(', and ')}. That is what each builder's page says, and school assignments can change. Confirm the district and the campuses for the exact address with the district before you write an offer.`;
			},
		},
		{
			heading: 'There is a wide gap in the middle of the price range',
			body: (ctx) => {
				const sorted = ctx.rows.filter((r) => typeof r.startingPrice.amount === 'number' && r.startingPrice.published).sort((a, b) => a.startingPrice.amount! - b.startingPrice.amount!);
				const fallback = 'Cedar Park has few new-home communities, and the published prices cluster at the low and high ends. If your budget falls between them, compare the Leander builders next door.';
				if (sorted.length < 2) return fallback;
				// The widest step between two neighbouring published prices.
				let at = 0;
				for (let i = 1; i < sorted.length - 1; i++) if (sorted[i + 1].startingPrice.amount! - sorted[i].startingPrice.amount! > sorted[at + 1].startingPrice.amount! - sorted[at].startingPrice.amount!) at = i;
				const below = sorted[at];
				const above = sorted[at + 1];
				if (above.startingPrice.amount! - below.startingPrice.amount! < 150_000) return fallback;
				return `${below.communityName} is priced ${price(below)}, and the next published starting price in Cedar Park is ${price(above)} at ${above.communityName}. I found no builder selling between those two when I checked (${ctx.checkedLabel}). If your budget sits in that gap, the Leander builders next door are the closest alternative.`;
			},
		},
		{
			heading: 'Crestline and Hidden Creeks are not the same Toll Brothers product',
			body: (ctx) => {
				const cr = row(ctx, CRESTLINE);
				const hc = row(ctx, HIDDEN_CREEKS);
				const advice = 'Pick the lot width and the district first, then the plan.';
				if (!cr || !hc) return `Toll Brothers sells different collections in each community, on different lot widths. Compare the collection, not only the builder name. ${advice}`;
				const c = ctx.comparison;
				const planLine = c && c.local.some((x) => x.rel.id === CRESTLINE) && !hc.plans?.some((p) => p.name === c.spec.planName) ? ` The floor plans differ too: the ${c.spec.planName} plan in the comparison above is offered at Crestline and not at Hidden Creeks.` : '';
				return `Toll Brothers describes Crestline at Brushy Creek as ${cr.lot ?? `lot sizes ${NOT_PUBLISHED}`}, priced ${price(cr)}, and Hidden Creeks at Lakewood Park as ${hc.lot ?? `lot sizes ${NOT_PUBLISHED}`}, priced ${price(hc)}.${planLine} ${advice}`;
			},
		},
	],

	comparison: {
		id: 'cedar-park-avemore',
		planName: 'Avemore',
		relationshipIds: ['toll-brothers:travisso', 'toll-brothers:wildspring', CRESTLINE],
		// The headline says Cedar Park is higher, so it only holds while the Cedar Park row is the most expensive.
		valid: (c) => c.local.length === 1 && c.high.rel.citySlug === 'cedar-park' && c.elsewhere.length >= 1 && c.elsewhere.every((r) => r.rel.citySlug === 'leander'),
		headline: (c) => `Why does the same Toll Brothers plan start ${money(c.difference)} higher in Cedar Park?`,
		explanation: (c) => {
			const prices = new Set(c.rows.map((r) => r.plan.price.amount)).size;
			return `Toll Brothers sells a floor plan called ${c.spec.planName} at ${c.high.rel.communityName} in Cedar Park and in ${c.elsewhere.length === 1 ? 'one Leander community' : `${c.elsewhere.length} Leander communities`}. Its own pages print the same size, bedroom count and bath count for each, and ${prices === c.rows.length ? `${prices} different starting prices` : 'different starting prices'}.`;
		},
		buyerQuestion:
			'I would ask what the higher Cedar Park price includes that the Leander price does not: the lot, the location, the school district the builder prints, or the features that come standard. Get each home quoted in writing with the same options before deciding the address is worth the difference.',
	},

	faqs: (ctx) => {
		const cc = row(ctx, CROSS_CREEK);
		const cr = row(ctx, CRESTLINE);
		const hc = row(ctx, HIDDEN_CREEKS);
		const c = ctx.comparison;
		const districts = ctx.rows.filter((r) => r.schoolDistrict);
		const out = [
			{
				question: 'Which home builders are selling in Cedar Park, TX?',
				answer: `On builder pages checked ${ctx.checkedLabel}, ${ctx.builderNames.length} ${ctx.builderNames.length === 1 ? 'builder shows' : 'builders show'} homes for sale in Cedar Park: ${ctx.rows.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName} (${price(r)})`).join(', ')}. A builder is listed here only when its own community page shows it selling there.`,
			},
		];
		if (cc) {
			out.push({
				question: 'What is still available at Cross Creek in Cedar Park?',
				answer: `When I checked (${ctx.checkedLabel}), Brohn Homes printed "${cc.statusQuote}" for Cross Creek.${cc.remainingNote ? ` ${cc.remainingNote}` : ''}${cc.startingPrice.published ? ` The community headline reads "${cc.startingPrice.published}".` : ''} The last homes in a community can sell within days, so text me before you plan a visit and I will check what is left before you go.`,
			});
		}
		if (cr && hc) {
			const where = (r: BuilderCommunity) => `${r.lot ? ` on ${r.lot}` : ''}${r.schoolDistrict ? `, printed as ${r.schoolDistrict}` : ''}`;
			out.push({
				question: 'How do Crestline at Brushy Creek and Hidden Creeks at Lakewood Park differ?',
				answer: `Both are Toll Brothers communities in Cedar Park. Crestline at Brushy Creek is priced ${price(cr)}${where(cr)}. Hidden Creeks at Lakewood Park is priced ${price(hc)}${where(hc)}${hc.status === 'final-opportunities' ? ', and Toll Brothers labels it a final opportunity' : ''}. Figures are as Toll Brothers published them when checked (${ctx.checkedLabel}).`,
			});
		}
		if (districts.length) {
			out.push({
				question: 'Which school district serves new homes in Cedar Park?',
				answer: `It depends on the community. The builders' own pages print ${districts.map((r) => `${r.schoolDistrict} for ${r.communityName}`).join(', ')} (checked ${ctx.checkedLabel}). District lines do not follow the city limits and assignments can change, so confirm the exact address with the district.`,
			});
		}
		if (c) {
			out.push({
				question: 'Why does the same Toll Brothers plan cost more in Cedar Park than in Leander?',
				answer: `Toll Brothers advertised its ${c.spec.planName} plan from ${c.rows.map((r) => `${bare(r.plan.price.published)} at ${r.rel.communityName}`).join(', ')} (pages checked ${c.verifiedLabel}). That is a spread of ${ctx.money(c.difference)} for a plan it lists at the same size and bedroom count. The builder does not publish the reason. Lot, location, school district and included features can all differ, so compare itemized written quotes.`,
			});
		}
		out.push({
			question: 'What should I do before visiting a model home in Cedar Park?',
			answer: 'Contact your buyer\'s agent before the first visit. Some builders will not recognize an agent who was not registered when you first walked in, and the sales consultant in the model works for the builder. Text me the builder and community, and I will register you, confirm which homes are still available and ask for the current incentives in writing. Call or text (512) 766-3188.',
		});
		return out;
	},

	nearbyCitySlugs: ['leander', 'georgetown'],
	comparisonSlugs: ['leander-vs-cedar-park', 'round-rock-vs-cedar-park'],
	relatedBlog: [],
	contentUpdated: '2026-12-24',
};
