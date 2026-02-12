import { InlineQueryResult } from 'telegraf/types';
import { GameSession } from '../../engine/GameSession.js';
import { S } from '../../data/strings.js';
import { makeArticle } from './inlineRouter.js';
import { canAttackFromPosition } from '../../engine/combat/DamageCalculator.js';
import { Player } from '../../engine/entities/Player.js';

export function buildBattleResults(session: GameSession, userId: number): InlineQueryResult[] {
  if (!session.combat) return [];

  // Only current turn player can see actions
  if (session.combat.currentPlayerId !== userId) {
    return [
      makeArticle('not_turn', S.NOT_YOUR_TURN, '', S.NOT_YOUR_TURN),
    ];
  }

  // If there's a pending action, remind them
  if (session.pendingAction?.playerId === userId) {
    return [
      makeArticle(
        'pending',
        'عمل در حال انجام...',
        'از دکمه‌های زیر پیام استفاده کنید',
        'لطفاً از دکمه‌های زیر پیام قبلی استفاده کنید.',
      ),
    ];
  }

  const player = session.getPlayer(userId);
  if (!player) return [];

  const results: InlineQueryResult[] = [];

  // 1. Attack (if can attack from position)
  if (canAttackFromPosition(player)) {
    results.push(
      makeArticle(
        'action:attack',
        S.ATTACK,
        'به یک دشمن حمله کنید',
        `⚔️ ${player.nameFA}: ${S.ATTACK}`,
      ),
    );
  }

  // 2. Available abilities
  const abilities = getAvailableAbilities(player);
  for (const ability of abilities) {
    results.push(
      makeArticle(
        `action:ability:${ability.id}`,
        `${S.ABILITY}: ${ability.nameFA}`,
        ability.descriptionFA,
        `✨ ${player.nameFA}: ${ability.nameFA}`,
      ),
    );
  }

  // 3. Reposition
  results.push(
    makeArticle(
      'action:reposition',
      S.REPOSITION,
      '۲ خانه حرکت + حمله‌ی ضعیف',
      `🔄 ${player.nameFA}: ${S.REPOSITION}`,
    ),
  );

  // 4. Defend
  results.push(
    makeArticle(
      'action:defend',
      S.DEFEND,
      'آماده‌باش دفاعی (-۴ آسیب)',
      `🛡️ ${player.nameFA}: ${S.DEFEND}`,
    ),
  );

  // 5. Available consumables
  for (const consumable of player.consumables) {
    results.push(
      makeArticle(
        `action:consumable:${consumable.id}`,
        `${S.USE_CONSUMABLE}: ${consumable.nameFA}`,
        consumable.descriptionFA,
        `🧪 ${player.nameFA}: ${consumable.nameFA}`,
      ),
    );
  }

  return results;
}

interface AbilityInfo {
  id: string;
  nameFA: string;
  descriptionFA: string;
}

function getAvailableAbilities(player: Player): AbilityInfo[] {
  // For now return a placeholder - the full ability system will be wired later
  // This would check position requirements, conditions, cooldowns, etc.
  return [];
}
