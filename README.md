# PoE2 Crafting Guide

A fan-made Path of Exile 2 crafting guide for our group: step-by-step recipes with stop-loss points, currency icons that open info pop-ups, and currency prices that refresh every few hours.

Built with [Astro Starlight](https://starlight.astro.build/) and hosted on GitHub Pages.

## Run it locally

```sh
npm install
npm run fetch-data   # refresh icons, item text and prices from poe2scout
npm run dev          # http://localhost:4321
```

`npm run build` fetches fresh data first, then builds to `dist/`. On Windows, if the build fails with a `pagefind ... ENOENT` error (very long folder paths), build with `NO_SEARCH=1`.

## How it stays up to date

| What | Where it comes from | How it updates |
| --- | --- | --- |
| Currency icons, prices | [poe2scout API](https://api.poe2scout.com/swagger/index.html) | `scripts/fetch-data.mjs` runs before every build. The deploy workflow rebuilds every 3 hours. |
| In-game item text | [RePoE](https://repoe-fork.github.io/poe2/) game-data export (currency descriptions, and Rune / Soul Core / Idol stats from `augments`), poe2scout as fallback | Re-downloaded daily, and immediately when the game version changes |
| Essence values per slot | [poe2db Essence page](https://poe2db.tw/us/Essence) | Same as above |
| Chanceable uniques table (with break-even odds) | poe2scout API | Every build |
| Live game version | [RePoE `version.txt`](https://repoe-fork.github.io/poe2/version.txt) → `src/data/game.json` | Every build |
| Mod tiers | Not copied. We link to [poe2db](https://poe2db.tw/us/) | n/a |
| Recipes and advice | Written by hand in `src/content/docs/` | Edit the `.mdx` files |

If the API is down, the last committed `src/data/*.json` is used, so the build never breaks.

**League:** the price script picks `Conquerors of Wraeclast` (1.0) once poe2scout lists it, otherwise the biggest current softcore league. To force a league, set the repository variable `POE2_LEAGUE` (Settings → Secrets and variables → Actions → Variables), or run the workflow by hand with the league input. In the first days of a league poe2scout lists it with no prices: the script then keeps the old prices (still labelled with the old league) and refreshes only the bases and item text from the game files.

## After a patch

Nothing to switch on. The build reads the live game version, and when it moves to a newer major.minor (e.g. 0.5 → 1.0), every page still marked `checked: '0.5'` shows an orange "written for 0.5, game is now on 1.0" warning by itself. That list of orange pages is the to-do list:

1. Read the patch notes ([official forum](https://pathofexile2.com/community), or the version pages on [poe2db](https://poe2db.tw/us/)).
2. Re-check each orange page, then set its frontmatter to `checked: '1.0'`.

Item text, Essence values and prices update themselves. Only the hand-written advice needs re-checking.

**Updating before a patch goes live:** when the patch notes are out but the game files aren't, set `checked` to the new patch anyway. The badge turns blue ("updated from the patch notes"). Add `pendingData: true` to pages whose numbers came from the notes: once the game files reach that patch, those pages turn orange again until you confirm the numbers and remove the flag. The build log also lists cheat-sheet item classes that have no bases in the game data yet (`no bases in the game data for: …`).

**1.0 status:** every page was checked against the 1.0 game files (RePoE 1.0.0.2.4) on Dec 12, and no page has `pendingData` any more. Prices still show the last league until poe2scout lists 1.0 prices; the 3-hourly build picks them up by itself.

## Writing content

Pages are MDX in `src/content/docs/`. Components you can use:

| Component | Example |
| --- | --- |
| Currency chip with pop-up | `<Item id="exalted" />`, `<Item id="chaos" count="3" />` (ids are in `src/data/items.json`) |
| Concept pop-up | `<Term t="prefix">prefixes</Term>` (keys are in `src/data/glossary.ts`) |
| Recipe step | `<Step n={1} title="…">…</Step>` |
| Decision | `<Branch if="you hit it" kind="hit">…</Branch>`, with kind `hit`, `miss` or `stop` |
| Live budget | `<Cost items={{ transmute: '5-10', exalted: 3 }} />` |
| Item mock-up | `<ItemCard base="…" prefixes={[…]} suffixes={[…]} />` |
| Item reference table | `<ItemList ids={['annul', 'divine']} />` |

Our own "use it when / don't" notes for each currency live in `src/data/notes.ts`.

Links between pages must be **relative** (`../../basics/craft-or-buy/`) so they work under the GitHub Pages sub-path.

## Notes

- GitHub disables scheduled workflows on public repos after 60 days without commits. Push anything, or run the workflow by hand, to restart them.
- Not affiliated with or endorsed by Grinding Gear Games. Item images are loaded from GGG's CDN.
