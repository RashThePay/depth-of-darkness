import { DieType } from '../types/enums.js';
import { DiceSpec, DiceRollResult } from '../types/game.js';

export type RngFunction = () => number;

const DIE_SIDES: Record<DieType, number> = {
  d4: 4,
  d6: 6,
  d8: 8,
  d10: 10,
  d12: 12,
  d20: 20,
};

let globalRng: RngFunction = Math.random;

export function setGlobalRng(rng: RngFunction): void {
  globalRng = rng;
}

export function rollDie(die: DieType, rng: RngFunction = globalRng): number {
  const sides = DIE_SIDES[die];
  return Math.floor(rng() * sides) + 1;
}

export function rollDice(
  count: number,
  die: DieType,
  rng: RngFunction = globalRng,
): DiceRollResult {
  const spec: DiceSpec = { count, die };
  const rolls: number[] = [];
  for (let i = 0; i < count; i++) {
    rolls.push(rollDie(die, rng));
  }
  return {
    spec,
    rolls,
    total: rolls.reduce((sum, r) => sum + r, 0),
  };
}

export function rollSpec(
  spec: DiceSpec,
  rng: RngFunction = globalRng,
): DiceRollResult {
  return rollDice(spec.count, spec.die, rng);
}

/** Get the danger die type based on stage number */
export function getDangerDie(stage: number): DieType {
  if (stage <= 4) return 'd4';
  if (stage <= 10) return 'd6';
  if (stage <= 18) return 'd8';
  if (stage <= 28) return 'd10';
  return 'd12';
}

/** Get the trap damage die based on trap count */
export function getTrapDamageDie(trapCount: number): DieType {
  if (trapCount <= 1) return 'd4';
  if (trapCount === 2) return 'd6';
  if (trapCount === 3) return 'd8';
  if (trapCount === 4) return 'd10';
  return 'd12';
}
