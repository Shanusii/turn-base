import { useCallback } from 'react';

// Map of logical sound names to file paths (placeholders)
const SOUNDS = {
    BATTLE_BGM: '/assets/sounds/battle_bgm.mp3',
    TITLE_BGM: '/assets/sounds/title_bgm.mp3',
    ATTACK: '/assets/sounds/attack_sfx.mp3',
    SKILL: '/assets/sounds/skill_sfx.mp3',
    VICTORY: '/assets/sounds/victory.mp3',
    CLICK: '/assets/sounds/click.mp3'
};

export const useSound = () => {
    const playSound = useCallback((name) => {
        // In a real app, use Audio API or Howler.js
        // const audio = new Audio(SOUNDS[name]);
        // audio.play().catch(e => console.warn("Audio play failed", e));
        console.log(`[Sound] Playing: ${name} -> ${SOUNDS[name]}`);
    }, []);

    const playMusic = useCallback((name) => {
        console.log(`[Music] Starting loop: ${name}`);
    }, []);

    const stopMusic = useCallback(() => {
        console.log(`[Music] Stopped`);
    }, []);

    return { playSound, playMusic, stopMusic };
};
