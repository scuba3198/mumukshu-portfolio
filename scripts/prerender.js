// Puts the server-rendered page and its JSON-LD into dist/index.html.
// Runs after `vite build` and `vite build --ssr src/entry-server.tsx`.
import { readFile, writeFile } from "node:fs/promises";

const htmlFile = new URL("../dist/index.html", import.meta.url);
const { render, structuredData } = await import(
	new URL("../dist-ssr/entry-server.js", import.meta.url).href
);

// Splices by index, so `$` patterns in the content are never interpreted
const inject = (html, target, content) => {
	const at = html.indexOf(target);
	if (at === -1) {
		throw new Error(`prerender: "${target}" not found in dist/index.html`);
	}
	return html.slice(0, at) + content + html.slice(at + target.length);
};

// `<` escaped so the data can never close the script tag
const jsonLd = JSON.stringify(structuredData).replace(/</g, "\\u003c");

let html = await readFile(htmlFile, "utf8");
html = inject(
	html,
	'<div id="root"></div>',
	`<div id="root">${render()}</div>`,
);
html = inject(
	html,
	"</head>",
	`<script type="application/ld+json">${jsonLd}</script>\n\t</head>`,
);
await writeFile(htmlFile, html);
