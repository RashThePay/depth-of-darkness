import { Context } from 'telegraf';
import { InlineQueryResult, InlineQueryResultArticle } from 'telegraf/types';
import { GamePhase } from '../../types/enums.js';
import { getPlayerSessions, getLobbySessions, registerPlayerSession } from '../middleware/sessionMiddleware.js';
import { GameSession } from '../../engine/GameSession.js';
import { CharacterId } from '../../types/enums.js';
import { S } from '../../data/strings.js';
import { buildLobbyResults } from './lobbyInline.js';
import { buildBattleResults } from './battleInline.js';
import { buildCrossroadsResults } from './crossroadsInline.js';
import { buildUpgradeResults } from './upgradeInline.js';
import { buildRestResults } from './restInline.js';

export function registerInlineHandler(bot: any): void {
  bot.on('inline_query', async (ctx: Context) => {
    const userId = ctx.from?.id;
    if (!userId) return;

    const sessions = getPlayerSessions(userId);

    // If user has no sessions, show character selection for any active lobby
    // (They may be joining for the first time)
    if (sessions.length === 0) {
      // Show available lobbies so new players can join
      const lobbies = getLobbySessions();
      if (lobbies.length > 0) {
        const results = buildLobbyResults(lobbies[0], userId);
        await ctx.answerInlineQuery(results, { cache_time: 0, is_personal: true });
      } else {
        await ctx.answerInlineQuery([], { cache_time: 5 });
      }
      return;
    }

    // If multiple sessions, show disambiguation (for now, use the first one)
    const session = sessions[0];

    let results: InlineQueryResult[] = [];

    switch (session.phase) {
      case GamePhase.LOBBY:
        results = buildLobbyResults(session, userId);
        break;
      case GamePhase.CROSSROADS:
        results = buildCrossroadsResults(session, userId);
        break;
      case GamePhase.BATTLE:
        results = buildBattleResults(session, userId);
        break;
      case GamePhase.UPGRADE:
        results = buildUpgradeResults(session, userId);
        break;
      case GamePhase.REST:
        results = buildRestResults(session, userId);
        break;
      default:
        break;
    }

    await ctx.answerInlineQuery(results, {
      cache_time: 0, // No caching since results are dynamic
      is_personal: true,
    });
  });

  // Handle chosen inline result — this fires when a user picks an inline result
  bot.on('chosen_inline_result', async (ctx: Context) => {
    const chosen = ctx.chosenInlineResult;
    if (!chosen) return;

    const userId = ctx.from?.id;
    if (!userId) return;

    const resultId = chosen.result_id;
    const parts = resultId.split(':');

    // Handle join:characterId
    if (parts[0] === 'join' && parts[1]) {
      const characterId = parts[1] as CharacterId;
      const userName = ctx.from?.first_name || 'بازیکن';

      // Find the lobby session to join
      let session: GameSession | undefined;
      const existing = getPlayerSessions(userId);
      if (existing.length > 0) {
        session = existing.find((s) => s.phase === GamePhase.LOBBY);
      }
      if (!session) {
        const lobbies = getLobbySessions();
        session = lobbies[0];
      }
      if (!session) return;

      const error = session.addPlayer(userId, userName, characterId);
      if (error) return console.log(error); // silently fail — user will see the inline message anyway

      registerPlayerSession(userId, session.chatId);

      const charName = S.CHARACTER[characterId] || characterId;
      await ctx.telegram.sendMessage(
        session.chatId,
        S.CHARACTER_CHOSEN.replace('{player}', userName).replace('{character}', charName),
      );
    }
  });
}

/** Helper to create an inline query result article */
export function makeArticle(
  id: string,
  title: string,
  description: string,
  messageText: string,
): InlineQueryResultArticle {
  return {
    type: 'article',
    id,
    title,
    description,
    input_message_content: {
      message_text: messageText,
    },
  };
}
