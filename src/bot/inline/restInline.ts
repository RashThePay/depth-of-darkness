import { InlineQueryResult } from 'telegraf/types';
import { GameSession } from '../../engine/GameSession.js';
import { S } from '../../data/strings.js';
import { makeArticle } from './inlineRouter.js';

export function buildRestResults(session: GameSession, userId: number): InlineQueryResult[] {
  return [
    makeArticle(
      'rest:confirm',
      S.PHASE_REST,
      'استراحت و بازیابی جان',
      `💤 ${S.PHASE_REST} - ${S.STAGE_N.replace('{n}', String(session.stage))}`,
    ),
  ];
}
