import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// One Markdown file per post in src/content/blog/. The file name is the URL:
// src/content/blog/moelog-01.md → /blog/moelog-01
const blog = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		date: z.coerce.date(),
		updated: z.coerce.date().optional(),
		author: z.string().default("Sebastian Asprino"),
		/** Path under public/, used as the header image and the link preview. */
		cover: z.string().optional(),
		coverAlt: z.string().optional(),
		/** Release posts are named after a song. */
		song: z
			.object({
				title: z.string(),
				artist: z.string(),
				url: z.string().url(),
			})
			.optional(),
		tags: z.array(z.string()).default([]),
		draft: z.boolean().default(false),
	}),
});

export const collections = { blog };
