// Builder identities for the directory.
//
// Every reviewed builder in builders.ts is an identity with a review link. A builder
// that is verified selling somewhere but has no review yet gets an entry in
// UNREVIEWED: it shows in a city table as plain text, with no link and no invented
// review. Add the review in builders.ts first, then delete the UNREVIEWED entry.

import { BUILDERS } from '../builders';
import type { BuilderIdentity } from './types';

const UNREVIEWED: BuilderIdentity[] = [
	// Verified selling at Hawkes Landing, Leander on 2026-12-24. No review written yet.
	{ slug: 'drb-homes', name: 'DRB Homes' },
	// Verified selling in Georgetown on 2026-12-24. No reviews written yet.
	{ slug: 'westin-homes', name: 'Westin Homes' },
	// Pulte's 55+ brand, on its own domain. Sun City Texas, Georgetown.
	{ slug: 'del-webb', name: 'Del Webb' },
	// Verified selling in Pflugerville on 2026-12-24. No reviews written yet.
	// Starlight Homes is Ashton Woods' entry-level brand, on its own domain.
	{ slug: 'starlight-homes', name: 'Starlight Homes' },
	{ slug: 'empire-homes', name: 'Empire Homes' },
	{ slug: 'keystone-homes', name: 'Keystone Homes' },
	{ slug: 'scott-felder-homes', name: 'Scott Felder Homes' },
	{ slug: 'caledonia-builders', name: 'Caledonia Builders' },
	// Verified selling in Round Rock on 2026-12-24. No reviews written yet.
	{ slug: 'century-communities', name: 'Century Communities' },
	{ slug: 'pacesetter-homes', name: 'Pacesetter Homes' },
	{ slug: 'milestone-community-builders', name: 'MileStone Community Builders' },
	{ slug: 'intown-homes', name: 'InTown Homes' },
	// Verified selling in Hutto on 2026-12-24. No reviews written yet.
	{ slug: 'tri-pointe-homes', name: 'Tri Pointe Homes' },
	{ slug: 'castlerock-communities', name: 'CastleRock Communities' },
	{ slug: 'trophy-signature-homes', name: 'Trophy Signature Homes' },
	// Verified selling in Liberty Hill on 2026-12-24. No reviews written yet.
	{ slug: 'drees-custom-homes', name: 'Drees Custom Homes' },
	{ slug: 'giddens-homes', name: 'Giddens Homes' },
	{ slug: 'sitterle-homes', name: 'Sitterle Homes' },
	// Verified selling in Elgin on 2026-12-24. No reviews written yet. Centex is a Pulte brand on its own domain.
	{ slug: 'centex', name: 'Centex' },
	{ slug: 'lgi-homes', name: 'LGI Homes' },
	// Verified selling in Kyle or San Marcos on 2026-12-24. No reviews written yet.
	{ slug: 'risewell-homes', name: 'Risewell Homes' },
	{ slug: 'newmark-homes', name: 'Newmark Homes' },
	{ slug: 'brookfield-residential', name: 'Brookfield Residential' },
	// Verified selling in Kyle or San Marcos on 2026-12-24. No reviews written yet.
	{ slug: 'hakes-brothers', name: 'Hakes Brothers' },
	// Verified selling in Austin on 2026-12-24. No review written yet.
	{ slug: 'terrata-homes', name: 'Terrata Homes' },
];

// Each builder's own domain(s). Evidence for a relationship must be read on one of
// these, never on a portal. Add a builder here before adding its first relationship.
const DOMAINS: Record<string, string[]> = {
	'terrata-homes': ['terratahomes.com'],
	'hakes-brothers': ['hakesbrothers.com'],
	'brookfield-residential': ['brookfieldresidential.com'],
	'newmark-homes': ['newmarkhomes.com'],
	'risewell-homes': ['risewellhomes.com'],
	'lgi-homes': ['lgihomes.com'],
	'centex': ['centex.com'],
	'sitterle-homes': ['sitterlehomes.com'],
	'giddens-homes': ['giddenshomes.com'],
	'drees-custom-homes': ['dreeshomes.com'],
	'ashton-woods': ['ashtonwoods.com'],
	'brohn-homes': ['brohnhomes.com'],
	'caledonia-builders': ['caledoniabuilders.com'],
	'castlerock-communities': ['c-rock.com'],
	'century-communities': ['centurycommunities.com'],
	'chesmar-homes': ['chesmar.com'],
	'coventry-homes': ['coventryhomes.com'],
	'david-weekley-homes': ['davidweekleyhomes.com'],
	'del-webb': ['delwebb.com'],
	'dr-horton': ['drhorton.com'],
	'drb-homes': ['drbhomes.com'],
	'empire-homes': ['empirehomes.com'],
	'gfo-home': ['gfohome.com'],
	'highland-homes': ['highlandhomes.com'],
	'intown-homes': ['intownhomes.com'],
	'kb-home': ['kbhome.com'],
	'keystone-homes': ['keystonehomes.co'],
	'lennar': ['lennar.com'],
	'meritage-homes': ['meritagehomes.com'],
	'mi-homes': ['mihomes.com'],
	'milestone-community-builders': ['mymilestone.com'],
	'pacesetter-homes': ['pacesetterhomestexas.com'],
	'perry-homes': ['perryhomes.com'],
	'pulte-homes': ['pulte.com'],
	'scott-felder-homes': ['scottfelderhomes.com'],
	'starlight-homes': ['starlighthomes.com'],
	'taylor-morrison': ['taylormorrison.com'],
	'toll-brothers': ['tollbrothers.com'],
	'tri-pointe-homes': ['tripointehomes.com'],
	'trophy-signature-homes': ['trophysignaturehomes.com'],
	'westin-homes': ['westin-homes.com'],
};

export const BUILDER_IDENTITIES: BuilderIdentity[] = [
	...BUILDERS.map((b) => ({ slug: b.slug, name: b.name, reviewSlug: b.slug, domains: DOMAINS[b.slug] })),
	...UNREVIEWED.map((b) => ({ ...b, domains: DOMAINS[b.slug] })),
];

export function identity(slug: string): BuilderIdentity {
	const found = BUILDER_IDENTITIES.find((b) => b.slug === slug);
	if (!found) throw new Error(`builder-directory: unknown builder slug "${slug}". Add it to builders.ts or to UNREVIEWED in identities.ts.`);
	return found;
}
