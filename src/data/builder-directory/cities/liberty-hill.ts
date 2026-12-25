// Liberty Hill, TX: editorial for /builders/in/liberty-hill/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details. Shared wording lives in ./_shared.ts.
import type { DirectoryCity } from '../types';
import {
	faq55, faqBeforeVisit, faqCommunity, faqComparison, faqDistrict, faqQuickMoveIn, faqUnder, faqWhichBuilders,
	headlineObservation, masterPlanObservation, planComparison, present, samePlanObservation, schoolDistrictObservation, shortAnswer, taxRateObservation,
} from './_shared';

const CITY = 'Liberty Hill';
const SLUG = 'liberty-hill';
const WESTIN_LARIAT = 'westin-homes:lariat';
const WESTIN_SRR = 'westin-homes:santa-rita-ranch';

export const LIBERTY_HILL: DirectoryCity = {
	citySlug: SLUG,
	cityName: CITY,
	status: 'published',
	metaDescription: 'Home builders selling in Liberty Hill, TX by community, with each builder\'s published starting price, lot sizes and status, checked on its own page.',

	shortAnswer: (ctx) => shortAnswer(ctx, CITY, SLUG),

	scopeNote: 'This page covers builders selling homes in planned communities, including one 55+ community and acreage communities. Custom builders who build on land you own are not on this list.',

	observations: [
		masterPlanObservation(['Santa Rita Ranch', 'Lariat']),
		samePlanObservation(CITY),
		headlineObservation(['westin-homes:lariat', 'taylor-morrison:stonewall-ranch', 'gfo-home:lariat', 'brohn-homes:cascade']),
		taxRateObservation(CITY),
		schoolDistrictObservation(CITY, 'Liberty Hill ISD'),
	],

	comparison: planComparison({
		id: 'liberty-hill-westin-cameron',
		builder: 'Westin Homes',
		planName: 'The Cameron',
		relationshipIds: [WESTIN_LARIAT, WESTIN_SRR],
		highId: WESTIN_SRR,
		homeSlug: SLUG,
		lowPlace: 'Lariat',
		highPlace: 'Santa Rita Ranch',
	}),

	faqs: (ctx) => present([
		faqWhichBuilders(ctx, CITY),
		faqUnder(ctx, CITY, 350_000),
		faqComparison(ctx, SLUG),
		faqCommunity(ctx, CITY, 'Santa Rita Ranch'),
		faqCommunity(ctx, CITY, 'Lariat'),
		faqCommunity(ctx, CITY, 'Clearwater Ranch'),
		faq55(ctx, CITY),
		faqDistrict(ctx, CITY),
		faqQuickMoveIn(ctx, CITY),
		faqBeforeVisit(CITY),
	]),

	nearbyCitySlugs: ['leander', 'georgetown', 'cedar-park'],
	comparisonSlugs: [],
	relatedBlog: [],
	contentUpdated: '2026-12-24',
};
