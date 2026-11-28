import React from "react";
import { ArrowLeft } from "lucide-react";

const DIVE_LOG_URL = "https://scuba3198.github.io/scuba3198/";

interface DiveLogProps {
	onBack: () => void;
}

const DiveLog: React.FC<DiveLogProps> = ({ onBack }) => {
	return (
		<div className="flex flex-col gap-3">
			<button
				type="button"
				onClick={onBack}
				className="self-start inline-flex items-center gap-2 mono text-[10px] md:text-xs uppercase tracking-widest text-stone-400 hover:text-white transition-colors cursor-pointer"
			>
				<ArrowLeft size={14} />
				Back to surface
			</button>
			<iframe
				src={DIVE_LOG_URL}
				title="Dive log"
				className="w-full h-[calc(100dvh-12.5rem)] md:h-[calc(100dvh-9.25rem)] min-h-[28rem] rounded-lg border border-stone-800 bg-stone-950"
			/>
		</div>
	);
};

export default DiveLog;
