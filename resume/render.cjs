// Rebuilds public/Mumukshu_DC_Resume_Tech.pdf from tech-resume.html.
// Run from the repo root: node resume/render.cjs  (needs Playwright + Chromium)
const path = require("path");
const { chromium } = require("playwright");

(async () => {
	const browser = await chromium.launch();
	const page = await browser.newPage();
	await page.goto("file://" + path.join(__dirname, "tech-resume.html"));
	await page.pdf({
		path: path.join(__dirname, "..", "public", "Mumukshu_DC_Resume_Tech.pdf"),
		preferCSSPageSize: true,
		printBackground: true,
	});
	await browser.close();
})();
