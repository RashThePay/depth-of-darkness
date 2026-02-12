import { InlineQueryResult } from 'telegraf/types';
import { GameSession } from '../../engine/GameSession.js';
import { CHARACTERS } from '../../data/characters.js';
import { S } from '../../data/strings.js';
import { makeArticle } from './inlineRouter.js';

export function buildLobbyResults(session: GameSession, userId: number): InlineQueryResult[] {
  // If already joined, show nothing
  if (session.players.has(userId)) {
    return [
      makeArticle(
        'already_joined',
        S.ALREADY_JOINED,
        '',
        S.ALREADY_JOINED,
      ),
    ];
  }

  // Show available characters
  const takenCharacters = new Set(
    Array.from(session.players.values()).map((p) => p.characterId),
  );

  return CHARACTERS
    .filter((c) => !takenCharacters.has(c.id))
    .map((c) => {
      const resistStr = `زخم:${c.resistances.wound} سوختگی:${c.resistances.burn} مریضی:${c.resistances.sickness} گیجی:${c.resistances.daze}`;
      return makeArticle(
        `join:${c.id}`,
        `${c.nameFA} (${c.roleFA})`,
        `${S.AGILITY}: +${c.agility} | ${resistStr}`,
        `${S.CHARACTER_CHOSEN.replace('{player}', '').replace('{character}', c.nameFA)} - ${c.descriptionFA}`,
      );
    });
}
