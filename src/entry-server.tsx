import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import { portfolioData } from "./data/portfolio";

// Used by scripts/prerender.js after the build
export function render(): string {
	return renderToString(
		<StrictMode>
			<App />
		</StrictMode>,
	);
}

const SITE_URL = "https://mumukshudc.com/";
const PERSON_ID = `${SITE_URL}#person`;

const { profile, experience, education } = portfolioData;

export const structuredData = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "WebSite",
			"@id": `${SITE_URL}#website`,
			url: SITE_URL,
			name: profile.name,
			inLanguage: "en",
			about: { "@id": PERSON_ID },
			publisher: { "@id": PERSON_ID },
		},
		{
			"@type": "Person",
			"@id": PERSON_ID,
			name: profile.name,
			url: SITE_URL,
			jobTitle: profile.title,
			sameAs: ["https://github.com/scuba3198"],
			worksFor: experience
				.filter((job) => job.isCurrent)
				.map((job) => ({ "@type": "Organization", name: job.company })),
			alumniOf: education
				.filter((entry) => entry.kind === "degree")
				.map((entry) => ({
					"@type": "CollegeOrUniversity",
					// "Bohai University, China" -> "Bohai University"
					name: entry.institution.replace(/,.*$/, ""),
				})),
		},
	],
};
