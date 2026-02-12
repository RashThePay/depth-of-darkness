import { Context } from 'telegraf';
import { GameSession } from '../../engine/GameSession.js';
import { S } from '../../data/strings.js';

export async function handlePositionCallback(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  const position = parseInt(parts[1]);
  if (position < 1 || position > 4) {
    await ctx.answerCbQuery('موقعیت نامعتبر');
    return;
  }

  const player = session.getPlayer(userId);
  if (!player) {
    await ctx.answerCbQuery('بازیکن یافت نشد');
    return;
  }

  // Check if position is taken
  const occupant = session.getAllPlayers().find(
    (p) => p.userId !== userId && p.position === position,
  );

  if (occupant) {
    await ctx.answerCbQuery('این خانه اشغال شده');
    return;
  }

  player.position = position;
  await ctx.answerCbQuery(`خانه‌ی ${position} انتخاب شد`);

  // Check if all players have chosen positions
  const allPlaced = session.getAllPlayers().every((p) => p.position >= 1 && p.position <= 4);
  const allUnique = new Set(session.getAllPlayers().map((p) => p.position)).size === session.players.size;

  if (allPlaced && allUnique && session.combat) {
    // Start battle
    const { advanceBattleTurn } = await import('./callbackRouter.js');

    const turnEntry = session.combat.currentTurn;
    if (turnEntry) {
      const combatant = turnEntry.combatant;
      const turnOrderStr = session.combat.turnQueue.allEntries
        .map((e) => e.combatant.nameFA)
        .join(' > ');

      await ctx.editMessageText(
        [
          `⚔️ ${S.PHASE_BATTLE}`,
          `${S.TURN_ORDER} ${turnOrderStr}`,
          '',
          `${S.YOUR_TURN.replace('{name}', combatant.nameFA)}`,
        ].join('\n'),
      );

      // If first turn is enemy, auto-execute
      if (turnEntry.isEnemy) {
        await advanceBattleTurn(ctx, session);
      }
    }
  }
}
