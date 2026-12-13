import type { APIRoute } from "astro";
import { getPosts } from "../lib/blog";

const escape = (s: string) =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// RSS 2.0 with the full post in content:encoded, so readers do not have to
// leave their feed reader. Written by hand to keep the site dependency-free.
export const GET: APIRoute = async ({ site }) => {
	const base = site ?? new URL("https://moelog.moecorp.org");
	const posts = await getPosts();
	const items = posts
		.map((post) => {
			const link = new URL(`/blog/${post.id}`, base).href;
			// Root-relative links and images in the post would break in a feed reader.
			const html = (post.rendered?.html ?? "")
				.replace(/(href|src)="\/(?!\/)/g, `$1="${base.origin}/`)
				.replace(/href="#/g, `href="${link}#`);
			return `    <item>
      <title>${escape(post.data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${post.data.date.toUTCString()}</pubDate>
      <dc:creator>${escape(post.data.author)}</dc:creator>
      <description>${escape(post.data.description)}</description>
      <content:encoded><![CDATA[${html.replaceAll("]]>", "]]]]><![CDATA[>")}]]></content:encoded>
    </item>`;
		})
		.join("\n");

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>MoeLog blog</title>
    <link>${new URL("/blog", base).href}</link>
    <atom:link href="${new URL("/rss.xml", base).href}" rel="self" type="application/rss+xml" />
    <description>Releases and notes from MoeLog, the self-hosted error tracker whose sidecar outlives your app.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
	return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
