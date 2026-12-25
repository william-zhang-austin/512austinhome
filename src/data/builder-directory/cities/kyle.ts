// Kyle, TX: editorial for /builders/in/kyle/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details. Shared wording lives in ./_shared.ts.
import type { DirectoryCity } from '../types';
import {
	closeoutObservation, faqBeforeVisit, faqCommunity, faqComparison, faqDistrict, faqQuickMoveIn, faqTownhomes, faqUnder, faqWhichBuilders,
	headlineObservation, masterPlanObservation, planComparison, present, schoolDistrictObservation, shortAnswer, taxRateObservation,
} from './_shared';

const CITY = 'Kyle';
const SLUG = 'kyle';

export const KYLE: DirectoryCity = {
	citySlug: SLUG,
	cityName: CITY,
	status: 'published',
	metaDescription: 'Home builders selling in Kyle, TX by community, with each builder\'s published starting price, lot sizes and status, checked on its own page.',

	shortAnswer: (ctx) => shortAnswer(ctx, CITY, SLUG),

	scopeNote: 'This page covers builders selling homes and townhomes in planned communities. Custom builders who build on land you own are not on this list.',

	observations: [
		masterPlanObservation(['6 Creeks', 'Crosswinds']),
		headlineObservation(['lennar:waterstone', 'chesmar-homes:6-creeks', 'perry-homes:6-creeks', 'lennar:plum-creek-north']),
		closeoutObservation(),
		taxRateObservation(CITY),
		schoolDistrictObservation(CITY, 'Hays CISD'),
	],

	comparison: planComparison({
		id: 'kyle-perry-2776w',
		builder: 'Perry Homes',
		planName: 'Design 2776W',
		relationshipIds: ['perry-homes:crosswinds', 'perry-homes:6-creeks'],
		highId: 'perry-homes:6-creeks',
		homeSlug: SLUG,
		lowPlace: 'Crosswinds',
		highPlace: '6 Creeks',
	}),

	faqs: (ctx) => present([
		faqWhichBuilders(ctx, CITY),
		faqUnder(ctx, CITY, 300_000),
		faqComparison(ctx, SLUG),
		faqCommunity(ctx, CITY, '6 Creeks'),
		faqCommunity(ctx, CITY, 'Crosswinds'),
		faqCommunity(ctx, CITY, 'Anthem'),
		faqDistrict(ctx, CITY),
		faqTownhomes(ctx, CITY),
		faqQuickMoveIn(ctx, CITY),
		faqBeforeVisit(CITY),
	]),

	nearbyCitySlugs: ['san-marcos', 'dripping-springs', 'austin'],
	comparisonSlugs: [],
	relatedBlog: [{ id: 'moving-to-kyle-texas', label: 'Moving to Kyle, Texas' }],
	contentUpdated: '2026-12-24',
};
