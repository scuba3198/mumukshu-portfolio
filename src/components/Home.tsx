import React, { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import LightsaberHilt from "./LightsaberHilt";
import type { ProfileData } from "../types/portfolio";
import {
	playIgnition,
	playRetraction,
	setSaberSoundPaused,
	stopSaberSound,
} from "../lib/saberSound";

interface HomeProps {
	name: string;
	title: string;
	buildNote: string;
	writingNote: ProfileData["writingNote"];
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

interface Point {
	x: number;
	y: number;
}

const at = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// Two short strokes at "tip", pointing away from "behind"
const arrowHead = (tip: Point, behind: Point) => {
	const back = Math.atan2(behind.y - tip.y, behind.x - tip.x);
	const barb = (spread: number) => ({
		x: tip.x + 10 * Math.cos(back + spread),
		y: tip.y + 10 * Math.sin(back + spread),
	});
	return `M${at(barb(-0.66))}L${at(tip)}L${at(barb(0.66))}`;
};

// An arrow in the hand-drawn style of the one in the markup below: an S-shaped
// stroke from one point to another, with its head following the end of the curve
const curvedArrow = (from: Point, to: Point) => {
	const bow = 36;
	const rise = to.y - from.y;
	const c1 = { x: from.x - bow, y: from.y + rise * 0.4 };
	const c2 = { x: to.x + bow, y: from.y + rise * 0.6 };
	return `M${at(from)}C${at(c1)} ${at(c2)} ${at(to)}${arrowHead(to, c2)}`;
};

// Leaves "from" sideways, passes "via" going straight up, so that it clears
// whatever is beside that point, and arrives at "to" from below
const detourArrow = (from: Point, via: Point, to: Point) => {
	const lower = (from.y - via.y) * 0.6;
	const upper = (via.y - to.y) * 0.5;
	const last = { x: to.x, y: to.y + upper };
	return [
		`M${at(from)}`,
		`C${at({ x: via.x, y: from.y })} ${at({ x: via.x, y: via.y + lower })} ${at(via)}`,
		`C${at({ x: via.x, y: via.y - upper })} ${at(last)} ${at(to)}`,
		arrowHead(to, last),
	].join("");
};

const Home: React.FC<HomeProps> = ({
	name,
	title,
	buildNote,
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
	const writerEndRef = useRef<HTMLSpanElement>(null);
	const noteRef = useRef<HTMLDivElement>(null);
	const rootRef = useRef<HTMLDivElement>(null);
	const engineerRef = useRef<HTMLSpanElement>(null);
	const plungeRef = useRef<HTMLDivElement>(null);
	const plungeArrowRef = useRef<SVGPathElement>(null);
	const instructorRef = useRef<HTMLSpanElement>(null);
	const experienceArrowRef = useRef<SVGPathElement>(null);

	// The arrows start at words that move as the title wraps: the last "r",
	// "Software Engineer" and "IELTS/PTE Instructor"
	useEffect(() => {
		const root = rootRef.current;
		const note = noteRef.current;
		const noteText = note?.querySelector("p");
		const end = writerEndRef.current;
		const heading = end?.closest("p");
		const engineer = engineerRef.current;
		const plunge = plungeRef.current;
		const button = plunge?.querySelector("button");
		const arrow = plungeArrowRef.current;
		if (!root || !note || !noteText || !end || !heading) return;
		if (!engineer || !plunge || !button || !arrow) return;
		const instructor = instructorRef.current;
		const detour = experienceArrowRef.current;
		const saber = bladeRef.current?.parentElement;
		const tab = document.querySelector('[data-tab="experience"]');
		// Covers the whole page column, so it is the origin for the third arrow
		const canvas = detour?.ownerSVGElement;
		if (!instructor || !detour || !canvas || !saber || !tab) return;

		const place = () => {
			// The box includes the letter spacing that trails the glyph
			const spacing = parseFloat(getComputedStyle(end).letterSpacing) || 0;
			const box = end.getBoundingClientRect();
			const writerX =
				box.left +
				(box.width - spacing) / 2 -
				note.getBoundingClientRect().left;
			note.style.setProperty("--writer-x", `${writerX.toFixed(1)}px`);

			// Heights come from offsetTop, which ignores the slide of the fade-in
			const rootLeft = root.getBoundingClientRect().left;
			const word = engineer.getBoundingClientRect();
			// Stay to the left of the note on the way down
			const startX = Math.min(
				word.left + word.width / 2 - rootLeft,
				noteText.getBoundingClientRect().left - rootLeft - 20,
			);
			const buttonLeft =
				plunge.offsetLeft + (plunge.offsetWidth - button.offsetWidth) / 2;
			const endX = Math.min(
				Math.max(startX, buttonLeft + 32),
				buttonLeft + button.offsetWidth - 32,
			);
			arrow.setAttribute(
				"d",
				curvedArrow(
					{ x: startX, y: heading.offsetTop + heading.offsetHeight + 4 },
					{ x: endX, y: plunge.offsetTop - 8 },
				),
			);

			// Around the hilt end of the saber and up to the Experience tab
			const origin = canvas.getBoundingClientRect();
			const first = instructor.getBoundingClientRect();
			const hilt = saber.getBoundingClientRect();
			const target = tab.getBoundingClientRect();
			detour.setAttribute(
				"d",
				detourArrow(
					{
						x: first.left - origin.left - 6,
						y: root.offsetTop + heading.offsetTop + instructor.offsetHeight / 2,
					},
					{
						x: Math.max(6, hilt.left - origin.left - 36),
						y: hilt.top + hilt.height / 2 - origin.top,
					},
					{
						x: target.left + target.width / 2 - origin.left,
						y: target.bottom - origin.top + 4,
					},
				),
			);
		};

		// Runs once on observing, then when the window or the web font resizes them
		const observer = new ResizeObserver(place);
		observer.observe(root);
		observer.observe(note);
		observer.observe(heading);
		document.fonts.ready.then(place);
		return () => observer.disconnect();
	}, [title]);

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
		<>
			{/* From "IELTS/PTE Instructor" up to the Experience tab. It sits outside
		    the box below, which would clip it */}
			<svg
				className={`absolute inset-0 w-full h-full pointer-events-none text-orange-500 transition-opacity duration-700 ${titleVisible ? "opacity-90" : "opacity-0"}`}
				fill="none"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<path ref={experienceArrowRef} />
			</svg>
			<div
				ref={rootRef}
				className={`relative flex flex-col items-center justify-center min-h-[60vh] md:min-h-[70vh] text-center -mx-4 md:mx-0 md:px-4 overflow-hidden${shakeActive ? " hero-shake" : ""}`}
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
										<span
											data-letter={letter}
											className="hero-glyph opacity-0"
										/>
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
					{title.split(/(?<=,) | (?=&)/).map((role, i, roles) => (
						<React.Fragment key={role}>
							<span
								ref={
									i === 0
										? instructorRef
										: role.includes("Engineer")
											? engineerRef
											: undefined
								}
								className="inline-block"
							>
								{i < roles.length - 1 ? (
									role
								) : (
									<>
										{role.slice(0, -1)}
										<span ref={writerEndRef}>{role.slice(-1)}</span>
									</>
								)}
							</span>{" "}
						</React.Fragment>
					))}
				</p>

				{/* The wrapper takes the fade-in, so the text keeps its own colour */}
				<div
					ref={noteRef}
					className={`writer-note w-full hero-title${titleVisible ? " hero-title--visible" : ""}`}
				>
					<svg
						className="writer-arrow text-orange-500"
						viewBox="0 0 56 44"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="M52 2C55 25 14 17 8 42" />
						<path d="M4 33L8 42L16 36" />
					</svg>
					<p className="writer-note-text text-xs md:text-sm leading-relaxed text-balance text-stone-400">
						{writingNote.map((part) =>
							typeof part === "string" ? (
								part
							) : (
								<a
									key={part.url}
									href={part.url}
									target="_blank"
									rel="noopener noreferrer"
									className="text-stone-200 underline decoration-orange-500 underline-offset-4 hover:text-orange-500 transition-colors"
								>
									{part.text}
								</a>
							),
						)}
					</p>
				</div>

				<div
					ref={plungeRef}
					className={`mt-8 md:mt-12 hero-title${titleVisible ? " hero-title--visible" : ""}`}
				>
					{/* The arrow from "Software Engineer" lands here */}
					<p className="mb-3 text-xs md:text-sm text-stone-200">{buildNote}</p>
					<button
						type="button"
						onClick={onOpenDiveLog}
						className="group inline-flex items-center gap-3 mono text-[10px] md:text-xs uppercase tracking-widest text-white border border-orange-500 px-5 py-3 hover:bg-orange-500 hover:text-black transition-colors cursor-pointer"
					>
						Take the plunge: see my projects
						<ArrowDown
							size={14}
							className="transition-transform group-hover:translate-y-1"
						/>
					</button>
				</div>

				{/* From "Software Engineer" down to the button. Its path is set in the
			    effect above, since both ends move with the layout */}
				<svg
					className={`absolute inset-0 w-full h-full pointer-events-none text-orange-500 hero-title${titleVisible ? " hero-title--visible" : ""}`}
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<path ref={plungeArrowRef} />
				</svg>
			</div>
		</>
	);
};

export default Home;
