// Builder directory: types.
//
// The directory answers one question per city: which builders are selling new homes
// here right now, in which communities, from what published price. Every row is a
// RELATIONSHIP (a builder selling in a community) and a relationship only exists
// when the builder's own page shows it. Nothing here is inferred from the free-text
// `builder` field in communities.ts.
//
// RULES (see ~/Desktop/EA Ashley/wiki/reference/512austinhome-site.md):
// - `evidence.source` must be a page on the builder's own domain, read on `verifiedOn`.
// - A value the builder does not print is `null` and renders as
//   "not published by the builder". Never guess, never fill from MLS or a portal.
// - No builder sales phone, email, address or tour link is stored or rendered.
// - Offers do not live here. They live in src/data/current-offers.ts only.
// - A rebuild never changes `verifiedOn`. Only a real re-read of the page does.

/** YYYY-MM-DD */
export type ISODate = string;

export type SourceKind = 'builder-page' | 'builder-email' | 'community-site' | 'official-district' | 'official-tax';

export interface Evidence {
	/** Full URL that was read. Build-time research reference: never rendered as a link. */
	source: string;
	sourceKind: SourceKind;
	/** Plain-text label shown on the page, e.g. "M/I Homes community page". */
	sourceLabel: string;
	verifiedOn: ISODate;
}

export type SellingStatus = 'selling' | 'final-opportunities' | 'coming-soon' | 'sold-out' | 'unclear';

export interface PriceFact {
	/** Exactly as the builder prints it ("From $496,990", "from the $740s"). null = checked, not printed. */
	published: string | null;
	/**
	 * Numeric value for sorting. Exact when the builder prints an exact figure. For a
	 * band ("from the $740s") use the bottom of the band and set `approx: true`:
	 * an approximate amount sorts, but is never printed as a number or used in arithmetic.
	 */
	amount?: number;
	approx?: boolean;
}

export interface PlanExample {
	/** Floor plan name exactly as the builder prints it. */
	name: string;
	collection?: string;
	price: PriceFact;
	sqft?: string;
	beds?: string;
	baths?: string;
	/** Page the plan was read on, when different from the relationship's evidence page. */
	source?: string;
	/** Something else the plan card prints that can differ between communities ("3 garages"). Used in city editorial only. */
	detail?: string;
}

export interface BuilderCommunity {
	/** `${builderSlug}:${communitySlug}` (add `:${collection}` when one builder has two rows in one community). */
	id: string;
	/** Key into identities.ts. */
	builderSlug: string;
	/** Slug in communities.ts when a community guide exists; omitted when it does not. */
	communitySlug?: string;
	communityName: string;
	/** Collection or lot-size series the row is about, when the builder splits the community. */
	collection?: string;
	citySlug: string;

	/** The builder-owned page that proves this row. Every fact below was read on this page on this date. */
	evidence: Evidence;

	status: SellingStatus;
	/** The builder's own words that justify `status`. */
	statusQuote: string;
	/** City or locality exactly as the builder prints it. */
	locationAsPublished: string;

	startingPrice: PriceFact;
	/** What the price applies to, or a second figure the same page prints. Shown under the price. */
	priceNote?: string;
	/** For a closeout: what the page shows is actually left ("The one unsold home listed that day was $560,245."). */
	remainingNote?: string;
	/** true / false as shown on the page; null = the page does not say. */
	quickMoveIn: boolean | null;
	quickMoveInNote?: string;

	/** Printed ranges, verbatim; null = checked and not printed; undefined = not researched (not shown). */
	beds?: string | null;
	sqft?: string | null;
	lot?: string | null;
	schoolDistrict?: string | null;
	/** HOA dues and total tax rate, only when the builder prints them on its own page. */
	hoa?: string | null;
	taxRate?: string | null;
	/** A full sentence on a fee or tax statement the builder prints that is not a rate (a special assessment, "No PID or MUD"). City editorial only. */
	feeNote?: string;

	plans?: PlanExample[];
}

export interface BuilderIdentity {
	slug: string;
	name: string;
	/** Slug of the review at /builders/[slug]/ when one exists. No review = plain text, no link. */
	reviewSlug?: string;
	/** The builder's own domains. A relationship's evidence URL must be on one of them. */
	domains?: string[];
}

export interface DirectoryFAQ {
	question: string;
	answer: string;
}

/** Facts the city page hands to the editorial functions, so prose never hard-codes a number. */
export interface CityContext {
	cityName: string;
	rows: BuilderCommunity[];
	builderNames: string[];
	communityNames: string[];
	/** One date, or "December 24 to December 30, 2026" when rows were read on different days. */
	checkedLabel: string;
	comparison: ComparisonResult | null;
	/** `phrase` reads naturally after "The lowest published starting price": "is $394,995" or 'reads "From the $740s"'. */
	lowestPrice: { row: BuilderCommunity; phrase: string } | null;
	quickMoveInRows: BuilderCommunity[];
	name: (builderSlug: string) => string;
	money: (n: number) => string;
	list: (items: string[]) => string;
}

export interface ComparisonSpec {
	id: string;
	/** Plan name to match across rows (exact, as printed). */
	planName: string;
	/** Relationship ids whose `plans` contain that plan. Order = display order. */
	relationshipIds: string[];
	/** Headline and explanation are functions so the dollar figure comes from the data. */
	headline: (c: ComparisonResult) => string;
	explanation: (c: ComparisonResult) => string;
	buyerQuestion: string;
	/** Extra condition the editorial relies on (e.g. the local row is the most expensive). False = no comparison shown. */
	valid?: (c: ComparisonResult) => boolean;
}

export interface ComparisonResult {
	spec: ComparisonSpec;
	rows: { rel: BuilderCommunity; plan: PlanExample }[];
	low: { rel: BuilderCommunity; plan: PlanExample };
	high: { rel: BuilderCommunity; plan: PlanExample };
	/** high.amount - low.amount, in dollars. */
	difference: number;
	/** Rows that sit in the city the page is about. Always at least one. */
	local: { rel: BuilderCommunity; plan: PlanExample }[];
	/** Rows in other cities. */
	elsewhere: { rel: BuilderCommunity; plan: PlanExample }[];
	/** Oldest read date among the rows. */
	verifiedOn: ISODate;
	/** One date, or a range when the rows were read on different days. */
	verifiedLabel: string;
}

export interface DirectoryCity {
	citySlug: string;
	cityName: string;
	/** draft = not built. published = built and indexable while it passes the gate. paused = built, noindex. */
	status: 'draft' | 'published' | 'paused';
	metaDescription: string;
	/** 40 to 90 words. The block an assistant can lift. Built from the verified rows. */
	shortAnswer: (ctx: CityContext) => string;
	/** Who this page is not for, in one sentence (custom builders on your own land). */
	scopeNote: string;
	/** Three or more local observations. Facts come from the rows; judgment is labeled as William's. */
	observations: { heading: string; body: (ctx: CityContext) => string }[];
	comparison: ComparisonSpec | null;
	faqs: (ctx: CityContext) => DirectoryFAQ[];
	/** Other directory cities to link (only rendered when they are published). */
	nearbyCitySlugs: string[];
	/** Slugs in src/data/comparisons.ts. */
	comparisonSlugs: string[];
	/** Blog ids that support this page. */
	relatedBlog: { id: string; label: string }[];
	/** Date William last reviewed the editorial text (not the facts). */
	contentUpdated: ISODate;
}
