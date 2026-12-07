// Content for the "Sell, flip or salvage" cheat sheet (src/components/LootSheet.astro).
//
// Mod numbers and item levels come from the game data (RePoE export of patch 0.5.5). Tiers count from the top:
// T1 is the best roll that can exist on that item type. Re-check after every major patch (the page's
// `checked` badge turns orange by itself when the game version moves on).
//
// Mini-syntax inside a line:
//   [[exalted]]   currency chip (icon, opens the info pop-up). Ids are in src/data/items.json.
//   {{exalted}}   that currency's live price, e.g. "1 ex".
//   **text**      bold.
//   "S| ..."      only shown with the "League start" switch.  "L| ..." only shown with "Later".

export interface LootCard {
	/** RePoE item class: used for the icon and the auto-generated top bases (src/data/bases.json). */
	cls: string;
	name: string;
	/** Show the auto-generated "top bases" line (off for jewellery, where implicits matter more than level). */
	topBases?: boolean;
	/** Hand-written bases worth noticing. */
	bases?: string;
	check: string[];
	flip: string[];
	salvage: string[];
}

/** The pinned "30-second rules", in the order you'd apply them. */
export const quickRules: { label: string; text: string; kind: 'check' | 'flip' | 'salvage' | 'id' }[] = [
	{ kind: 'id', label: 'ID it', text: 'Unidentified rare, **item level 81+**, top base (NeverSink highlights these). A [[wisdom]] costs {{wisdom}}.' },
	{
		kind: 'check',
		label: 'Money mod',
		text: 'Any of: **+skill levels**, **30%+ move speed**, **Spirit**, **155%+ phys** (T1–T2), **extra bolts/arrows**, **+max resistance** → price-check.',
	},
	{ kind: 'check', label: '2 top tiers', text: '**2+ T1–T2 mods** that one build would use together (e.g. phys% + flat phys) → price-check.' },
	{ kind: 'check', label: 'Levelling gear', text: 'S| **Life + 2 resists**, or **25%+ move speed** on anything → sells in week 1. Price-check.' },
	{
		kind: 'check',
		label: 'Late league',
		text: 'L| One good mod alone now sells for a few Exalts at most. Only price-check **2–3 top tiers together**.',
	},
	{ kind: 'flip', label: '1-orb flip', text: '**3 good mods + an open slot** → [[exalted]], then price-check. Spend ≤10% of what it would sell for, 1–2 tries.' },
	{ kind: 'salvage', label: 'Everything else', text: 'Quality → salvage. Sockets → salvage for [[artificers-shard]]. Rest → vendor ([[regal-shard]] from rares).' },
];

export const cards: LootCard[] = [
	{
		cls: 'Boots',
		name: 'Boots',
		topBases: true,
		check: [
			'**35%** move speed (T1, ilvl 82) with anything useful',
			'**30%** move speed (T2) + life **100+** (T1–T2) + a resist **36%+**',
			'S| **25%+** move speed + life or 2 resists',
		],
		flip: [
			'Magic, 30%+ MS + a resist → [[essence-of-the-body]] (adds life, makes it rare)',
			'Rare, MS + life + resist, open suffix → [[exalted]]',
		],
		salvage: ['S| Under 25% MS and no life → vendor', 'L| Under 30% MS, or MS with nothing else → vendor', 'Has quality → salvage for [[scrap]]'],
	},
	{
		cls: 'Gloves',
		name: 'Gloves',
		topBases: true,
		check: [
			'Attack speed **14–16%** (T1) + flat phys **12+ to 22+** (T1) or crit damage **30%+** (T1)',
			'**+2 melee skills** (T1) with life or attack speed',
			'S| Life + 2 resists + any attack speed',
		],
		flip: ['Rare, attack speed + flat phys, open prefix → [[exalted]]'],
		salvage: ['Only defences + attributes → vendor'],
	},
	{
		cls: 'Helmet',
		name: 'Helmet',
		topBases: true,
		check: [
			'**+2 minion skills** (T1): minion builds pay well',
			'Life **150+** (T1, ilvl 65) + 2 resists 36%+',
			'Energy shield **92%+** (T1) + flat ES **61+** (T1) on an ilvl 80 base',
			'Crit chance **30%+** (T1) with life or ES',
		],
		flip: ['Rare, life + 2 resists, open slot → [[exalted]]'],
		salvage: ['Mixed defences with no life/ES focus → vendor'],
	},
	{
		cls: 'Body Armour',
		name: 'Body armour',
		topBases: true,
		check: [
			'**Spirit 54+** (T1–T2): "Queen\'s" 57–61 needs ilvl 78',
			'Life **190+** (T1–T2, ilvl 75+) with resists',
			'ES / Evasion / Armour **101%+** (T1) + flat (T1) on an ilvl 80 base',
			'S| Any life + 2 resists',
		],
		flip: ['Rare, T1 % defence + T1 flat + open prefix → [[exalted]] for life/Spirit'],
		salvage: ['Low-level base, no life, no Spirit → vendor', 'Has quality → salvage for [[scrap]]'],
	},
	{
		cls: 'Shield',
		name: 'Shield',
		topBases: true,
		check: ['**+2% all max elemental res** (T1, ilvl 81)', 'Life **175+** (T1, ilvl 70) + all res **17%+** (T1)', 'Armour **101%+** (T1) + life'],
		flip: ['Rare, life + all res, open suffix → [[exalted]]'],
		salvage: ['No life, no resists → vendor'],
	},
	{
		cls: 'Buckler',
		name: 'Buckler',
		topBases: true,
		check: ['**+2% all max elemental res** (T1, ilvl 81)', 'Life **175+** (T1, ilvl 70) + 2 resists'],
		flip: ['Rare, life + resist, open slot → [[exalted]]'],
		salvage: ['No life, no resists → vendor'],
	},
	{
		cls: 'Focus',
		name: 'Focus',
		topBases: true,
		check: [
			'**+2 spell skills** (T1) + cast speed **29%+** (T1, ilvl 70)',
			'Spell or element damage **75%+** (T1) + ES',
			'Spell crit chance **54%+** (T1) + crit damage **30%+** (T1)',
		],
		flip: ['Rare, +2 spells + damage, open suffix → [[exalted]]'],
		salvage: ['No skill levels and no damage → vendor'],
	},
	{
		cls: 'Quiver',
		name: 'Quiver',
		topBases: true,
		check: [
			'Extra arrow chance **41–60%** (T1, ilvl 80)',
			'Bow damage **51%+** (T1, ilvl 81) + attack speed or crit',
			'Projectile speed **42%+** (T1, ilvl 82) with damage',
		],
		flip: ['Rare, 2 of the above, open slot → [[exalted]]'],
		salvage: ['Only +1 projectile level: cut to +1 in 0.5, not a money mod any more'],
	},
	{
		cls: 'Belt',
		name: 'Belt',
		bases: "Keep **white Heavy Belts** for [chancing](../../uniques/chancing/) (Headhunter base). Utility Belts (Mageblood) can't be chanced.",
		check: ['Life **150+** (T1, ilvl 65) + 2 resists 36%+', 'Armour **312+** (T1, ilvl 80) + life', 'S| Life + any 2 resists'],
		flip: ['Rare, life + resist, open suffix → [[exalted]]'],
		salvage: ['Only charm/flask mods → vendor'],
	},
	{
		cls: 'Ring',
		name: 'Ring',
		bases:
			'**Biostatic** (+1% all max res) · **Vitalic** (4–6% life) · **Unset** (extra skill slot) · **Breach** (catalyst quality) · **Prismatic** (all res) · **Gold** (rarity) · **Penumbra/Dusk** (extra prefixes)',
		check: [
			'Life **100+** (T1, ilvl 54) + 2 resists **36%+**',
			'Rarity **16%+** prefix or **15%+** suffix (T1), more on a Gold Ring',
			'Cast speed **22%+** (T1) or all res **15%+** (T1) with life',
			'Any of the bases above with 2+ good mods',
		],
		flip: ['Rare, life + resist, open slot → [[exalted]]', 'Breach Ring: Catalysts first, see [Catalysts](../../tools/other/)'],
		salvage: ['Accuracy/mana/attribute mix → vendor'],
	},
	{
		cls: 'Amulet',
		name: 'Amulet',
		bases: '**Solar** (Spirit) · **Stellar** (all attributes) · **Gold** (rarity) · **Bloodstone** (life) · **Penumbra/Dusk** (extra prefixes)',
		check: [
			'**+3 skill levels** (spell, minion, melee or projectile; T1, ilvl 75)',
			'**Spirit 43+** (T1–T2)',
			'% maximum life **7–8%** (T1, ilvl 75), or crit damage/chance **35%+** (T1)',
			'S| **+2 skill levels** with life',
		],
		flip: ['Rare, +3 levels or Spirit, open slot → [[exalted]]'],
		salvage: ['No levels, no Spirit, no life → vendor'],
	},
	{
		cls: 'Crossbow',
		name: 'Crossbow',
		topBases: true,
		check: [
			'Phys **155%+** (T1–T2) + flat phys T1–T2 (adds **29+ to 50+**)',
			'**+4/+5 projectile skills** (T1–T2)',
			'**Loads 2 additional bolts** (T1, ilvl 82)',
			'Grenades: **+2 projectiles** or **+2 cooldown uses** (T1, ilvl 81)',
		],
		flip: ['Rare, T1–T2 phys% + flat, open suffix → [[exalted]] for attack speed/crit/levels'],
		salvage: ['Phys under 110% and no levels → vendor', 'Has quality → salvage for [[whetstone]]'],
	},
	{
		cls: 'Bow',
		name: 'Bow',
		topBases: true,
		check: [
			'**+4 projectile skills** (T1, ilvl 81)',
			'Extra arrow chance **175%+** (T1, ilvl 82)',
			'Phys **155%+** (T1–T2) + flat phys (T1–T2)',
			'Elemental attack damage **87%+** (T1, ilvl 81) with levels',
		],
		flip: ['Rare, phys% + flat, open suffix → [[exalted]]'],
		salvage: ['No levels, phys under 110% → vendor', 'Has quality → salvage for [[whetstone]]'],
	},
	{
		cls: 'Spear',
		name: 'Spear',
		topBases: true,
		check: ['**+4 melee** or **+4 projectile skills** (T1, ilvl 81)', 'Attack speed **26%+** (T1, ilvl 77) + phys **155%+**', 'Phys **155%+** + flat phys (T1–T2)'],
		flip: ['Rare, phys% + flat, open suffix → [[exalted]]'],
		salvage: ['No levels, phys under 110% → vendor'],
	},
	{
		cls: 'Warstaff',
		name: 'Quarterstaff',
		topBases: true,
		check: ['**+5 melee skills** (T1, ilvl 81)', 'Attack speed **26%+** (T1, ilvl 77) + phys or elemental **120%+** (T1)', 'Phys **155%+** + flat phys (T1–T2)'],
		flip: ['Rare, phys% + flat, open suffix → [[exalted]]'],
		salvage: ['No levels, phys under 110% → vendor'],
	},
	{
		cls: 'One Hand Mace',
		name: 'One-hand mace',
		topBases: true,
		check: ['**+4 melee skills** (T1, ilvl 81)', 'Phys **155%+** + flat phys (T1–T2)', 'Attack speed **26%+** (T1) with phys'],
		flip: ['Rare, phys% + flat, open suffix → [[exalted]]'],
		salvage: ['No levels, phys under 110% → vendor'],
	},
	{
		cls: 'Two Hand Mace',
		name: 'Two-hand mace',
		topBases: true,
		check: ['**+5 melee skills** (T1, ilvl 81)', 'Phys **155%+** + flat phys T1–T2 (adds **29+ to 50+**)', 'Elemental attack damage **120%+** (T1) with levels'],
		flip: ['Rare, phys% + flat, open suffix → [[exalted]]'],
		salvage: ['No levels, phys under 110% → vendor'],
	},
	{
		cls: 'Talisman',
		name: 'Talisman',
		topBases: true,
		check: ['**+5 melee skills** (T1, ilvl 81)', 'Phys **155%+** + flat phys (T1–T2)', 'Attack speed **26%+** (T1) with damage'],
		flip: ['Rare, phys% + flat, open suffix → [[exalted]]'],
		salvage: ['No levels, phys under 110% → vendor'],
	},
	{
		cls: 'Wand',
		name: 'Wand',
		topBases: true,
		check: [
			'**+4 all spells** (T1, ilvl 78) or **+5 one element** (T1, ilvl 81)',
			'Spell or element damage **105%+** (T1, ilvl 80–81)',
			'Gain **28–30%** as extra fire (T1) + cast speed **33%+** (T1)',
			'S| **+3 spells** with any damage',
		],
		flip: ['Rare, levels + damage, open slot → [[exalted]]'],
		salvage: ['No levels, no damage → vendor', 'Has quality → salvage for [[etcher]]'],
	},
	{
		cls: 'Staff',
		name: 'Staff',
		topBases: true,
		check: [
			'**+5–6 all spells** (T1, ilvl 78) or **+7 one element** (T1, ilvl 81)',
			'Spell or element damage **209%+** (T1, ilvl 80–81)',
			'Cast speed **50%+** (T1) with levels',
		],
		flip: ['Rare, levels + damage, open slot → [[exalted]]'],
		salvage: ['No levels, no damage → vendor', 'Has quality → salvage for [[etcher]]'],
	},
	{
		cls: 'Sceptre',
		name: 'Sceptre',
		topBases: true,
		check: [
			'Spirit **56%+** (T1–T2): "King\'s" 61–65% needs ilvl 82',
			'**+4 minion skills** (T1, ilvl 78)',
			'Allies deal **105%+** increased damage (T1, ilvl 82)',
		],
		flip: ['Rare, Spirit% + minion levels, open slot → [[exalted]]'],
		salvage: ['Low Spirit, no levels → vendor', 'Has quality → salvage for [[etcher]]'],
	},
	{
		cls: 'Jewel',
		name: 'Jewel',
		bases: 'NeverSink highlights every rare jewel. Each mod has one range, so judge by the **combination**.',
		check: [
			'**3+ mods for one build**: e.g. crossbow damage + crossbow attack speed + crit damage',
			'Attack speed **2–4%** + crit damage **10–20%**',
			'**+1% max resistance**, or 1–2% move speed with damage',
			'Corrupted with a useful enchant',
		],
		flip: ['Magic with 2 mods for one build → [[regal]]'],
		salvage: ['Random mix → combine 1 of each colour at the Reforging Bench for a Diamond'],
	},
];
