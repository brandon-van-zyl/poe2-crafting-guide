// Which game patch is live, and whether a page was checked against it.
//
// GAME_VERSION comes from the game files (src/data/game.json, refreshed on every build by
// scripts/fetch-data.mjs). When the game patches to a new major.minor (e.g. 0.5 -> 1.0), every
// page whose frontmatter still says `checked: '0.5'` shows an orange "may be out of date" badge
// on its own, with no code change. Re-check the page, then bump its `checked` value.
import game from '../data/game.json';

/** Fallback if game.json is missing. */
const FALLBACK_PATCH = '0.5';

/** Full live game version, e.g. "0.5.5.10". */
export const GAME_VERSION: string = game?.version ?? FALLBACK_PATCH;

/** Major.minor of the live game, e.g. "0.5". Compared with each page's `checked` value. */
export const LIVE_PATCH = GAME_VERSION.split('.').slice(0, 2).join('.');

/** Short version for display, e.g. "0.5.5". */
export const GAME_VERSION_SHORT = GAME_VERSION.split('.').slice(0, 3).join('.');

/** Compare two dotted versions numerically: negative if a < b, 0 if equal, positive if a > b. */
export function compareVersions(a: string, b: string): number {
	const pa = a.split('.').map(Number);
	const pb = b.split('.').map(Number);
	for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
		const d = (pa[i] ?? 0) - (pb[i] ?? 0);
		if (d) return d;
	}
	return 0;
}

/** True if a page checked against `checked` may be out of date for the live game. */
export function isStale(checked: string): boolean {
	return compareVersions(checked, LIVE_PATCH) < 0;
}

/**
 * True if the page was already updated for a patch that isn't live yet (written from the patch notes
 * before release). It flips to "current" by itself once the game files reach that patch.
 */
export function isAhead(checked: string): boolean {
	return compareVersions(checked, LIVE_PATCH) > 0;
}
