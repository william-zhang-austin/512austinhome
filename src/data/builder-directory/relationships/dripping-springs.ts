// Dripping Springs, TX: builders verified selling, each on its own community page.
// Re-check steps are at the top of relationships/leander.ts.
//
// Full research record for this read: ~/Desktop/EA Ashley/outputs/seo/
// 512austinhome-directory-2026-12-24/07-batch3-verification-a2.json, -b1, -b2 and
// -c3 (34 builders' own sites, read 2026-12-24).
//
// One row per builder per community. Where a builder splits a community by lot
// width or collection, the row cites the page of its lowest-priced one and names the
// others in `priceNote`; those were read on their own pages the same day. A plan
// read on a different page carries its own `source`.
//
// Read twice: after the first read, these pages were opened again and matched:
// Ashton Woods Cannon Ranch 40s (Travis), Taylor Morrison Village Grove 40s.
//
// NOT LISTED, and why (2026-12-24):
// - Coventry Homes, Double L Ranch: coming soon. Coventry Homes, Headwaters: sold out.
// - Toll Brothers, Headwaters: "Sold Out".
// - David Weekley Homes, Caliterra 80 and 100 ft: coming soon, no price.
// - Scott Felder Homes, Double L Ranch: "COMING SOON EARLY 2027!".
// - Meritage Homes, Big Sky Ranch Reserve Collection: "Sold Out".
// - Perry Homes and Highland Homes, Parten: on Perry's Dripping Springs page, but the community pages print Austin (see austin.ts).
// - KB Home, Starlight, Brohn, DRB, Lennar, Westin, Chesmar, GFO, Brookfield, Newmark, Risewell, Pulte, D.R. Horton, Century, Pacesetter, MileStone: no community printed as Dripping Springs.
import type { BuilderCommunity, Evidence } from '../types';

const CHECKED = '2026-12-24';
const page = (source: string, sourceLabel: string): Evidence => ({ source, sourceKind: 'builder-page', sourceLabel, verifiedOn: CHECKED });

export const DRIPPING_SPRINGS_RELATIONSHIPS: BuilderCommunity[] = [
	{
		id: 'mi-homes:heritage',
		builderSlug: 'mi-homes',
		communitySlug: 'heritage-dripping-springs',
		communityName: 'Heritage',
		collection: 'Smart, Central, Capital and Signature II series',
		citySlug: 'dripping-springs',
		evidence: page('https://www.mihomes.com/new-homes/texas/greater-austin/dripping-springs/heritage/series/smart-series', 'M/I Homes, Heritage Smart Series page'),
		status: 'selling',
		statusQuote: 'Now Selling',
		locationAsPublished: 'Dripping Springs, Texas',
		startingPrice: { published: 'Priced from $329,990', amount: 329990 },
		priceNote: 'That is the Smart Series. Central is priced from $394,990, Capital from $429,990 and Signature II from $483,990. The page banner also says "FROM THE HIGH $300S".',
		quickMoveIn: true,
		quickMoveInNote: '14 homes listed',
		beds: '2 to 5',
		sqft: '1,402 to 3,318',
		lot: null,
		schoolDistrict: null,
	},
	{
		id: 'ashton-woods:cannon-ranch',
		builderSlug: 'ashton-woods',
		communityName: 'Cannon Ranch',
		collection: '40 and 45 ft homesites',
		citySlug: 'dripping-springs',
		evidence: page('https://www.ashtonwoods.com/austin/cannon-ranch-40s', 'Ashton Woods, Cannon Ranch 40 ft page'),
		status: 'selling',
		statusQuote: 'LIMITED OPPORTUNITIES REMAINING IN THIS PHASE',
		locationAsPublished: 'Dripping Springs, TX',
		startingPrice: { published: 'Plans from $409,240', amount: 409240 },
		priceNote: 'That is for 40 ft homesites. Plans on 45 ft homesites start at $511,240.',
		quickMoveIn: true,
		quickMoveInNote: '2 homes listed',
		beds: '3 to 4',
		sqft: '1,512 to 2,858',
		lot: '40 and 45 ft homesites',
		schoolDistrict: 'Dripping Springs ISD',
		plans: [
			{ name: 'Travis', collection: '40 ft homesites', price: { published: 'From $409,240', amount: 409240 }, sqft: '1,512 sq ft', beds: '3 bed', baths: '2 bath' },
		],
	},
	{
		id: 'meritage-homes:big-sky-ranch',
		builderSlug: 'meritage-homes',
		communityName: 'Big Sky Ranch',
		collection: 'Executive Collection',
		citySlug: 'dripping-springs',
		evidence: page('https://www.meritagehomes.com/state/tx/austin/big-sky-ranch-executive-collection', 'Meritage Homes, Big Sky Ranch community page'),
		status: 'selling',
		statusQuote: 'New Inventory Now Available',
		locationAsPublished: 'Dripping Springs, TX',
		startingPrice: { published: 'Priced from $580,560', amount: 580560 },
		priceNote: 'That is the Executive Collection, and one home on the page was listed at $579,990. The Reserve Collection is sold out.',
		quickMoveIn: true,
		quickMoveInNote: '2 homes listed',
		beds: '3 to 5',
		sqft: '1,867 to 3,381',
		lot: null,
		schoolDistrict: 'Dripping Springs ISD',
	},
	{
		id: 'taylor-morrison:village-grove',
		builderSlug: 'taylor-morrison',
		communityName: 'Village Grove',
		collection: '40 and 50 ft homesites',
		citySlug: 'dripping-springs',
		evidence: page('https://www.taylormorrison.com/tx/austin/dripping-springs/village-grove-40s', 'Taylor Morrison, Village Grove 40 ft page'),
		status: 'selling',
		statusQuote: 'Now selling',
		locationAsPublished: 'Dripping Springs, Texas',
		startingPrice: { published: 'From $319,990', amount: 319990 },
		priceNote: 'That is for the 40s. The 50s are from $506,990.',
		quickMoveIn: true,
		quickMoveInNote: '11 homes listed',
		beds: '3 to 5',
		sqft: '1,463 to 3,140',
		lot: '40 and 50 ft homesites',
		schoolDistrict: 'Dripping Springs ISD',
	},
	{
		id: 'david-weekley-homes:headwaters',
		builderSlug: 'david-weekley-homes',
		communitySlug: 'headwaters',
		communityName: 'Headwaters',
		collection: '50, 60 and 80 ft homesites',
		citySlug: 'dripping-springs',
		evidence: page('https://www.davidweekleyhomes.com/new-homes/tx/austin/dripping-springs/headwaters-50-executive-series', 'David Weekley Homes, Headwaters 50 ft page'),
		status: 'selling',
		statusQuote: 'now available in the Dripping Springs community of Headwaters',
		locationAsPublished: 'Dripping Springs, TX',
		startingPrice: { published: 'From the $622s', amount: 622000, approx: true },
		priceNote: 'That is for 50 ft homesites. 60 ft homesites are from the $637s. David Weekley says only a small selection remains on 80 ft homesites, from $1.1 million.',
		quickMoveIn: true,
		quickMoveInNote: '10 homes listed',
		beds: null,
		sqft: '2,008 to 4,784',
		lot: '50, 60 and 80 ft homesites',
		schoolDistrict: 'Dripping Springs ISD',
		hoa: '$459 a quarter',
		taxRate: '2.53534%',
	},
	{
		id: 'drees-custom-homes:ranch-at-caliterra',
		builderSlug: 'drees-custom-homes',
		communityName: 'Ranch at Caliterra',
		collection: '80 and 100 ft homesites',
		citySlug: 'dripping-springs',
		evidence: page('https://www.dreeshomes.com/new-homes-austin/dripping-springs-tx/caliterra/ranch-at-caliterra-80/', 'Drees Custom Homes, Ranch at Caliterra 80 ft page'),
		status: 'selling',
		statusQuote: 'Ranch at Caliterra Now Selling',
		locationAsPublished: 'Dripping Springs, TX',
		startingPrice: { published: '$800,000 - $1,000,000', amount: 800000 },
		priceNote: 'That is for 80 ft homesites. 100 ft homesites run $1,053,900 - $1,148,900.',
		quickMoveIn: false,
		beds: null,
		sqft: '2,770 to 5,035',
		lot: '80 and 100 ft homesites',
		schoolDistrict: 'Dripping Springs ISD',
	},
	{
		id: 'tri-pointe-homes:heritage',
		builderSlug: 'tri-pointe-homes',
		communitySlug: 'heritage-dripping-springs',
		communityName: 'Heritage',
		collection: 'Terrace, Arbor and Park collections',
		citySlug: 'dripping-springs',
		evidence: page('https://www.tripointehomes.com/tx/austin/terrace-collection-at-heritage', 'Tri Pointe Homes, Heritage Terrace Collection page'),
		status: 'final-opportunities',
		statusQuote: 'Final opportunities: only a few homes left',
		locationAsPublished: 'Dripping Springs, TX',
		startingPrice: { published: 'Priced from the Low $400s', amount: 400000, approx: true },
		priceNote: 'That is the Terrace Collection. Arbor is priced from the Mid $400s and Park from the Low $500s.',
		quickMoveIn: true,
		quickMoveInNote: '7 homes listed',
		beds: '3 to 5',
		sqft: '1,603 to 2,975',
		lot: null,
		schoolDistrict: 'Dripping Springs ISD',
		hoa: '$50 a month',
		taxRate: '2.6179%',
		feeNote: 'Tri Pointe breaks its Heritage figure into a 1.862% tax rate and a 0.7559% PID.',
	},
	{
		id: 'scott-felder-homes:caliterra',
		builderSlug: 'scott-felder-homes',
		communityName: 'Caliterra',
		citySlug: 'dripping-springs',
		evidence: page('https://www.scottfelderhomes.com/communities/austin-area/dripping-springs/caliterra', 'Scott Felder Homes, Caliterra community page'),
		status: 'selling',
		statusQuote: 'Now selling!',
		locationAsPublished: 'DRIPPING SPRINGS, TX',
		startingPrice: { published: 'Priced from the mid $700\'s', amount: 750000, approx: true },
		quickMoveIn: false,
		beds: '3 to 5',
		sqft: '2,814 to 4,300',
		lot: null,
		schoolDistrict: null,
	},
];
