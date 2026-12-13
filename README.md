# MoeLog website

The site at [moelog.moecorp.org](https://moelog.moecorp.org): landing, docs, comparison, project
page and blog. Astro and Tailwind, static output, deployed on every merge to `main`.

## Writing a blog post

One Markdown file per post in `src/content/blog/`. The file name is the URL:
`src/content/blog/moelog-02.md` is served at `/blog/moelog-02`.

```md
---
title: "MoeLog 0.2 - <song>"
description: "One or two sentences. It is the search result snippet and the link preview."
date: 2027-01-20
cover: /blog/moelog-02/cover.png     # 1200 × 630, in public/blog/moelog-02/
coverAlt: "What the cover shows"
song:                                # release posts are named after a song
  title: <song>
  artist: <artist>
  url: https://www.youtube.com/watch?v=…
tags: [release]
draft: true                          # only visible in `astro dev` until removed
---
```

The post shows up on `/blog`, in `/rss.xml` (full text) and in `/sitemap.xml` with no other
change. Every page gets a canonical URL, Open Graph and Twitter card tags, and posts also get
`BlogPosting` structured data.

Diagrams go in a ` ```mermaid ` fence, like the ones in the MoeLog.js and MoeLog.server READMEs.
They are drawn as SVG when the site builds, with
[beautiful-mermaid](https://github.com/lukilabs/beautiful-mermaid), so the page loads no
JavaScript for them, and they take the site's colors in light and dark mode. Prefer
`flowchart TB` over `LR`: the column is 760 px wide. Flowcharts, sequence, state, class and ER
diagrams are supported. If you change `src/lib/remark-mermaid.mjs`, delete `node_modules/.astro`
before building, or Astro reuses the diagrams it already rendered.

## Stargazers over time
[![Stargazers over time](https://starchart.cc/Moe-Corp/MoeWebsite.svg?variant=adaptive)](https://starchart.cc/Moe-Corp/MoeWebsite)
