import { Context, Markup } from 'telegraf';
import { GameContext, getSession, registerPlayerSession } from '../middleware/sessionMiddleware.js';
import { GameSession } from '../../engine/GameSession.js';
import { GamePhase, ActionType, DamageType, CharacterId } from '../../types/enums.js';
import { PendingAction, BattleOutcome } from '../../types/combat.js';
import { S } from '../../data/strings.js';
import { handleTargetCallback } from './targetCallbacks.js';
import { handleDamageTypeCallback } from './damageTypeCallbacks.js';
import { handlePositionCallback } from './positionCallbacks.js';

export function registerCallbackHandler(bot: any): void {
  bot.on('callback_query', async (ctx: Context) => {
    const callbackData = (ctx.callbackQuery as any)?.data;
    if (!callbackData) return;

    const userId = ctx.from?.id;
    const chatId = ctx.chat?.id ?? (ctx.callbackQuery as any)?.message?.chat?.id;
    if (!userId || !chatId) return;

    const session = getSession(chatId);
    if (!session) {
      await ctx.answerCbQuery(S.NO_ACTIVE_GAME);
      return;
    }

    const parts = callbackData.split(':');
    const prefix = parts[0];

    try {
      switch (prefix) {
        case 'cmd':
          await handleCommand(ctx, session, parts, userId);
          break;
        case 'join':
          await handleJoin(ctx, session, parts, userId);
          break;
        case 't': // target
          await handleTargetCallback(ctx, session, parts, userId);
          break;
        case 'd': // damage type
          await handleDamageTypeCallback(ctx, session, parts, userId);
          break;
        case 'p': // position
          await handlePositionCallback(ctx, session, parts, userId);
          break;
        case 'loc': // location choice
          await handleLocationChoice(ctx, session, parts, userId);
          break;
        case 'fm': // free movement
          await handleFreeMovement(ctx, session, parts, userId);
          break;
        default:
          await ctx.answerCbQuery('');
      }
    } catch (error) {
      console.error('Callback error:', error);
      await ctx.answerCbQuery('خطایی رخ داد.');
    }
  });
}

async function handleCommand(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  const command = parts[1];

  switch (command) {
    case 'start_game': {
      const error = session.startGame();
      if (error) {
        await ctx.answerCbQuery(error);
        return;
      }

      await ctx.answerCbQuery(S.GAME_STARTED);
      await ctx.editMessageText(
        `${S.GAME_STARTED} ${S.STAGE_N.replace('{n}', '1')} - ${S.PHASE_CROSSROADS}`,
      );

      // Trigger crossroads phase
      await startCrossroadsPhase(ctx, session);
      break;
    }
  }
}

async function handleJoin(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  const characterId = parts[1] as CharacterId;
  const userName = ctx.from?.first_name || 'بازیکن';

  const error = session.addPlayer(userId, userName, characterId);
  if (error) {
    await ctx.answerCbQuery(error);
    return;
  }

  registerPlayerSession(userId, session.chatId);

  const charName = S.CHARACTER[characterId] || characterId;
  await ctx.answerCbQuery(`${charName} انتخاب شد!`);

  // Notify group
  const chatId = session.chatId;
  await ctx.telegram.sendMessage(
    chatId,
    S.CHARACTER_CHOSEN.replace('{player}', userName).replace('{character}', charName),
  );
}

async function handleLocationChoice(
  ctx: Context,
  session: GameSession,
  parts: string[],
  _userId: number,
): Promise<void> {
  const locationValue = parseInt(parts[1]);
  const { getLocationByDiceValue } = await import('../../data/locations.js');
  const location = getLocationByDiceValue(locationValue);

  if (!location) {
    await ctx.answerCbQuery('مکان نامعتبر');
    return;
  }

  session.currentLocation = location;
  await ctx.answerCbQuery(`${location.nameFA} انتخاب شد`);

  // Calculate danger and select enemies
  const { calculateDangerRating, selectEnemies } = await import(
    '../../engine/phases/CrossroadsPhase.js'
  );
  const { ENEMIES } = await import('../../data/enemies.js');

  const danger = calculateDangerRating(session.stage, session.players.size);
  const locationEnemies = ENEMIES[location.id] || [];
  const selectedEnemies = selectEnemies(locationEnemies, danger.totalDanger);

  // Create combat
  const { CombatManager } = await import('../../engine/combat/CombatManager.js');
  session.combat = new CombatManager(
    session.getAllPlayers(),
    selectedEnemies,
    location,
  );
  session.setPhase(GamePhase.BATTLE);

  // Show battle info
  const enemyList = selectedEnemies
    .map((e) => `${e.nameFA} (${S.HP}: ${e.hp})`)
    .join('\n');

  await ctx.editMessageText(
    [
      `⚔️ ${S.PHASE_BATTLE} - ${location.nameFA}`,
      `${S.DANGER_RATING.replace('{rating}', String(danger.totalDanger))}`,
      '',
      'دشمنان:',
      enemyList,
      '',
      `${S.CHOOSE_POSITION}`,
    ].join('\n'),
    Markup.inlineKeyboard([
      [
        Markup.button.callback('خانه ۱ (خط مقدم)', 'p:1'),
        Markup.button.callback('خانه ۲', 'p:2'),
      ],
      [
        Markup.button.callback('خانه ۳', 'p:3'),
        Markup.button.callback('خانه ۴ (عقب)', 'p:4'),
      ],
    ]),
  );
}

async function handleFreeMovement(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  const direction = parseInt(parts[1]);

  if (!session.combat) {
    await ctx.answerCbQuery('');
    return;
  }

  if (direction !== 0) {
    const result = session.combat.applyFreeMovement(userId, direction);
    if (result) {
      await ctx.answerCbQuery(`حرکت به خانه‌ی ${result.to}`);
    } else {
      await ctx.answerCbQuery('حرکت ممکن نیست');
      return;
    }
  } else {
    await ctx.answerCbQuery(S.NO_MOVEMENT);
  }

  // Advance turn
  await advanceBattleTurn(ctx, session);
}

// ── Phase Helpers ──

async function startCrossroadsPhase(ctx: Context, session: GameSession): Promise<void> {
  const { rollForLocation, resolveTrap } = await import(
    '../../engine/phases/CrossroadsPhase.js'
  );

  const locationRoll = rollForLocation();

  // Check for trap
  if (locationRoll.isTrapped && session.previousLocation?.trapType) {
    // Previous location wasn't dungeon, so trap activates
    session.trapCount++;
    const trapResults = resolveTrap(
      session.getAllPlayers(),
      session.previousLocation.trapType,
      session.trapCount,
    );

    const trapMessages = trapResults.map((r) => {
      if (r.escaped) {
        return S.TRAP_ESCAPED
          .replace('{player}', r.playerName)
          .replace('{roll}', String(r.roll))
          .replace('{agility}', String(r.agility))
          .replace('{total}', String(r.total));
      } else {
        return S.TRAP_HIT
          .replace('{player}', r.playerName)
          .replace('{damage}', String(r.damage))
          .replace('{type}', r.damageType ? S.DAMAGE_TYPE[r.damageType] : '');
      }
    });

    await ctx.telegram.sendMessage(session.chatId, [
      `🪤 ${S.TRAP_TRIGGERED}`,
      `تاس: ${locationRoll.die1} و ${locationRoll.die2}`,
      '',
      ...trapMessages,
    ].join('\n'));

    // After trap, go to next stage's crossroads
    session.stage++;
    await startCrossroadsPhase(ctx, session);
    return;
  }

  // No trap - show location choices
  if (locationRoll.availableLocations.length === 0) {
    // Both dice were the same, only one location
    const loc = locationRoll.availableLocations[0];
    if (loc) {
      await ctx.telegram.sendMessage(
        session.chatId,
        `${S.ROLL_LOCATION.replace('{die1}', String(locationRoll.die1)).replace('{die2}', String(locationRoll.die2))}\n\nمکان: ${loc.nameFA}`,
        { reply_markup: { inline_keyboard: [[{ text: loc.nameFA, callback_data: `loc:${loc.diceValue}` }]] } },
      );
    }
  } else {
    const buttons = locationRoll.availableLocations.map((loc) => ({
      text: `${loc.nameFA} (${loc.diceValue})`,
      callback_data: `loc:${loc.diceValue}`,
    }));

    await ctx.telegram.sendMessage(
      session.chatId,
      [
        S.ROLL_LOCATION
          .replace('{die1}', String(locationRoll.die1))
          .replace('{die2}', String(locationRoll.die2)),
        '',
        S.CHOOSE_LOCATION,
      ].join('\n'),
      { reply_markup: { inline_keyboard: [buttons] } },
    );
  }
}

export async function advanceBattleTurn(ctx: Context, session: GameSession): Promise<void> {
  if (!session.combat) return;

  // Check battle outcome
  const outcome = session.combat.checkOutcome();
  if (outcome === BattleOutcome.VICTORY) {
    session.combat.reviveKnockedOutPlayers();

    await ctx.telegram.sendMessage(session.chatId, `🎉 ${S.VICTORY}`);

    // Move to reward phase
    session.setPhase(GamePhase.REWARD);
    await startRewardPhase(ctx, session);
    return;
  }

  if (outcome === BattleOutcome.DEFEAT) {
    await ctx.telegram.sendMessage(
      session.chatId,
      S.GAME_OVER.replace('{stage}', String(session.stage)),
    );
    session.setPhase(GamePhase.GAME_OVER);
    return;
  }

  // Advance to next turn
  const next = session.combat.advanceTurn();
  if (!next) return;

  // Process start of turn effects
  const statusResults = session.combat.processStartOfTurn();
  if (statusResults.length > 0) {
    const statusMessages = statusResults
      .filter((r) => r.damage > 0 || r.skipTurn)
      .map((r) => {
        if (r.skipTurn) return `${r.entityName} گیج است و نوبتش را از دست داد.`;
        return `${r.entityName}: ${r.damage} آسیب ${S.DAMAGE_TYPE[r.type]}`;
      });
    if (statusMessages.length > 0) {
      await ctx.telegram.sendMessage(session.chatId, statusMessages.join('\n'));
    }
  }

  // Check if combatant should skip turn
  if (next.combatant.skipNextTurn) {
    next.combatant.skipNextTurn = false;
    await advanceBattleTurn(ctx, session);
    return;
  }

  // If enemy turn, execute automatically
  if (next.isEnemy) {
    const result = session.combat.executeCurrentEnemyTurn();
    if (result.descriptionFA) {
      await ctx.telegram.sendMessage(session.chatId, result.descriptionFA);
    }
    await advanceBattleTurn(ctx, session);
    return;
  }

  // Player turn - notify and wait for inline query
  const player = next.combatant as import('../../engine/entities/Player.js').Player;
  await ctx.telegram.sendMessage(
    session.chatId,
    [
      `${S.YOUR_TURN.replace('{name}', player.nameFA)}`,
      `${S.HP}: ${player.hp}/${player.maxHp} | ${S.POSITION}: ${player.position}`,
      `@bot را تایپ کنید تا اقدامات خود را ببینید.`,
    ].join('\n'),
  );
}

async function startRewardPhase(ctx: Context, session: GameSession): Promise<void> {
  if (!session.combat) return;

  const { calculateRewards, distributeRewards } = await import(
    '../../engine/phases/RewardPhase.js'
  );

  const totalXP = session.combat.getTotalXP();
  const rewards = calculateRewards(
    session.getAllPlayers(),
    totalXP,
    session.combat.turnCount,
    session.currentLocation!.id,
    session.players.size,
  );

  distributeRewards(session.getAllPlayers(), rewards);

  await ctx.telegram.sendMessage(
    session.chatId,
    [
      `🎁 ${S.PHASE_REWARD}`,
      S.TURNS_TAKEN.replace('{turns}', String(rewards.turnsTaken)),
      S.XP_EARNED
        .replace('{xp}', String(rewards.totalXP))
        .replace('{perPlayer}', String(rewards.xpPerPlayer)),
      S.LOOT_EARNED
        .replace('{coins}', String(rewards.coinsPerPlayer))
        .replace('{scraps}', String(rewards.scrapsPerPlayer)),
    ].join('\n'),
    {
      reply_markup: {
        inline_keyboard: [
          [{ text: `ادامه به ${S.PHASE_UPGRADE}`, callback_data: 'cmd:to_upgrade' }],
        ],
      },
    },
  );
}
