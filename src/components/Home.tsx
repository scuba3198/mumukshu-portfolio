import React, { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import LightsaberHilt from "./LightsaberHilt";
import {
	playIgnition,
	playRetraction,
	setSaberSoundPaused,
	stopSaberSound,
} from "../lib/saberSound";

interface HomeProps {
	name: string;
	title: string;
	onOpenDiveLog: () => void;
}

const Home: React.FC<HomeProps> = ({ name, title, onOpenDiveLog }) => {
	const nameParts = (name || "PORTFOLIO").split(" ");
	const displayName = (nameParts[0] || "PORTFOLIO").toUpperCase();
	const letters = displayName.split("");

	const [lettersVisible, setLettersVisible] = useState<boolean[]>(
		Array(letters.length).fill(false),
	);
	const [hiltVisible, setHiltVisible] = useState(false);
	const [bladeOn, setBladeOn] = useState(false);
	// The hilt only responds once the opening ignition has happened
	const [saberReady, setSaberReady] = useState(false);
	const [isSplitting, setIsSplitting] = useState(false);
	const [titleVisible, setTitleVisible] = useState(false);
	const [shakeActive, setShakeActive] = useState(false);
	const cutTimers = useRef<number[]>([]);

	const clearCut = () => {
		cutTimers.current.forEach((timer) => window.clearTimeout(timer));
		cutTimers.current = [];
		setIsSplitting(false);
		setShakeActive(false);
	};

	// The blade comes on: the letters split and the screen shakes
	const igniteBlade = () => {
		clearCut();
		setBladeOn(true);
		setIsSplitting(true);
		cutTimers.current = [
			window.setTimeout(() => setShakeActive(true), 50),
			window.setTimeout(() => setShakeActive(false), 450),
			window.setTimeout(() => setIsSplitting(false), 1200),
		];
	};

	const toggleSaber = () => {
		if (bladeOn) {
			clearCut();
			setBladeOn(false);
			playRetraction();
		} else {
			igniteBlade();
			playIgnition();
		}
	};

	useEffect(() => {
		const timers: number[] = [];
		const later = (run: () => void, delay: number) => {
			timers.push(window.setTimeout(run, delay));
		};

		later(() => setHiltVisible(true), 100);

		// Stagger each letter's entrance with a 3D slam
		letters.forEach((_, i) => {
			later(
				() => {
					setLettersVisible((prev) => {
						const next = [...prev];
						next[i] = true;
						return next;
					});
				},
				100 + i * 80, // stagger: 80ms per letter
			);
		});

		// After all letters land, ignite the saber through them
		const allLettersDone = 100 + letters.length * 80 + 350;
		later(() => {
			igniteBlade();
			setSaberReady(true);
		}, allLettersDone);

		// Fade in the subtitle after everything
		later(() => setTitleVisible(true), allLettersDone + 1300);

		return () => timers.forEach((timer) => window.clearTimeout(timer));
	}, [letters.length]);

	useEffect(() => {
		const onVisibilityChange = () => setSaberSoundPaused(document.hidden);
		document.addEventListener("visibilitychange", onVisibilityChange);
		// Leaving the homepage switches the sound off
		return () => {
			document.removeEventListener("visibilitychange", onVisibilityChange);
			cutTimers.current.forEach((timer) => window.clearTimeout(timer));
			stopSaberSound();
		};
	}, []);

	const saberAction = bladeOn ? "Retract lightsaber" : "Ignite lightsaber";

	return (
		<div
			className={`flex flex-col items-center justify-center min-h-[60vh] md:min-h-[70vh] text-center -mx-4 md:mx-0 md:px-4 overflow-hidden${shakeActive ? " hero-shake" : ""}`}
		>
			{/* The saber sizes itself to the width of this box */}
			<div className="w-full flex justify-center mb-6 md:mb-10 [container-type:inline-size]">
				<div className={`saber${bladeOn ? " saber--on" : ""}`}>
					<button
						type="button"
						onClick={toggleSaber}
						disabled={!saberReady}
						aria-label={saberAction}
						title={saberAction}
						className={`saber-hilt${hiltVisible ? " saber-hilt--visible" : ""}`}
					>
						<LightsaberHilt />
					</button>

					{/* Letter group. The letters are drawn in CSS from data-letter,
					    so the heading's text is the name, once. */}
					<h1
						className="font-black tracking-tighter text-outline uppercase select-none leading-none relative flex"
						style={{
							fontSize: "1em",
							perspective: "1000px",
							perspectiveOrigin: "50% 50%",
						}}
					>
						<span className="sr-only">{name}</span>
						{letters.map((letter, i) => (
							<span
								key={i}
								aria-hidden="true"
								className={`relative inline-block hero-letter${lettersVisible[i] ? " hero-letter--visible" : ""}`}
								style={
									{
										animationDelay: `0ms`,
										"--letter-skew": `${(i % 2 === 0 ? 1 : -1) * (i % 3) * 0.5}deg`,
									} as React.CSSProperties
								}
							>
								{/* Inner container to hold the slices */}
								<span
									className={`block transition-transform duration-500 ${isSplitting ? "scale-[1.02]" : "scale-100"}`}
								>
									{/* Top Slice */}
									<span
										data-letter={letter}
										className={`absolute inset-0 hero-glyph slice-top ${isSplitting ? "slice-top--split" : ""}`}
									/>
									{/* Bottom Slice */}
									<span
										data-letter={letter}
										className={`absolute inset-0 hero-glyph slice-bottom ${isSplitting ? "slice-bottom--split" : ""}`}
									/>
									{/* Invisible original to maintain layout */}
									<span data-letter={letter} className="hero-glyph opacity-0" />
								</span>
							</span>
						))}
					</h1>

					<span className="saber-blade" aria-hidden="true" />
				</div>
			</div>

			<p
				className={`mono text-orange-500 text-[10px] md:text-base tracking-[0.2em] md:tracking-[0.3em] uppercase px-4 hero-title${titleVisible ? " hero-title--visible" : ""}`}
			>
				{title}
			</p>

			<div
				className={`mt-8 md:mt-12 hero-title${titleVisible ? " hero-title--visible" : ""}`}
			>
				<button
					type="button"
					onClick={onOpenDiveLog}
					className="group inline-flex items-center gap-3 mono text-[10px] md:text-xs uppercase tracking-widest text-white border border-orange-500 px-5 py-3 hover:bg-orange-500 hover:text-black transition-colors cursor-pointer"
				>
					Take the plunge: my dive log
					<ArrowDown
						size={14}
						className="transition-transform group-hover:translate-y-1"
					/>
				</button>
			</div>
		</div>
	);
};

export default Home;
