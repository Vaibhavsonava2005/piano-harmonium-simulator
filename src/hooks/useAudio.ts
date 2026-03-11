import * as Tone from 'tone';
import { useState, useEffect, useRef } from 'react';

export type InstrumentType = 'piano' | 'harmonium' | 'guitar';

export function useAudio() {
    const [instrument, setInstrument] = useState<InstrumentType>('piano');
    const [isLoaded, setIsLoaded] = useState(false);
    const [audioStarted, setAudioStarted] = useState(false);

    const synths = useRef<Record<InstrumentType, Tone.PolySynth | Tone.Sampler | null>>({
        piano: null,
        harmonium: null,
        guitar: null,
    });

    const initAudio = async () => {
        if (audioStarted) return;

        try {
            await Tone.start();
            setAudioStarted(true);

            // 1. Piano: Load fewer samples to avoid getting stuck or taking too long
            synths.current.piano = new Tone.Sampler({
                urls: {
                    A0: "A0.mp3",
                    C4: "C4.mp3",
                    A6: "A6.mp3"
                },
                release: 1,
                baseUrl: "https://tonejs.github.io/audio/salamander/",
                onload: () => { console.log("Piano loaded in low latency"); },
                onerror: (e) => { console.error("Sampler Load Error", e); }
            }).toDestination();

            // 2. Harmonium: Rich FMSynth with instant attack (0.01s) for zero perceived delay
            synths.current.harmonium = new Tone.PolySynth(Tone.FMSynth, {
                harmonicity: 3,
                modulationIndex: 10,
                oscillator: { type: "square" },
                envelope: { attack: 0.01, decay: 0.2, sustain: 0.9, release: 0.5 },
                modulation: { type: "sawtooth" },
                modulationEnvelope: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.5 }
            }).toDestination();

            // 3. Acoustic Guitar: AMSynth works reliably for strings with PolySynth without crashing
            const reverb = new Tone.Reverb({ decay: 1.5, wet: 0.3 }).toDestination();
            synths.current.guitar = new Tone.PolySynth(Tone.AMSynth, {
                harmonicity: 3,
                oscillator: { type: "sine" },
                envelope: { attack: 0.01, decay: 0.1, sustain: 0.1, release: 1.2 },
                modulation: { type: "square" },
                modulationEnvelope: { attack: 0.05, decay: 0.1, sustain: 0.8, release: 0.1 }
            }).connect(reverb);

            // Wait for Sampler (Piano) buffers to load
            await Tone.loaded();
            setIsLoaded(true);
        } catch (err: any) {
            console.error("Audio Initialization Error", err);
            alert(`Failed to initialize audio: ${err?.message || "Unknown Error"}. Please refresh the page.`);
        }
    };

    useEffect(() => {
        return () => {
            Object.values(synths.current).forEach(synth => synth?.dispose());
        };
    }, []);

    const playNoteDown = (note: string) => {
        if (!isLoaded || !synths.current[instrument]) return;
        try {
            if (instrument === 'piano' && synths.current.piano instanceof Tone.Sampler) {
                synths.current.piano.triggerAttack(note);
            } else {
                (synths.current[instrument] as Tone.PolySynth).triggerAttack(note);
            }
        } catch (e) {
            console.warn("Error playing note down", e);
        }
    };

    const playNoteUp = (note: string) => {
        if (!isLoaded || !synths.current[instrument]) return;
        try {
            if (instrument === 'piano' && synths.current.piano instanceof Tone.Sampler) {
                synths.current.piano.triggerRelease(note);
            } else {
                (synths.current[instrument] as Tone.PolySynth).triggerRelease(note);
            }
        } catch (e) {
            console.warn("Error playing note up", e);
        }
    };

    return { instrument, setInstrument, playNoteDown, playNoteUp, isLoaded, initAudio, audioStarted };
}
