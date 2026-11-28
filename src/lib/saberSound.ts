/*
 * Lightsaber sounds, synthesised with the Web Audio API. They imitate the film
 * sounds (ignition snap-hiss, idle hum, power-down) without using recordings.
 * Browsers only allow audio after a click or key press, so call these from one.
 */

const IDLE_VOLUME = 0.07;

interface Voice {
	volume: GainNode;
	pitches: { oscillator: OscillatorNode; idle: number }[];
	oscillators: OscillatorNode[];
}

let audio: AudioContext | null = null;
let hum: Voice | null = null;

function getAudio(): AudioContext | null {
	try {
		audio ??= new AudioContext();
		if (audio.state === "suspended") void audio.resume();
		return audio;
	} catch {
		return null; // No audio support: the saber still works, silently
	}
}

// Two slightly detuned saws beat against each other over a low sine
function createHum(ac: AudioContext): Voice {
	const filter = ac.createBiquadFilter();
	filter.type = "lowpass";
	filter.frequency.value = 520;

	const tremolo = ac.createGain();
	const volume = ac.createGain();
	volume.gain.value = 0.0001;
	filter.connect(tremolo).connect(volume).connect(ac.destination);

	const pitches = (
		[
			["sawtooth", 92],
			["sawtooth", 94.6],
			["sine", 46],
		] as const
	).map(([type, idle]) => {
		const oscillator = ac.createOscillator();
		oscillator.type = type;
		oscillator.frequency.value = idle;
		oscillator.connect(filter);
		return { oscillator, idle };
	});

	const wobble = ac.createOscillator();
	wobble.frequency.value = 11;
	const wobbleDepth = ac.createGain();
	wobbleDepth.gain.value = 0.14;
	wobble.connect(wobbleDepth).connect(tremolo.gain);

	const oscillators = [...pitches.map((p) => p.oscillator), wobble];
	oscillators.forEach((oscillator) => oscillator.start());

	return { volume, pitches, oscillators };
}

// A burst of filtered noise sweeping between two frequencies: the "hiss"
function hiss(
	ac: AudioContext,
	fromHz: number,
	toHz: number,
	seconds: number,
	peak: number,
): void {
	const buffer = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate);
	const samples = buffer.getChannelData(0);
	for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

	const source = ac.createBufferSource();
	source.buffer = buffer;

	const now = ac.currentTime;
	const filter = ac.createBiquadFilter();
	filter.type = "bandpass";
	filter.Q.value = 1.2;
	filter.frequency.setValueAtTime(fromHz, now);
	filter.frequency.exponentialRampToValueAtTime(toHz, now + seconds);

	const volume = ac.createGain();
	volume.gain.setValueAtTime(0.0001, now);
	volume.gain.exponentialRampToValueAtTime(peak, now + 0.02);
	volume.gain.exponentialRampToValueAtTime(0.0001, now + seconds);

	source.connect(filter).connect(volume).connect(ac.destination);
	source.start(now);
}

function release(voice: Voice, ac: AudioContext, seconds: number): void {
	const now = ac.currentTime;
	voice.volume.gain.cancelScheduledValues(now);
	voice.volume.gain.setValueAtTime(Math.max(voice.volume.gain.value, 0.0001), now);
	voice.volume.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
	voice.oscillators.forEach((oscillator) => oscillator.stop(now + seconds + 0.05));
}

export function stopSaberSound(): void {
	if (hum && audio) release(hum, audio, 0.08);
	hum = null;
}

export function playIgnition(): void {
	const ac = getAudio();
	if (!ac) return;
	stopSaberSound();
	hiss(ac, 700, 4200, 0.4, 0.22);

	const voice = createHum(ac);
	const now = ac.currentTime;
	voice.pitches.forEach(({ oscillator, idle }) => {
		oscillator.frequency.setValueAtTime(idle * 0.45, now);
		oscillator.frequency.exponentialRampToValueAtTime(idle * 1.5, now + 0.22);
		oscillator.frequency.exponentialRampToValueAtTime(idle, now + 0.6);
	});
	voice.volume.gain.setValueAtTime(0.0001, now);
	voice.volume.gain.exponentialRampToValueAtTime(0.24, now + 0.14);
	voice.volume.gain.exponentialRampToValueAtTime(IDLE_VOLUME, now + 0.7);
	hum = voice;
}

export function playRetraction(): void {
	const ac = getAudio();
	if (!ac) return;
	// The first ignition is silent, so there may be no hum to wind down yet
	const voice = hum ?? createHum(ac);
	const now = ac.currentTime;
	if (!hum) voice.volume.gain.value = IDLE_VOLUME;
	hum = null;

	hiss(ac, 3200, 300, 0.45, 0.14);
	voice.pitches.forEach(({ oscillator, idle }) => {
		oscillator.frequency.cancelScheduledValues(now);
		oscillator.frequency.setValueAtTime(idle, now);
		oscillator.frequency.exponentialRampToValueAtTime(idle * 0.4, now + 0.55);
	});
	release(voice, ac, 0.6);
}

// Silence the hum while the page is in a background tab
export function setSaberSoundPaused(paused: boolean): void {
	if (!audio) return;
	void (paused ? audio.suspend() : audio.resume());
}
