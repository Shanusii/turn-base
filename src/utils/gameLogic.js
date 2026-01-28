import { ELEMENTS } from '../data/characters';

const TYPE_CHART = {
    [ELEMENTS.FIRE]: { strong: ELEMENTS.WIND, weak: ELEMENTS.WATER },
    [ELEMENTS.WATER]: { strong: ELEMENTS.FIRE, weak: ELEMENTS.EARTH },
    [ELEMENTS.EARTH]: { strong: ELEMENTS.WATER, weak: ELEMENTS.WIND },
    [ELEMENTS.WIND]: { strong: ELEMENTS.EARTH, weak: ELEMENTS.FIRE },
    [ELEMENTS.VOID]: { strong: null, weak: null }
};

export const getElementMultiplier = (attackerEl, defenderEl) => {
    if (!attackerEl || !defenderEl) return 1;
    const chart = TYPE_CHART[attackerEl];
    if (chart?.strong === defenderEl) return 1.5;
    if (chart?.weak === defenderEl) return 0.75;
    return 1.0;
};

export const rollCrit = (critChance) => {
    return Math.random() < critChance;
};

export const calculateDamage = (attacker, defender, skill, combo = 0) => {
    // Base stats
    const attack = attacker.stats.attack * (attacker.buffs?.attack || 1);
    const defense = defender.stats.defense * (defender.buffs?.defense || 1);

    // Skill multiplier
    let damage = attack * (skill.damageMultiplier || 1);

    // Combo Multiplier (5% per hit, max 100%)
    const comboMult = 1 + Math.min(1, combo * 0.05);
    damage *= comboMult;

    // Defense mitigation (standard MMO formula: Damage * 100 / (100 + Def))
    // If skill ignores defense
    const effectiveDef = skill.ignoreDefense ? defense * (1 - skill.ignoreDefense) : defense;
    const mitigation = 100 / (100 + effectiveDef);
    damage = damage * mitigation;

    // Elemental modifier
    const elementMod = getElementMultiplier(attacker.element, defender.element);
    damage *= elementMod;

    // Critical Hit
    const isCrit = rollCrit(attacker.stats.critChance + (attacker.buffs?.critChance || 0));
    if (isCrit) {
        damage *= 1.5; // 150% crit damage default
    }

    // Variance (+/- 5%)
    const variance = 0.95 + Math.random() * 0.1;
    damage *= variance;

    // Guard Check
    if (defender.isGuarding) {
        damage *= 0.5; // 50% reduction
        if (skill.type === 'SKILL') {
            // "Skill penetrates Defend partial" - let's make it 75% dmg instead of 50%
            damage *= 1.5; // (0.5 * 1.5 = 0.75 effective)
        }
    }

    return {
        damage: Math.round(Math.max(1, damage)),
        isCrit,
        elementMod
    };
};

export const calculateTurnOrder = (pChar, eChar) => {
    // Simple speed check
    return pChar.stats.speed >= eChar.stats.speed ? ['player', 'enemy'] : ['enemy', 'player'];
};
