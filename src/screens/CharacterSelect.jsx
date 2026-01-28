import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { CHARACTERS } from '../data/characters';

const CharacterSelect = () => {
    const { startGame } = useGame();
    const [selectedId, setSelectedId] = useState(CHARACTERS[0].id);

    const selectedChar = CHARACTERS.find(c => c.id === selectedId);

    const handleStart = () => {
        startGame(selectedChar, 'NORMAL'); // Default difficulty for now
    };

    return (
        <div className="full-screen" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h2 style={{ fontSize: '3rem', marginBottom: '2rem' }}>Choose Your Fighter</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 500px', gap: '3rem', maxWidth: '1600px', width: '100%', height: 'calc(100vh - 200px)' }}>
                {/* Character Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', alignContent: 'start' }}>
                    {CHARACTERS.map(char => (
                        <div
                            key={char.id}
                            style={{
                                position: 'relative',
                                height: '300px', // Taller card for better image view
                                borderRadius: '16px',
                                overflow: 'hidden',
                                cursor: 'pointer',
                                border: selectedId === char.id ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)',
                                transform: selectedId === char.id ? 'scale(1.05)' : 'scale(1)',
                                transition: 'all 0.3s var(--ease-smooth)',
                                backgroundImage: `url(${char.avatar})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                boxShadow: selectedId === char.id ? '0 0 20px rgba(99, 102, 241, 0.5)' : 'none'
                            }}
                            onClick={() => setSelectedId(char.id)}
                        >
                            {/* Gradient Overlay for Text */}
                            <div style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                width: '100%',
                                padding: '1rem',
                                background: 'linear-gradient(to right, rgba(0,0,0,0.8), transparent)',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'end'
                            }}>
                                <h3 style={{ fontSize: '1.5rem', textShadow: '2px 2px 4px black' }}>{char.name}</h3>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--secondary)', fontWeight: 'bold', fontSize: '0.9rem', textShadow: '1px 1px 2px black' }}>{char.role}</span>
                                    <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)' }}>• {char.element}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Details Panel */}
                <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
                    <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{selectedChar.name}</h2>
                    <h3 style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{selectedChar.title}</h3>

                    <div style={{ flex: 1 }}>
                        <p style={{ lineHeight: '1.6', marginBottom: '2rem' }}>{selectedChar.description}</p>

                        <StatRow label="HP" value={selectedChar.stats.hp} max={1500} color="var(--success)" />
                        <StatRow label="ATK" value={selectedChar.stats.attack} max={150} color="var(--danger)" />
                        <StatRow label="DEF" value={selectedChar.stats.defense} max={100} color="var(--info)" />
                        <StatRow label="WID" value={selectedChar.stats.speed} max={100} color="var(--warning)" />

                        <h4 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Skills</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {selectedChar.skills.map(skill => (
                                <div key={skill.id} style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <strong>{skill.name}</strong>
                                        <span style={{ color: 'var(--primary)' }}>{skill.mpCost} MP</span>
                                    </div>
                                    <small style={{ color: 'var(--text-muted)' }}>{skill.description}</small>
                                </div>
                            ))}
                        </div>
                    </div>

                    <button
                        className="btn-primary"
                        style={{
                            marginTop: 'auto',
                            background: 'var(--primary)',
                            color: 'white',
                            padding: '1.2rem',
                            fontSize: '1.2rem',
                            borderRadius: '12px',
                            fontWeight: 'bold',
                            textTransform: 'uppercase'
                        }}
                        onClick={handleStart}
                    >
                        Confirm & Battle
                    </button>
                </div>
            </div>
        </div>
    );
};

const StatRow = ({ label, value, max, color }) => (
    <div style={{ marginBottom: '0.8rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
            <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{label}</span>
            <span style={{ fontSize: '0.9rem' }}>{value}</span>
        </div>
        <div style={{ width: '100%', height: '6px', background: 'var(--bg-color-alt)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${(value / max) * 100}%`, height: '100%', background: color }} />
        </div>
    </div>
);

export default CharacterSelect;
