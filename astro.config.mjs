// @ts-check

import { execSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// Builder directory: a city page that fails its publish gate is built with noindex
// and must also stay out of the sitemap. (Importing TypeScript here makes Astro load
// this config through Vite, which is expected.)
import { austinToday, builtDirectoryCities, isCityIndexable } from './src/lib/builder-directory.ts';

// One "today" (Austin time) for the whole build, so the sitemap filter, every page
// and the offer expiry agree even if the build runs across midnight.
process.env.DIRECTORY_AS_OF ??= austinToday();

const gatedDirectoryPaths = builtDirectoryCities()
	.filter((c) => !isCityIndexable(c.citySlug))
	.map((c) => `/builders/in/${c.citySlug}/`);

/**
 * lastmod, derived from git rather than build time.
 *
 * Stamping every URL with the build date would be a lie the moment a deploy
 * touches one file, and crawlers learn to discount a sitemap that claims
 * everything changed at once. Each URL instead reports the last commit that
 * actually touched the source behind it.
 */
const gitDateCache = new Map();

function gitLastModified(file) {
	if (gitDateCache.has(file)) return gitDateCache.get(file);
	let iso = null;
	try {
		if (existsSync(file)) {
			const out = execSync(`git log -1 --format=%cI -- "${file}"`, {
				encoding: 'utf-8',
				stdio: ['ignore', 'pipe', 'ignore'],
			}).trim();
			if (out) iso = out;
		}
	} catch {
		// Not a git checkout, or git unavailable — fall through to null and omit lastmod.
	}
	gitDateCache.set(file, iso);
	return iso;
}

/** Map a built URL back to the source file that determines its content. */
function sourceFileForUrl(pathname) {
	const p = pathname.replace(/^\/|\/$/g, '');

	if (p === '') return 'src/pages/index.astro';

	// Content collections: one file per URL.
	const collection = p.match(/^(blog|neighborhoods)\/(.+)$/);
	if (collection) {
		const [, dir, slug] = collection;
		for (const ext of ['.mdx', '.md']) {
			const f = `src/content/${dir}/${slug}${ext}`;
			if (existsSync(f)) return f;
		}
		return null;
	}

	// Builder directory city pages: the city's own relationship + editorial files.
	const directoryCity = p.match(/^builders\/in\/([a-z0-9-]+)$/);
	if (directoryCity) {
		// A city's comparison can use rows from a neighbouring city, so every relationships file counts.
		return [
			`src/data/builder-directory/cities/${directoryCity[1]}.ts`,
			...readdirSync('src/data/builder-directory/relationships').map((f) => `src/data/builder-directory/relationships/${f}`),
		];
	}

	// Data-driven routes: the data file is what changes, not the template.
	if (/^new-construction\/communities(\/.+)?$/.test(p)) return 'src/data/communities.ts';
	if (/^new-construction\/.+$/.test(p)) return 'src/data/cities.ts';
	if (/^sell\/.+$/.test(p)) return 'src/data/cities.ts';
	if (/^builders(\/.+)?$/.test(p)) return 'src/data/builders.ts';
	if (/^incentives(\/.+)?$/.test(p)) return 'src/data/incentives.ts';
	if (/^guides(\/.+)?$/.test(p)) return 'src/data/guides.ts';
	if (/^deals(\/.+)?$/.test(p)) return 'src/data/deals.ts';
	if (/^compare(\/.+)?$/.test(p)) return 'src/data/comparisons.ts';
	if (/^moving-to-austin\/.+$/.test(p)) return 'src/data/employers.ts';

	// Plain pages.
	for (const candidate of [`src/pages/${p}.astro`, `src/pages/${p}/index.astro`]) {
		if (existsSync(candidate)) return candidate;
	}
	return null;
}

export default defineConfig({
	site: 'https://512austinhome.com',
	trailingSlash: 'always',
	integrations: [
		mdx(),
		// Exclude noindex pages (paid-ad landing pages, lead-magnet delivery pages) from the sitemap
		sitemap({
			filter: (page) => !['/home-value', '/builder-incentives/', '/negotiation-guide/', ...gatedDirectoryPaths].some((p) => page.includes(p)),
			serialize(item) {
				let pathname = '/';
				try {
					pathname = new URL(item.url).pathname;
				} catch {
					return item;
				}
				const source = sourceFileForUrl(pathname);
				// One file, or several: report the most recent commit across them.
				const iso = Array.isArray(source)
					? source.map(gitLastModified).filter(Boolean).sort().pop() ?? null
					: source ? gitLastModified(source) : null;
				// Omit lastmod rather than guess — a missing value is better than a wrong one.
				if (iso) item.lastmod = iso;
				return item;
			},
		}),
	],

	vite: {
		plugins: [tailwindcss()],
	},
});
