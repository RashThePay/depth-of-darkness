import { Context } from 'telegraf';
import { GameSession } from '../../engine/GameSession.js';
import { GamePhase } from '../../types/enums.js';

// In-memory session store
const sessions = new Map<number, GameSession>();
const playerSessions = new Map<number, Set<number>>(); // userId -> set of chatIds

export interface GameContext extends Context {
  gameSession: GameSession | null;
}

export function getSession(chatId: number): GameSession | undefined {
  return sessions.get(chatId);
}

export function createSession(chatId: number): GameSession {
  const session = new GameSession(chatId);
  sessions.set(chatId, session);
  return session;
}

export function deleteSession(chatId: number): void {
  const session = sessions.get(chatId);
  if (session) {
    // Clean up player mappings
    for (const userId of session.players.keys()) {
      const userSessions = playerSessions.get(userId);
      if (userSessions) {
        userSessions.delete(chatId);
        if (userSessions.size === 0) playerSessions.delete(userId);
      }
    }
  }
  sessions.delete(chatId);
}

export function registerPlayerSession(userId: number, chatId: number): void {
  let userSessions = playerSessions.get(userId);
  if (!userSessions) {
    userSessions = new Set();
    playerSessions.set(userId, userSessions);
  }
  userSessions.add(chatId);
}

export function getLobbySessions(): GameSession[] {
  const result: GameSession[] = [];
  for (const session of sessions.values()) {
    if (session.phase === GamePhase.LOBBY) result.push(session);
  }
  return result;
}

export function getPlayerSessions(userId: number): GameSession[] {
  const chatIds = playerSessions.get(userId);
  if (!chatIds) return [];
  const result: GameSession[] = [];
  for (const chatId of chatIds) {
    const session = sessions.get(chatId);
    if (session) result.push(session);
  }
  return result;
}

/** Middleware that attaches game session to context */
export function sessionMiddleware() {
  return (ctx: GameContext, next: () => Promise<void>) => {
    const chatId = ctx.chat?.id;
    ctx.gameSession = chatId ? sessions.get(chatId) ?? null : null;
    return next();
  };
}
