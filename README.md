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

## Code colors

Code on the site uses one palette, taken from the brand manual: the charcoal background and the
manual's yellow, grays and secondary colors. `src/themes/moelog-dark.json` is that palette as a
VS Code color theme. Shiki reads it for Markdown code blocks and the `<Code>` component, and it is
the base for the MoeLog VS Code and Zed themes. The `--color-syntax-*` variables in
`src/styles/global.css` repeat it for the hand-written code on the home page; change both
together.

| Role | Color | Contrast on `#2D2A29` |
|---|---|---|
| Background | `#2D2A29` charcoal | — |
| Text, variables | `#F1F1F0` | 12.6 |
| Keywords (`import`, `const`, `return`), HTML tags | `#FFE700` yellow | 11.3 |
| Strings | `#A4CF58` green | 7.9 |
| Numbers, booleans, `null`, HTML attributes | `#F8951D` orange | 6.3 |
| Functions, methods, commands | `#01A7E1` blue | 5.2 |
| Types, classes, components | `#D69894` pink | 6.0 |
| Properties, JSON keys, operators, punctuation | `#BFBFC0` light gray | 7.8 |
| Escapes, regular expressions | `#F5D80D` yellow 2 | 10.0 |
| Comments (italic) | `#8B8C8C` gray | 4.2 |

The manual's petrol, `#187384`, is left out: at 2.6:1 it is not readable on charcoal.

## Stargazers over time
[![Stargazers over time](https://starchart.cc/Moe-Corp/MoeWebsite.svg?variant=adaptive)](https://starchart.cc/Moe-Corp/MoeWebsite)
