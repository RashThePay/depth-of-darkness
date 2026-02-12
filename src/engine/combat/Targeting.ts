import { TargetingStrategy } from '../../types/enums.js';
import { Combatant } from '../entities/Combatant.js';
import { Player } from '../entities/Player.js';
import { rollDie } from '../dice.js';

/** Select a target from available players based on enemy targeting strategy */
export function selectTarget(
  strategy: TargetingStrategy,
  players: Player[],
  targetPosition?: number,
): Player | null {
  const alive = players.filter((p) => p.isAlive);
  if (alive.length === 0) return null;

  switch (strategy) {
    case TargetingStrategy.NEAREST:
      return selectNearest(alive);

    case TargetingStrategy.RANDOM:
      return selectRandom(alive);

    case TargetingStrategy.LOWEST_HP:
      return selectLowestHP(alive);

    case TargetingStrategy.HIGHEST_HP:
      return selectHighestHP(alive);

    case TargetingStrategy.POSITION:
      return selectByPosition(alive, targetPosition ?? 4);

    default:
      return selectNearest(alive);
  }
}

/** Select the player in the lowest position number (closest to front) */
function selectNearest(players: Player[]): Player {
  const sorted = [...players].sort((a, b) => a.position - b.position);
  // If multiple players in the same nearest position, pick randomly
  const nearest = sorted[0].position;
  const nearestPlayers = sorted.filter((p) => p.position === nearest);
  if (nearestPlayers.length === 1) return nearestPlayers[0];
  return nearestPlayers[Math.floor(Math.random() * nearestPlayers.length)];
}

/** Select a random player using 1d4 (or adjust for player count) */
function selectRandom(players: Player[]): Player {
  const index = Math.floor(Math.random() * players.length);
  return players[index];
}

/** Select the player with the lowest HP */
function selectLowestHP(players: Player[]): Player {
  return [...players].sort((a, b) => a.hp - b.hp)[0];
}

/** Select the player with the highest HP */
function selectHighestHP(players: Player[]): Player {
  return [...players].sort((a, b) => b.hp - a.hp)[0];
}

/** Select player at specific position, fallback to adjacent */
function selectByPosition(players: Player[], targetPos: number): Player {
  // Try exact position
  const exact = players.find((p) => p.position === targetPos);
  if (exact) return exact;

  // Fallback: try adjacent positions moving toward position 1
  for (let pos = targetPos - 1; pos >= 1; pos--) {
    const fallback = players.find((p) => p.position === pos);
    if (fallback) return fallback;
  }

  // Last resort: try positions after target
  for (let pos = targetPos + 1; pos <= 4; pos++) {
    const fallback = players.find((p) => p.position === pos);
    if (fallback) return fallback;
  }

  // Should never reach here if there are alive players
  return players[0];
}

/** Get all players in specific positions (for AoE attacks) */
export function getPlayersInPositions(players: Player[], positions: number[]): Player[] {
  return players.filter((p) => p.isAlive && positions.includes(p.position));
}

/** Get multiple random targets (for multi-target attacks) */
export function selectMultipleRandomTargets(players: Player[], count: number): Player[] {
  const alive = players.filter((p) => p.isAlive);
  if (alive.length <= count) return [...alive];

  const selected: Player[] = [];
  const remaining = [...alive];
  for (let i = 0; i < count && remaining.length > 0; i++) {
    const idx = Math.floor(Math.random() * remaining.length);
    selected.push(remaining.splice(idx, 1)[0]);
  }
  return selected;
}
