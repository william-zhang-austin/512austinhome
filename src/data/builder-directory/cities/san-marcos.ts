// San Marcos, TX: editorial for /builders/in/san-marcos/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details. Shared wording lives in ./_shared.ts.
import type { DirectoryCity } from '../types';
import {
	closeoutObservation, faq55, faqBeforeVisit, faqCommunity, faqComparison, faqDistrict, faqQuickMoveIn, faqUnder, faqWhichBuilders,
	headlineObservation, masterPlanObservation, planComparison, present, schoolDistrictObservation, shortAnswer, taxRateObservation,
} from './_shared';

const CITY = 'San Marcos';
const SLUG = 'san-marcos';

export const SAN_MARCOS: DirectoryCity = {
	citySlug: SLUG,
	cityName: CITY,
	status: 'published',
	metaDescription: 'Home builders selling in San Marcos, TX by community, with each builder\'s published starting price, printed tax rate and status, on its own page.',

	shortAnswer: (ctx) => shortAnswer(ctx, CITY, SLUG),

	scopeNote: 'This page covers builders selling homes in planned communities, including one 55+ community. Custom builders who build on land you own are not on this list.',

	observations: [
		masterPlanObservation(['La Cima', 'Trace']),
		headlineObservation(['lennar:river-bridge-ranch', 'drb-homes:whisper-south', 'highland-homes:la-cima']),
		taxRateObservation(CITY),
		schoolDistrictObservation(CITY, 'San Marcos CISD'),
		closeoutObservation(),
	],

	comparison: planComparison({
		id: 'san-marcos-perry-2776w',
		builder: 'Perry Homes',
		planName: 'Design 2776W',
		relationshipIds: ['perry-homes:la-cima', 'perry-homes:crosswinds', 'perry-homes:6-creeks'],
		highId: 'perry-homes:6-creeks',
		lowId: 'perry-homes:la-cima',
		homeSlug: SLUG,
		lowPlace: 'La Cima',
		highPlace: '6 Creeks',
	}),

	faqs: (ctx) => present([
		faqWhichBuilders(ctx, CITY),
		faqUnder(ctx, CITY, 300_000),
		faqComparison(ctx, SLUG),
		faqCommunity(ctx, CITY, 'La Cima'),
		faqCommunity(ctx, CITY, 'Trace'),
		faq55(ctx, CITY),
		faqDistrict(ctx, CITY),
		faqQuickMoveIn(ctx, CITY),
		faqBeforeVisit(CITY),
	]),

	nearbyCitySlugs: ['kyle', 'dripping-springs', 'austin'],
	comparisonSlugs: [],
	relatedBlog: [],
	contentUpdated: '2026-12-24',
};
