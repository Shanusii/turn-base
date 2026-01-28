import { useEffect, useCallback, useState } from 'react';
import { useGame } from '../context/GameContext';
import { useBattle, BATTLE_STATE } from '../hooks/useBattle';
import { useSound } from '../hooks/useSound';
import ProgressBar from '../components/ProgressBar';
import DamageNumber from '../components/DamageNumber';

const BattleScreen = () => {
    const { gameState, endBattle, resetGame, setView } = useGame();
    const { playSound, playMusic, stopMusic } = useSound();
    const [flashActive, setFlashActive] = useState(true); // Flash white on entry

    const handleBattleEnd = useCallback((result) => {
        if (result.winner === 'player') playSound('VICTORY');
        else playSound('DEFEAT'); // Added separate sound if exists, or just silence/music stop
        endBattle(result);
    }, [playSound, endBattle]);

    const [damageNumbers, setDamageNumbers] = useState([]);

    const handleGameEvent = useCallback((event) => {
        // Event: { type, target, value, isCrit, elementMod }
        // We need to find the position.
        // For simplicity, we'll hardcode positions based on target 'player' or 'enemy'.
        // In a real app, we might use refs to get bounding client rects.

        const x = event.target === 'player' ? '25%' : '75%';
        const y = '50%'; // Center of the unit area roughly

        const newId = Date.now() + Math.random();

        setDamageNumbers(prev => [...prev, {
            id: newId,
            x,
            y,
            ...event
        }]);

        // Element Feedback
        if (event.elementMod > 1) {
            // Add a second number/text for "Effective!"
            setTimeout(() => {
                setDamageNumbers(prev => [...prev, {
                    id: newId + '_eff',
                    x,
                    y: '40%', // Slightly higher
                    value: 'Effective!',
                    type: 'MISS', // Reuse MISS style (gray/white) or add new type
                    isCrit: true // Make it big
                }]);
            }, 200);
        }
    }, []);

    const removeDamageNumber = useCallback((id) => {
        setDamageNumbers(prev => prev.filter(n => n.id !== id));
    }, []);

    const {
        battleState,
        player,
        enemy,
        timer,
        currentTurn,
        playerAction,
        fleeBattle,
        log
    } = useBattle(gameState.playerCharacter, gameState.enemyCharacter, handleBattleEnd, handleGameEvent);

    // Music Control
    useEffect(() => {
        playMusic('BATTLE_BGM');

        // Remove flash after animation
        const timer = setTimeout(() => setFlashActive(false), 800);
        return () => {
            stopMusic();
            clearTimeout(timer);
        };
    }, [playMusic, stopMusic]);

    // Handle battle end overlay
    const isGameOver = battleState === BATTLE_STATE.VICTORY || battleState === BATTLE_STATE.DEFEAT;

    const handleAction = (skill) => {
        if (skill.type === 'ATTACK') playSound('ATTACK');
        else if (skill.type === 'DEFEND') playSound('CLICK');
        else playSound('SKILL');

        playerAction(skill);
    };

    return (
        <div className="full-screen" style={{
            backgroundImage: 'url(/assets/bg_battle.jpg)',
            backgroundSize: 'cover',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '2rem'
        }}>
            {/* Top HUD: Turn & Log */}
            <div style={{ display: 'flex', justifyContent: 'center', position: 'relative', alignItems: 'flex-start', gap: '2rem' }}>
                <div className="glass-panel" style={{ padding: '0.5rem 2rem', fontSize: '1.5rem', fontWeight: 'bold' }}>
                    {battleState === BATTLE_STATE.PLAYER_TURN ? "YOUR TURN" : (battleState === BATTLE_STATE.ENEMY_TURN ? "ENEMY TURN" : "...")}
                </div>
                {/* Timer */}
                {battleState === BATTLE_STATE.PLAYER_TURN && (
                    <div className="glass-panel" style={{ padding: '0.5rem 1rem', background: timer <= 10 ? 'var(--danger)' : 'var(--glass-bg)' }}>
                        Time: {timer}s
                    </div>
                )}
            </div>

            {/* Battle Area */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-around', position: 'relative' }}>

                {/* Player Sprite & Stats */}
                <div style={{ width: '300px', textAlign: 'center' }}>
                    {/* Combo Indicator */}
                    {player.combo > 0 && (
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--warning)', transform: 'rotate(-5deg)', marginBottom: '0.5rem' }}>
                            {player.combo} HIT COMBO!
                        </div>
                    )}
                    <div style={{
                        marginBottom: '1rem',
                        height: '300px',
                        background: `url(${player.avatar || ''}) center/contain no-repeat`,
                        transform: currentTurn === 'player' ? 'scale(1.1)' : 'scale(1)',
                        transition: 'transform 0.3s',
                        filter: player.isGuarding ? 'brightness(1.5) sepia(1)' : 'drop-shadow(0 0 20px rgba(99,102,241,0.5))'
                    }} />
                    <div className="glass-panel" style={{ padding: '1rem', textAlign: 'left' }}>
                        <h3>{player.name} {player.isGuarding && '🛡️'}</h3>
                        <ProgressBar current={player.currentHp} max={player.stats.maxHp} label="HP" color="var(--success)" />
                        <ProgressBar current={player.currentMp} max={player.stats.maxMp} label="MP" color="var(--info)" />
                        <div style={{ marginTop: '0.5rem' }}>
                            <ProgressBar current={player.limit} max={100} label="LIMIT" color="gold" />
                        </div>
                    </div>
                </div>

                {/* Enemy Sprite & Stats */}
                <div style={{ width: '300px', textAlign: 'center' }}>
                    {enemy.combo > 0 && (
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--danger)', transform: 'rotate(5deg)', marginBottom: '0.5rem' }}>
                            {enemy.combo} HIT COMBO!
                        </div>
                    )}
                    <div style={{
                        marginBottom: '1rem',
                        height: '300px',
                        background: `url(${enemy.avatar || ''}) center/contain no-repeat`,
                        transform: currentTurn === 'enemy' ? 'scale(1.1)' : 'scale(1)',
                        transition: 'transform 0.3s',
                        filter: enemy.isGuarding ? 'brightness(1.5) sepia(1)' : 'drop-shadow(0 0 20px rgba(239,68,68,0.5))'
                    }} />
                    <div className="glass-panel" style={{ padding: '1rem', textAlign: 'left' }}>
                        <h3>{enemy.name} {enemy.isGuarding && '🛡️'}</h3>
                        <ProgressBar current={enemy.currentHp} max={enemy.stats.maxHp} label="HP" color="var(--danger)" />
                        <ProgressBar current={enemy.currentMp} max={enemy.stats.maxMp} label="MP" color="var(--info)" />
                        <div style={{ marginTop: '0.5rem' }}>
                            <ProgressBar current={enemy.limit} max={100} label="LIMIT" color="gold" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating Damage Numbers Overlay */}
            {damageNumbers.map(dn => (
                <DamageNumber
                    key={dn.id}
                    x={dn.x}
                    y={dn.y}
                    value={dn.value}
                    type={dn.type}
                    isCrit={dn.isCrit}
                    onComplete={() => removeDamageNumber(dn.id)}
                />
            ))}

            {/* Battle Log */}
            <div className="glass-panel" style={{ maxHeight: '100px', overflowY: 'auto', marginBottom: '1rem', padding: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                {log.map((line, i) => <div key={i}>{line}</div>)}
            </div>

            {/* Action Menu */}
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', alignItems: 'center' }}>

                {/* Attack Button */}
                <div className="tooltip-container" style={{ width: '100%', height: '100%' }}>
                    <button
                        className="btn-primary"
                        style={{
                            background: 'var(--danger)',
                            color: 'white',
                            fontSize: '1.2rem',
                            padding: '1rem',
                            borderRadius: '12px',
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem'
                        }}
                        onClick={() => handleAction(player.skills.find(s => s.type === 'ATTACK') || player.skills[0])}
                        disabled={currentTurn !== 'player'}
                    >
                        <span style={{ fontSize: '1.5rem' }}>⚔️</span>
                        <span>ATTACK</span>
                    </button>
                    <div className="tooltip-text">
                        <strong>Basic Attack</strong><br />
                        Deal standard damage. 0 MP.
                    </div>
                </div>

                {/* Skills Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', gridColumn: 'span 2' }}>
                    {player.skills.filter(s => s.type === 'SKILL' || s.type === 'BUFF').map(skill => (
                        <div key={skill.id} className="tooltip-container">
                            <button
                                className="glass-panel"
                                style={{
                                    padding: '0.8rem',
                                    textAlign: 'left',
                                    cursor: currentTurn === 'player' && player.currentMp >= skill.mpCost && !(player.cooldowns[skill.id] > 0) ? 'pointer' : 'not-allowed',
                                    opacity: currentTurn === 'player' ? 1 : 0.5,
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    position: 'relative',
                                    width: '100%',
                                    transition: 'all 0.2s',
                                    background: 'rgba(255,255,255,0.05)',
                                    color: 'white'
                                }}
                                onClick={() => handleAction(skill)}
                                disabled={currentTurn !== 'player' || player.currentMp < skill.mpCost || player.cooldowns[skill.id] > 0}
                            >
                                <div style={{ fontWeight: 'bold', marginBottom: '0.2rem', fontSize: '0.9rem' }}>{skill.name}</div>
                                <div style={{ color: 'var(--info)', fontSize: '0.8rem' }}>{skill.mpCost} MP</div>

                                {player.cooldowns[skill.id] > 0 && (
                                    <div style={{
                                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                                        background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: 'white', fontWeight: 'bold', borderRadius: 'inherit'
                                    }}>
                                        {player.cooldowns[skill.id]}
                                    </div>
                                )}
                            </button>
                            <div className="tooltip-text">
                                <strong>{skill.name}</strong><br />
                                {skill.description}<br />
                                <span style={{ color: '#aaa', fontSize: '0.8rem' }}>Cooldown: {skill.cooldown} turns</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Defend & Ultimate */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div className="tooltip-container">
                        <button
                            className="glass-panel"
                            style={{
                                border: '1px solid var(--primary)',
                                color: 'var(--primary)',
                                fontWeight: 'bold',
                                padding: '0.5rem',
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem'
                            }}
                            onClick={() => handleAction({ name: 'Defend', mpCost: 0, cooldown: 0, type: 'DEFEND' })}
                            disabled={currentTurn !== 'player'}
                        >
                            <span>🛡️</span> DEFEND
                        </button>
                        <div className="tooltip-text">
                            <strong>Defend position</strong><br />
                            Reduce damage taken and restore 15% MP.
                        </div>
                    </div>

                    {player.skills.find(s => s.type === 'ULTIMATE') && (
                        <div className="tooltip-container">
                            <button
                                className="btn-primary"
                                style={{
                                    background: player.limit >= 100 ? 'linear-gradient(45deg, gold, orange)' : '#333',
                                    color: 'white',
                                    fontWeight: '900',
                                    fontSize: '0.8rem',
                                    padding: '0.6rem',
                                    boxShadow: player.limit >= 100 ? '0 0 15px gold' : 'none',
                                    animation: player.limit >= 100 ? 'pulse 1s infinite' : 'none',
                                    cursor: player.limit >= 100 ? 'pointer' : 'not-allowed',
                                    width: '100%',
                                    border: player.limit >= 100 ? '1px solid gold' : '1px solid #555'
                                }}
                                onClick={() => handleAction(player.skills.find(s => s.type === 'ULTIMATE'))}
                                disabled={currentTurn !== 'player' || player.limit < 100}
                            >
                                {player.limit >= 100 ? '🌟 ULTIMATE' : `LIMIT ${player.limit}%`}
                            </button>
                            <div className="tooltip-text" style={{ bottom: '120%' }}>
                                <strong>Ultimate Skill</strong><br />
                                {player.skills.find(s => s.type === 'ULTIMATE')?.description}<br />
                                Requires 100% Limit.
                            </div>
                        </div>
                    )}
                </div>

                {/* Flee Button */}
                <div className="tooltip-container">
                    <button
                        className="glass-panel"
                        style={{ border: '1px solid var(--text-muted)', color: 'var(--text-muted)', fontSize: '0.9rem', width: '100%', padding: '0.5rem' }}
                        onClick={fleeBattle}
                    >
                        🏃💨<br />FLEE
                    </button>
                    <div className="tooltip-text">
                        <strong>Run Away</strong><br />
                        Escape from the battle.
                    </div>
                </div>

                <style>{`
                    .tooltip-container {
                        position: relative;
                        display: inline-block;
                    }
                    .tooltip-text {
                        visibility: hidden;
                        width: 200px;
                        background-color: rgba(0, 0, 0, 0.95);
                        color: #fff;
                        text-align: center;
                        border-radius: 8px;
                        padding: 8px;
                        position: absolute;
                        z-index: 100;
                        bottom: 110%; /* Position above */
                        left: 50%;
                        transform: translateX(-50%);
                        opacity: 0;
                        transition: opacity 0.3s;
                        font-size: 0.85rem;
                        box-shadow: 0 4px 15px rgba(0,0,0,0.5);
                        border: 1px solid rgba(255,255,255,0.2);
                        pointer-events: none;
                    }
                    .tooltip-container:hover .tooltip-text {
                        visibility: visible;
                        opacity: 1;
                    }
                    /* Arrow */
                    .tooltip-text::after {
                        content: "";
                        position: absolute;
                        top: 100%;
                        left: 50%;
                        margin-left: -5px;
                        border-width: 5px;
                        border-style: solid;
                        border-color: rgba(0,0,0,0.95) transparent transparent transparent;
                    }
                `}</style>
            </div>

            {/* Victory/Defeat Overlay */}
            {isGameOver && (
                <div className="full-screen" style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    background: 'rgba(0,0,0,0.85)',
                    zIndex: 100,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <h1 style={{ fontSize: '5rem', color: battleState === BATTLE_STATE.VICTORY ? 'var(--success)' : 'var(--danger)', marginBottom: '2rem' }}>
                        {battleState === BATTLE_STATE.VICTORY ? 'VICTORY' : 'DEFEAT'}
                    </h1>
                    <div style={{ display: 'flex', gap: '2rem' }}>
                        <button
                            className="glass-panel"
                            style={{ padding: '1rem 3rem', fontSize: '1.5rem', cursor: 'pointer', background: 'var(--primary)', border: 'none' }}
                            onClick={() => { resetGame(); setView('TITLE'); }}
                        >
                            Return to Title
                        </button>
                    </div>
                </div>
            )}

            {/* Flash Entry Overlay */}
            {flashActive && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    background: 'white',
                    zIndex: 200,
                    animation: 'fadeOut 0.8s ease-out forwards',
                    pointerEvents: 'none'
                }}>
                    <style>{`
                        @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }
                    `}</style>
                </div>
            )}
        </div>
    );
};

export default BattleScreen;
