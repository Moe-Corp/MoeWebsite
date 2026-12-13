import type { APIRoute } from "astro";
import { getPosts, isoDate } from "../lib/blog";

// Pages that are not generated from content. A new page under src/pages/ has
// to be added here to be found by search engines through the sitemap.
const PAGES = ["/", "/docs", "/compare", "/project", "/blog"];

export const GET: APIRoute = async ({ site }) => {
	const base = site ?? new URL("https://moelog.moecorp.org");
	const posts = await getPosts();
	const urls = [
		...PAGES.map((path) => ({ loc: new URL(path, base).href, lastmod: undefined as string | undefined })),
		...posts.map((post) => ({
			loc: new URL(`/blog/${post.id}`, base).href,
			lastmod: isoDate(post.data.updated ?? post.data.date),
		})),
	];
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;
	return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
