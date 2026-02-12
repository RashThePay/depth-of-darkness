import { Context, Markup } from 'telegraf';
import { GameSession } from '../../engine/GameSession.js';
import { ActionType, DamageType } from '../../types/enums.js';
import { S } from '../../data/strings.js';

export async function handleTargetCallback(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  if (!session.pendingAction || session.pendingAction.playerId !== userId) {
    await ctx.answerCbQuery(S.NOT_YOUR_TURN);
    return;
  }

  const targetType = parts[1]; // 'e' for enemy, 'a' for ally
  const targetId = parts[2];

  session.pendingAction.collectedChoices['targetId'] = targetId;
  session.pendingAction.step++;

  // Check if more choices needed
  if (session.pendingAction.remainingChoices.length > 0) {
    const nextChoice = session.pendingAction.remainingChoices.shift()!;

    if (nextChoice.type === 'damage_type') {
      // Show damage type buttons
      await ctx.editMessageReplyMarkup({
        inline_keyboard: [
          [
            { text: S.DAMAGE_TYPE[DamageType.WOUND], callback_data: `d:${DamageType.WOUND}` },
            { text: S.DAMAGE_TYPE[DamageType.BURN], callback_data: `d:${DamageType.BURN}` },
          ],
          [
            { text: S.DAMAGE_TYPE[DamageType.SICKNESS], callback_data: `d:${DamageType.SICKNESS}` },
            { text: S.DAMAGE_TYPE[DamageType.DAZE], callback_data: `d:${DamageType.DAZE}` },
          ],
        ],
      });
      await ctx.answerCbQuery('');
      return;
    }
  }

  // All choices collected - execute action
  await executeCollectedAction(ctx, session);
}

async function executeCollectedAction(ctx: Context, session: GameSession): Promise<void> {
  if (!session.pendingAction || !session.combat) return;

  const { collectedChoices, actionType, playerId } = session.pendingAction;

  const action = {
    type: actionType,
    playerId,
    targetId: collectedChoices['targetId'],
    damageType: (collectedChoices['damageType'] as DamageType) || DamageType.WOUND,
    subChoices: collectedChoices,
  };

  const result = session.combat.executePlayerAction(action);

  session.clearPendingAction();

  // Show result
  if (result.descriptionFA) {
    await ctx.editMessageText(result.descriptionFA);
  }

  // Show free movement options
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
    // Advance turn
    const { advanceBattleTurn } = await import('./callbackRouter.js');
    await advanceBattleTurn(ctx, session);
  }

  await ctx.answerCbQuery('');
}
