// Hutto, TX: editorial for /builders/in/hutto/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details. Shared wording lives in ./_shared.ts.
import type { BuilderCommunity, DirectoryCity } from '../types';
import {
	faqBeforeVisit, faqCommunity, faqComparison, faqDistrict, faqQuickMoveIn, faqUnder, faqWhichBuilders,
	figure, masterPlanObservation, planComparison, present, row, schoolDistrictObservation, shortAnswer, taxRateObservation, word,
} from './_shared';

const CITY = 'Hutto';
const SLUG = 'hutto';
const FIREFLY = 'lennar:firefly-pointe';
const WINFIELD = 'lennar:winfield-park';
const DRB_HERITAGE = 'drb-homes:heritage-mill';
const DRB_PARKSIDE = 'drb-homes:parkside-on-the-river';
// Rows whose price note explains that the headline is not a floor plan price.
const HEADLINE_ROWS = ['westin-homes:flora', 'taylor-morrison:emory-crossing', WINFIELD, 'highland-homes:flora'];

export const HUTTO: DirectoryCity = {
	citySlug: SLUG,
	cityName: CITY,
	status: 'published',
	metaDescription: 'Home builders selling in Hutto, TX by community, with each builder\'s published starting price, printed tax rate and status, checked on its own page.',

	shortAnswer: (ctx) => shortAnswer(ctx, CITY, SLUG),

	scopeNote: 'This page covers builders selling homes in planned communities. Custom builders who build on land you own, and rental communities, are not on this list.',

	observations: [
		{
			heading: 'In Hutto the lower price can come with the higher tax rate',
			body: (ctx) => {
				const advice = 'My read: in Hutto, compare the monthly payment with taxes included, not the sticker. These are the approximate rates Lennar prints, so confirm the current rate for the exact lot with the appraisal district.';
				const generic = `Hutto communities sit in different utility districts, so two neighborhoods with similar prices can carry very different tax rates. ${advice}`;
				const pairs = [row(ctx, FIREFLY), row(ctx, WINFIELD)]
					.map((rel) => ({ rel, plan: rel?.plans?.find((p) => p.name === 'Idlewood') }))
					.filter((x): x is { rel: BuilderCommunity; plan: NonNullable<BuilderCommunity['plans']>[number] } => Boolean(x.rel?.taxRate && x.plan && typeof x.plan.price.amount === 'number' && !x.plan.price.approx));
				if (pairs.length < 2 || `${pairs[0].plan.sqft}|${pairs[0].plan.beds}` !== `${pairs[1].plan.sqft}|${pairs[1].plan.beds}`) return generic;
				const [low, high] = [...pairs].sort((a, b) => a.plan.price.amount! - b.plan.price.amount!);
				const difference = high.plan.price.amount! - low.plan.price.amount!;
				const rateGap = parseFloat(low.rel.taxRate!) - parseFloat(high.rel.taxRate!);
				if (!(difference > 0) || !(rateGap > 0)) return generic;
				const annual = Math.round(((rateGap / 100) * low.plan.price.amount!) / 100) * 100;
				const years = Math.ceil(difference / annual);
				return `Lennar sells its ${low.plan.name} plan in both ${high.rel.communityName} and ${low.rel.communityName}, at the same size and bedroom count: ${figure(high.plan.price.published)} in ${high.rel.communityName} and ${figure(low.plan.price.published)} in ${low.rel.communityName}, ${ctx.money(difference)} apart. Its pages also print an approximate tax rate of ${high.rel.taxRate} for ${high.rel.communityName} and ${low.rel.taxRate} for ${low.rel.communityName}. By my arithmetic, the higher rate adds about ${ctx.money(annual)} a year on the lower-priced home, which passes the ${ctx.money(difference)} price difference in about ${word(years)} years. ${advice}`;
			},
		},
		masterPlanObservation(['Flora']),
		{
			heading: 'The headline price is often not a floor plan price',
			body: (ctx) => {
				const parts = HEADLINE_ROWS.map((id) => row(ctx, id))
					.filter((r): r is BuilderCommunity => Boolean(r?.priceNote && r.startingPrice.published))
					.map((r) => `${ctx.name(r.builderSlug)} prints "${r.startingPrice.published}" for ${r.communityName}. ${r.priceNote}`);
				const advice = 'A community headline can be a finished home, a discounted home or a number from a different page. I would ask for the price of the exact plan on the exact lot, in writing, before comparing one community with another.';
				if (!parts.length) return `A builder page can print more than one starting price. ${advice}`;
				return `${parts.join(' ')} ${parts.length > 1 ? 'None of these is' : 'That is not'} an error I can call. ${advice}`;
			},
		},
		taxRateObservation(CITY),
		schoolDistrictObservation(CITY, 'Hutto ISD'),
	],

	comparison: planComparison({
		id: 'hutto-drb-mahogany',
		builder: 'DRB Homes',
		planName: 'Mahogany',
		relationshipIds: [DRB_HERITAGE, 'drb-homes:oaks-at-san-gabriel', 'drb-homes:preserve-at-lakeside-meadows', DRB_PARKSIDE],
		highId: DRB_PARKSIDE,
		lowId: DRB_HERITAGE,
		homeSlug: SLUG,
		lowPlace: 'Heritage Mill',
		highPlace: 'Parkside on the River',
	}),

	faqs: (ctx) => present([
		faqWhichBuilders(ctx, CITY),
		faqUnder(ctx, CITY, 300_000),
		faqComparison(ctx, SLUG),
		faqCommunity(ctx, CITY, 'Flora'),
		faqCommunity(ctx, CITY, 'Heritage Mill'),
		faqCommunity(ctx, CITY, 'Prairie Winds'),
		faqCommunity(ctx, CITY, 'Rolling Glen'),
		faqDistrict(ctx, CITY),
		faqQuickMoveIn(ctx, CITY),
		faqBeforeVisit(CITY),
	]),

	nearbyCitySlugs: ['pflugerville', 'round-rock', 'georgetown'],
	comparisonSlugs: ['pflugerville-vs-hutto'],
	relatedBlog: [
		{ id: 'new-construction-homes-hutto-2026', label: 'Hutto new construction guide' },
		{ id: 'hutto-new-construction-by-price-2026', label: 'Hutto new construction by price' },
	],
	contentUpdated: '2026-12-24',
};
