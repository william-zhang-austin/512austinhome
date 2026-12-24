// Cedar Park, TX: builders verified selling, each on its own community page.
// Re-check steps are at the top of relationships/leander.ts.
//
// Two of the three rows are closeouts, which expire sooner. If Cross Creek sells its
// last home, Cedar Park is down to one builder and the page drops out of search on
// its own until another builder is verified.
//
// NOT LISTED, and why (2026-12-24):
// - Pulte, Whitestone Preserve: Pulte's community URL redirects to its Austin list.
import type { BuilderCommunity, Evidence } from '../types';

const CHECKED = '2026-12-24';
const page = (source: string, sourceLabel: string): Evidence => ({ source, sourceKind: 'builder-page', sourceLabel, verifiedOn: CHECKED });

export const CEDAR_PARK_RELATIONSHIPS: BuilderCommunity[] = [
	{
		id: 'brohn-homes:cross-creek-cedar-park',
		builderSlug: 'brohn-homes',
		communitySlug: 'cross-creek-cedar-park',
		communityName: 'Cross Creek',
		citySlug: 'cedar-park',
		evidence: page('https://brohnhomes.com/communities/texas/austin/cedar-park/cross-creek/', 'Brohn Homes, Cross Creek community page'),
		status: 'final-opportunities',
		statusQuote: "We're down to our final opportunities in Cross Creek",
		locationAsPublished: 'Cedar Park, TX',
		startingPrice: { published: 'Starting in the $480s', amount: 480000, approx: true },
		remainingNote: 'The one unsold home listed that day was $560,245.',
		quickMoveIn: true,
		quickMoveInNote: 'One home listed, nearing completion',
		beds: '3 to 4',
		sqft: '2,072 to 2,381',
		lot: null,
		schoolDistrict: 'Leander ISD',
	},
	{
		id: 'toll-brothers:crestline-at-brushy-creek',
		builderSlug: 'toll-brothers',
		communitySlug: 'crestline-at-brushy-creek',
		communityName: 'Crestline at Brushy Creek',
		collection: 'Cypress and Juniper collections',
		citySlug: 'cedar-park',
		evidence: page('https://www.tollbrothers.com/luxury-homes-for-sale/Texas/Crestline-at-Brushy-Creek', 'Toll Brothers, Crestline at Brushy Creek community page'),
		status: 'selling',
		statusQuote: 'Quick Move-In Homes Available',
		locationAsPublished: 'Cedar Park, TX',
		startingPrice: { published: 'Starting at $962,995', amount: 962995 },
		priceNote: 'Cypress Collection. Juniper Collection priced from $1,142,995.',
		quickMoveIn: true,
		beds: null,
		sqft: '2,800 to over 4,700',
		lot: '60 and 70 ft home sites',
		schoolDistrict: 'Round Rock ISD',
		plans: [{ name: 'Avemore', collection: 'Cypress Collection', price: { published: 'Starting at $992,995', amount: 992995 }, sqft: '3,146+ sq ft', beds: '4 bed', baths: '3 bath' }],
	},
	{
		id: 'toll-brothers:hidden-creeks-at-lakewood-park',
		builderSlug: 'toll-brothers',
		communitySlug: 'hidden-creeks-at-lakewood-park',
		communityName: 'Hidden Creeks at Lakewood Park',
		collection: 'Harvest and Heritage collections',
		citySlug: 'cedar-park',
		evidence: page('https://www.tollbrothers.com/luxury-homes-for-sale/Texas/Hidden-Creeks-at-Lakewood-Park', 'Toll Brothers, Hidden Creeks at Lakewood Park community page'),
		status: 'final-opportunities',
		statusQuote: 'Final Opportunity',
		locationAsPublished: 'Cedar Park, TX',
		startingPrice: { published: 'Starting at $889,995', amount: 889995 },
		priceNote: 'Harvest Collection. Heritage Collection priced from $1,299,000.',
		quickMoveIn: true,
		beds: null,
		sqft: '2,665 to over 5,992',
		lot: '70 and 90 ft home sites',
		schoolDistrict: 'Leander ISD',
	},
];
