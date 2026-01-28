import { useState, useCallback, useEffect, useRef } from 'react';
import { calculateDamage, calculateTurnOrder } from '../utils/gameLogic';

export const BATTLE_STATE = {
    START: 'START',
    PLAYER_TURN: 'PLAYER_TURN',
    ENEMY_TURN: 'ENEMY_TURN',
    ANIMATING: 'ANIMATING',
    VICTORY: 'VICTORY',
    DEFEAT: 'DEFEAT'
};

export const useBattle = (playerChar, enemyChar, onBattleEnd, onGameEvent) => {
    const [battleState, setBattleState] = useState(BATTLE_STATE.START);
    const [log, setLog] = useState([]);
    const hasStartedRef = useRef(false);
    const timerRef = useRef(null);
    const playerTurnProcessedRef = useRef(false);
    const enemyTurnProcessedRef = useRef(false);

    const [timer, setTimer] = useState(30); // 30s Turn Timer
    const [player, setPlayer] = useState({ ...playerChar, currentHp: playerChar.stats.maxHp, currentMp: playerChar.stats.maxMp, limit: 0, buffs: {}, cooldowns: {}, isGuarding: false, combo: 0 });
    const [enemy, setEnemy] = useState({ ...enemyChar, currentHp: enemyChar.stats.maxHp, currentMp: enemyChar.stats.maxMp, limit: 0, buffs: {}, cooldowns: {}, isGuarding: false, combo: 0 });

    const addLog = useCallback((message) => {
        setLog(prev => [message, ...prev].slice(0, 5));
    }, []);

    // --- HELPER FUNCTIONS (Moved up to avoid hoisting issues) ---

    // Helper: Apply Status Effects
    const applyEffect = useCallback((target, effect) => {
        if (!effect) return target;

        // Healing (Instant)
        if (effect.type === 'HEAL') {
            const healAmount = effect.value || 50;
            const newHp = Math.min(target.stats.maxHp, target.currentHp + healAmount);
            addLog(`${target.name} recovered ${healAmount} HP!`);
            if (onGameEvent) onGameEvent({ type: 'HEAL', target: target.name === player.name ? 'player' : 'enemy', value: healAmount });
            return { ...target, currentHp: newHp };
        }

        // Roll for application chance
        if (effect.chance && Math.random() > effect.chance) {
            addLog(`Failed to apply ${effect.type}!`);
            return target;
        }

        const newBuffs = { ...target.buffs };
        // Stack or Refresh? For now, refresh duration
        newBuffs[effect.type] = {
            ...effect,
            duration: effect.duration
        };

        addLog(`Applied ${effect.type} to ${target.name}!`);
        return { ...target, buffs: newBuffs };
    }, [addLog, onGameEvent, player.name]);

    // Helper: Process Turn Start (Cooldowns, DoT, Buff Expiry)
    const processTurnStart = useCallback((char, setChar) => {
        // 1. Cooldowns
        const newCooldowns = { ...char.cooldowns };
        Object.keys(newCooldowns).forEach(key => {
            if (newCooldowns[key] > 0) newCooldowns[key]--;
        });

        // 2. Status Effects (DoT & Duration)
        let newBuffs = { ...char.buffs };
        let hpLoss = 0;
        let isStunned = false;

        Object.keys(newBuffs).forEach(key => {
            const buff = newBuffs[key];

            // DoT Effects
            if (key === 'BURN' || key === 'POISON') {
                hpLoss += buff.value || 0;
                addLog(`${char.name} took ${buff.value} damage from ${key}!`);
            }
            if (key === 'STUN') {
                isStunned = true;
                addLog(`${char.name} is STUNNED and cannot move!`);
            }

            // Decrement Duration
            buff.duration--;
            if (buff.duration <= 0) {
                delete newBuffs[key];
                addLog(`${char.name}'s ${key} wore off.`);
            }
        });

        // Apply Changes
        const newHp = Math.max(0, char.currentHp - hpLoss);

        setChar(prev => ({
            ...prev,
            currentHp: newHp,
            cooldowns: newCooldowns,
            buffs: newBuffs,
            isGuarding: false // Reset Guard at start of turn
        }));

        return { isStunned, isDead: newHp <= 0 };
    }, [addLog]);

    // -----------------------------------------------------------

    // Define executeAction first to avoid hoisting issues
    const executeAction = useCallback((attacker, defender, skill, isPlayer) => {
        // 1. Check Cost & Cooldowns
        if (skill.type === 'ULTIMATE') {
            if (attacker.limit < 100) {
                addLog("Limit Gauge not full!");
                return;
            }
        } else if (attacker.currentMp < skill.mpCost) {
            addLog("Not enough MP!");
            return;
        }

        if (attacker.cooldowns[skill.id] > 0) {
            addLog("Skill is on cooldown!");
            return;
        }

        // 2. Pay Costs
        let newMp = attacker.currentMp;
        let newLimit = attacker.limit;

        if (skill.type === 'ULTIMATE') {
            newLimit = 0; // Consume Limit
        } else {
            newMp = attacker.currentMp - skill.mpCost;
        }

        const newCooldowns = { ...attacker.cooldowns, [skill.id]: skill.cooldown };

        // 3. Process Action
        let result = { damage: 0, isCrit: false, elementMod: 1 };
        let newDefenderHp = defender.currentHp;
        let newAttackerCombo = attacker.combo;
        let counterDamage = 0;
        let defenderLimitGain = 0;

        // Defend Action
        if (skill.type === 'DEFEND') {
            const mpRestore = Math.floor(attacker.stats.maxMp * 0.15);
            const restoredMp = Math.min(attacker.stats.maxMp, newMp + mpRestore);

            addLog(`${attacker.name} is guarding and recovered ${mpRestore} MP!`);

            const updateAttacker = {
                ...attacker,
                currentMp: restoredMp,
                limit: Math.min(100, newLimit + 5), // Small limit gain on defend
                cooldowns: newCooldowns,
                isGuarding: true,
                combo: 0
            };
            if (isPlayer) { setPlayer(updateAttacker); } else { setEnemy(updateAttacker); }

            // Next Turn
            setBattleState(() => isPlayer ? BATTLE_STATE.ENEMY_TURN : BATTLE_STATE.PLAYER_TURN);
            return;
        }

        // Initialize buff variables
        let updatedAttackerBuffs = attacker.buffs;
        let updatedDefenderBuffs = defender.buffs;

        // Attack/Skill/Ultimate/Buff
        if (skill.type === 'ATTACK' || skill.type === 'SKILL' || skill.type === 'ULTIMATE' || skill.type === 'BUFF') {

            // Determine Target: explicitly 'self', or default based on type
            let effectTarget = 'enemy';
            if (skill.target === 'self') effectTarget = 'self';
            else if (skill.type === 'BUFF') effectTarget = 'self';


            if (skill.type !== 'BUFF') {
                // Calculate Damage using current state
                result = calculateDamage(attacker, defender, skill, attacker.combo);
                newDefenderHp = Math.max(0, defender.currentHp - result.damage);
                newAttackerCombo += 1;

                if (skill.type !== 'ULTIMATE') newLimit = Math.min(100, newLimit + 10);
                if (result.damage > 0) defenderLimitGain = 20;

                addLog(`${attacker.name} used ${skill.name} for ${result.damage} damage!${result.isCrit ? ' CRITICAL!' : ''} (Combo: ${newAttackerCombo})`);

                if (onGameEvent) {
                    onGameEvent({
                        type: 'DAMAGE',
                        target: isPlayer ? 'enemy' : 'player',
                        value: result.damage,
                        isCrit: result.isCrit,
                        elementMod: result.elementMod
                    });
                }
            } else {
                addLog(`${attacker.name} used ${skill.name}!`);
            }

            // Apply Effects
            // 1. Main Effect

            if (skill.effect) {
                if (effectTarget === 'enemy') {
                    const tempTarget = { ...defender, buffs: updatedDefenderBuffs, currentHp: newDefenderHp, name: defender.name, stats: defender.stats };
                    const res = applyEffect(tempTarget, skill.effect);
                    updatedDefenderBuffs = res.buffs || updatedDefenderBuffs;
                    if (res.currentHp !== undefined) newDefenderHp = res.currentHp;
                } else {
                    // Self
                    const tempTarget = { ...attacker, buffs: updatedAttackerBuffs, currentHp: attacker.currentHp, name: attacker.name, stats: attacker.stats };
                    const res = applyEffect(tempTarget, skill.effect);
                    updatedAttackerBuffs = res.buffs || updatedAttackerBuffs;
                    if (res.currentHp !== undefined) attacker = { ...attacker, currentHp: res.currentHp }; // Update local ref for next steps
                }
            }

            if (skill.buff) {
                // Always self for now based on Solara
                const tempTarget = { ...attacker, buffs: updatedAttackerBuffs, currentHp: attacker.currentHp, name: attacker.name, stats: attacker.stats };
                const res = applyEffect(tempTarget, skill.buff);
                updatedAttackerBuffs = res.buffs || updatedAttackerBuffs;
                if (res.currentHp !== undefined) attacker = { ...attacker, currentHp: res.currentHp };
            }

            // Counter-Attack Logic
            if (defender.isGuarding && result.damage > 0) {
                if (Math.random() < 0.3) {
                    counterDamage = Math.floor(attacker.stats.attack * 0.5);
                    addLog(`${defender.name} Counter-Attacked for ${counterDamage}!`);
                }
            }
        }

        // 4. Update State
        const updateAttacker = {
            ...attacker,
            currentHp: Math.max(0, attacker.currentHp - counterDamage),
            currentMp: newMp,
            limit: newLimit,
            cooldowns: newCooldowns,
            isGuarding: false,
            combo: newAttackerCombo,
            buffs: updatedAttackerBuffs
        };

        const updateDefender = {
            ...defender,
            currentHp: newDefenderHp,
            limit: Math.min(100, defender.limit + defenderLimitGain),
            isGuarding: defender.isGuarding,
            buffs: updatedDefenderBuffs
        };

        if (isPlayer) {
            setPlayer(updateAttacker);
            setEnemy(updateDefender);
        } else {
            setEnemy(updateAttacker);
            setPlayer(updateDefender);
        }

        // 5. Check Win/Loss
        if (newDefenderHp <= 0) {
            const victory = isPlayer;
            setBattleState(victory ? BATTLE_STATE.VICTORY : BATTLE_STATE.DEFEAT);
            if (onBattleEnd) onBattleEnd({ winner: victory ? 'player' : 'bot' });
            return;
        }

        if (updateAttacker.currentHp <= 0) {
            // Attacker died from counter
            const victory = !isPlayer;
            setBattleState(victory ? BATTLE_STATE.VICTORY : BATTLE_STATE.DEFEAT);
            if (onBattleEnd) onBattleEnd({ winner: victory ? 'player' : 'bot' });
            return;
        }

        // 6. Next Turn
        setBattleState(() => {
            return isPlayer ? BATTLE_STATE.ENEMY_TURN : BATTLE_STATE.PLAYER_TURN;
        });

    }, [addLog, onBattleEnd, applyEffect, onGameEvent]);

    // Player Turn Logic (Timer & Turn Start)
    // Player Turn Logic (Split)
    // 1. Process Turn Start (Synchronous-ish)
    useEffect(() => {
        if (battleState === BATTLE_STATE.PLAYER_TURN && !playerTurnProcessedRef.current) {
            playerTurnProcessedRef.current = true;
            const { isStunned, isDead } = processTurnStart(player, setPlayer);

            if (isDead) {
                setBattleState(BATTLE_STATE.DEFEAT);
                if (onBattleEnd) onBattleEnd({ winner: 'bot' });
            } else if (isStunned) {
                setTimeout(() => {
                    setBattleState(BATTLE_STATE.ENEMY_TURN);
                    playerTurnProcessedRef.current = false;
                }, 1000);
            } else {
                // reset timer only when turn actually starts
                setTimer(30);
            }
        } else if (battleState !== BATTLE_STATE.PLAYER_TURN) {
            playerTurnProcessedRef.current = false;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [battleState, processTurnStart, onBattleEnd]); // Exclude player to avoid loops

    // 2. Timer Logic
    useEffect(() => {
        if (battleState === BATTLE_STATE.PLAYER_TURN && playerTurnProcessedRef.current) {
            if (timerRef.current) clearInterval(timerRef.current);

            timerRef.current = setInterval(() => {
                setTimer(prev => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current);
                        addLog("Time limit reached! Skipping turn.");
                        setBattleState(BATTLE_STATE.ENEMY_TURN);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
            if (battleState !== BATTLE_STATE.PLAYER_TURN) setTimer(0);
        }
        return () => clearInterval(timerRef.current);
    }, [battleState, addLog]);

    // Initialize Battle
    useEffect(() => {
        if (hasStartedRef.current) return;
        hasStartedRef.current = true;

        const order = calculateTurnOrder(playerChar, enemyChar);
        setBattleState(order[0] === 'player' ? BATTLE_STATE.PLAYER_TURN : BATTLE_STATE.ENEMY_TURN);
        addLog(`Battle Start! ${order[0] === 'player' ? 'Player' : 'Enemy'} goes first.`);
    }, [playerChar, enemyChar, addLog]);

    const fleeBattle = useCallback(() => {
        addLog("You fled the battle!");
        if (onBattleEnd) onBattleEnd({ winner: 'bot', fled: true });
        setBattleState(BATTLE_STATE.DEFEAT);
    }, [addLog, onBattleEnd]);

    // Enemy Turn Processing (Split to avoid infinite loops)


    // 1. Process Turn Start Logic (Synchronous-ish)
    useEffect(() => {
        if (battleState === BATTLE_STATE.ENEMY_TURN && !enemyTurnProcessedRef.current) {
            enemyTurnProcessedRef.current = true;
            const { isStunned, isDead } = processTurnStart(enemy, setEnemy);

            if (isDead) {
                setBattleState(BATTLE_STATE.VICTORY);
                if (onBattleEnd) onBattleEnd({ winner: 'player' });
            } else if (isStunned) {
                setTimeout(() => {
                    setBattleState(BATTLE_STATE.PLAYER_TURN);
                    enemyTurnProcessedRef.current = false; // Reset for next time
                }, 1000);
            }
        } else if (battleState !== BATTLE_STATE.ENEMY_TURN) {
            enemyTurnProcessedRef.current = false;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [battleState, processTurnStart, onBattleEnd]); // Intentionally exclude 'enemy' to avoid loops during update

    // 2. AI Action Logic (Delayed)
    useEffect(() => {
        if (battleState === BATTLE_STATE.ENEMY_TURN && enemyTurnProcessedRef.current) {

            // Check if Stunned or Dead handled in previous effect
            if (enemy.currentHp <= 0) return;
            // We can't easily check 'isStunned' result from previous effect here without state.
            // But if suspended, battleState would change?
            // Let's assume if we are still in ENEMY_TURN after 500ms, we are good to go?
            // Or better: check buffs for STUN.
            if (enemy.buffs['STUN']) return;

            const timer = setTimeout(() => {
                // AI Logic: Filter valid skills
                const availableSkills = enemy.skills.filter(s =>
                    enemy.currentMp >= s.mpCost &&
                    (!enemy.cooldowns[s.id] || enemy.cooldowns[s.id] <= 0) &&
                    s.type !== 'PASSIVE'
                );

                // Smart-ish AI
                let skill = null;

                // 1. Heal if HP < 50%
                if (enemy.currentHp < enemy.stats.maxHp * 0.5) {
                    const healSkill = availableSkills.find(s => s.effect?.type === 'HEAL');
                    if (healSkill) skill = healSkill;
                }

                // 2. Prioritize Ultimate
                if (!skill) {
                    const ultimate = availableSkills.find(s => s.type === 'ULTIMATE');
                    if (ultimate && enemy.limit >= 100) {
                        skill = ultimate;
                    }
                }

                // 3. Buff/Debuff logic (Don't overwite existing buffs)
                if (!skill) {
                    const buffSkill = availableSkills.find(s => s.type === 'BUFF');
                    if (buffSkill) {
                        // Check if we already have the buff
                        const buffType = buffSkill.effect?.type;
                        if (!enemy.buffs[buffType]) {
                            skill = buffSkill;
                        }
                    }
                }

                // 4. Random Attack/Skill if no other priority
                if (!skill) {
                    const offensiveSkills = availableSkills.filter(s => s.type === 'ATTACK' || s.type === 'SKILL');
                    if (offensiveSkills.length > 0) {
                        skill = offensiveSkills[Math.floor(Math.random() * offensiveSkills.length)];
                    }
                }

                if (!skill) skill = enemy.skills[0]; // Fallback to basic attack

                executeAction(enemy, player, skill, false);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [battleState, executeAction, enemy, player]);

    const playerAction = (skill) => {
        if (battleState !== BATTLE_STATE.PLAYER_TURN) return;
        executeAction(player, enemy, skill, true);
    };

    return {
        battleState,
        player,
        enemy,
        timer,
        currentTurn: battleState === BATTLE_STATE.PLAYER_TURN ? 'player' : 'enemy',
        playerAction,
        fleeBattle,
        log
    };
};
