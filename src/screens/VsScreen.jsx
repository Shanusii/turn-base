import { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { CHARACTERS } from '../data/characters';

const VsScreen = () => {
    const { gameState, setView, setEnemy } = useGame();
    const [transitioning, setTransitioning] = useState(false);

    useEffect(() => {
        // Randomly select enemy if not set
        if (!gameState.enemyCharacter) {
            const others = CHARACTERS.filter(c => c.id !== gameState.playerCharacter.id);
            const randomEnemy = others[Math.floor(Math.random() * others.length)];
            setEnemy(randomEnemy);
        }

        // Auto transition sequence
        const timer1 = setTimeout(() => {
            setTransitioning(true); // Trigger shatter animation
        }, 2200);

        const timer2 = setTimeout(() => {
            setView('BATTLE');
        }, 3000); // Allow time for shatter

        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
        };
    }, [gameState.enemyCharacter, gameState.playerCharacter.id, setEnemy, setView]);

    // Use local variable for enemy to avoid flicker before context updates
    const enemy = gameState.enemyCharacter || { name: '???' };

    return (
        <div className="full-screen" style={{
            display: 'flex',
            position: 'relative',
            animation: transitioning ? 'glitchShake 0.4s ease-in-out infinite' : 'none',
            overflow: 'hidden'
        }}>
            {/* Player Side - Slide from Left */}
            {/* Player Side - Slide from Left */}
            <div style={{
                flex: 1,
                background: `linear-gradient(to right, rgba(0,0,0,0.9), rgba(0,0,0,0.4)), url(${gameState.playerCharacter?.avatar})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                alignItems: 'flex-end', // Align text to bottom
                justifyContent: 'center',
                paddingBottom: '4rem', // Add space from bottom
                clipPath: 'polygon(0 0, 100% 0, 85% 100%, 0% 100%)', // Adjusted slightly for better overlap visuals
                animation: 'slideInLeft 1s ease-out forwards',
                zIndex: 1
            }}>
                <div style={{
                    textAlign: 'center',
                    zIndex: 2,
                    background: 'rgba(0,0,0,0.85)',
                    padding: '1.5rem 4rem',
                    borderRadius: '16px',
                    border: '3px solid var(--primary)',
                    boxShadow: '0 0 30px rgba(99, 102, 241, 0.6)',
                    backdropFilter: 'blur(10px)',
                    transform: 'skew(-10deg)'
                }}>
                    <div style={{ transform: 'skew(10deg)' }}> {/* Un-skew text */}
                        <h2 style={{ fontSize: '4.5rem', textTransform: 'uppercase', color: 'white', marginBottom: '0', textShadow: '0 0 10px var(--primary)' }}>{gameState.playerCharacter?.name}</h2>
                        <div style={{ background: 'var(--primary)', color: 'white', display: 'inline-block', padding: '0.2rem 1rem', borderRadius: '4px', marginTop: '0.5rem', fontWeight: 'bold', fontSize: '1.2rem', letterSpacing: '0.3em' }}>PLAYER</div>
                    </div>
                </div>
            </div>

            {/* VS Badge */}
            <div style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                zIndex: 10,
                fontSize: '5rem',
                fontWeight: '900',
                fontStyle: 'italic',
                color: 'white',
                textShadow: '0 0 20px black',
                animation: 'zoomIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) 0.5s backwards',

                // New Badge Style (Diamond / Sharp V Shape)
                width: '180px',
                height: '180px',
                background: 'rgba(0,0,0,0.9)',
                border: '4px solid white',
                // borderRadius: '50%', // Removed for sharp diamond look
                transform: 'translate(-50%, -50%) rotate(45deg)', // Diamond shape
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 50px var(--danger), inset 0 0 20px var(--danger)',
                overflow: 'hidden'
            }}>
                <div style={{ transform: 'rotate(-45deg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ color: 'var(--danger)', marginRight: '5px' }}>V</span>S
                </div>
            </div>

            {/* Enemy Side - Slide from Right */}
            <div style={{
                flex: 1,
                background: `linear-gradient(to left, rgba(0,0,0,0.9), rgba(0,0,0,0.4)), url(${enemy.avatar})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                alignItems: 'flex-end', // Align text to bottom
                justifyContent: 'center',
                paddingBottom: '4rem', // Add space from bottom
                marginLeft: '-15%', // More overlap for dynamic feel
                clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0% 100%)',
                animation: 'slideInRight 1s ease-out forwards',
                zIndex: 0
            }}>
                <div style={{
                    textAlign: 'center',
                    zIndex: 2,
                    background: 'rgba(0,0,0,0.85)',
                    padding: '1.5rem 4rem',
                    borderRadius: '16px',
                    border: '3px solid var(--danger)',
                    boxShadow: '0 0 30px rgba(239, 68, 68, 0.6)',
                    backdropFilter: 'blur(10px)',
                    transform: 'skew(10deg)'
                }}>
                    <div style={{ transform: 'skew(-10deg)' }}> {/* Un-skew text */}
                        <h2 style={{ fontSize: '4.5rem', textTransform: 'uppercase', color: 'white', marginBottom: '0', textShadow: '0 0 10px var(--danger)' }}>{enemy.name}</h2>
                        <div style={{ background: 'var(--danger)', color: 'white', display: 'inline-block', padding: '0.2rem 1rem', borderRadius: '4px', marginTop: '0.5rem', fontWeight: 'bold', fontSize: '1.2rem', letterSpacing: '0.3em' }}>ENEMY</div>
                    </div>
                </div>
            </div>

            <style>{`
        @keyframes slideInLeft { from { transform: translateX(-100%); } to { transform: translateX(0); } }
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes zoomIn { from { transform: translate(-50%, -50%) scale(0); opacity: 0; } to { transform: translate(-50%, -50%) scale(1); opacity: 1; } }

        @keyframes glitchShake {
            0% { transform: translate(0); text-shadow: none; filter: hue-rotate(0deg); }
            20% { transform: translate(-3px, 3px); text-shadow: 2px 0 red, -2px 0 blue; filter: contrast(1.2); }
            40% { transform: translate(3px, -3px); text-shadow: -2px 0 red, 2px 0 blue; }
            60% { transform: translate(-3px, 0); text-shadow: 2px 0 red, -2px 0 blue; filter: hue-rotate(90deg); }
            80% { transform: translate(3px, 0); text-shadow: -2px 0 red, 2px 0 blue; }
            100% { transform: translate(0); text-shadow: none; filter: hue-rotate(0deg); }
        }

        @keyframes implode {
            0% { transform: translate(var(--mx), var(--my)) scale(1.5); opacity: 0; }
            50% { opacity: 1; }
            100% { transform: translate(0, 0) scale(1.05); opacity: 1; }
        }
        
        @keyframes flashBang {
            0% { background: rgba(255,255,255,0); }
            10% { background: rgba(255,255,255,1); box-shadow: 0 0 100px white; }
            100% { background: rgba(255,255,255,0); }
        }
        
        @keyframes fadeIn {
            from { opacity: 0; } to { opacity: 1; }
        }
      `}</style>

            {/* Main Content Wrapper for Animation */}
            {transitioning && (
                <div style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    zIndex: 100, pointerEvents: 'none'
                }}>
                    {/* Impact Flash (Delayed) */}
                    <div style={{
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        animation: 'flashBang 0.2s ease-out 0.4s forwards',
                        zIndex: 120
                    }} />

                    {/* Crack Lines (Delayed) */}
                    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{
                        position: 'absolute', top: 0, left: 0, opacity: 0,
                        animation: 'fadeIn 0.05s linear 0.4s forwards',
                        zIndex: 115
                    }}>
                        <defs>
                            <filter id="glow">
                                <feGaussianBlur stdDeviation="0.5" result="coloredBlur" />
                                <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                            </filter>
                        </defs>
                        <g stroke="white" strokeWidth="0.8" fill="none" vectorEffect="non-scaling-stroke" filter="url(#glow)">
                            {/* Center Impact */}
                            <path d="M50 50 L20 10 M50 50 L80 10 M50 50 L90 40 M50 50 L90 80 M50 50 L50 95 M50 50 L10 80 M50 50 L5 40" />
                            {/* Cross lines */}
                            <path d="M30 20 L60 15 L80 30 L85 60 L60 85 L35 80 L20 50 Z" opacity="0.5" />
                            <path d="M40 35 L55 30 L65 40 L60 60 L45 65 L35 55 Z" opacity="0.5" />
                        </g>
                    </svg>

                    {/* Imploding Black Shards */}
                    {[
                        { clip: 'polygon(0 0, 50% 50%, 100% 0)', mx: '0', my: '-100px' },
                        { clip: 'polygon(100% 0, 50% 50%, 100% 100%)', mx: '100px', my: '0' },
                        { clip: 'polygon(100% 100%, 50% 50%, 0 100%)', mx: '0', my: '100px' },
                        { clip: 'polygon(0 100%, 50% 50%, 0 0)', mx: '-100px', my: '0' }
                    ].map((shard, i) => (
                        <div key={i} style={{
                            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                            background: 'black',
                            clipPath: shard.clip,
                            zIndex: 110,
                            '--mx': shard.mx,
                            '--my': shard.my,
                            opacity: 0, // Hidden initially
                            animation: 'implode 0.15s cubic-bezier(0.2, 0.8, 0.2, 1) 0.4s forwards'
                        }} />
                    ))}

                </div>
            )}
        </div>
    );
};

export default VsScreen;
