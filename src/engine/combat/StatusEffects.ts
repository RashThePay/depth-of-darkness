import { DamageType } from '../../types/enums.js';
import { StatusEffect, DiceRollResult } from '../../types/game.js';
import { Combatant } from '../entities/Combatant.js';
import { rollSpec } from '../dice.js';

export interface StatusTickResult {
  entityId: string;
  entityName: string;
  type: DamageType;
  damage: number;
  diceRoll?: DiceRollResult;
  effectExpired: boolean;
  skipTurn: boolean;
}

/** Process status effects at the start of a combatant's turn */
export function tickStatusEffects(combatant: Combatant): StatusTickResult[] {
  const results: StatusTickResult[] = [];

  for (const effect of [...combatant.statusEffects]) {
    const result: StatusTickResult = {
      entityId: combatant.entityId,
      entityName: combatant.nameFA,
      type: effect.type,
      damage: 0,
      effectExpired: false,
      skipTurn: false,
    };

    // Apply tick damage (burn, poison)
    if (effect.tickDamage) {
      const roll = rollSpec(effect.tickDamage);
      const resistance = combatant.getResistance(effect.type);
      const damage = Math.max(0, roll.total - resistance);
      combatant.applyDamage(damage);
      result.damage = damage;
      result.diceRoll = roll;
    }

    // Check skip turn (daze)
    if (effect.skipNextTurn) {
      result.skipTurn = true;
      combatant.skipNextTurn = true;
    }

    // Decrement remaining turns
    effect.remainingTurns--;
    if (effect.remainingTurns <= 0) {
      combatant.removeStatusEffect(effect.type);
      result.effectExpired = true;
    }

    results.push(result);
  }

  return results;
}

/** Create a burn status effect */
export function createBurnEffect(tickDice: { count: number; die: 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' }, turns: number = 1): StatusEffect {
  return {
    type: DamageType.BURN,
    remainingTurns: turns,
    tickDamage: tickDice,
  };
}

/** Create a sickness status effect (reduces target's attack damage) */
export function createSicknessEffect(attackModifier: number = -2, turns: number = 1): StatusEffect {
  return {
    type: DamageType.SICKNESS,
    remainingTurns: turns,
    attackModifier,
  };
}

/** Create a daze status effect */
export function createDazeEffect(skipTurn: boolean = false): StatusEffect {
  return {
    type: DamageType.DAZE,
    remainingTurns: 1,
    skipNextTurn: skipTurn,
  };
}

/** Check if daze threshold is met (3 or more daze damage) */
export function checkDazeThreshold(damageDealt: number): boolean {
  return damageDealt >= 3;
}
