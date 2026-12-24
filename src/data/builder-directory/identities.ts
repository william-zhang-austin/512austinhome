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
];

// Each builder's own domain(s). Evidence for a relationship must be read on one of
// these, never on a portal. Add a builder here before adding its first relationship.
const DOMAINS: Record<string, string[]> = {
	'brohn-homes': ['brohnhomes.com'],
	'coventry-homes': ['coventryhomes.com'],
	'david-weekley-homes': ['davidweekleyhomes.com'],
	'drb-homes': ['drbhomes.com'],
	'highland-homes': ['highlandhomes.com'],
	'mi-homes': ['mihomes.com'],
	'perry-homes': ['perryhomes.com'],
	'taylor-morrison': ['taylormorrison.com'],
	'toll-brothers': ['tollbrothers.com'],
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
