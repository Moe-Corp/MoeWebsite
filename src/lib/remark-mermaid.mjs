import { renderMermaidSVG } from "beautiful-mermaid";

// Turns ```mermaid fences into inline SVG at build time, so diagrams need no
// JavaScript in the browser. The colors are the site's CSS variables, so a
// diagram follows the light and dark theme like the rest of the page.
const theme = {
	bg: "var(--color-surface-container-lowest)",
	fg: "var(--color-on-surface)",
	line: "var(--color-outline)",
	accent: "var(--color-accent-ink)",
	muted: "var(--color-secondary)",
	surface: "var(--color-surface-container)",
	border: "var(--color-outline)",
	// One family name: the renderer quotes it and adds its own fallbacks.
	font: "Geist",
	padding: 24,
	layerSpacing: 32,
	transparent: true,
};

function walk(node, visit) {
	if (!node.children) return;
	node.children.forEach((child, i) => {
		visit(child, i, node);
		walk(child, visit);
	});
}

export default function remarkMermaid() {
	return (tree) => {
		walk(tree, (node, index, parent) => {
			if (node.type !== "code" || node.lang !== "mermaid") return;
			// The SVG imports its font from Google; the page already loads Geist.
			const svg = renderMermaidSVG(node.value, theme).replace(/@import url\([^)]*\);?/g, "");
			parent.children[index] = {
				type: "html",
				value: `<figure class="mermaid-diagram">${svg}</figure>`,
			};
		});
	};
}
