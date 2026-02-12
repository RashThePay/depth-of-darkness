import { DamageType } from '../../types/enums.js';
import { DiceRollResult } from '../../types/game.js';
import { ActionResult, DamageEntry } from '../../types/combat.js';
import { Enemy } from '../entities/Enemy.js';
import { Player } from '../entities/Player.js';
import { rollDice, rollSpec } from '../dice.js';
import { calculateDamage } from './DamageCalculator.js';
import { selectTarget, getPlayersInPositions, selectMultipleRandomTargets } from './Targeting.js';
import { createBurnEffect, createSicknessEffect, createDazeEffect, checkDazeThreshold } from './StatusEffects.js';
import { S } from '../../data/strings.js';

/** Execute an enemy's turn and return the result */
export function executeEnemyTurn(enemy: Enemy, players: Player[], allEnemies: Enemy[]): ActionResult {
  const result: ActionResult = {
    descriptionFA: '',
    diceRolls: [],
    damageDealt: [],
    healingDone: [],
    statusesApplied: [],
    movements: [],
    kills: [],
    triggeredReactions: [],
  };

  if (!enemy.isAlive || enemy.lockedTurns > 0) {
    if (enemy.lockedTurns > 0) {
      enemy.lockedTurns--;
      result.descriptionFA = `${enemy.nameFA} قفل شده و نمی‌تواند عمل کند.`;
    }
    return result;
  }

  if (enemy.skipNextTurn) {
    enemy.skipNextTurn = false;
    result.descriptionFA = `${enemy.nameFA} گیج است و نوبتش را از دست داد.`;
    return result;
  }

  const behavior = enemy.behavior;
  enemy.incrementRound();

  // Check periodic behavior (e.g., move every N rounds, heal, summon)
  if (enemy.shouldUsePeriodicBehavior() && behavior.periodicBehavior) {
    return executePeriodicBehavior(enemy, behavior.periodicBehavior, players, allEnemies, result);
  }

  // Resolve conditional behavior overrides
  const effectiveBehavior = resolveConditionalBehavior(enemy, players);

  // Determine targets
  const alivePlayers = players.filter((p) => p.isAlive);
  if (alivePlayers.length === 0) return result;

  // Check for AoE attacks
  if (effectiveBehavior.aoe || effectiveBehavior.aoePositions) {
    return executeAoEAttack(enemy, effectiveBehavior, players, result);
  }

  // Check for multi-target attacks (e.g., fallen angel - 2 random targets)
  if (effectiveBehavior.additionalEffects?.some((e) => e.type === 'heal_ally')) {
    // Special handling for enemies that heal allies
  }

  // Single target attack
  const target = selectTarget(
    effectiveBehavior.targeting,
    alivePlayers,
    effectiveBehavior.targetPosition,
  );
  if (!target) return result;

  // Check taunt override
  const tauntTarget = enemy.tauntTarget !== null
    ? alivePlayers.find((p) => p.userId === enemy.tauntTarget)
    : null;
  const finalTarget = tauntTarget ?? target;

  // Roll attack
  const attack = effectiveBehavior.attack;
  const diceResults: DiceRollResult[] = [];
  for (const diceSpec of attack.dice) {
    const roll = rollSpec(diceSpec);
    diceResults.push(roll);
    result.diceRolls.push(roll);
  }

  const damageCalc = calculateDamage({
    diceResults,
    flatBonus: attack.flatBonus + (enemy.temporaryDamageModifier || 0),
    damageType: attack.damageType,
    attacker: enemy,
    target: finalTarget,
  });

  const actualDamage = finalTarget.applyDamage(damageCalc.finalDamage);

  result.damageDealt.push({
    targetId: finalTarget.entityId,
    targetName: finalTarget.nameFA,
    amount: actualDamage,
    type: attack.damageType,
    rawRoll: damageCalc.rawTotal,
    positionMod: damageCalc.positionModifier,
    resistanceReduction: damageCalc.resistanceReduction,
  });

  // Apply status effects based on damage type
  applyDamageTypeEffects(attack.damageType, actualDamage, finalTarget, result);

  // Additional effects
  if (effectiveBehavior.additionalEffects) {
    for (const effect of effectiveBehavior.additionalEffects) {
      applyAdditionalEffect(effect, enemy, finalTarget, actualDamage, players, allEnemies, result);
    }
  }

  // Self damage
  if (effectiveBehavior.selfDamage) {
    enemy.applyDamage(effectiveBehavior.selfDamage);
  }

  // Heal on hit
  if (effectiveBehavior.healOnHit && effectiveBehavior.healAmount) {
    const healed = enemy.heal(effectiveBehavior.healAmount);
    if (healed > 0) {
      result.healingDone.push({
        targetId: enemy.entityId,
        targetName: enemy.nameFA,
        amount: healed,
      });
    }
  }

  // Check kill
  if (finalTarget.isKnockedOut) {
    result.kills.push(finalTarget.entityId);
  }

  // Build description
  result.descriptionFA = `${enemy.nameFA} به ${finalTarget.nameFA} ${actualDamage} آسیب ${S.DAMAGE_TYPE[attack.damageType]} زد.`;

  // Clear taunt
  enemy.tauntTarget = null;

  return result;
}

function resolveConditionalBehavior(enemy: Enemy, players: Player[]) {
  const base = { ...enemy.behavior };
  const attack = { ...base.attack };

  if (!base.conditionalBehaviors) return { ...base, attack };

  for (const cond of base.conditionalBehaviors) {
    let matches = false;
    switch (cond.condition) {
      case 'hp_below':
        matches = enemy.hp < (cond.threshold ?? 0);
        break;
      case 'hp_above':
        matches = enemy.hp > (cond.threshold ?? 0);
        break;
      case 'took_damage_this_round':
        matches = enemy.tookDamageThisRound || enemy.tookDamageLastRound;
        break;
      case 'is_dazed':
        matches = enemy.hasStatusEffect(DamageType.DAZE);
        break;
      case 'no_enemy_in_pos_1':
        // "enemy" from the enemy's perspective = players in pos 1
        matches = !players.some((p) => p.isAlive && p.position === 1);
        break;
    }

    if (matches && cond.override) {
      if (cond.override.attack) {
        Object.assign(attack, cond.override.attack);
      }
      Object.assign(base, cond.override, { attack });
    }
  }

  return { ...base, attack };
}

function executeAoEAttack(
  enemy: Enemy,
  behavior: ReturnType<typeof resolveConditionalBehavior>,
  players: Player[],
  result: ActionResult,
): ActionResult {
  const positions = behavior.aoePositions ?? [1, 2, 3, 4];
  const targets = getPlayersInPositions(players, positions);

  for (const target of targets) {
    const diceResults: DiceRollResult[] = [];
    for (const diceSpec of behavior.attack.dice) {
      const roll = rollSpec(diceSpec);
      diceResults.push(roll);
      result.diceRolls.push(roll);
    }

    const damageCalc = calculateDamage({
      diceResults,
      flatBonus: behavior.attack.flatBonus,
      damageType: behavior.attack.damageType,
      attacker: enemy,
      target,
    });

    const actualDamage = target.applyDamage(damageCalc.finalDamage);

    result.damageDealt.push({
      targetId: target.entityId,
      targetName: target.nameFA,
      amount: actualDamage,
      type: behavior.attack.damageType,
      rawRoll: damageCalc.rawTotal,
      positionMod: damageCalc.positionModifier,
      resistanceReduction: damageCalc.resistanceReduction,
    });

    applyDamageTypeEffects(behavior.attack.damageType, actualDamage, target, result);

    if (target.isKnockedOut) {
      result.kills.push(target.entityId);
    }
  }

  if (behavior.selfDamage) {
    enemy.applyDamage(behavior.selfDamage);
  }

  result.descriptionFA = `${enemy.nameFA} به ${targets.length} بازیکن حمله کرد.`;
  return result;
}

function executePeriodicBehavior(
  enemy: Enemy,
  periodic: NonNullable<typeof enemy.behavior.periodicBehavior>,
  players: Player[],
  allEnemies: Enemy[],
  result: ActionResult,
): ActionResult {
  switch (periodic.action) {
    case 'heal':
      if (periodic.healAmount) {
        const healed = enemy.heal(periodic.healAmount);
        result.healingDone.push({
          targetId: enemy.entityId,
          targetName: enemy.nameFA,
          amount: healed,
        });
        result.descriptionFA = `${enemy.nameFA} ${healed} جان بهبود یافت.`;
      }
      break;

    case 'move_forward':
      if (enemy.position > 1) {
        const from = enemy.position;
        enemy.position--;
        result.movements.push({
          entityId: enemy.entityId,
          entityName: enemy.nameFA,
          from,
          to: enemy.position,
        });
        result.descriptionFA = `${enemy.nameFA} یک خانه جلو رفت.`;
      }
      break;

    case 'summon':
      // Handled by CombatManager which has access to enemy definitions
      result.descriptionFA = `${enemy.nameFA} دشمنان جدید احضار کرد!`;
      break;

    case 'skip':
      result.descriptionFA = `${enemy.nameFA} این نوبت عمل نکرد.`;
      break;
  }

  return result;
}

function applyDamageTypeEffects(
  damageType: DamageType,
  damageDealt: number,
  target: Player | import('../entities/Combatant.js').Combatant,
  result: ActionResult,
): void {
  switch (damageType) {
    case DamageType.BURN: {
      const burnEffect = createBurnEffect({ count: 1, die: 'd4' }, 1);
      target.addStatusEffect(burnEffect);
      result.statusesApplied.push({ targetId: target.entityId, effect: burnEffect });
      break;
    }
    case DamageType.SICKNESS: {
      const sickEffect = createSicknessEffect(-2, 1);
      target.addStatusEffect(sickEffect);
      result.statusesApplied.push({ targetId: target.entityId, effect: sickEffect });
      break;
    }
    case DamageType.DAZE: {
      if (checkDazeThreshold(damageDealt)) {
        const dazeEffect = createDazeEffect(true);
        target.addStatusEffect(dazeEffect);
        result.statusesApplied.push({ targetId: target.entityId, effect: dazeEffect });
      }
      break;
    }
  }
}

function applyAdditionalEffect(
  effect: NonNullable<typeof Enemy.prototype.behavior.additionalEffects>[number],
  enemy: Enemy,
  target: import('../entities/Combatant.js').Combatant,
  damageDealt: number,
  players: Player[],
  allEnemies: Enemy[],
  result: ActionResult,
): void {
  switch (effect.type) {
    case 'push_back': {
      if (target instanceof Player && target.position < 4) {
        const from = target.position;
        target.position = Math.min(4, target.position + (effect.amount ?? 1));
        result.movements.push({
          entityId: target.entityId,
          entityName: target.nameFA,
          from,
          to: target.position,
        });
      }
      break;
    }
    case 'lock': {
      if (target instanceof Player) {
        target.lockedTurns = effect.duration ?? 1;
      }
      break;
    }
    case 'reduce_damage': {
      if (target instanceof Player) {
        target.temporaryDamageModifier += effect.amount ?? -2;
      }
      break;
    }
    case 'heal_ally': {
      const aliveEnemies = allEnemies.filter((e) => e.isAlive && e.entityId !== enemy.entityId);
      if (aliveEnemies.length > 0) {
        const ally = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
        const healed = ally.heal(effect.amount ?? 4);
        result.healingDone.push({
          targetId: ally.entityId,
          targetName: ally.nameFA,
          amount: healed,
        });
      }
      break;
    }
    case 'buff_allies_damage': {
      for (const ally of allEnemies) {
        if (ally.isAlive && ally.entityId !== enemy.entityId) {
          ally.temporaryDamageModifier += effect.amount ?? 1;
        }
      }
      break;
    }
    case 'buff_allies_resistance': {
      for (const ally of allEnemies) {
        if (ally.isAlive && ally.entityId !== enemy.entityId) {
          ally.temporaryResistanceBonus += effect.amount ?? 1;
        }
      }
      break;
    }
    case 'debuff_target': {
      if (target instanceof Player) {
        target.temporaryDamageModifier += effect.amount ?? -2;
      }
      break;
    }
  }
}
