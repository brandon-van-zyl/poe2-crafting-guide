// Pulls currency icons, official item text and current prices from the poe2scout API
// and writes them to src/data/. Runs before every build (see package.json "prebuild").
//
// If the API is down, the previously committed JSON files are kept, so the build never fails
// because of this script.
//
// Override the league with POE2_LEAGUE="League Name".

import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const API = 'https://api.poe2scout.com/poe2';
const UA = { 'User-Agent': 'poe2-crafting-guide (fan site; github pages build)' };
const OUT_DIR = new URL('../src/data/', import.meta.url);

// Leagues to prefer, in order. The first one the API knows about wins.
const PREFERRED_LEAGUES = [process.env.POE2_LEAGUE, 'Conquerors of Wraeclast'].filter(Boolean);

// poe2scout categories that hold crafting items.
const CATEGORIES = ['currency', 'essences', 'ritual', 'abyss', 'breach', 'delirium', 'runes', 'ultimatum', 'vaal'];
const UNIQUE_CATEGORIES = ['accessory', 'armour', 'weapon', 'jewel', 'flask', 'map'];

async function getJson(path) {
	const res = await fetch(`${API}${path}`, { headers: UA, signal: AbortSignal.timeout(30_000) });
	if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}`);
	return res.json();
}

// poe2scout's item text sometimes lags a patch behind. These two sources are current, but we
// only re-download them about once a day (cached in src/data/cache-*.json, committed).
const TEXT_CATEGORIES = new Set(['currency', 'essences', 'ritual', 'abyss', 'breach']);

// The cache is also thrown away as soon as the game version changes, so patch-day text is fresh.
async function cached(name, maxAgeHours, fetcher, gameVersion) {
	const file = new URL(`cache-${name}.json`, OUT_DIR);
	let old = null;
	if (existsSync(file)) {
		old = JSON.parse(await readFile(file, 'utf8'));
		const sameVersion = !gameVersion || old.gameVersion === gameVersion;
		if (sameVersion && Date.now() - Date.parse(old.fetchedAt) < maxAgeHours * 3600_000) return old.data;
	}
	try {
		const data = await fetcher();
		await writeFile(file, JSON.stringify({ fetchedAt: new Date().toISOString(), gameVersion, data }, null, '\t') + '\n');
		return data;
	} catch (err) {
		console.warn(`[fetch-data] ${name}: ${err.message}${old ? ', using cached copy' : ''}`);
		return old?.data ?? {};
	}
}

/**
 * Live game version (e.g. "0.5.5.10") from the RePoE game-data export, which is rebuilt from the
 * game files when the client patches. Written to src/data/game.json. Pages whose `checked` patch
 * is older than this show an "out of date" badge automatically.
 */
async function updateGameVersion() {
	const file = new URL('game.json', OUT_DIR);
	const old = existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : null;
	try {
		const res = await fetch('https://repoe-fork.github.io/poe2/version.txt', { headers: UA, signal: AbortSignal.timeout(30_000) });
		if (!res.ok) throw new Error(`${res.status}`);
		const version = (await res.text()).trim();
		if (!/^\d+\.\d+(\.\d+)*$/.test(version)) throw new Error(`unexpected version "${version.slice(0, 40)}"`);
		if (old?.version !== version) {
			await mkdir(OUT_DIR, { recursive: true });
			await writeFile(file, JSON.stringify({ version, fetchedAt: new Date().toISOString() }, null, '\t') + '\n');
		}
		console.log(`[fetch-data] game version: ${version}${old && old.version !== version ? ` (was ${old.version})` : ''}`);
		return version;
	} catch (err) {
		console.warn(`[fetch-data] game version check failed (${err.message}), keeping ${old?.version ?? 'none'}`);
		return old?.version;
	}
}

/** Item name -> current description, from the RePoE game-data export. */
async function fetchRepoeDescriptions() {
	const res = await fetch('https://repoe-fork.github.io/poe2/base_items.min.json', {
		headers: UA,
		signal: AbortSignal.timeout(60_000),
	});
	if (!res.ok) throw new Error(`RePoE ${res.status}`);
	const all = await res.json();
	const out = {};
	for (const v of Object.values(all)) {
		const d = v?.properties?.description;
		if (v?.name && d && v.release_state === 'released') {
			// "[ItemRarity|Rare]" -> "Rare", "[Waystone]" -> "Waystone"
			out[v.name] = d.replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1').replace(/\s*\n\s*/g, ' ');
		}
	}
	if (Object.keys(out).length < 100) throw new Error('RePoE returned too few items');
	return out;
}

/** Rune / Soul Core / Idol name -> ["Martial Weapon: …", "Armour: …"], from the RePoE game-data export. */
async function fetchRepoeAugments() {
	const get = async (file) => {
		const res = await fetch(`https://repoe-fork.github.io/poe2/${file}`, { headers: UA, signal: AbortSignal.timeout(60_000) });
		if (!res.ok) throw new Error(`RePoE ${file} ${res.status}`);
		return res.json();
	};
	const [augments, bases] = await Promise.all([get('augments.min.json'), get('base_items.min.json')]);
	const clean = (s) => s.replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1').replace(/\s*\n\s*/g, ' ');
	// Same order poe2scout used, so existing chips don't reshuffle.
	const order = ['Martial Weapon', 'Wand or Staff', 'Armour'];
	const rank = (t) => (order.includes(t) ? order.indexOf(t) : order.length);
	const out = {};
	for (const [id, a] of Object.entries(augments)) {
		const name = bases[id]?.release_state === 'released' ? bases[id].name : null;
		if (!name || !a.categories) continue;
		// One line per target, labelled like the game ("Bows: …", "All Equipment: …").
		out[name] = Object.entries(a.categories)
			.filter(([, c]) => c.stat_text?.length)
			.flatMap(([key, c]) => [c.target ?? key].flat().map((t) => ({ target: clean(t), text: c.stat_text.map(clean).join(', ') })))
			.sort((x, y) => rank(x.target) - rank(y.target))
			.map((c) => `${c.target}: ${c.text}`);
	}
	if (Object.keys(out).length < 50) throw new Error('RePoE returned too few augments');
	return out;
}

// Item classes that get a card on the "Sell, flip or salvage" page (RePoE item_class names).
const CARD_CLASSES = [
	'Boots', 'Gloves', 'Helmet', 'Body Armour', 'Buckler', 'Focus', 'Quiver', 'Belt', 'Ring', 'Amulet',
	'Crossbow', 'Bow', 'Spear', 'Warstaff', 'One Hand Mace', 'Two Hand Mace', 'Talisman', 'Wand', 'Staff', 'Sceptre', 'Jewel',
	// Split out of "Shield" / new in 1.0 (no spaces in the shield and trap class names).
	'TowerShield', 'CrestShield', 'Targe', 'One Hand Sword', 'Two Hand Sword', 'Dagger', 'TrapTool',
];

/**
 * Per item class: the highest-level bases (what "top base" means this patch), plus a base-name -> class map
 * so each card can borrow an icon from a unique of that class. From the RePoE game-data export.
 */
async function fetchRepoeClasses() {
	const res = await fetch('https://repoe-fork.github.io/poe2/base_items.min.json', {
		headers: UA,
		signal: AbortSignal.timeout(60_000),
	});
	if (!res.ok) throw new Error(`RePoE ${res.status}`);
	// Keep the metadata id: bases that only exist for a unique (e.g. 1.0's Primordial Blade) have "Unique" in it.
	const all = Object.entries(await res.json()).map(([id, b]) => ({ ...b, uniqueOnly: /Unique/.test(id) }));
	const top = {};
	const baseClass = {};
	for (const cls of CARD_CLASSES) {
		const bases = all.filter(
			(b) =>
				b.item_class === cls &&
				b.release_state === 'released' &&
				b.name &&
				typeof b.drop_level === 'number' &&
				!/^Rune(mastered|forged) /.test(b.name),
		);
		for (const b of bases) baseClass[b.name] = cls;
		// "Top" = craftable bases within 2 levels of the highest, highest first (armour has one per defence type at
		// the top), and always at least 3 so one outlier doesn't hide the rest.
		const craftable = bases.filter((b) => !b.uniqueOnly);
		const best = Math.max(...craftable.map((b) => b.drop_level));
		const seen = new Set();
		top[cls] = craftable
			.sort((a, b) => b.drop_level - a.drop_level)
			.filter((b) => !seen.has(b.name) && seen.add(b.name))
			.filter((b, i) => b.drop_level >= best - 2 || i < 3)
			.slice(0, 6)
			.map((b) => ({ name: b.name, level: b.drop_level }));
	}
	if (Object.keys(baseClass).length < 100) throw new Error('RePoE returned too few bases');
	return { top, baseClass };
}

/** Writes src/data/bases.json: per card class, the top bases and an icon (priciest unique of that class). */
async function writeBases(classes) {
	if (!classes?.top) return;
	const uniquesPath = new URL('uniques.json', OUT_DIR);
	const uniques = existsSync(uniquesPath) ? JSON.parse(await readFile(uniquesPath, 'utf8')) : [];
	const out = {};
	for (const cls of CARD_CLASSES) {
		const icon = uniques.filter((u) => classes.baseClass[u.base] === cls && u.icon).sort((a, b) => (b.price ?? 0) - (a.price ?? 0))[0]?.icon;
		out[cls] = { top: classes.top[cls] ?? [], icon: icon ?? null };
	}
	const empty = CARD_CLASSES.filter((c) => !out[c].top.length);
	if (empty.length) console.warn(`[fetch-data] no bases in the game data for: ${empty.join(', ')}`);
	await writeFile(new URL('bases.json', OUT_DIR), JSON.stringify(out, null, '\t') + '\n');
	console.log(`[fetch-data] wrote top bases for ${Object.keys(out).length} item classes`);
}

/** Essence name -> every effect line, from poe2db's Essence page (current values per slot). */
async function fetchPoe2dbEssences() {
	const res = await fetch('https://poe2db.tw/us/Essence', {
		headers: { 'User-Agent': 'Mozilla/5.0 (poe2-crafting-guide; daily fetch)' },
		signal: AbortSignal.timeout(60_000),
	});
	if (!res.ok) throw new Error(`poe2db ${res.status}`);
	const html = await res.text();
	const clean = (s) =>
		s
			.replace(/<[^>]*>/g, '')
			.replace(/&mdash;|—/g, '–')
			.replace(/&amp;/g, '&')
			.replace(/&#0?39;|&apos;/g, "'")
			.replace(/\s+/g, ' ')
			.replace(/\s+:/g, ':')
			.trim();
	const out = {};
	for (const chunk of html.split('<a class="item_currency').slice(1)) {
		const name = clean(chunk.slice(chunk.indexOf('>') + 1, chunk.indexOf('</a>')));
		if (!/Essence/.test(name) || out[name]) continue;
		const lines = [...chunk.matchAll(/<div class="explicitMod">([\s\S]*?)<\/div>/g)].map((m) => clean(m[1]));
		if (lines.length) out[name] = lines;
	}
	if (Object.keys(out).length < 40) throw new Error(`poe2db essence parse found only ${Object.keys(out).length}`);
	return out;
}

function pickLeague(leagues) {
	for (const name of PREFERRED_LEAGUES) {
		const hit = leagues.find((l) => l.Value.toLowerCase() === name.toLowerCase());
		if (hit) return hit;
	}
	// Otherwise: the current softcore trade league. Event leagues are also "current", so prefer
	// the one with the most Exalts per Divine (the biggest economy).
	const current = leagues.filter((l) => l.IsCurrent && !l.Value.startsWith('HC ') && !/hardcore/i.test(l.Value));
	current.sort((a, b) => (b.DivinePrice ?? 0) - (a.DivinePrice ?? 0));
	return current[0] ?? leagues[0];
}

async function fetchCategory(league, category) {
	const items = [];
	for (let page = 1; page <= 20; page++) {
		const q = new URLSearchParams({ category, page: String(page), perPage: '100' });
		const data = await getJson(`/Leagues/${encodeURIComponent(league)}/Currencies/ByCategory?${q}`);
		items.push(...data.Items);
		if (page >= data.Pages) break;
	}
	return items;
}

async function main() {
	const gameVersion = await updateGameVersion();
	const leagues = await getJson('/Leagues');
	const league = pickLeague(leagues);
	console.log(`[fetch-data] league: ${league.Value}`);

	const repoe = await cached('repoe-descriptions', 20, fetchRepoeDescriptions, gameVersion);
	const essences = await cached('poe2db-essences', 20, fetchPoe2dbEssences, gameVersion);
	const augments = await cached('repoe-augments', 20, fetchRepoeAugments, gameVersion);
	// Current-patch text wins over poe2scout's, which can lag a patch behind.
	const freshText = (name, category, effect) =>
		essences[name] ??
		(augments[name] && [...effect.filter((l) => /^Place into/.test(l)), ...augments[name]]) ??
		(TEXT_CATEGORIES.has(category) && repoe[name] ? [repoe[name], ...effect.slice(1)] : effect);

	// Bases come from the game files, so update them even when poe2scout has no prices yet
	// (e.g. the first days of a new league).
	try {
		await writeBases(await cached('repoe-classes', 20, fetchRepoeClasses, gameVersion));
	} catch (err) {
		console.warn(`[fetch-data] bases skipped, keeping old file: ${err.message}`);
	}

	const items = {};
	const prices = {};
	for (const category of CATEGORIES) {
		let rows;
		try {
			rows = await fetchCategory(league.Value, category);
		} catch (err) {
			console.warn(`[fetch-data] skipped category ${category}: ${err.message}`);
			continue;
		}
		for (const r of rows) {
			const meta = r.ItemMetadata ?? {};
			const effect = freshText(r.Text, category, (meta.effect ?? []).map((l) => l.replace(/\s*\n\s*/g, ' ')));
			items[r.ApiId] = {
				name: r.Text,
				category,
				icon: (meta.icon ?? r.IconUrl ?? '').replace('.com//', '.com/'),
				description: meta.description ?? '',
				effect,
			};
			if (typeof r.CurrentPrice === 'number') prices[r.ApiId] = r.CurrentPrice;
		}
	}

	const itemsPath = new URL('items.json', OUT_DIR);
	if (Object.keys(items).length < 20) {
		// New league, no prices yet: keep the old items and prices, but bring their text up to the current patch.
		if (!existsSync(itemsPath)) throw new Error('too few items returned and no old data');
		const old = JSON.parse(await readFile(itemsPath, 'utf8'));
		let updated = 0;
		for (const v of Object.values(old)) {
			const effect = freshText(v.name, v.category, v.effect);
			if (JSON.stringify(effect) !== JSON.stringify(v.effect)) {
				v.effect = effect;
				updated++;
			}
		}
		await writeFile(itemsPath, JSON.stringify(old, null, '\t') + '\n');
		console.warn(`[fetch-data] poe2scout has no prices for ${league.Value} yet: kept old prices, updated the text of ${updated} items`);
		return;
	}

	// Keep any items from the old file that the API no longer returns (e.g. between leagues).
	if (existsSync(itemsPath)) {
		const old = JSON.parse(await readFile(itemsPath, 'utf8'));
		for (const [k, v] of Object.entries(old)) items[k] ??= v;
	}

	const sorted = Object.fromEntries(Object.entries(items).sort(([a], [b]) => a.localeCompare(b)));
	await mkdir(OUT_DIR, { recursive: true });
	await writeFile(itemsPath, JSON.stringify(sorted, null, '\t') + '\n');
	await writeFile(
		new URL('prices.json', OUT_DIR),
		JSON.stringify(
			{
				league: league.Value,
				fetchedAt: new Date().toISOString(),
				unit: 'exalted',
				divineInExalted: league.DivinePrice,
				divineInChaos: league.ChaosDivinePrice,
				prices,
			},
			null,
			'\t',
		) + '\n',
	);
	console.log(`[fetch-data] wrote ${Object.keys(sorted).length} items, ${Object.keys(prices).length} prices`);

	try {
		await writeUniques(league.Value);
	} catch (err) {
		console.warn(`[fetch-data] uniques skipped, keeping old file: ${err.message}`);
	}
}

// Chanceable uniques (for the "Chancing uniques" page): name, base type, icon, price.
async function writeUniques(league) {
	const out = [];
	for (const category of UNIQUE_CATEGORIES) {
		for (let page = 1; page <= 20; page++) {
			const q = new URLSearchParams({ category, page: String(page), perPage: '100' });
			const data = await getJson(`/Leagues/${encodeURIComponent(league)}/Uniques/ByCategory?${q}`);
			for (const u of data.Items) {
				const meta = u.ItemMetadata ?? {};
				out.push({
					name: u.Name,
					base: u.Type ?? meta.base_type,
					category,
					chanceable: Boolean(u.IsChanceable),
					icon: (meta.icon ?? u.IconUrl ?? '').replace('.com//', '.com/'),
					level: Number(meta.requirements?.Level) || null,
					mods: meta.explicit_mods ?? [],
					price: typeof u.CurrentPrice === 'number' ? u.CurrentPrice : null,
				});
			}
			if (page >= data.Pages) break;
		}
	}
	if (out.length < 50) throw new Error(`only ${out.length} uniques returned`);
	out.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
	await writeFile(new URL('uniques.json', OUT_DIR), JSON.stringify(out, null, '\t') + '\n');
	console.log(`[fetch-data] wrote ${out.length} uniques (${out.filter((u) => u.chanceable).length} chanceable)`);
}

main().catch((err) => {
	console.warn(`[fetch-data] failed, keeping existing data: ${err.message}`);
});
