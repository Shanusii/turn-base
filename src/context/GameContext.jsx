import { createContext, useContext, useState, useReducer } from 'react';

const GameContext = createContext();

const initialState = {
    view: 'TITLE', // TITLE, CHARACTER_SELECT, VS, BATTLE, VICTORY, DEFEAT
    playerCharacter: null,
    enemyCharacter: null,
    difficulty: 'NORMAL',
    battleResult: null // { winner: 'player' | 'bot', stats: ... }
};

// Simple reducer if we need complex transitions, but useState is fine for this size
// We'll stick to useState for simplicity or useReducer for cleaner logic.
// Let's use useState for the main coordination.

export const GameProvider = ({ children }) => {
    const [gameState, setGameState] = useState(initialState);

    const setView = (view) => setGameState(prev => ({ ...prev, view }));

    const startGame = (playerChar, difficulty) => {
        // Enemy selection logic will happen here or in hook
        setGameState(prev => ({
            ...prev,
            playerCharacter: playerChar,
            difficulty,
            view: 'VS' // Transition to VS screen
        }));
    };

    const setEnemy = (enemyChar) => {
        setGameState(prev => ({ ...prev, enemyCharacter: enemyChar }));
    };

    const endBattle = (result) => {
        setGameState(prev => ({
            ...prev,
            battleResult: result,
            view: result.winner === 'player' ? 'VICTORY' : 'DEFEAT'
        }));
    };

    const resetGame = () => {
        setGameState(initialState);
    };

    return (
        <GameContext.Provider value={{
            gameState,
            setView,
            startGame,
            setEnemy,
            endBattle,
            resetGame
        }}>
            {children}
        </GameContext.Provider>
    );
};

export const useGame = () => useContext(GameContext);
