// Manor, TX: editorial for /builders/in/manor/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details. Shared wording lives in ./_shared.ts.
import type { DirectoryCity } from '../types';
import {
	faqBeforeVisit, faqCommunity, faqComparison, faqDistrict, faqQuickMoveIn, faqTownhomes, faqUnder, faqWhichBuilders,
	headlineObservation, masterPlanObservation, planComparison, present, samePlanObservation, schoolDistrictObservation, shortAnswer, taxRateObservation,
} from './_shared';

const CITY = 'Manor';
const SLUG = 'manor';
const CHESMAR_NEWHAVEN = 'chesmar-homes:newhaven';
const CHESMAR_CRESCENT = 'chesmar-homes:crescent-bluff';

export const MANOR: DirectoryCity = {
	citySlug: SLUG,
	cityName: CITY,
	status: 'published',
	metaDescription: 'Home builders selling in Manor, TX by community, with each builder\'s published starting price, printed tax rate and status, checked on its own page.',

	shortAnswer: (ctx) => shortAnswer(ctx, CITY, SLUG),

	scopeNote: 'This page covers builders selling homes in planned communities. Custom builders who build on land you own, and rental communities, are not on this list.',

	observations: [
		masterPlanObservation(['Carillon', 'Newhaven', 'Lagos Reserve']),
		samePlanObservation(CITY),
		headlineObservation(['mi-homes:carillon', 'pacesetter-homes:whisper-valley', 'westin-homes:newhaven', 'gfo-home:whisper-valley']),
		taxRateObservation(CITY),
		schoolDistrictObservation(CITY, 'Manor ISD'),
	],

	// Chesmar's Hampton across three cities. Closeout rows are left out so the comparison does not expire early.
	comparison: planComparison({
		id: 'manor-chesmar-hampton',
		builder: 'Chesmar Homes',
		planName: 'Hampton',
		relationshipIds: [CHESMAR_NEWHAVEN, 'chesmar-homes:university-heights', CHESMAR_CRESCENT],
		highId: CHESMAR_CRESCENT,
		lowId: CHESMAR_NEWHAVEN,
		homeSlug: SLUG,
		lowPlace: 'Newhaven',
		highPlace: 'Crescent Bluff',
	}),

	faqs: (ctx) => present([
		faqWhichBuilders(ctx, CITY),
		faqUnder(ctx, CITY, 300_000),
		faqComparison(ctx, SLUG),
		faqCommunity(ctx, CITY, 'Carillon'),
		faqCommunity(ctx, CITY, 'Newhaven'),
		faqCommunity(ctx, CITY, 'Lagos Reserve'),
		faqCommunity(ctx, CITY, 'Whisper Valley'),
		faqDistrict(ctx, CITY),
		faqTownhomes(ctx, CITY),
		faqQuickMoveIn(ctx, CITY),
		faqBeforeVisit(CITY),
	]),

	nearbyCitySlugs: ['pflugerville', 'hutto', 'elgin', 'austin'],
	comparisonSlugs: ['manor-vs-pflugerville'],
	relatedBlog: [
		{ id: 'new-construction-homes-manor-2026', label: 'Manor new construction guide' },
		{ id: 'manor-new-construction-by-price-2026', label: 'Manor new construction by price' },
	],
	contentUpdated: '2026-12-24',
};
