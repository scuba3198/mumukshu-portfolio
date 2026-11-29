import React from "react";

const Marquee: React.FC = () => {
	const message =
		"WELCOME TO MY PORTFOLIO • IELTS/PTE INSTRUCTOR • SOFTWARE ENGINEER • PART-TIME WRITER • LET'S CONNECT • ";

	return (
		// Repeats one message, so search snippets and screen readers skip it
		<div
			data-nosnippet
			aria-hidden="true"
			className="marquee-container fixed -bottom-8 left-0 w-full z-50 pointer-events-none select-none"
		>
			<div className="animate-marquee">
				<div className="marquee-content flex-none">{message.repeat(5)}</div>
				<div className="marquee-content flex-none">{message.repeat(5)}</div>
			</div>
		</div>
	);
};

export default Marquee;
