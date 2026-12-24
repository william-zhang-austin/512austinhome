// CURRENT builder incentive offers.
//
// ─────────────────────────────────────────────────────────────────────────────
// THIS IS THE ONLY FILE ON THE SITE THAT GOES STALE ON PURPOSE.
//
// Every offer carries the date it was verified and where it came from. The
// pages show that date prominently and tell the reader to contact William for
// the current number, because builder incentives change without notice and a
// figure that was true last month sends a buyer into a sales office expecting
// something that no longer exists.
//
// TO UPDATE: edit OFFERS_AS_OF to today, then add, change or delete rows below.
// Delete anything you cannot re-verify — an empty list is honest and the page
// handles it. Do not leave a row in place hoping it still holds.
//
// Rule: never record an offer you have not confirmed yourself with the builder
// rep or seen in writing from the builder. `source` is how you remember which.
// ─────────────────────────────────────────────────────────────────────────────

/** The date the whole sheet was last reviewed. Shown on every incentives page. */
export const OFFERS_AS_OF = '2026-12-09';

export interface OfferScope {
	/**
	 * metro: the builder says it covers its Austin-area communities.
	 * cities / communities: the builder names where it applies (slugs below).
	 * specific-homes: select or inventory homes only; which homes is not published.
	 * unspecified: "participating communities" or similar, with no list.
	 */
	kind: 'metro' | 'cities' | 'communities' | 'specific-homes' | 'unspecified';
	/** City slugs as used in src/data/cities.ts and the builder directory. */
	citySlugs?: string[];
	/** Community slugs from src/data/communities.ts. */
	communitySlugs?: string[];
}

export interface CurrentOffer {
	/** Must match a slug in BUILDERS. */
	builderSlug: string;
	/** One line, as the builder states it. "Up to $20,000 toward closing costs." */
	headline: string;
	/** Optional extra conditions worth stating. Keep it short. */
	detail?: string;
	/** Specific communities this applies to, if it is not metro-wide. */
	communities?: string[];
	/**
	 * Where the builder's own wording says the offer applies. Read it from the written
	 * offer, never infer it. The builder directory city pages (/builders/in/[city]/)
	 * only show an offer whose scope allows it there; a row with no scope is never
	 * attributed to a city. Builder and incentive pages show every live row as before.
	 */
	scope?: OfferScope;
	/** Where this came from: a rep's name, an email, or a builder URL. */
	source: string;
	/** ISO date this specific offer was confirmed. */
	verifiedOn: string;
	/** ISO date the builder says the offer (or its contract window) ends. Past this, the
	 * row drops off every page at the next build. */
	endsOn?: string;
}

/**
 * Sourced 2026-09-23 and refreshed 2026-10-04, 2026-10-14, 2026-11-20 and 2026-12-09 from builder emails sent directly to
 * William's agent address. Only buyer-facing terms are recorded. A rate is only published when the builder
 * gave its APR in writing.
 *
 * DELIBERATELY EXCLUDED, AND DO NOT ADD THEM: agent commission rates, BTSA
 * (bonus to selling agent), realtor bonuses and co-op splits. Several of the
 * source emails led with those; they are compensation between the builder and
 * the brokerage, they are not a buyer benefit, and they do not belong on a
 * public page.
 */
const ALL_OFFERS: CurrentOffer[] = [
	{
		builderSlug: 'lennar',
		scope: { kind: 'metro' },
		headline: '4 percent toward closing costs, an owner\'s title policy and a washer, dryer and refrigerator on Lennar inventory homes.',
		detail: 'A Lennar Austin new home consultant\'s 12/4 inventory email also lists flex cash in select communities, usable toward closing costs or a price reduction. Lennar says its incentives are subject to change and may require its designated lender or closing agent, and the terms differ by community. Ask me which homes qualify and what applies to a specific one.',
		source: 'Email from a Lennar Austin new home consultant, 12/4/2026',
		verifiedOn: '2026-12-04',
	},
	{
		builderSlug: 'pulte-homes',
		scope: { kind: 'metro' },
		headline: 'Hometown Heroes: up to $2,000 toward options or closing costs for teachers, nurses, EMS, police, firefighters and military.',
		detail: 'On purchase agreements accepted in Pulte\'s Austin-area communities through 12/31/2026. Pulte lists active teachers, nurses, EMS, police, firefighters, veterans and active duty or retired military as eligible. One discount per home, not combined with other promotions, and unused credit cannot reduce the price.',
		source: 'Pulte Homes Austin email, 11/11/2026',
		verifiedOn: '2026-11-11',
		endsOn: '2026-12-31',
	},
	{
		builderSlug: 'toll-brothers',
		scope: { kind: 'specific-homes' },
		headline: '5.99 percent (6.28 percent APR) rate with a no-cost extended rate lock, with as little as 10 percent down.',
		detail: 'Through Toll Brothers Mortgage Company, for new buyers who sign on a select home on or after 12/4/2026 and close by 8/13/2027. The rate stays the same from the day you lock through closing. Toll\'s example assumes a $500,000 loan and a 740 credit score; loan amounts from $250,000 to $855,400, primary residences only, FHA and VA loans are not eligible, limited availability, and it cannot be combined with other offers.',
		source: 'Toll Brothers email, 12/7/2026',
		verifiedOn: '2026-12-07',
	},
	{
		builderSlug: 'toll-brothers',
		scope: { kind: 'specific-homes' },
		headline: '5.49 percent (5.76 percent APR) 30-year fixed rate on select quick move-in homes.',
		detail: 'Through Toll Brothers Mortgage Company, for new buyers who sign on a select home on or after 10/8/2026 and close by 1/8/2027. Toll\'s example assumes a 740 credit score and at least 10 percent down; FHA and VA loans are not eligible, primary residences only, limited availability, and it cannot be combined with other offers.',
		source: 'Toll Brothers email, 11/19/2026',
		verifiedOn: '2026-11-19',
		endsOn: '2027-01-08',
	},
	{
		builderSlug: 'toll-brothers',
		scope: { kind: 'specific-homes' },
		headline: 'Jumbo 5/1 ARM with a 2/1 buydown: 4.625 percent in year one, 5.625 percent in year two, 6.625 percent in years 3 to 5 (7.33 percent APR).',
		detail: 'For loans from $650,000 to $2,000,000 on select quick move-in homes, signed 12/3/2026 to 1/29/2027 and closed by 3/1/2027, through Toll Brothers Mortgage Company. Toll\'s example assumes a 740 credit score and 20 percent down; the rate adjusts every year after year five, up to a maximum of 11.625 percent. An ARM is not the right product for everyone, so ask me to price it against a fixed rate.',
		source: 'Toll Brothers email, 12/5/2026',
		verifiedOn: '2026-12-05',
		endsOn: '2027-01-29',
	},
	{
		builderSlug: 'toll-brothers',
		scope: { kind: 'unspecified' },
		headline: 'Year-End Savings Event: savings in participating communities for deposits from 12/5/2026 to 1/3/2027.',
		detail: 'Toll does not publish a dollar amount. Offers vary by community and home site, not every home or option is included, and the event is not valid with any other offer. Ask me what it is worth on a specific home.',
		source: 'Toll Brothers emails, 12/4 and 12/8/2026',
		verifiedOn: '2026-12-08',
		endsOn: '2027-01-03',
	},
	{
		builderSlug: 'perry-homes',
		scope: { kind: 'specific-homes' },
		headline: 'Flex cash on Perry inventory homes, usable to buy down the rate, lower the price or pay closing costs.',
		detail: 'The amount is set home by home on Perry\'s current inventory sheet, and Perry is pushing to close homes before the end of 2026. Ask me for the flex cash on a specific home.',
		source: 'Emails from Perry Homes Austin sales counselors, 11/14 and 11/21/2026',
		verifiedOn: '2026-11-21',
	},
	{
		builderSlug: 'dr-horton',
		scope: { kind: 'specific-homes' },
		headline: 'New lower pricing on select homes, up to $10,000 toward closing costs with DHI Mortgage, and 2 or 3 move-in items such as a washer and dryer, refrigerator, blinds or a garage door opener.',
		detail: 'D.R. Horton\'s At Home for the Holidays event covers select Austin-area homes that go under contract 12/1 to 12/31/2026 and close by 2/28/2027, first come, first served. The closing cost help requires DHI Mortgage, cannot be combined with other D.R. Horton offers and cannot be used to cut the price. Which move-in items you get depends on a card drawn at contract. Buyers who already registered with D.R. Horton do not qualify, and your agent must be with you on the first visit.',
		source: 'D.R. Horton Austin email, 12/9/2026',
		verifiedOn: '2026-12-09',
		endsOn: '2026-12-31',
	},
	{
		builderSlug: 'meritage-homes',
		scope: { kind: 'specific-homes' },
		headline: '4.99 percent (5.752 percent APR) 30-year fixed rate and savings of up to $100,000 on select quick move-in homes.',
		detail: 'For contracts accepted 12/1 to 12/15/2026 that close by 12/31/2026 in Meritage\'s Austin-area communities. The rate requires a 30-year conforming, VA or FHA owner-occupied loan through MTH Mortgage and closing with Carefree Title; Meritage\'s example assumes a $400,000 home, a 640 credit score and a 90 percent loan-to-value, and the rate is as of 12/1/2026. The savings are a discounted sale price that varies by home, and the promotion cannot be combined with any other.',
		source: 'Meritage Homes email, 12/9/2026',
		verifiedOn: '2026-12-09',
		endsOn: '2026-12-15',
	},
	{
		builderSlug: 'coventry-homes',
		scope: { kind: 'cities', citySlugs: ['liberty-hill', 'jarrell'] },
		headline: 'Savings of $10,000 to $89,000 on select quick move-in homes in Liberty Hill and Jarrell.',
		detail: 'Coventry\'s 12/4 newsletter lists the savings home by home at Lariat and Santa Rita Ranch in Liberty Hill and Eastern Wells in Jarrell, and says its remaining homes at Carneros Ranch and Palmera Ridge in Leander are winding down. Coventry does not say whether a saving is a price cut or a credit, and offers can change without notice. Ask me what the savings are on a specific home.',
		source: 'Coventry Homes email, 12/4/2026',
		verifiedOn: '2026-12-04',
	},
	{
		builderSlug: 'brohn-homes',
		scope: { kind: 'specific-homes' },
		headline: '6 percent flex cash on qualifying homes, usable for a 4.5 percent (6.480 percent APR) FHA 5/1 ARM, plus 3 percent more on "hot homes".',
		detail: 'The flex cash can buy down the rate when you finance with Brohn\'s preferred lender, CMG Financial, and the extra 3 percent on hot homes can go toward eligible closing costs. Brohn quoted the rate as of 10/1/2026, and it may change or not be available at lock. The 4.5 percent rate is an adjustable-rate loan fixed for five years: ask me to price it against a fixed rate before you decide.',
		source: 'Brohn Homes Austin email, 12/3/2026',
		verifiedOn: '2026-12-03',
	},
	{
		builderSlug: 'gfo-home',
		scope: { kind: 'specific-homes' },
		headline: 'THE ONE Sale: savings of up to $30,000 on select quick move-in homes.',
		detail: 'For accepted contracts dated 12/1 to 12/13/2026 on select inventory homes that close by 12/30/2026, closing with Capital Title and using a GFO preferred lender. Savings vary by home and not every home is included. GFO also advertises a 7/6 ARM rate with this sale but did not print its APR this time, so ask me for the full rate terms.',
		source: 'GFO Home emails, 12/6 and 12/9/2026',
		verifiedOn: '2026-12-09',
		endsOn: '2026-12-13',
	},
	{
		builderSlug: 'taylor-morrison',
		scope: { kind: 'communities', communitySlugs: ['lisso-pflugerville'] },
		headline: 'Price cuts on select ready-now homes, such as a Concho 2 plan at Lisso in Pflugerville reduced $70,000 to $449,360 on Taylor Morrison\'s 12/3 list.',
		detail: 'Taylor Morrison sends a weekly list of available Austin homes with the reductions marked. Prices change week to week and homes are subject to prior sale, so ask me for the current list and what applies to a specific home.',
		source: 'Taylor Morrison Austin weekly available-homes email, 12/3/2026',
		verifiedOn: '2026-12-03',
	},
];

/** Live offers only: anything whose end date has passed drops off at build time. */
// Austin's calendar day, the same one the browser-side backstop in BaseLayout.astro uses.
// (DIRECTORY_AS_OF is set once in astro.config.mjs so the whole build agrees on "today".)
const today = (typeof process !== 'undefined' && process.env.DIRECTORY_AS_OF) || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
export const CURRENT_OFFERS: CurrentOffer[] = ALL_OFFERS.filter((o) => !o.endsOn || o.endsOn >= today);

export function offersForBuilder(builderSlug: string) {
	return CURRENT_OFFERS.filter((o) => o.builderSlug === builderSlug);
}

/**
 * Offers from one builder that may be shown on a city page of the builder directory.
 * Allowed: Austin-area programs, select-home offers (labeled as such), and offers the
 * builder scoped to this city or to one of these communities. An offer the builder
 * scoped to other cities, or did not scope at all, is left out.
 */
export function offersForBuilderInCity(builderSlug: string, citySlug: string, communitySlugs: string[] = []) {
	return offersForBuilder(builderSlug).filter((o) => {
		const sc = o.scope;
		if (!sc) return false;
		if (sc.kind === 'metro' || sc.kind === 'specific-homes') return true;
		if (sc.kind === 'cities') return (sc.citySlugs ?? []).includes(citySlug);
		if (sc.kind === 'communities') return (sc.communitySlugs ?? []).some((c) => communitySlugs.includes(c));
		return false;
	});
}

/**
 * May this offer be shown on one community's guide? An offer the builder scoped to
 * other cities or other communities is left out. Unscoped and builder-wide offers
 * show as before, under the guide's "usually builder-wide" caveat.
 */
export function offerAppliesToCommunity(o: CurrentOffer, citySlug: string, communitySlug: string) {
	const sc = o.scope;
	if (!sc) return true;
	if (sc.kind === 'cities') return (sc.citySlugs ?? []).includes(citySlug);
	if (sc.kind === 'communities') return (sc.communitySlugs ?? []).includes(communitySlug);
	return true;
}

/** Plain-words label for where an offer applies. */
export function offerScopeLabel(o: CurrentOffer) {
	switch (o.scope?.kind) {
		case 'metro':
			return 'Austin-area communities';
		case 'specific-homes':
			return 'Select homes only';
		case 'cities':
		case 'communities':
			return 'Named locations';
		default:
			return 'Scope not published';
	}
}

/** How stale the sheet is, in days. Null when no date has been set. */
export function offersAgeInDays(today = new Date()): number | null {
	if (!OFFERS_AS_OF) return null;
	const then = new Date(`${OFFERS_AS_OF}T12:00:00Z`);
	return Math.floor((today.getTime() - then.getTime()) / 86_400_000);
}
