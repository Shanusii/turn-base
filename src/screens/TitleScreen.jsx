import { useGame } from '../context/GameContext';

const TitleScreen = () => {
    const { setView } = useGame();

    return (
        <div className="full-screen flex-center" style={{ flexDirection: 'column' }}>
            <h1
                className="text-gradient animate-pulse"
                style={{ fontSize: '5rem', marginBottom: '2rem', letterSpacing: '-2px' }}
            >
                ECLIPSE ARENA
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '4rem', fontSize: '1.2rem' }}>
                Tactical 1v1 Turn-Based Combat
            </p>

            <button
                className="glass-panel"
                style={{
                    padding: '1.5rem 4rem',
                    fontSize: '2rem',
                    color: 'var(--text-main)',
                    fontWeight: 'bold',
                    transition: 'transform 0.2s',
                    border: '1px solid var(--primary)'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                onClick={() => setView('CHARACTER_SELECT')}
            >
                START BATTLE
            </button>
        </div>
    );
};

export default TitleScreen;
