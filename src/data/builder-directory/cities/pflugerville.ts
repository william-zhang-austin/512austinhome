// Pflugerville, TX: editorial for /builders/in/pflugerville/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details. Shared wording lives in ./_shared.ts.
import type { BuilderCommunity, DirectoryCity } from '../types';
import {
	faqBeforeVisit, faqCommunity, faqComparison, faqDistrict, faqQuickMoveIn, faqTownhomes, faqUnder, faqWhichBuilders,
	figure, lotPairs, masterPlanObservation, planComparison, present, row, samePlanObservation, schoolDistrictObservation, shortAnswer, taxRateObservation,
} from './_shared';

const CITY = 'Pflugerville';
const SLUG = 'pflugerville';
const GFO_GROVE = 'gfo-home:the-grove-at-blackhawk';
const GFO_CELE = 'gfo-home:enclave-at-cele';
// Rows whose price note spells out a starting price per lot width.
const BY_LOT_WIDTH = ['ashton-woods:the-trails-at-carmel', 'brohn-homes:edgebrooke'];

export const PFLUGERVILLE: DirectoryCity = {
	citySlug: SLUG,
	cityName: CITY,
	status: 'published',
	metaDescription: 'Home builders selling in Pflugerville, TX by community, with each builder\'s published starting price, lot sizes and status, checked on its own page.',

	shortAnswer: (ctx) => shortAnswer(ctx, CITY, SLUG),

	scopeNote: 'This page covers builders selling homes in planned communities, townhomes included. Custom builders who build on land you own, and rental communities, are not on this list.',

	observations: [
		samePlanObservation(CITY),
		{
			heading: 'In Pflugerville the lot width moves the price',
			body: (ctx) => {
				const advice = 'My read: when two prices in one community look far apart, check the lot width before the floor plan. Ask which lot a quoted price is for, and what the premium is on the specific homesite.';
				const pairs = lotPairs(ctx).map((p) => `${ctx.name(p.rel.builderSlug)} prints its ${p.low.name} plan at ${figure(p.low.price.published)} on ${p.low.collection} and ${figure(p.high.price.published)} on ${p.high.collection} in ${p.rel.communityName}, ${ctx.money(p.difference)} apart for the same size and bedroom count.`);
				const byWidth = BY_LOT_WIDTH.map((id) => row(ctx, id))
					.filter((r): r is BuilderCommunity => Boolean(r?.priceNote && r.startingPrice.published))
					.map((r) => `${ctx.name(r.builderSlug)} prints "${r.startingPrice.published}" for ${r.communityName}. ${r.priceNote}`);
				if (!pairs.length && !byWidth.length) return `Several builders sell on more than one lot width inside the same community, and the starting price follows the lot. ${advice}`;
				return `${[...pairs, ...byWidth].join(' ')} ${advice}`;
			},
		},
		masterPlanObservation(['The Grove at Blackhawk', 'The Trails at Carmel']),
		schoolDistrictObservation(CITY, 'Pflugerville ISD'),
		taxRateObservation(CITY),
	],

	comparison: planComparison({
		id: 'pflugerville-gfo-lincoln',
		builder: 'GFO Home',
		planName: 'Lincoln',
		relationshipIds: [GFO_GROVE, GFO_CELE],
		highId: GFO_CELE,
		homeSlug: SLUG,
		lowPlace: 'The Grove at Blackhawk',
		highPlace: 'Enclave at Cele',
	}),

	faqs: (ctx) => present([
		faqWhichBuilders(ctx, CITY),
		faqUnder(ctx, CITY, 350_000),
		faqComparison(ctx, SLUG),
		faqCommunity(ctx, CITY, 'The Grove at Blackhawk'),
		faqCommunity(ctx, CITY, 'The Trails at Carmel'),
		faqDistrict(ctx, CITY),
		faqTownhomes(ctx, CITY),
		faqQuickMoveIn(ctx, CITY),
		faqBeforeVisit(CITY),
	]),

	nearbyCitySlugs: ['round-rock', 'hutto', 'georgetown'],
	comparisonSlugs: ['pflugerville-vs-hutto', 'manor-vs-pflugerville'],
	relatedBlog: [
		{ id: 'new-construction-homes-pflugerville-2026', label: 'Pflugerville new construction guide' },
		{ id: 'pflugerville-new-construction-by-price-2026', label: 'Pflugerville new construction by price' },
	],
	contentUpdated: '2026-12-24',
};
