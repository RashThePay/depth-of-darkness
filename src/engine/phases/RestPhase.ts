import { Player } from '../entities/Player.js';

export interface RestResult {
  playerId: number;
  playerName: string;
  hpBefore: number;
  hpAfter: number;
  healed: number;
}

export function resolveRest(players: Player[]): RestResult[] {
  const results: RestResult[] = [];

  for (const player of players) {
    if (!player.isAlive) continue;

    const hpBefore = player.hp;
    let targetHp = player.hp;

    // Heal at least 5
    targetHp = Math.max(targetHp + 5, targetHp);

    // If below 10, heal to 10
    if (targetHp < 10) {
      targetHp = 10;
    }

    // Cap at maxHp (adjusted for curse ring)
    let maxHp = player.maxHp;
    if (player.hasEquipment('curse_ring')) {
      maxHp = Math.max(10, maxHp - 5);
    }
    targetHp = Math.min(targetHp, maxHp);

    player.hp = targetHp;

    results.push({
      playerId: player.userId,
      playerName: player.nameFA,
      hpBefore,
      hpAfter: player.hp,
      healed: player.hp - hpBefore,
    });
  }

  return results;
}
