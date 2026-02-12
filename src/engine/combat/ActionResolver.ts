import { ActionType, DamageType } from '../../types/enums.js';
import { DiceRollResult } from '../../types/game.js';
import { PlayerAction, ActionResult } from '../../types/combat.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { rollDice, rollSpec } from '../dice.js';
import { calculateDamage, canAttackFromPosition } from './DamageCalculator.js';
import { createBurnEffect, createSicknessEffect, createDazeEffect, checkDazeThreshold } from './StatusEffects.js';
import { S } from '../../data/strings.js';

/** Resolve a player's action and return the result */
export function resolvePlayerAction(
  action: PlayerAction,
  player: Player,
  enemies: Enemy[],
  players: Player[],
): ActionResult {
  switch (action.type) {
    case ActionType.ATTACK:
      return resolveAttack(action, player, enemies);
    case ActionType.DEFEND:
      return resolveDefend(player);
    case ActionType.REPOSITION:
      return resolveReposition(action, player, enemies, players);
    default:
      return emptyResult(`اقدام نامعتبر.`);
  }
}

function resolveAttack(
  action: PlayerAction,
  player: Player,
  enemies: Enemy[],
): ActionResult {
  const result = emptyResult('');

  if (!canAttackFromPosition(player)) {
    result.descriptionFA = `${player.nameFA} نمی‌تواند از این خانه حمله کند.`;
    return result;
  }

  const target = enemies.find((e) => e.entityId === action.targetId);
  if (!target || !target.isAlive) {
    result.descriptionFA = 'هدف نامعتبر.';
    return result;
  }

  const damageType = action.damageType ?? DamageType.WOUND;

  // Get attack dice based on damage type
  const attackDice = getAttackDice(damageType, player);
  const diceResult = rollDice(attackDice.count, attackDice.die);
  result.diceRolls.push(diceResult);

  // Equipment bonus dice
  const bonusDice = getEquipmentBonusDice(player, damageType);
  if (bonusDice) {
    const bonusRoll = rollSpec(bonusDice);
    result.diceRolls.push(bonusRoll);
    // Add to total
    diceResult.total += bonusRoll.total;
    diceResult.rolls.push(...bonusRoll.rolls);
  }

  const damageCalc = calculateDamage({
    diceResults: [diceResult],
    flatBonus: 0,
    damageType,
    attacker: player,
    target,
  });

  const actualDamage = target.applyDamage(damageCalc.finalDamage);

  result.damageDealt.push({
    targetId: target.entityId,
    targetName: target.nameFA,
    amount: actualDamage,
    type: damageType,
    rawRoll: damageCalc.rawTotal,
    positionMod: damageCalc.positionModifier,
    resistanceReduction: damageCalc.resistanceReduction,
  });

  // Apply status effects
  applyDamageTypeStatus(damageType, actualDamage, target, result);

  // Clear extra damage
  player.extraDamageNext = 0;

  // Check kill
  if (target.isKnockedOut) {
    result.kills.push(target.entityId);
    // Vampire blade healing
    if (player.hasEquipment('vampire_blade')) {
      const healed = player.heal(4);
      result.healingDone.push({ targetId: player.entityId, targetName: player.nameFA, amount: healed });
    }
    // Theft ring coins
    if (player.hasEquipment('theft_ring')) {
      const coinRoll = rollDice(1, 'd6');
      player.coins += coinRoll.total;
      result.diceRolls.push(coinRoll);
    }
  }

  result.descriptionFA = `${player.nameFA} به ${target.nameFA} ${actualDamage} آسیب ${S.DAMAGE_TYPE[damageType]} زد.`;

  return result;
}

function resolveDefend(player: Player): ActionResult {
  const result = emptyResult('');
  player.defending = true;
  player.damageReductionUntilNextTurn = 4;
  result.descriptionFA = `${player.nameFA} حالت دفاعی گرفت. (-۴ آسیب تا نوبت بعد)`;
  return result;
}

function resolveReposition(
  action: PlayerAction,
  player: Player,
  enemies: Enemy[],
  players: Player[],
): ActionResult {
  const result = emptyResult('');

  // Move 2 positions
  const targetPos = action.subChoices?.['targetPosition'];
  if (targetPos !== undefined) {
    const newPos = parseInt(String(targetPos));
    if (newPos >= 1 && newPos <= 4) {
      const from = player.position;
      // Check if another player is at the target position
      const occupant = players.find((p) => p.isAlive && p.entityId !== player.entityId && p.position === newPos);
      if (occupant) {
        // Push occupant one position away
        const pushDir = newPos > from ? 1 : -1;
        const newOccupantPos = Math.max(1, Math.min(4, occupant.position + pushDir));
        result.movements.push({
          entityId: occupant.entityId,
          entityName: occupant.nameFA,
          from: occupant.position,
          to: newOccupantPos,
        });
        occupant.position = newOccupantPos;
      }
      player.position = newPos;
      result.movements.push({
        entityId: player.entityId,
        entityName: player.nameFA,
        from,
        to: newPos,
      });
    }
  }

  // Weak attack (damage -3)
  if (action.targetId) {
    const target = enemies.find((e) => e.entityId === action.targetId);
    if (target && target.isAlive) {
      const damageType = action.damageType ?? DamageType.WOUND;
      const attackDice = getAttackDice(damageType, player);
      const diceResult = rollDice(attackDice.count, attackDice.die);
      result.diceRolls.push(diceResult);

      const damageCalc = calculateDamage({
        diceResults: [diceResult],
        flatBonus: -3, // Reposition penalty
        damageType,
        attacker: player,
        target,
      });

      const actualDamage = target.applyDamage(damageCalc.finalDamage);
      result.damageDealt.push({
        targetId: target.entityId,
        targetName: target.nameFA,
        amount: actualDamage,
        type: damageType,
        rawRoll: damageCalc.rawTotal,
        positionMod: damageCalc.positionModifier,
        resistanceReduction: damageCalc.resistanceReduction,
      });

      applyDamageTypeStatus(damageType, actualDamage, target, result);

      if (target.isKnockedOut) result.kills.push(target.entityId);

      result.descriptionFA = `${player.nameFA} تغییر موضع داد و ${actualDamage} آسیب زد.`;
    }
  } else {
    result.descriptionFA = `${player.nameFA} تغییر موضع داد.`;
  }

  return result;
}

/** Get the attack dice for a damage type */
function getAttackDice(
  damageType: DamageType,
  player: Player,
): { count: number; die: 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' } {
  switch (damageType) {
    case DamageType.WOUND:
      return { count: 1, die: 'd10' };
    case DamageType.BURN:
      return { count: 1, die: 'd6' };
    case DamageType.SICKNESS:
      return { count: 1, die: 'd6' };
    case DamageType.DAZE:
      // Check stunning club
      if (player.hasEquipment('stunning_club')) {
        return { count: 1, die: 'd6' };
      }
      return { count: 1, die: 'd4' };
    default:
      return { count: 1, die: 'd6' };
  }
}

function getEquipmentBonusDice(player: Player, damageType: DamageType) {
  if (player.hasEquipment('poison_dagger') && damageType === DamageType.SICKNESS) {
    return { count: 1, die: 'd4' as const };
  }
  return null;
}

function applyDamageTypeStatus(
  damageType: DamageType,
  damageDealt: number,
  target: Enemy | import('../entities/Combatant.js').Combatant,
  result: ActionResult,
): void {
  switch (damageType) {
    case DamageType.BURN: {
      const effect = createBurnEffect({ count: 1, die: 'd4' }, 1);
      target.addStatusEffect(effect);
      result.statusesApplied.push({ targetId: target.entityId, effect });
      break;
    }
    case DamageType.SICKNESS: {
      const effect = createSicknessEffect(-2, 1);
      target.addStatusEffect(effect);
      result.statusesApplied.push({ targetId: target.entityId, effect });
      break;
    }
    case DamageType.DAZE: {
      if (checkDazeThreshold(damageDealt)) {
        const effect = createDazeEffect(true);
        target.addStatusEffect(effect);
        result.statusesApplied.push({ targetId: target.entityId, effect });
      }
      break;
    }
  }
}

function emptyResult(description: string): ActionResult {
  return {
    descriptionFA: description,
    diceRolls: [],
    damageDealt: [],
    healingDone: [],
    statusesApplied: [],
    movements: [],
    kills: [],
    triggeredReactions: [],
  };
}

/** Apply free movement for a player */
export function applyFreeMovement(
  player: Player,
  direction: number, // -1 or +1
  players: Player[],
): { from: number; to: number } | null {
  if (player.freeMovementUsed || player.cannotMoveThisTurn) return null;

  const newPos = player.position + direction;
  if (newPos < 1 || newPos > 4) return null;

  // Handle collision
  const occupant = players.find(
    (p) => p.isAlive && p.entityId !== player.entityId && p.position === newPos,
  );
  if (occupant) {
    const pushPos = Math.max(1, Math.min(4, occupant.position + direction));
    occupant.position = pushPos;
  }

  const from = player.position;
  player.position = newPos;
  player.freeMovementUsed = true;

  return { from, to: newPos };
}
