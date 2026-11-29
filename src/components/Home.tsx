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
	writingNote: string;
	onOpenDiveLog: () => void;
}

// Sparks thrown from each cut, in em. "x" leans the way the blade is travelling
const SPARKS = [
	{ x: 0.14, y: -0.52, delay: 0 },
	{ x: 0.42, y: -0.3, delay: 30 },
	{ x: -0.1, y: -0.36, delay: 55 },
	{ x: 0.3, y: 0.46, delay: 10 },
	{ x: 0.5, y: 0.24, delay: 45 },
	{ x: -0.16, y: 0.34, delay: 25 },
];

const Home: React.FC<HomeProps> = ({
	name,
	title,
	writingNote,
	onOpenDiveLog,
}) => {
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
	const [titleVisible, setTitleVisible] = useState(false);
	const [shakeActive, setShakeActive] = useState(false);
	const headingRef = useRef<HTMLHeadingElement>(null);
	const bladeRef = useRef<HTMLSpanElement>(null);
	const shakeTimers = useRef<number[]>([]);

	const clearShake = () => {
		shakeTimers.current.forEach((timer) => window.clearTimeout(timer));
		shakeTimers.current = [];
		setShakeActive(false);
	};

	// Where each letter sits along the blade, from 0 at the emitter to 1 at the
	// tip. CSS times each cut, and each rejoin, to the moment the tip passes
	const measureCuts = () => {
		const heading = headingRef.current;
		const blade = bladeRef.current;
		const saber = blade?.parentElement;
		if (!heading || !blade || !saber) return;

		const reach = saber.clientWidth - blade.offsetLeft;
		heading.querySelectorAll<HTMLElement>(".hero-letter").forEach((letter) => {
			const centre =
				heading.offsetLeft + letter.offsetLeft + letter.offsetWidth / 2;
			const along = (centre - blade.offsetLeft) / reach;
			letter.style.setProperty("--cut-at", along.toFixed(3));
		});
	};

	// The blade comes on: it cuts through the letters and the screen shakes. The
	// letters stay cut for as long as it is on
	const igniteBlade = () => {
		clearShake();
		measureCuts();
		setBladeOn(true);
		shakeTimers.current = [
			window.setTimeout(() => setShakeActive(true), 50),
			window.setTimeout(() => setShakeActive(false), 450),
		];
	};

	const toggleSaber = () => {
		if (bladeOn) {
			clearShake();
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
			shakeTimers.current.forEach((timer) => window.clearTimeout(timer));
			stopSaberSound();
		};
	}, []);

	const saberAction = bladeOn ? "Retract lightsaber" : "Ignite lightsaber";
	// Off after having been on: the cuts weld shut and cool
	const saberState = bladeOn ? " saber--on" : saberReady ? " saber--off" : "";

	return (
		<div
			className={`flex flex-col items-center justify-center min-h-[60vh] md:min-h-[70vh] text-center -mx-4 md:mx-0 md:px-4 overflow-hidden${shakeActive ? " hero-shake" : ""}`}
		>
			{/* The saber sizes itself to the width of this box */}
			<div className="w-full flex justify-center mb-6 md:mb-10 [container-type:inline-size]">
				<div className={`saber${saberState}`}>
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
						ref={headingRef}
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
								<span className="block">
									{/* Top Slice */}
									<span
										data-letter={letter}
										className="absolute inset-0 hero-glyph slice slice-top"
									/>
									{/* Bottom Slice */}
									<span
										data-letter={letter}
										className="absolute inset-0 hero-glyph slice slice-bottom"
									/>
									{/* Invisible original to maintain layout */}
									<span data-letter={letter} className="hero-glyph opacity-0" />
								</span>
								<span className="cut-sparks">
									{SPARKS.map((spark, j) => (
										<span
											key={j}
											style={
												{
													"--spark-x": `${spark.x}em`,
													"--spark-y": `${spark.y}em`,
													"--spark-delay": `${spark.delay}ms`,
												} as React.CSSProperties
											}
										/>
									))}
								</span>
							</span>
						))}
					</h1>

					<span ref={bladeRef} className="saber-blade" aria-hidden="true" />
				</div>
			</div>

			<p
				className={`mono text-orange-500 text-[10px] md:text-base tracking-[0.2em] md:tracking-[0.3em] uppercase leading-relaxed text-balance px-4 hero-title${titleVisible ? " hero-title--visible" : ""}`}
			>
				{/* Each role is kept whole, so lines only break between roles */}
				{title.split(/(?<=,) | (?=&)/).map((role) => (
					<React.Fragment key={role}>
						<span className="inline-block">{role}</span>{" "}
					</React.Fragment>
				))}
			</p>

			{/* The wrapper takes the fade-in, so the text keeps its own colour */}
			<div
				className={`hero-title${titleVisible ? " hero-title--visible" : ""}`}
			>
				<p className="mt-4 px-4 max-w-xl text-xs md:text-sm leading-relaxed text-balance text-stone-400">
					{writingNote}
				</p>
			</div>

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
