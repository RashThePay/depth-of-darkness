import { GamePhase } from '../../types/enums.js';
import { GameSession } from '../../engine/GameSession.js';
import { Player } from '../../engine/entities/Player.js';

/**
 * Check if a user can act in the current game state.
 * Returns null if allowed, or an error message string if not.
 */
export function checkTurnPermission(
  session: GameSession | null,
  userId: number,
): string | null {
  if (!session) return 'بازی فعالی وجود ندارد.';

  if (session.phase === GamePhase.GAME_OVER) return 'بازی تمام شده است.';

  const player = session.getPlayer(userId);
  if (!player) return 'شما در این بازی نیستید.';

  // During battle, only the current turn player can act
  if (session.phase === GamePhase.BATTLE && session.combat) {
    const currentPlayerId = session.combat.currentPlayerId;
    if (currentPlayerId !== userId) {
      return 'الان نوبت شما نیست!';
    }
  }

  return null; // allowed
}

/**
 * Check if there's a pending action for this user
 */
export function hasPendingAction(session: GameSession, userId: number): boolean {
  return session.pendingAction?.playerId === userId;
}
