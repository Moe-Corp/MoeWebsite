import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
	const base = site ?? new URL("https://moelog.moecorp.org");
	const body = `User-agent: *
Disallow: /_astro/

Sitemap: ${new URL("/sitemap.xml", base).href}
`;
	return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
