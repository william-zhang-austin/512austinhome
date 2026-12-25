// Elgin, TX: editorial for /builders/in/elgin/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details. Shared wording lives in ./_shared.ts.
import type { DirectoryCity } from '../types';
import {
	closeoutObservation, faqBeforeVisit, faqCommunity, faqComparison, faqDistrict, faqQuickMoveIn, faqUnder, faqWhichBuilders,
	headlineObservation, masterPlanObservation, planComparison, present, priceLadderObservation, schoolDistrictObservation, shortAnswer, taxRateObservation,
} from './_shared';

const CITY = 'Elgin';
const SLUG = 'elgin';
const DRB_BRIARWOOD = 'drb-homes:briarwood';
const DRB_PARKSIDE = 'drb-homes:parkside-on-the-river';

export const ELGIN: DirectoryCity = {
	citySlug: SLUG,
	cityName: CITY,
	status: 'published',
	metaDescription: 'Home builders selling in Elgin, TX by community, with each builder\'s published starting price, printed tax rate and status, checked on its own page.',

	shortAnswer: (ctx) => shortAnswer(ctx, CITY, SLUG),

	scopeNote: 'This page covers builders selling homes in planned communities. Custom builders who build on land you own are not on this list.',

	observations: [
		priceLadderObservation(CITY),
		headlineObservation(['coventry-homes:briarwood', 'castlerock-communities:briarwood', 'trophy-signature-homes:trinity-ranch', 'century-communities:the-ridge-at-trinity-ranch']),
		masterPlanObservation(['Briarwood']),
		taxRateObservation(CITY),
		closeoutObservation(),
		schoolDistrictObservation(CITY, 'Elgin ISD'),
	],

	// DRB's Mahogany across four cities, Elgin the lowest. No closeout rows, so it does not expire early.
	comparison: planComparison({
		id: 'elgin-drb-mahogany',
		builder: 'DRB Homes',
		planName: 'Mahogany',
		relationshipIds: [DRB_BRIARWOOD, 'drb-homes:newhaven', 'drb-homes:heritage-mill', DRB_PARKSIDE],
		highId: DRB_PARKSIDE,
		lowId: DRB_BRIARWOOD,
		homeSlug: SLUG,
		lowPlace: 'Briarwood',
		highPlace: 'Parkside on the River',
	}),

	faqs: (ctx) => present([
		faqWhichBuilders(ctx, CITY),
		faqUnder(ctx, CITY, 250_000),
		faqComparison(ctx, SLUG),
		faqCommunity(ctx, CITY, 'Briarwood'),
		faqDistrict(ctx, CITY),
		faqQuickMoveIn(ctx, CITY),
		faqBeforeVisit(CITY),
	]),

	nearbyCitySlugs: ['manor', 'hutto', 'pflugerville'],
	comparisonSlugs: [],
	relatedBlog: [],
	contentUpdated: '2026-12-24',
};
