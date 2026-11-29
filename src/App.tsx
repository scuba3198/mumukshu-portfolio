import React, { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Experience from "./components/Experience";
import Marquee from "./components/Marquee";
import DiveLog from "./components/DiveLog";
import { portfolioData } from "./data/portfolio";

// Direct link to the dive log: https://mumukshudc.com/#divelog
export const DIVE_LOG_HASH = "#divelog";

function App(): React.JSX.Element {
	// The prerender has no window, and renders the home tab
	const [activeTab, setActiveTab] = useState(() =>
		typeof window !== "undefined" && window.location.hash === DIVE_LOG_HASH
			? "programming"
			: "home",
	);
	// The Programming tab is the dive log
	const isDiveLog = activeTab === "programming";

	// Keep the address bar in step, so the link can be copied and shared
	useEffect(() => {
		const { hash, pathname, search } = window.location;
		if (isDiveLog) {
			window.history.replaceState(null, "", DIVE_LOG_HASH);
		} else if (hash === DIVE_LOG_HASH) {
			window.history.replaceState(null, "", pathname + search);
		}
	}, [isDiveLog]);

	const { profile, experience, education } = portfolioData;

	const home = (
		<Home
			name={profile.name}
			title={profile.title}
			writingNote={profile.writingNote}
			onOpenDiveLog={() => setActiveTab("programming")}
		/>
	);

	const renderContent = () => {
		switch (activeTab) {
			case "home":
				return home;
			case "experience":
				return null;
			case "programming":
				return <DiveLog onBack={() => setActiveTab("home")} />;
			case "resume":
				return (
					<iframe
						src={`${import.meta.env.BASE_URL}Mumukshu_DC_Resume_Updated.pdf`}
						title="Mumukshu D.C. resume"
						className="w-full min-h-[75vh] rounded-lg bg-white"
					/>
				);
			default:
				return home;
		}
	};

	return (
		<>
			{/* The dive log fills the screen, so it needs less space around it */}
			<div
				className={`max-w-7xl mx-auto px-6 md:px-12 ${isDiveLog ? "pb-6" : "pb-32"}`}
			>
				<Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
				<main className={isDiveLog ? "mt-2" : "mt-8 md:mt-16"}>
					{renderContent()}
					{/* Always mounted, so the prerendered page carries it for search engines */}
					<div hidden={activeTab !== "experience"}>
						<Experience experiences={experience} education={education} />
					</div>
				</main>
			</div>
			{activeTab === "home" && <Marquee />}
		</>
	);
}

export default App;
