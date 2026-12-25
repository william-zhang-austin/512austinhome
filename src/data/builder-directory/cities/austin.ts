// Austin, TX: editorial for /builders/in/austin/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details. Shared wording lives in ./_shared.ts.
import type { DirectoryCity } from '../types';
import {
	closeoutObservation, faqBeforeVisit, faqCommunity, faqComparison, faqDistrict, faqQuickMoveIn, faqTownhomes, faqUnder, faqWhichBuilders,
	headlineObservation, masterPlanObservation, planComparison, present, schoolDistrictObservation, shortAnswer, taxRateObservation,
} from './_shared';

const CITY = 'Austin';
const SLUG = 'austin';
const TROPHY_EVELYN = 'trophy-signature-homes:evelyn';

export const AUSTIN: DirectoryCity = {
	citySlug: SLUG,
	cityName: CITY,
	status: 'published',
	metaDescription: 'Home builders selling in Austin, TX by community, with each builder\'s published starting price, school district and status, checked on its own page.',

	shortAnswer: (ctx) => shortAnswer(ctx, CITY, SLUG),

	scopeNote: 'This page lists communities a builder prints with an Austin address, whatever the school district. Condo towers, infill homes on single lots and custom builders who build on land you own are not on this list.',

	observations: [
		schoolDistrictObservation(CITY, 'Austin ISD'),
		masterPlanObservation(['Easton Park', 'Goodnight Ranch']),
		headlineObservation(['brookfield-residential:easton-park', 'highland-homes:goodnight-ranch', 'terrata-homes:whisper-valley', TROPHY_EVELYN]),
		taxRateObservation(CITY),
		closeoutObservation(),
	],

	// Trophy's Diamond in three cities, Austin the highest.
	comparison: planComparison({
		id: 'austin-trophy-diamond',
		builder: 'Trophy Signature Homes',
		planName: 'Diamond',
		relationshipIds: ['trophy-signature-homes:trinity-ranch', 'trophy-signature-homes:prairie-winds', TROPHY_EVELYN],
		highId: TROPHY_EVELYN,
		homeSlug: SLUG,
		lowPlace: 'Trinity Ranch',
		highPlace: 'Evelyn',
	}),

	faqs: (ctx) => present([
		faqWhichBuilders(ctx, CITY),
		faqUnder(ctx, CITY, 350_000),
		faqComparison(ctx, SLUG),
		faqCommunity(ctx, CITY, 'Easton Park'),
		faqCommunity(ctx, CITY, 'Goodnight Ranch'),
		faqCommunity(ctx, CITY, 'Evelyn'),
		faqCommunity(ctx, CITY, 'Cloverleaf'),
		faqDistrict(ctx, CITY),
		faqTownhomes(ctx, CITY),
		faqQuickMoveIn(ctx, CITY),
		faqBeforeVisit(CITY),
	]),

	nearbyCitySlugs: ['manor', 'pflugerville', 'kyle', 'dripping-springs'],
	comparisonSlugs: [],
	relatedBlog: [{ id: 'new-construction-homes-austin-city-2026', label: 'Austin city new construction guide' }],
	contentUpdated: '2026-12-24',
};
