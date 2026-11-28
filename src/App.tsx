import React, { useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Experience from "./components/Experience";
import Programming from "./components/Programming";
import Marquee from "./components/Marquee";
import DiveLog from "./components/DiveLog";
import { portfolioData } from "./data/portfolio";

function App(): React.JSX.Element {
	const [activeTab, setActiveTab] = useState("home");
	const { profile, experience, education, projects } = portfolioData;

	// Remember where the dive log was opened from, so "back" returns there
	const [diveLogReturnTab, setDiveLogReturnTab] = useState("home");
	const openDiveLog = () => {
		setDiveLogReturnTab(activeTab);
		setActiveTab("divelog");
	};

	const home = (
		<Home
			name={profile.name}
			title={profile.title}
			onOpenDiveLog={openDiveLog}
		/>
	);

	const renderContent = () => {
		switch (activeTab) {
			case "home":
				return home;
			case "divelog":
				return <DiveLog onBack={() => setActiveTab(diveLogReturnTab)} />;
			case "experience":
				return <Experience experiences={experience} education={education} />;
			case "programming":
					return (
						<Programming projects={projects} onOpenDiveLog={openDiveLog} />
					);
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

	// The dive log fills the screen, so it needs less space around it
	const isDiveLog = activeTab === "divelog";

	return (
		<>
			<div
				className={`max-w-7xl mx-auto px-6 md:px-12 ${isDiveLog ? "pb-6" : "pb-32"}`}
			>
				<Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
				<main className={isDiveLog ? "mt-2" : "mt-8 md:mt-16"}>
					{renderContent()}
				</main>
			</div>
			{activeTab === "home" && <Marquee />}
		</>
	);
}

export default App;
