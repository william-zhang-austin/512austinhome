// Round Rock, TX: editorial for /builders/in/round-rock/.
// Same rules as cities/leander.ts: numbers and counts come from the verified rows,
// a claim disappears when the row behind it does, judgment is labeled as William's,
// no em dashes, no builder contact details. Shared wording lives in ./_shared.ts.
import type { DirectoryCity } from '../types';
import {
	cap, closeoutObservation, faqBeforeVisit, faqCommunity, faqComparison, faqDistrict, faqQuickMoveIn, faqTownhomes, faqUnder, faqWhichBuilders,
	planComparison, present, price, samePlanObservation, schoolDistrictObservation, shortAnswer, taxRateObservation, word,
} from './_shared';

const CITY = 'Round Rock';
const SLUG = 'round-rock';
const CENTER_45 = 'pacesetter-homes:center-45';
const AVERY = 'pacesetter-homes:avery-centre';
const isTownhome = (collection?: string) => /townhome/i.test(collection ?? '');

export const ROUND_ROCK: DirectoryCity = {
	citySlug: SLUG,
	cityName: CITY,
	status: 'published',
	metaDescription: 'Home builders selling in Round Rock, TX by community, with each builder\'s published starting price, home type and status, checked on its own page.',

	shortAnswer: (ctx) => shortAnswer(ctx, CITY, SLUG),

	scopeNote: 'This page covers builders selling homes and townhomes in planned communities. Custom builders who build on land you own, and rental communities, are not on this list.',

	observations: [
		{
			heading: 'Under $400,000, new construction in Round Rock is mostly townhomes',
			body: (ctx) => {
				const advice = 'My read: Round Rock is close to built out, so most of the lower-priced new homes here are attached and the rest are in their last phases. If you need a detached home under $400,000, compare with Hutto and Pflugerville before you settle, and ask what the HOA dues on a townhome cover.';
				const under = ctx.rows.filter((r) => typeof r.startingPrice.amount === 'number' && r.startingPrice.amount < 400_000);
				const town = under.filter((r) => isTownhome(r.collection));
				const detached = under.filter((r) => !isTownhome(r.collection));
				if (under.length < 3 || !town.length) return `Round Rock has little open land left, and much of what builders sell here is attached. ${advice}`;
				const closing = detached.filter((r) => r.status === 'final-opportunities');
				const rest = detached.length
					? ` The ${detached.length === 1 ? 'other is' : `other ${word(detached.length)} are`} ${ctx.list(detached.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName} (${price(r)})`))}${closing.length === detached.length ? `, and ${detached.length === 1 ? 'its builder describes it' : 'their builders describe them'} as a final phase or a closeout` : ''}.`
					: '';
				return `On pages checked ${ctx.checkedLabel}, ${word(under.length)} Round Rock listings publish a starting price under $400,000, and ${word(town.length)} of them are townhome communities: ${ctx.list(town.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName} (${price(r)})`))}.${rest} ${advice}`;
			},
		},
		closeoutObservation(),
		samePlanObservation(CITY),
		schoolDistrictObservation(CITY, 'Round Rock ISD'),
		taxRateObservation(CITY),
	],

	comparison: planComparison({
		id: 'round-rock-pacesetter-lavaca',
		builder: 'Pacesetter Homes',
		planName: 'Lavaca',
		relationshipIds: [CENTER_45, AVERY],
		highId: AVERY,
		homeSlug: SLUG,
		lowPlace: 'Center 45',
		highPlace: 'Avery Centre',
	}),

	faqs: (ctx) => {
		const closing = ctx.rows.filter((r) => r.status === 'final-opportunities');
		return present([
			faqWhichBuilders(ctx, CITY),
			faqUnder(ctx, CITY, 350_000),
			faqComparison(ctx, SLUG),
			faqTownhomes(ctx, CITY),
			closing.length
				? {
					question: 'Which Round Rock new-home communities are closing out?',
					answer: `On builder pages checked ${ctx.checkedLabel}, ${word(closing.length)} Round Rock ${closing.length === 1 ? 'listing is' : 'listings are'} described by the builder as a final phase, a final section or a closeout: ${ctx.list(closing.map((r) => `${ctx.name(r.builderSlug)} at ${r.communityName} ("${r.statusQuote}")`))}. ${cap('in a closeout the homes left can differ from the headline price, so ask for the list of remaining homes with each price before you visit.')}`,
				}
				: null,
			faqCommunity(ctx, CITY, 'Avery Centre'),
			faqCommunity(ctx, CITY, 'University Heights'),
			faqCommunity(ctx, CITY, 'Sauls Ranch'),
			faqDistrict(ctx, CITY),
			faqQuickMoveIn(ctx, CITY),
			faqBeforeVisit(CITY),
		]);
	},

	nearbyCitySlugs: ['pflugerville', 'hutto', 'georgetown', 'cedar-park'],
	comparisonSlugs: ['round-rock-vs-cedar-park', 'georgetown-vs-round-rock'],
	relatedBlog: [
		{ id: 'new-construction-homes-round-rock-2026', label: 'Round Rock new construction guide' },
		{ id: 'round-rock-new-construction-by-price-2026', label: 'Round Rock new construction by price' },
	],
	contentUpdated: '2026-12-24',
};
