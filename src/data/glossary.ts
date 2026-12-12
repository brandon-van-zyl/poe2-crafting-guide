// Crafting concepts that open in a pop-up via <Term t="key">.
// body is trusted HTML that we write ourselves.

interface Entry {
	title: string;
	body: string;
	link?: { href: string; label: string };
}

export const glossary = {
	rarity: {
		title: 'Item rarity',
		body: `<p><b>Normal</b> (white): no mods. <b>Magic</b> (blue): up to 1 prefix + 1 suffix. <b>Rare</b> (yellow): up to 3 prefixes + 3 suffixes.</p>
<p>Most crafts go white → magic → rare, because the magic stage is the cheapest place to "fish" for one key mod before you lock it in with a Regal or Essence.</p>`,
	},
	prefix: {
		title: 'Prefixes and suffixes',
		body: `<p>Every explicit mod is either a <b>prefix</b> or a <b>suffix</b>. A rare holds at most <b>3 of each</b> (rare jewels hold fewer).</p>
<p>Rough rule: <b>prefixes</b> are "big numbers" (flat life, % physical damage, flat damage, ES/armour/evasion, movement speed on boots). <b>Suffixes</b> are "utility" (resistances, attributes, attack/cast speed, crit, +levels on most items). Since 1.0, +spell levels on wands, staves and foci and +minion levels on sceptres are prefixes.</p>
<p>This split is the key to target crafting: once one side is full, an Exalt can only roll on the other side, and Omens let you pick a side directly.</p>`,
		link: { href: 'https://www.poe2wiki.net/wiki/Modifier', label: 'Modifier page on poe2wiki ↗' },
	},
	tier: {
		title: 'Modifier tiers',
		body: `<p>Each mod comes in tiers. <b>T1 is the best</b> roll range, and higher tiers need a higher item level to appear.</p>
<p>poe2db lists every tier, its value range and its required item level. In this guide "top tier" means T1–T2.</p>
<p><b>Greater</b> and <b>Perfect</b> orbs set a minimum modifier level, which removes the low tiers from the pool. That's why they cost more.</p>`,
		link: { href: 'https://poe2db.tw/us/Modifiers', label: 'Browse mod tiers on poe2db ↗' },
	},
	ilvl: {
		title: 'Item level (ilvl)',
		body: `<p>The level of the area the item dropped in. Mods have a <b>minimum item level</b>, so a low-ilvl base literally cannot roll the best tiers.</p>
<p>Before spending real currency, check the base's ilvl (shown on the item tooltip) against the tier you need on poe2db. For endgame crafts, use <b>ilvl 82</b> bases: tier 1 resistances and 35% movement speed need it.</p>`,
	},
	weight: {
		title: 'Mod weights (the odds)',
		body: `<p>Every mod has a hidden <b>weight</b>. When an orb adds a mod, the chance of each possible mod is its weight divided by the total weight of everything that can roll.</p>
<p>Common mods (resistances, life) have big weights. Strong mods (high %, top tiers) have small ones. That's why some mods are "hard to hit".</p>
<p>PoE2 doesn't publish weights. Craft of Exile measures estimates, so <b>treat any odds as approximate</b>.</p>`,
		link: { href: 'https://beta.craftofexile.com/?game=poe2', label: 'Estimate odds in Craft of Exile ↗' },
	},
	blocking: {
		title: 'Blocking (narrowing the pool)',
		body: `<p>You can't control what an Exalt rolls, but you can control <b>what it's allowed to roll</b>:</p>
<p>• <b>Fill a side.</b> If prefixes are full, the next mod must be a suffix.<br>• <b>Mod groups.</b> An item can't have two mods from the same group (e.g. two flat-life mods), so a mod you already have blocks its whole group.<br>• <b>Omens.</b> Sinistral/Dextral omens force prefix-only or suffix-only directly.</p>
<p>Fewer possible outcomes = better odds for the one you want.</p>`,
	},
	group: {
		title: 'Mod groups',
		body: `<p>Mods belong to <b>groups</b>, and an item can only have one mod from each group. For example, you can't get two separate "+# to maximum Life" mods.</p>
<p>This works in your favour: once a mod you want is on the item, its group is blocked, so later rolls skip it.</p>`,
	},
	open: {
		title: 'Open affix',
		body: `<p>An empty prefix or suffix slot. A rare with 2 prefixes has 1 "open prefix".</p>
<p>Open slots are where your Exalts, Essences and Desecrations go. A "finished" item has 6 mods. A great item has 5 good mods and 1 open slot you can still craft on.</p>`,
	},
	fractured: {
		title: 'Fractured mods',
		body: `<p>A <b>fractured</b> mod is locked forever: no orb can remove or change it.</p>
<p>A "fractured base" (e.g. boots with fractured 30% movement speed) lets you keep re-crafting the rest of the item without ever losing the hard part. These are often cheaper to <b>buy</b> than to make yourself.</p>`,
	},
	desecrated: {
		title: 'Desecrated mods',
		body: `<p>Abyss bones add a hidden <b>desecrated</b> mod to a rare. When you reveal it, you <b>pick 1 of 3</b> options, which is the closest thing PoE2 has to choosing a mod.</p>
<p>An item can carry only one desecrated mod. Lich Omens (Blackblooded/Liege/Sovereign) guarantee that lich's special mods on weapons and jewellery.</p>`,
	},
	essence: {
		title: 'Essence mods',
		body: `<p>Essences add a <b>guaranteed</b> mod. Lesser/normal/Greater Essences turn a <b>magic</b> item into a rare with that mod. <b>Perfect</b> Essences go on a <b>rare</b>: they remove a random mod and add theirs (Crystallisation Omens pick which side gets removed).</p>
<p>Most good crafts start with an Essence, because it skips the hardest roll.</p>`,
	},
	corrupted: {
		title: 'Corrupted',
		body: `<p>A Vaal Orb (and some other effects) corrupts an item. Corrupted items <b>can't be changed</b> by crafting currency ever again.</p>
<p>Corrupt only as the very last step, or on items you've given up crafting.</p>`,
	},
	quality: {
		title: 'Quality and Catalysts',
		body: `<p>On weapons and armour, quality boosts base stats (damage, armour). On <b>rings and amulets</b>, <b>Catalysts</b> add quality that boosts one <i>type</i> of mod (life, attack, caster, attribute, fire…).</p>
<p>Catalyst quality also feeds the <b>Omen of Catalysing Exaltation</b>, which makes your next Exalt more likely to hit that mod type.</p>`,
	},
	implicit: {
		title: 'Implicit mods',
		body: `<p>The mod above the line on a base type (e.g. a ring's built-in resistance). Implicits come with the base and don't count toward the 3 prefixes and 3 suffixes.</p>
<p>The <b>base type</b> matters as much as the crafting: choose the base for its implicit and defences before you spend anything.</p>`,
	},
	ev: {
		title: 'Expected cost',
		body: `<p>The <b>average</b> currency spent to hit a result, over many attempts. With 1-in-10 odds and 1 Exalt per try, the expected cost is about 10 Exalts. Some groups will spend 3, others 30.</p>
<p>That's why every recipe has a <b>stop-loss</b>: decide in advance how much you'll spend, and stop there.</p>`,
	},
} satisfies Record<string, Entry>;
