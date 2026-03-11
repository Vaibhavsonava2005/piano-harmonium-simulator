import { useEffect, useState } from 'react';

type KeyDef = { note: string; keyboardKey: string; isBlack: boolean };

// The exact mapping requested by the user, arranged by pitch
export const KEYS: KeyDef[] = [
    { note: 'C4', keyboardKey: 'z', isBlack: false },
    { note: 'C#4', keyboardKey: 's', isBlack: true },
    { note: 'D4', keyboardKey: 'x', isBlack: false },
    { note: 'D#4', keyboardKey: 'd', isBlack: true },
    { note: 'E4', keyboardKey: 'c', isBlack: false },
    { note: 'F4', keyboardKey: 'v', isBlack: false },
    { note: 'F#4', keyboardKey: 'g', isBlack: true },
    { note: 'G4', keyboardKey: 'b', isBlack: false },
    { note: 'G#4', keyboardKey: 'h', isBlack: true },
    { note: 'A4', keyboardKey: 'n', isBlack: false },
    { note: 'A#4', keyboardKey: 'j', isBlack: true },
    { note: 'B4', keyboardKey: 'm', isBlack: false },
];

interface KeyboardProps {
    playNoteDown: (note: string) => void;
    playNoteUp: (note: string) => void;
    isLoaded: boolean;
}

export function Keyboard({ playNoteDown, playNoteUp, isLoaded }: KeyboardProps) {
    const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.repeat) return;
            const keyStr = e.key.toLowerCase();
            const keyDef = KEYS.find(k => k.keyboardKey === keyStr);
            if (keyDef) {
                setActiveKeys(prev => new Set(prev).add(keyDef.note));
                playNoteDown(keyDef.note);
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            const keyStr = e.key.toLowerCase();
            const keyDef = KEYS.find(k => k.keyboardKey === keyStr);
            if (keyDef) {
                setActiveKeys(prev => {
                    const next = new Set(prev);
                    next.delete(keyDef.note);
                    return next;
                });
                playNoteUp(keyDef.note);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [playNoteDown, playNoteUp]);

    return (
        <div className="keyboard-wrapper">
            <div className="keyboard-container">
                {KEYS.map((key) => {
                    const isActive = activeKeys.has(key.note);
                    return (
                        <div
                            key={key.note}
                            className={`key ${key.isBlack ? 'key-black' : 'key-white'} ${isActive ? 'active' : ''}`}
                            onMouseDown={() => {
                                if (!isLoaded) return;
                                setActiveKeys(prev => new Set(prev).add(key.note));
                                playNoteDown(key.note);
                            }}
                            onMouseUp={() => {
                                if (!isLoaded) return;
                                setActiveKeys(prev => {
                                    const next = new Set(prev);
                                    next.delete(key.note);
                                    return next;
                                });
                                playNoteUp(key.note);
                            }}
                            onMouseLeave={() => {
                                if (isActive) {
                                    setActiveKeys(prev => {
                                        const next = new Set(prev);
                                        next.delete(key.note);
                                        return next;
                                    });
                                    playNoteUp(key.note);
                                }
                            }}
                            onTouchStart={(e) => {
                                e.preventDefault();
                                if (!isLoaded) return;
                                setActiveKeys(prev => new Set(prev).add(key.note));
                                playNoteDown(key.note);
                            }}
                            onTouchEnd={(e) => {
                                e.preventDefault();
                                if (!isLoaded) return;
                                setActiveKeys(prev => {
                                    const next = new Set(prev);
                                    next.delete(key.note);
                                    return next;
                                });
                                playNoteUp(key.note);
                            }}
                        >
                            <div className="key-labels-col">
                                <span className="key-label">{key.keyboardKey.toUpperCase()}</span>
                                <span className="key-note-label">{key.note}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
