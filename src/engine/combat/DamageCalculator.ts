import { DamageType } from '../../types/enums.js';
import { DiceRollResult } from '../../types/game.js';
import { Combatant } from '../entities/Combatant.js';
import { Player } from '../entities/Player.js';

export interface DamageCalcParams {
  diceResults: DiceRollResult[];
  flatBonus: number;
  damageType: DamageType;
  attacker: Combatant;
  target: Combatant;
}

export interface DamageCalcResult {
  rawTotal: number;
  positionModifier: number;
  resistanceReduction: number;
  defenseReduction: number;
  extraModifiers: number;
  finalDamage: number;
}

export function calculateDamage(params: DamageCalcParams): DamageCalcResult {
  const { diceResults, flatBonus, damageType, attacker, target } = params;

  // Sum all dice
  const diceTotal = diceResults.reduce((sum, r) => sum + r.total, 0);
  const rawTotal = diceTotal + flatBonus;

  // Position modifier for attacker (players only)
  let positionModifier = 0;
  if (attacker instanceof Player) {
    positionModifier = getAttackerPositionModifier(attacker.position);
  }

  // Extra damage from buffs
  let extraModifiers = attacker.temporaryDamageModifier;
  if (attacker instanceof Player) {
    extraModifiers += attacker.extraDamageNext;
  }

  // Equipment modifiers for players
  if (attacker instanceof Player) {
    extraModifiers += getEquipmentAttackBonus(attacker, damageType);
  }

  // Total before defense
  const totalBeforeDefense = rawTotal + positionModifier + extraModifiers;

  // Target resistance
  const resistanceReduction = target.getResistance(damageType);

  // Defense stance reduction
  let defenseReduction = 0;
  if (target.defending) {
    defenseReduction = 4;
  }
  defenseReduction += target.damageReductionUntilNextTurn;

  // Final damage (minimum 0)
  const finalDamage = Math.max(0, totalBeforeDefense - resistanceReduction - defenseReduction);

  return {
    rawTotal,
    positionModifier,
    resistanceReduction,
    defenseReduction,
    extraModifiers,
    finalDamage,
  };
}

function getAttackerPositionModifier(position: number): number {
  switch (position) {
    case 1:
      return 2;
    case 4:
      return -2;
    default:
      return 0;
  }
}

function getEquipmentAttackBonus(player: Player, damageType: DamageType): number {
  let bonus = 0;

  if (player.hasEquipment('rusted_hammer') && damageType === DamageType.WOUND && player.position === 1) {
    bonus += 2;
  }
  if (player.hasEquipment('smoky_torch') && damageType === DamageType.BURN) {
    bonus += 2;
  }
  if (player.hasEquipment('longbow') && (player.position === 3 || player.position === 4)) {
    bonus += 3;
  }
  if (player.hasEquipment('curse_ring')) {
    bonus += 3;
  }

  return bonus;
}

/** Check if a player can attack from their current position (longbow restriction) */
export function canAttackFromPosition(player: Player): boolean {
  if (player.hasEquipment('longbow') && player.position === 1) {
    return false;
  }
  return true;
}
