import React from "react";

/*
 * Darth Vader's lightsaber hilt as seen in A New Hope: a Micro Precision
 * Products (MPP) "Microflash" camera flash handle. Pommel on the left,
 * emitter on the right.
 */

// A side view shows four of the seven T-track grips; the outer two stick out
const GRIPS = [
	{ y: 10.5, height: 7 },
	{ y: 21, height: 7.5 },
	{ y: 34.5, height: 7.5 },
	{ y: 46.5, height: 7 },
];

const KNURLS = [5.5, 8, 10.5, 13, 15.5];
const BUBBLES = [0, 1, 2, 3, 4, 5];

const LightsaberHilt: React.FC = () => (
	<svg viewBox="0 0 300 64" aria-hidden="true" focusable="false">
		<defs>
			<linearGradient id="saber-chrome" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#71717a" />
				<stop offset="0.2" stopColor="#fafafa" />
				<stop offset="0.42" stopColor="#a1a1aa" />
				<stop offset="0.58" stopColor="#3f3f46" />
				<stop offset="0.76" stopColor="#e4e4e7" />
				<stop offset="1" stopColor="#52525b" />
			</linearGradient>
			<linearGradient id="saber-gloss" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#27272a" />
				<stop offset="0.22" stopColor="#71717a" />
				<stop offset="0.36" stopColor="#18181b" />
				<stop offset="1" stopColor="#050505" />
			</linearGradient>
			<linearGradient id="saber-matte" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#4a4a50" />
				<stop offset="0.4" stopColor="#242427" />
				<stop offset="1" stopColor="#101012" />
			</linearGradient>
			<radialGradient id="saber-bubble" cx="0.35" cy="0.3" r="0.8">
				<stop offset="0" stopColor="#ffffff" />
				<stop offset="0.45" stopColor="#a1a1aa" />
				<stop offset="1" stopColor="#27272a" />
			</radialGradient>
		</defs>

		{/* Knurled pommel cap */}
		<rect x="1" y="19" width="4" height="26" rx="1.5" fill="url(#saber-chrome)" />
		<rect x="3.5" y="13" width="15" height="38" rx="2.5" fill="url(#saber-chrome)" />
		{KNURLS.map((x) => (
			<path key={x} d={`M${x} 14V50`} stroke="#27272a" strokeWidth="0.9" opacity="0.65" />
		))}
		<rect x="18.5" y="18" width="4" height="28" fill="url(#saber-gloss)" />

		{/* Lower body with its T-track grips, stopping short of the clamp */}
		<rect x="22" y="16" width="108" height="32" fill="url(#saber-chrome)" />
		{GRIPS.map((grip) => (
			<g key={grip.y}>
				<rect x="26" y={grip.y} width="88" height={grip.height} rx="1" fill="#0a0a0b" stroke="#3f3f46" strokeWidth="0.6" />
				<path d={`M27 ${grip.y + 1.8}H113`} stroke="#71717a" strokeWidth="0.9" />
			</g>
		))}

		{/* Upper body */}
		<rect x="170" y="16" width="62" height="32" fill="url(#saber-chrome)" />

		{/* Curved black name plate */}
		<path d="M196 16Q191 32 196 48H208Q203 32 208 16Z" fill="#0a0a0b" />
		<text x="201.6" y="33.5" transform="rotate(-90 201.6 32)" textAnchor="middle" fontSize="4.4" fontWeight="700" fontFamily="Arial, sans-serif" fill="#f4f4f5">
			MICROFLASH
		</text>

		{/* Flash handle slots and red marker */}
		<rect x="213" y="20.5" width="11" height="4.5" rx="2.25" fill="#18181b" />
		<rect x="213" y="39" width="11" height="4.5" rx="2.25" fill="#18181b" />
		<text x="218.5" y="34.6" textAnchor="middle" fontSize="7" fontWeight="700" fontFamily="Arial, sans-serif" fill="#dc2626">
			S
		</text>

		{/* Clamp */}
		<rect x="129" y="13" width="43" height="38" rx="2" fill="url(#saber-gloss)" />

		{/* Clamp lever */}
		<path d="M146 51H184L191 55.5L185 59H158L146 55Z" fill="url(#saber-chrome)" stroke="#27272a" strokeWidth="0.5" />
		<circle cx="153" cy="54.4" r="1.7" fill="#27272a" />

		{/* Activation box: the bubble-lens strip from a pocket calculator */}
		<rect x="134" y="22.5" width="53" height="19" rx="1.5" fill="#0a0a0b" stroke="#d4d4d8" strokeWidth="0.9" />
		<rect x="136.5" y="26" width="48" height="12" fill="#2b2a22" />
		{BUBBLES.map((i) => (
			<circle key={i} cx={140.7 + i * 7.9} cy="32" r="3.5" fill="url(#saber-bubble)" opacity="0.92" />
		))}

		{/* Emitter shroud, cut on a slant so the top overhangs the blade */}
		<path d="M229 12H298L273 54H232Q229 54 229 51Z" fill="url(#saber-matte)" stroke="#52525b" strokeWidth="0.7" />
		<rect x="229" y="9.5" width="13" height="46.5" rx="2" fill="url(#saber-matte)" stroke="#52525b" strokeWidth="0.7" />
		<circle cx="256" cy="43" r="2" fill="url(#saber-chrome)" />
		<ellipse className="saber-emitter" cx="285.5" cy="33" rx="24" ry="5" transform="rotate(120.8 285.5 33)" />
		<path d="M243 13.6H294" stroke="#71717a" strokeWidth="0.8" />
	</svg>
);

export default LightsaberHilt;
