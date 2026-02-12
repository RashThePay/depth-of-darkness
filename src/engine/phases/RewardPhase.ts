import { LocationId } from '../../types/enums.js';
import { DiceRollResult } from '../../types/game.js';
import { Player } from '../entities/Player.js';
import { rollDice } from '../dice.js';

export interface RewardResult {
  totalXP: number;
  xpPerPlayer: number;
  coinsPerPlayer: number;
  scrapsPerPlayer: number;
  coinDice: DiceRollResult;
  scrapDice: DiceRollResult;
  turnsTaken: number;
}

export function calculateRewards(
  players: Player[],
  totalEnemyXP: number,
  turnsTaken: number,
  locationId: LocationId,
  playerCount: number,
): RewardResult {
  const xpPerPlayer = Math.floor(totalEnemyXP / playerCount);

  // Coins: 10 - turnsTaken + 1d10 (per player)
  const coinDice = rollDice(1, 'd10');
  const coinsPerPlayer = Math.max(0, 10 - turnsTaken + coinDice.total);

  // Iron scraps: 5 - turnsTaken + 1d6 (per player)
  const scrapDice = rollDice(1, 'd6');
  const scrapsPerPlayer = Math.max(0, 5 - turnsTaken + scrapDice.total);

  return {
    totalXP: totalEnemyXP,
    xpPerPlayer,
    coinsPerPlayer,
    scrapsPerPlayer,
    coinDice,
    scrapDice,
    turnsTaken,
  };
}

export function distributeRewards(
  players: Player[],
  rewards: RewardResult,
): void {
  for (const player of players) {
    player.xp += rewards.xpPerPlayer;
    player.coins += rewards.coinsPerPlayer;
    player.ironScraps += rewards.scrapsPerPlayer;
  }
}
