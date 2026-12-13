import { getCollection } from "astro:content";

/** Published posts, newest first. Drafts only show up in `astro dev`. */
export async function getPosts() {
	const posts = await getCollection("blog", ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function formatDate(date: Date) {
	return date.toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

/** yyyy-mm-dd, for <time datetime> and the sitemap. */
export function isoDate(date: Date) {
	return date.toISOString().slice(0, 10);
}
