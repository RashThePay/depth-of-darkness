import { InlineQueryResult } from 'telegraf/types';
import { GameSession } from '../../engine/GameSession.js';
import { S } from '../../data/strings.js';
import { makeArticle } from './inlineRouter.js';

export function buildUpgradeResults(session: GameSession, userId: number): InlineQueryResult[] {
  const player = session.getPlayer(userId);
  if (!player) return [];

  const results: InlineQueryResult[] = [];

  // Show mastery dice purchase options
  if (player.xp >= 10) {
    results.push(
      makeArticle(
        'upgrade:mastery',
        S.BUY_XP_DICE,
        `${S.XP}: ${player.xp}`,
        `📊 ${player.nameFA}: ${S.BUY_XP_DICE}`,
      ),
    );
  }

  // Show shop
  results.push(
    makeArticle(
      'upgrade:shop',
      S.SHOP_TITLE,
      `${S.COINS}: ${player.coins} | ${S.IRON_SCRAPS}: ${player.ironScraps}`,
      `🏪 ${player.nameFA}: ${S.SHOP_TITLE}`,
    ),
  );

  // Done with upgrade
  results.push(
    makeArticle(
      'upgrade:done',
      'پایان ارتقا',
      'آماده برای استراحت',
      `✅ ${player.nameFA} ارتقا را تمام کرد.`,
    ),
  );

  return results;
}
