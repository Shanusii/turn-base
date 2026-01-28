import { useEffect, useState } from 'react';

const DamageNumber = ({ x, y, value, type = 'DAMAGE', isCrit = false, onComplete }) => {
    const [opacity, setOpacity] = useState(1);
    const [offsetY, setOffsetY] = useState(0);

    useEffect(() => {
        const duration = 1000;
        const interval = 16;
        let elapsed = 0;

        const timer = setInterval(() => {
            elapsed += interval;
            const progress = elapsed / duration;

            setOffsetY(progress * -50); // Move up
            setOpacity(1 - progress); // Fade out

            if (progress >= 1) {
                clearInterval(timer);
                if (onComplete) onComplete();
            }
        }, interval);

        return () => clearInterval(timer);
    }, [onComplete]);

    let color = 'white';
    if (type === 'DAMAGE') color = 'var(--danger)';
    if (type === 'HEAL') color = 'var(--success)';
    if (type === 'MISS') color = 'gray';

    const style = {
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, ${offsetY}px) scale(${isCrit ? 1.5 : 1})`,
        color: color,
        fontSize: isCrit ? '2rem' : '1.5rem',
        fontWeight: 'bold',
        opacity: opacity,
        zIndex: 100,
        pointerEvents: 'none',
        textShadow: '0 0 5px black',
        whiteSpace: 'nowrap'
    };

    return (
        <div style={style}>
            {type === 'MISS' ? 'MISS' : value}
            {isCrit && '!!'}
        </div>
    );
};

export default DamageNumber;
