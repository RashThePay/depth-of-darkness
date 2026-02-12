import { InlineQueryResult } from 'telegraf/types';
import { GameSession } from '../../engine/GameSession.js';
import { S } from '../../data/strings.js';
import { makeArticle } from './inlineRouter.js';

export function buildCrossroadsResults(session: GameSession, _userId: number): InlineQueryResult[] {
  // Crossroads choices are typically handled via callback buttons
  // Inline query during crossroads can show status info
  return [
    makeArticle(
      'crossroads_info',
      S.PHASE_CROSSROADS,
      `${S.STAGE_N.replace('{n}', String(session.stage))}`,
      `🔀 ${S.PHASE_CROSSROADS} - ${S.STAGE_N.replace('{n}', String(session.stage))}`,
    ),
  ];
}
