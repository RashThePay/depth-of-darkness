import { Context } from 'telegraf';
import { GameSession } from '../../engine/GameSession.js';
import { DamageType } from '../../types/enums.js';
import { S } from '../../data/strings.js';
import { BattleOutcome } from '../../types/combat.js';

export async function handleDamageTypeCallback(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  if (!session.pendingAction || session.pendingAction.playerId !== userId) {
    await ctx.answerCbQuery(S.NOT_YOUR_TURN);
    return;
  }

  const damageType = parts[1] as DamageType;
  session.pendingAction.collectedChoices['damageType'] = damageType;
  session.pendingAction.step++;

  // Check if more choices needed
  if (session.pendingAction.remainingChoices.length > 0) {
    // Handle next choice type
    await ctx.answerCbQuery('');
    return;
  }

  // All choices collected - execute
  if (!session.combat) return;

  const { collectedChoices, actionType, playerId } = session.pendingAction;

  const action = {
    type: actionType,
    playerId,
    targetId: collectedChoices['targetId'],
    damageType,
    subChoices: collectedChoices,
  };

  const result = session.combat.executePlayerAction(action);
  session.clearPendingAction();

  // Show result
  if (result.descriptionFA) {
    await ctx.editMessageText(result.descriptionFA);
  }

  // Show free movement or advance turn
  const player = session.getPlayer(playerId);
  if (player && !player.freeMovementUsed && !player.cannotMoveThisTurn) {
    await ctx.telegram.sendMessage(
      session.chatId,
      S.FREE_MOVEMENT,
      {
        reply_markup: {
          inline_keyboard: [
            [
              { text: S.MOVE_FORWARD, callback_data: 'fm:-1' },
              { text: S.NO_MOVEMENT, callback_data: 'fm:0' },
              { text: S.MOVE_BACKWARD, callback_data: 'fm:1' },
            ],
          ],
        },
      },
    );
  } else {
    const { advanceBattleTurn } = await import('./callbackRouter.js');
    await advanceBattleTurn(ctx, session);
  }

  await ctx.answerCbQuery('');
}
