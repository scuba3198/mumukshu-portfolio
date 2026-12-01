import React, { useState } from "react";
import { Download } from "lucide-react";

const RESUMES = [
	{
		id: "tech",
		label: "Tech",
		file: "Mumukshu_DC_Resume_Tech.pdf",
		title: "Mumukshu D.C. tech resume",
	},
	{
		id: "teaching",
		label: "Teaching",
		file: "Mumukshu_DC_Resume_Teaching.pdf",
		title: "Mumukshu D.C. teaching resume",
	},
] as const;

type ResumeId = (typeof RESUMES)[number]["id"];

// The tech resume shows first; the toggle swaps to the teaching one
const Resume: React.FC = () => {
	const [active, setActive] = useState<ResumeId>("tech");
	const resume = RESUMES.find((r) => r.id === active) ?? RESUMES[0];
	const src = `${import.meta.env.BASE_URL}${resume.file}`;

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div
					role="group"
					aria-label="Choose resume"
					className="inline-flex rounded-full border border-stone-700 bg-stone-900 p-1"
				>
					{RESUMES.map((r) => (
						<button
							key={r.id}
							type="button"
							aria-pressed={active === r.id}
							onClick={() => setActive(r.id)}
							className={`rounded-full px-4 py-1.5 text-xs md:text-sm uppercase tracking-widest transition-colors duration-300 cursor-pointer ${
								active === r.id
									? "bg-white text-stone-900"
									: "text-stone-400 hover:text-white"
							}`}
						>
							{r.label}
						</button>
					))}
				</div>
				<a
					href={src}
					download
					className="inline-flex items-center gap-2 text-xs md:text-sm uppercase tracking-widest text-stone-400 hover:text-white transition-colors"
				>
					<Download size={16} />
					Download PDF
				</a>
			</div>
			<iframe
				key={resume.id}
				src={src}
				title={resume.title}
				className="w-full min-h-[75vh] rounded-lg bg-white"
			/>
		</div>
	);
};

export default Resume;
