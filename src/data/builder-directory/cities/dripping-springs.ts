// Dripping Springs, TX: editorial for /builders/in/dripping-springs/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details. Shared wording lives in ./_shared.ts.
import type { DirectoryCity } from '../types';
import {
	closeoutObservation, faqBeforeVisit, faqCommunity, faqComparison, faqDistrict, faqQuickMoveIn, faqUnder, faqWhichBuilders,
	headlineObservation, planComparison, present, priceLadderObservation, schoolDistrictObservation, shortAnswer, taxRateObservation,
} from './_shared';

const CITY = 'Dripping Springs';
const SLUG = 'dripping-springs';

export const DRIPPING_SPRINGS: DirectoryCity = {
	citySlug: SLUG,
	cityName: CITY,
	status: 'published',
	metaDescription: 'Home builders selling in Dripping Springs, TX by community, with each builder\'s published starting price, lot sizes and status, on its own page.',

	shortAnswer: (ctx) => shortAnswer(ctx, CITY, SLUG),

	scopeNote: 'This page covers builders selling homes in planned communities. Custom builders who build on land you own are not on this list.',

	observations: [
		priceLadderObservation(CITY),
		closeoutObservation(),
		headlineObservation(['mi-homes:heritage', 'meritage-homes:big-sky-ranch']),
		taxRateObservation(CITY),
		schoolDistrictObservation(CITY, 'Dripping Springs ISD'),
	],

	comparison: planComparison({
		id: 'dripping-springs-ashton-travis',
		builder: 'Ashton Woods',
		planName: 'Travis',
		relationshipIds: ['ashton-woods:la-cima', 'ashton-woods:the-trails-at-carmel', 'ashton-woods:cannon-ranch'],
		highId: 'ashton-woods:cannon-ranch',
		homeSlug: SLUG,
		lowPlace: 'La Cima',
		highPlace: 'Cannon Ranch',
	}),

	faqs: (ctx) => present([
		faqWhichBuilders(ctx, CITY),
		faqUnder(ctx, CITY, 450_000),
		faqComparison(ctx, SLUG),
		faqCommunity(ctx, CITY, 'Heritage'),
		faqDistrict(ctx, CITY),
		faqQuickMoveIn(ctx, CITY),
		faqBeforeVisit(CITY),
	]),

	nearbyCitySlugs: ['kyle', 'san-marcos', 'austin'],
	comparisonSlugs: [],
	relatedBlog: [{ id: 'new-construction-homes-dripping-springs-2026', label: 'Dripping Springs new construction guide' }, { id: 'dripping-springs-new-construction-by-price-2026', label: 'Dripping Springs new construction by price' }],
	contentUpdated: '2026-12-24',
};
