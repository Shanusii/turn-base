const ProgressBar = ({ current, max, color = 'var(--success)', height = '12px', label }) => {
    const percentage = Math.max(0, Math.min(100, (current / max) * 100));

    return (
        <div style={{ width: '100%', marginBottom: '0.5rem' }}>
            {label && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.2rem', fontWeight: '600' }}>
                    <span>{label}</span>
                    <span>{current}/{max}</span>
                </div>
            )}
            <div
                style={{
                    width: '100%',
                    height,
                    background: 'rgba(0,0,0,0.5)',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}
            >
                <div
                    style={{
                        width: `${percentage}%`,
                        height: '100%',
                        background: color,
                        transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                        boxShadow: `0 0 10px ${color}`
                    }}
                />
            </div>
        </div>
    );
};

export default ProgressBar;
