import items from '../data/items.json';
import priceFile from '../data/prices.json';
import { notes } from '../data/notes';

export interface PoeItem {
	id: string;
	name: string;
	category: string;
	icon: string;
	description: string;
	effect: string[];
}

const itemMap = items as Record<string, Omit<PoeItem, 'id'>>;

export const prices = priceFile as {
	league: string;
	fetchedAt: string;
	unit: 'exalted';
	divineInExalted: number;
	divineInChaos: number;
	prices: Record<string, number>;
};

export function getItem(id: string): PoeItem | undefined {
	const hit = itemMap[id];
	if (!hit) {
		console.warn(`[poe-item] unknown item id "${id}". Check src/data/items.json for valid ids.`);
		return undefined;
	}
	const override = notes[id]?.effect;
	return { id, ...hit, ...(override ? { effect: override } : {}) };
}

export function getNote(id: string) {
	return notes[id];
}

/** Price in Exalted Orbs, or undefined if not tracked. */
export function priceEx(id: string): number | undefined {
	if (id === 'exalted') return 1;
	return prices.prices[id];
}

/** "0.3 ex", "12 ex", "1.4 div": picks the unit that reads best. */
export function formatEx(ex: number | undefined): string {
	if (ex === undefined || Number.isNaN(ex)) return 'no price data';
	const div = prices.divineInExalted;
	if (div && ex >= div * 0.8) return `${round(ex / div)} div`;
	return `${round(ex)} ex`;
}

function round(n: number) {
	if (n >= 100) return Math.round(n).toLocaleString('en');
	if (n >= 10) return n.toFixed(0);
	if (n >= 1) return n.toFixed(1).replace(/\.0$/, '');
	return n.toPrecision(1);
}

/** Link to the poe2db page for an item name. */
export function poe2dbUrl(name: string) {
	return `https://poe2db.tw/us/${encodeURIComponent(name.replaceAll(' ', '_'))}`;
}
