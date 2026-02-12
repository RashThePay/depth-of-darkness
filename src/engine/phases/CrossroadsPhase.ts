import { DamageType } from '../../types/enums.js';
import { LocationDefinition, EnemyDefinition, DiceRollResult } from '../../types/game.js';
import { Player } from '../entities/Player.js';
import { rollDie, rollDice, getDangerDie, getTrapDamageDie } from '../dice.js';
import { getLocationByDiceValue } from '../../data/locations.js';

// ── Location Roll ──

export interface LocationRollResult {
  die1: number;
  die2: number;
  isTrapped: boolean;
  availableLocations: LocationDefinition[];
}

export function rollForLocation(): LocationRollResult {
  const die1 = rollDie('d10');
  const die2 = rollDie('d10');
  const isTrapped = die1 === 1 || die2 === 1;

  const locations: LocationDefinition[] = [];
  if (!isTrapped) {
    const loc1 = getLocationByDiceValue(die1);
    const loc2 = getLocationByDiceValue(die2);
    if (loc1) locations.push(loc1);
    if (loc2 && loc2.id !== loc1?.id) locations.push(loc2);
  }

  return { die1, die2, isTrapped, availableLocations: locations };
}

// ── Trap ──

export interface TrapResult {
  playerId: number;
  playerName: string;
  roll: number;
  agility: number;
  total: number;
  escaped: boolean;
  damage: number;
  damageType: DamageType | null;
  diceRoll?: DiceRollResult;
}

export function resolveTrap(
  players: Player[],
  trapDamageType: DamageType,
  trapCount: number,
): TrapResult[] {
  const results: TrapResult[] = [];
  const trapDie = getTrapDamageDie(trapCount);

  for (const player of players) {
    const roll = rollDie('d20');
    const total = roll + player.agility;
    const escaped = total >= 15;

    let damage = 0;
    let diceRoll: DiceRollResult | undefined;

    if (!escaped) {
      diceRoll = rollDice(1, trapDie);
      const rawDamage = diceRoll.total;
      const resistance = player.getResistance(trapDamageType);
      damage = Math.max(0, rawDamage - resistance);
      player.applyDamage(damage);
    }

    results.push({
      playerId: player.userId,
      playerName: player.nameFA,
      roll,
      agility: player.agility,
      total,
      escaped,
      damage,
      damageType: escaped ? null : trapDamageType,
      diceRoll,
    });
  }

  return results;
}

// ── Enemy Selection ──

export function calculateDangerRating(stage: number, playerCount: number): {
  baseDanger: number;
  dangerDice: DiceRollResult[];
  totalDanger: number;
} {
  const dangerDie = getDangerDie(stage);
  const dangerDice: DiceRollResult[] = [];
  let dangerSum = 0;

  for (let i = 0; i < playerCount; i++) {
    const roll = rollDice(1, dangerDie);
    dangerDice.push(roll);
    dangerSum += roll.total;
  }

  const baseDanger = 10 + stage * 2;
  const totalDanger = baseDanger + dangerSum;

  return { baseDanger, dangerDice, totalDanger };
}

/**
 * Select enemies whose total danger rating meets or exceeds the target.
 * Picks up to 4 enemies, trying to match the danger rating as closely as possible.
 */
export function selectEnemies(
  available: EnemyDefinition[],
  targetDanger: number,
): EnemyDefinition[] {
  // Sort by danger rating descending for greedy selection
  const sorted = [...available].sort((a, b) => b.dangerRating - a.dangerRating);
  const selected: EnemyDefinition[] = [];
  let currentDanger = 0;

  for (const enemy of sorted) {
    if (selected.length >= 4) break;
    if (currentDanger >= targetDanger) break;
    selected.push(enemy);
    currentDanger += enemy.dangerRating;
  }

  // If we haven't reached target danger, try adding more
  if (currentDanger < targetDanger && selected.length < 4) {
    for (const enemy of sorted) {
      if (selected.length >= 4) break;
      if (currentDanger >= targetDanger) break;
      if (!selected.includes(enemy)) {
        selected.push(enemy);
        currentDanger += enemy.dangerRating;
      }
    }
  }

  // Ensure at least one enemy
  if (selected.length === 0 && sorted.length > 0) {
    selected.push(sorted[0]);
  }

  return selected;
}
