import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				/** Game patch this page was last checked against, e.g. '0.5' or '1.0'. */
				checked: z.string().optional(),
				/**
				 * Set when some numbers on the page came from patch notes before the game files were out.
				 * Once the game files reach the `checked` patch, the badge turns orange as a reminder to
				 * confirm those numbers, then remove this flag.
				 */
				pendingData: z.boolean().optional(),
			}),
		}),
	}),
};
