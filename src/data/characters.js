
export const ROLES = {
    TANK: 'Tank',
    MAGE: 'Mage',
    ASSASSIN: 'Assassin',
    FIGHTER: 'Fighter'
};

export const ELEMENTS = {
    FIRE: 'Fire',
    WATER: 'Water',
    EARTH: 'Earth',
    WIND: 'Wind',
    VOID: 'Void'
};

export const CHARACTERS = [
    {
        id: 'ignis',
        name: 'Ignis',
        title: 'The Pyromancer',
        role: ROLES.MAGE,
        element: ELEMENTS.FIRE,
        difficulty: 'Normal',
        description: 'A master of destructive fire magic. Excels at dealing massive area damage but lacks defense.',
        stats: {
            hp: 800,
            maxHp: 800,
            mp: 300,
            maxMp: 300,
            attack: 90,
            defense: 30,
            speed: 40,
            critChance: 0.15
        },
        skills: [
            {
                id: 'fireball',
                name: 'Fireball',
                description: 'Hurls a ball of fire at the enemy.',
                mpCost: 0,
                cooldown: 0,
                type: 'ATTACK',
                damageMultiplier: 1.2,
                animation: 'projectile-fire'
            },
            {
                id: 'inferno',
                name: 'Inferno',
                description: 'Engulfs the enemy in a pillar of flame. Chance to Burn.',
                mpCost: 50,
                cooldown: 3,
                type: 'SKILL',
                damageMultiplier: 2.5,
                effect: { type: 'BURN', chance: 0.6, duration: 3, value: 30 },
                animation: 'column-fire'
            },
            {
                id: 'heatwave',
                name: 'Heat Wave',
                description: 'Increases Magic Attack for 3 turns.',
                mpCost: 30,
                cooldown: 4,
                type: 'BUFF',
                target: 'self',
                effect: { type: 'BUFF_ATTACK', duration: 3, value: 1.5 },
                animation: 'buff-fire'
            },
            {
                id: 'cataclysm',
                name: 'Cataclysm (Ult)',
                description: 'Unleashes the full power of the sun. Massive damage.',
                mpCost: 100,
                cooldown: 99,
                isUltimate: true,
                type: 'ULTIMATE',
                damageMultiplier: 4.5,
                animation: 'ultimate-fire'
            }
        ],
        avatar: '/assets/ignis.png',
        sprite: '/assets/ignis.png'
    },
    {
        id: 'kael',
        name: 'Kael',
        title: 'The Windwalker',
        role: ROLES.ASSASSIN,
        element: ELEMENTS.WIND,
        difficulty: 'Hard',
        description: 'A swift assassin who relies on speed and critical hits to eliminate targets before they can react.',
        stats: {
            hp: 700,
            maxHp: 700,
            mp: 150,
            maxMp: 150,
            attack: 110,
            defense: 25,
            speed: 95,
            critChance: 0.35
        },
        skills: [
            {
                id: 'slash',
                name: 'Quick Slash',
                description: 'A lightning-fast blade strike.',
                mpCost: 0,
                cooldown: 0,
                type: 'ATTACK',
                damageMultiplier: 1.0,
                animation: 'slash-wind'
            },
            {
                id: 'phantom',
                name: 'Phantom Strike',
                description: 'Strikes from the shadows. Ignores 50% defense.',
                mpCost: 35,
                cooldown: 2,
                type: 'SKILL',
                damageMultiplier: 1.8,
                ignoreDefense: 0.5,
                animation: 'dash-wind'
            },
            {
                id: 'meditate',
                name: 'Focus',
                description: 'Guarantees the next attack will be a Critical Hit.',
                mpCost: 20,
                cooldown: 3,
                type: 'BUFF',
                target: 'self',
                effect: { type: 'GUARANTEED_CRIT', duration: 1 },
                animation: 'buff-wind'
            },
            {
                id: 'tempest',
                name: 'Tempest Fury (Ult)',
                description: 'A barrage of 1000 cuts in an instant.',
                mpCost: 0,
                isUltimate: true,
                type: 'ULTIMATE',
                damageMultiplier: 5.0,
                animation: 'ultimate-wind'
            }
        ],
        avatar: '/assets/kael.png',
        sprite: '/assets/kael.png'
    },
    {
        id: 'thorne',
        name: 'Thorne',
        title: 'The Ironclad',
        role: ROLES.TANK,
        element: ELEMENTS.EARTH,
        difficulty: 'Easy',
        description: 'An immovable fortress. Can withstand heavy punishment and return damage.',
        stats: {
            hp: 1200,
            maxHp: 1200,
            mp: 100,
            maxMp: 100,
            attack: 70,
            defense: 80,
            speed: 20,
            critChance: 0.05
        },
        skills: [
            {
                id: 'bash',
                name: 'Shield Bash',
                description: 'Strikes with a heavy shield. Chance to Stun.',
                mpCost: 0,
                cooldown: 0,
                type: 'ATTACK',
                damageMultiplier: 1.0,
                effect: { type: 'STUN', chance: 0.2, duration: 1 },
                animation: 'bash-earth'
            },
            {
                id: 'fortify',
                name: 'Fortify',
                description: 'Raises defense significantly for 3 turns.',
                mpCost: 25,
                cooldown: 3,
                type: 'BUFF',
                target: 'self',
                effect: { type: 'BUFF_DEFENSE', duration: 3, value: 2.0 },
                animation: 'buff-earth'
            },
            {
                id: 'spikes',
                name: 'Spiked Armor',
                description: 'Reflects 50% of damage taken for 2 turns.',
                mpCost: 30,
                cooldown: 4,
                type: 'BUFF',
                target: 'self',
                effect: { type: 'REFLECT', duration: 2, value: 0.5 },
                animation: 'buff-spikes'
            },
            {
                id: 'earthquake',
                name: 'Earthquake (Ult)',
                description: 'Shatters the ground, dealing damage based on own Defense.',
                mpCost: 0,
                isUltimate: true,
                type: 'ULTIMATE',
                damageMultiplier: 3.0,
                animation: 'ultimate-earth'
            }
        ],
        avatar: '/assets/thorne.png',
        sprite: '/assets/thorne.png'
    },
    {
        id: 'nyx',
        name: 'Nyx',
        title: 'Void Weaver',
        role: ROLES.MAGE,
        element: ELEMENTS.VOID,
        difficulty: 'Hard',
        description: 'A mysterious entity from the void. Manipulates reality to deal unblockable damage.',
        stats: {
            hp: 650,
            maxHp: 650,
            mp: 400,
            maxMp: 400,
            attack: 100,
            defense: 20,
            speed: 50,
            critChance: 0.2
        },
        skills: [
            {
                id: 'void_bolt',
                name: 'Void Bolt',
                description: 'Shoots a bolt of pure energy.',
                mpCost: 0,
                cooldown: 0,
                type: 'ATTACK',
                damageMultiplier: 1.3,
                animation: 'projectile-void'
            },
            {
                id: 'warp',
                name: 'Reality Warp',
                description: 'Ignores all defense.',
                mpCost: 60,
                cooldown: 4,
                type: 'SKILL',
                damageMultiplier: 2.0,
                ignoreDefense: 1.0,
                animation: 'warp-void'
            },
            {
                id: 'entropy',
                name: 'Entropy',
                description: 'Drains enemy MP to restore own.',
                mpCost: 10,
                cooldown: 3,
                type: 'SKILL',
                damageMultiplier: 1.0,
                animation: 'drain-void'
            },
            {
                id: 'singularity',
                name: 'Singularity (Ult)',
                description: 'Collapses a black hole on the target.',
                mpCost: 150,
                isUltimate: true,
                type: 'ULTIMATE',
                damageMultiplier: 6.0,
                animation: 'ultimate-void'
            }
        ],
        avatar: '/assets/nyx.png',
        sprite: '/assets/nyx.png'
    },
    {
        id: 'aquila',
        name: 'Aquila',
        title: 'Tide Caller',
        role: ROLES.FIGHTER,
        element: ELEMENTS.WATER,
        difficulty: 'Normal',
        description: 'A balanced fighter who uses water to heal and attack simultaneously.',
        stats: {
            hp: 900,
            maxHp: 900,
            mp: 200,
            maxMp: 200,
            attack: 85,
            defense: 50,
            speed: 60,
            critChance: 0.1
        },
        skills: [
            {
                id: 'splash',
                name: 'Aqua Strike',
                description: 'Standard water attack.',
                mpCost: 0,
                cooldown: 0,
                type: 'ATTACK',
                damageMultiplier: 1.1,
                animation: 'strike-water'
            },
            {
                id: 'heal_wave',
                name: 'Healing Wave',
                description: 'Heals self and deals damage.',
                mpCost: 40,
                cooldown: 3,
                type: 'SKILL',
                damageMultiplier: 1.5,
                animation: 'wave-water'
            },
            {
                id: 'mist',
                name: 'Mist Form',
                description: 'Increases evasion/defense.',
                mpCost: 30,
                cooldown: 4,
                type: 'BUFF',
                target: 'self',
                effect: { type: 'BUFF_DEFENSE', duration: 2, value: 1.5 },
                animation: 'buff-water'
            },
            {
                id: 'tsunami',
                name: 'Tsunami (Ult)',
                description: 'Summons a massive tidal wave.',
                mpCost: 100,
                isUltimate: true,
                type: 'ULTIMATE',
                damageMultiplier: 3.5,
                animation: 'ultimate-water'
            }
        ],
        avatar: '/assets/aquila.png',
        sprite: '/assets/aquila.png'
    },
    {
        id: 'solara',
        name: 'Solara',
        title: 'Radiant Paladin',
        role: ROLES.TANK,
        element: ELEMENTS.FIRE, // Visualized as Light/Holy
        difficulty: 'Easy',
        description: 'A holy warrior who uses the power of light to protect allies and smite evil.',
        stats: {
            hp: 1100,
            maxHp: 1100,
            mp: 250,
            maxMp: 250,
            attack: 75,
            defense: 70,
            speed: 30,
            critChance: 0.1
        },
        skills: [
            {
                id: 'smite',
                name: 'Holy Smite',
                description: 'Strikes with holy energy.',
                mpCost: 0,
                cooldown: 0,
                type: 'ATTACK',
                damageMultiplier: 1.2,
                animation: 'smite-light'
            },
            {
                id: 'blessing',
                name: 'Solar Blessing',
                description: 'Restores HP and increases Defense.',
                mpCost: 40,
                cooldown: 3,
                type: 'SKILL',
                target: 'self',
                damageMultiplier: 0,
                effect: { type: 'HEAL', value: 200 }, // Flat 200 HP Heal
                buff: { type: 'BUFF_DEFENSE', duration: 2, value: 1.5 },
                animation: 'heal-light'
            },
            {
                id: 'blind',
                name: 'Blinding Flash',
                description: 'Reduces enemy accuracy (simulated by evasion buff).',
                mpCost: 25,
                cooldown: 4,
                type: 'BUFF',
                effect: { type: 'BUFF_ATTACK', duration: 2, value: 0.5 }, // Debuff placeholder
                animation: 'flash-light'
            },
            {
                id: 'judgment',
                name: 'Judgment (Ult)',
                description: 'Calls down a massive pillar of light.',
                mpCost: 120,
                isUltimate: true,
                type: 'ULTIMATE',
                damageMultiplier: 4.0,
                animation: 'ultimate-light'
            }
        ],
        avatar: '/assets/solara.png',
        sprite: '/assets/solara.png'
    },
    {
        id: 'volt',
        name: 'Volt',
        title: 'Storm chaser',
        role: ROLES.ASSASSIN,
        element: ELEMENTS.WIND, // Lightning subset of Wind
        difficulty: 'Hard',
        description: 'Uses high-voltage lightning to stun opponents and deal burst damage.',
        stats: {
            hp: 600,
            maxHp: 600,
            mp: 200,
            maxMp: 200,
            attack: 105,
            defense: 25,
            speed: 100, // Very fast
            critChance: 0.3
        },
        skills: [
            {
                id: 'shock',
                name: 'Shock',
                description: 'Quick jolt of electricity.',
                mpCost: 0,
                cooldown: 0,
                type: 'ATTACK',
                damageMultiplier: 1.1,
                animation: 'shock-lightning'
            },
            {
                id: 'paralyze',
                name: 'Paralyzing Bolt',
                description: 'High chance to Stun the enemy.',
                mpCost: 45,
                cooldown: 4,
                type: 'SKILL',
                damageMultiplier: 1.5,
                effect: { type: 'STUN', chance: 0.7, duration: 1 },
                animation: 'bolt-lightning'
            },
            {
                id: 'overload',
                name: 'Overload',
                description: 'Greatly increases Speed but lowers Defense.',
                mpCost: 30,
                cooldown: 3,
                type: 'BUFF',
                target: 'self',
                // Complex trade-off, simplifying to Speed Buff
                effect: { type: 'BUFF_SPEED', duration: 3, value: 2.0 },
                animation: 'buff-lightning'
            },
            {
                id: 'thunder_god',
                name: 'Thunder God (Ult)',
                description: 'Becomes lightning itself, striking multiple times.',
                mpCost: 110,
                isUltimate: true,
                type: 'ULTIMATE',
                damageMultiplier: 5.5,
                animation: 'ultimate-lightning'
            }
        ],
        avatar: '/assets/volt.png',
        sprite: '/assets/volt.png'
    },
    {
        id: 'terra',
        name: 'Terra',
        title: 'Forest Guardian',
        role: ROLES.MAGE,
        element: ELEMENTS.EARTH, // Nature subset
        difficulty: 'Normal',
        description: 'Controls nature to poison enemies and protect herself with vines.',
        stats: {
            hp: 850,
            maxHp: 850,
            mp: 350,
            maxMp: 350,
            attack: 80,
            defense: 40,
            speed: 35,
            critChance: 0.1
        },
        skills: [
            {
                id: 'thorns',
                name: 'Thorn Whip',
                description: 'Strikes with thorny vines.',
                mpCost: 0,
                cooldown: 0,
                type: 'ATTACK',
                damageMultiplier: 1.2,
                animation: 'whip-nature'
            },
            {
                id: 'poison_spore',
                name: 'Toxic Spores',
                description: 'Inflicts strong Poison.',
                mpCost: 35,
                cooldown: 3,
                type: 'SKILL',
                damageMultiplier: 0.5,
                effect: { type: 'POISON', chance: 1.0, duration: 4, value: 40 },
                animation: 'spore-nature'
            },
            {
                id: 'growth',
                name: 'Wild Growth',
                description: 'Regenerates HP over time (simulated as Defense buff for now).',
                mpCost: 40,
                cooldown: 4,
                type: 'BUFF',
                target: 'self',
                effect: { type: 'BUFF_DEFENSE', duration: 3, value: 1.5 },
                animation: 'heal-nature'
            },
            {
                id: 'wrath_nature',
                name: 'Nature\'s Wrath (Ult)',
                description: 'The forest consumes the enemy.',
                mpCost: 130,
                isUltimate: true,
                type: 'ULTIMATE',
                damageMultiplier: 4.8,
                animation: 'ultimate-nature'
            }
        ],
        avatar: '/assets/terra.png',
        sprite: '/assets/terra.png'
    }
];
