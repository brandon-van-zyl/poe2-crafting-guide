// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// On GitHub Actions these come from the repo, so the site works at https://<owner>.github.io/<repo>/.
// Locally the site is served from "/".
// Links between pages in Markdown must be RELATIVE ("../../basics/craft-or-buy/") so they work under the base path.
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const base = repo ? `/${repo}` : '/';

export default defineConfig({
	site: owner ? `https://${owner}.github.io` : undefined,
	base,
	trailingSlash: 'always',
	integrations: [
		starlight({
			title: 'PoE2 Crafting Guide',
			description: 'Step-by-step Path of Exile 2 crafting recipes with stop-loss points and live currency prices.',
			favicon: '/favicon.svg',
			customCss: ['./src/styles/theme.css'],
			lastUpdated: true,
			credits: false,
			// NO_SEARCH=1 skips the Pagefind search index (e.g. on Windows paths that are too long for it).
			pagefind: process.env.NO_SEARCH ? false : undefined,
			components: {
				PageTitle: './src/components/overrides/PageTitle.astro',
				Footer: './src/components/overrides/Footer.astro',
			},
			social: repo
				? [{ icon: 'github', label: 'GitHub', href: `https://github.com/${owner}/${repo}` }]
				: [],
			editLink: repo ? { baseUrl: `https://github.com/${owner}/${repo}/edit/main/` } : undefined,
			sidebar: [
				{
					label: 'Start here',
					items: [
						{ label: 'How to use this guide', slug: 'start/how-to-use' },
						{ label: 'The 10 rules of not wasting currency', slug: 'start/currency-rules' },
					],
				},
				{
					label: 'Crafting basics',
					items: [
						{ label: 'How an item works', slug: 'basics/item-anatomy' },
						{ label: 'Odds, weights and blocking', slug: 'basics/odds-and-blocking' },
						{ label: 'Craft or buy?', slug: 'basics/craft-or-buy' },
					],
				},
				{
					label: 'Your crafting tools',
					items: [
						{ label: 'Orbs', slug: 'tools/orbs' },
						{ label: 'Essences', slug: 'tools/essences' },
						{ label: 'Omens', slug: 'tools/omens' },
						{ label: 'Desecration (Abyss bones)', slug: 'tools/desecration' },
						{ label: 'Catalysts, sockets and fracturing', slug: 'tools/other' },
						{ label: 'Reforging + 1.0 changes', slug: 'tools/reforging', badge: { text: 'pending', variant: 'caution' } },
					],
				},
				{
					label: 'Gear recipes',
					items: [
						{ label: 'Finish an item you already have', slug: 'recipes/finish-an-item' },
						{ label: 'Resistance-capping armour', slug: 'recipes/armour' },
						{ label: 'Boots (movement speed)', slug: 'recipes/boots' },
						{ label: 'Rings, amulets and belts', slug: 'recipes/jewellery' },
						{ label: 'Weapons: attack', slug: 'recipes/weapon-attack' },
						{ label: 'Weapons: caster', slug: 'recipes/weapon-caster' },
						{ label: 'Jewels', slug: 'recipes/jewels' },
					],
				},
				{
					label: 'Loot & profit',
					items: [
						{ label: 'Sell, flip or salvage', slug: 'loot/sell-flip-salvage', badge: { text: 'cheat sheet', variant: 'tip' } },
						{ label: 'Selling fast', slug: 'loot/selling-fast' },
					],
				},
				{
					label: 'Endgame juicing',
					items: [
						{ label: 'Waystones', slug: 'endgame/waystones' },
						{ label: 'Tablets', slug: 'endgame/tablets' },
						{ label: 'Juice by farm strategy', slug: 'endgame/strategies' },
					],
				},
				{
					label: 'Uniques and more',
					items: [
						{ label: 'Chancing uniques (Headhunter etc.)', slug: 'uniques/chancing' },
						{ label: 'Corrupting and upgrading uniques', slug: 'uniques/corrupting' },
						{ label: 'Gems, flasks, charms and sockets', slug: 'uniques/other-crafting' },
					],
				},
				{
					label: 'Links',
					items: [{ label: 'Tools and data sources', slug: 'links' }],
				},
			],
		}),
	],
});
