import { Context, Markup } from 'telegraf';
import { GameContext, getSession, registerPlayerSession } from '../middleware/sessionMiddleware.js';
import { GameSession } from '../../engine/GameSession.js';
import { GamePhase, ActionType, DamageType, CharacterId } from '../../types/enums.js';
import { PendingAction, BattleOutcome } from '../../types/combat.js';
import { S } from '../../data/strings.js';
import { handleTargetCallback } from './targetCallbacks.js';
import { handleDamageTypeCallback } from './damageTypeCallbacks.js';
import { handlePositionCallback } from './positionCallbacks.js';
import { CHARACTERS } from '../../data/characters.js';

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
        case 'action':
          await handleAction(ctx, session, parts, userId);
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
        case 'upgrade':
          await handleUpgrade(ctx, session, parts, userId);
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
    case 'to_upgrade': {
      session.setPhase(GamePhase.UPGRADE);
      await ctx.answerCbQuery('');
      await ctx.editMessageText(`📊 ${S.PHASE_UPGRADE}`);
      await sendUpgradeOptions(ctx, session);
      break;
    }
    case 'to_rest': {
      session.setPhase(GamePhase.REST);
      await ctx.answerCbQuery('');
      await startRestPhase(ctx, session);
      break;
    }
    case 'next_stage': {
      session.advanceToNextStage();
      await ctx.answerCbQuery('');
      await ctx.editMessageText(
        `${S.STAGE_N.replace('{n}', String(session.stage))} - ${S.PHASE_CROSSROADS}`,
      );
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

  // Update the lobby message with current players and available characters
  await updateLobbyMessage(ctx, session);
}

async function handleAction(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  if (!session.combat) {
    await ctx.answerCbQuery('');
    return;
  }

  // Check if it's the player's turn
  if (session.combat.currentPlayerId !== userId) {
    await ctx.answerCbQuery(S.NOT_YOUR_TURN);
    return;
  }

  const actionName = parts[1]; // attack, defend, reposition, ability, consumable

  switch (actionName) {
    case 'attack':
      await handleAttackAction(ctx, session, userId);
      break;
    case 'defend':
      await handleDefendAction(ctx, session, userId);
      break;
    case 'reposition':
      await handleRepositionAction(ctx, session, userId);
      break;
    case 'ability':
      await handleAbilityAction(ctx, session, parts, userId);
      break;
    case 'consumable':
      await handleConsumableAction(ctx, session, parts, userId);
      break;
    default:
      await ctx.answerCbQuery('');
  }
}

async function handleAttackAction(
  ctx: Context,
  session: GameSession,
  userId: number,
): Promise<void> {
  if (!session.combat) return;

  // Create pending action for attack
  session.setPendingAction({
    playerId: userId,
    actionType: ActionType.ATTACK,
    step: 0,
    remainingChoices: [
      { type: 'target_enemy', labelFA: 'هدف را انتخاب کنید', options: [] },
      { type: 'damage_type', labelFA: 'نوع آسیب را انتخاب کنید', options: [] },
    ],
    collectedChoices: {},
  });

  // Show target selection buttons
  const enemies = session.combat.getAliveEnemies();
  const buttons = enemies.map((enemy) => ({
    text: `${enemy.nameFA} (${S.HP}: ${enemy.hp})`,
    callback_data: `t:e:${enemy.entityId}`,
  }));

  const buttonRows: any[] = [];
  for (let i = 0; i < buttons.length; i += 2) {
    buttonRows.push(buttons.slice(i, i + 2));
  }

  await ctx.editMessageReplyMarkup({ inline_keyboard: buttonRows });
  await ctx.answerCbQuery('هدف را انتخاب کنید');
}

async function handleDefendAction(
  ctx: Context,
  session: GameSession,
  userId: number,
): Promise<void> {
  if (!session.combat) return;

  const result = session.combat.executePlayerAction({
    type: ActionType.DEFEND,
    playerId: userId,
  });

  session.clearPendingAction();

  await ctx.editMessageText(result.descriptionFA || S.DEFEND_ACTIVE.replace('{player}', ''));
  await ctx.answerCbQuery('');

  // Show free movement
  const player = session.getPlayer(userId);
  if (player && !player.freeMovementUsed && !player.cannotMoveThisTurn) {
    await ctx.telegram.sendMessage(
      session.chatId,
      S.FREE_MOVEMENT,
      Markup.inlineKeyboard([
        [
          Markup.button.callback(S.MOVE_FORWARD, 'fm:-1'),
          Markup.button.callback(S.NO_MOVEMENT, 'fm:0'),
          Markup.button.callback(S.MOVE_BACKWARD, 'fm:1'),
        ],
      ]),
    );
  } else {
    await advanceBattleTurn(ctx, session);
  }
}

async function handleRepositionAction(
  ctx: Context,
  session: GameSession,
  userId: number,
): Promise<void> {
  if (!session.combat) return;

  // Create pending action for reposition
  session.setPendingAction({
    playerId: userId,
    actionType: ActionType.REPOSITION,
    step: 0,
    remainingChoices: [
      { type: 'position', labelFA: 'خانه‌ی جدید را انتخاب کنید', options: [] },
      { type: 'target_enemy', labelFA: 'هدف حمله‌ی ضعیف را انتخاب کنید', options: [] },
      { type: 'damage_type', labelFA: 'نوع آسیب را انتخاب کنید', options: [] },
    ],
    collectedChoices: {},
  });

  // Show position selection
  await ctx.editMessageReplyMarkup({
    inline_keyboard: [
      [
        { text: 'خانه ۱ (جلو)', callback_data: 'p:1' },
        { text: 'خانه ۲', callback_data: 'p:2' },
        { text: 'خانه ۳', callback_data: 'p:3' },
        { text: 'خانه ۴ (عقب)', callback_data: 'p:4' },
      ],
    ],
  });
  await ctx.answerCbQuery('خانه‌ی جدید را انتخاب کنید');
}

async function handleAbilityAction(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  if (!session.combat) return;

  const abilityId = parts[2];
  const { getAbilityById } = await import('../../data/abilityRegistry.js');
  const ability = getAbilityById(abilityId);

  if (!ability) {
    await ctx.answerCbQuery('توانایی پیدا نشد');
    return;
  }

  // Check if ability needs target selection
  const needsEnemyTarget = !['leper_endurance', 'leper_fortress', 'bandit_smoke_bomb', 'herbalist_herbal_remedy'].includes(abilityId);
  const needsAllyTarget = ['herbalist_healing_salve', 'herbalist_herbal_remedy'].includes(abilityId);

  if (needsEnemyTarget) {
    // Create pending action for ability
    session.setPendingAction({
      playerId: userId,
      actionType: ActionType.ABILITY,
      abilityId,
      step: 0,
      remainingChoices: [
        { type: 'target_enemy', labelFA: 'هدف را انتخاب کنید', options: [] },
        { type: 'damage_type', labelFA: 'نوع آسیب را انتخاب کنید', options: [] },
      ],
      collectedChoices: {},
    });

    // Show target selection buttons
    const enemies = session.combat.getAliveEnemies();
    const buttons = enemies.map((enemy) => ({
      text: `${enemy.nameFA} (${S.HP}: ${enemy.hp})`,
      callback_data: `t:e:${enemy.entityId}`,
    }));

    const buttonRows: any[] = [];
    for (let i = 0; i < buttons.length; i += 2) {
      buttonRows.push(buttons.slice(i, i + 2));
    }

    await ctx.editMessageReplyMarkup({ inline_keyboard: buttonRows });
    await ctx.answerCbQuery(`${ability.nameFA} - هدف را انتخاب کنید`);
  } else if (needsAllyTarget) {
    // Create pending action for ally-targeted ability
    session.setPendingAction({
      playerId: userId,
      actionType: ActionType.ABILITY,
      abilityId,
      step: 0,
      remainingChoices: [
        { type: 'target_ally', labelFA: 'متحد را انتخاب کنید', options: [] },
      ],
      collectedChoices: {},
    });

    // Show ally selection buttons
    const allies = session.getAlivePlayers();
    const buttons = allies.map((ally) => ({
      text: `${ally.nameFA} (${S.HP}: ${ally.hp}/${ally.maxHp})`,
      callback_data: `t:a:${ally.userId}`,
    }));

    const buttonRows: any[] = [];
    for (let i = 0; i < buttons.length; i += 2) {
      buttonRows.push(buttons.slice(i, i + 2));
    }

    await ctx.editMessageReplyMarkup({ inline_keyboard: buttonRows });
    await ctx.answerCbQuery(`${ability.nameFA} - متحد را انتخاب کنید`);
  } else {
    // Execute self-targeted or no-target ability immediately
    const { executeAbility } = await import('../../engine/combat/AbilityExecutor.js');
    const player = session.getPlayer(userId);
    if (!player) return;

    const result = executeAbility(abilityId, {
      caster: player,
      allPlayers: session.getAlivePlayers(),
      allEnemies: session.combat.getAliveEnemies(),
    });

    await ctx.editMessageText(result.descriptionFA);
    await ctx.answerCbQuery('');

    // Show free movement
    if (player && !player.freeMovementUsed && !player.cannotMoveThisTurn) {
      await ctx.telegram.sendMessage(
        session.chatId,
        S.FREE_MOVEMENT,
        Markup.inlineKeyboard([
          [
            Markup.button.callback(S.MOVE_FORWARD, 'fm:-1'),
            Markup.button.callback(S.NO_MOVEMENT, 'fm:0'),
            Markup.button.callback(S.MOVE_BACKWARD, 'fm:1'),
          ],
        ]),
      );
    } else {
      await advanceBattleTurn(ctx, session);
    }
  }
}

async function handleConsumableAction(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  if (!session.combat) return;

  const consumableId = parts[2];
  const player = session.getPlayer(userId);
  if (!player) return;

  // Check if consumable needs ally target (warm_food)
  if (consumableId === 'warm_food') {
    // Show ally selection
    session.setPendingAction({
      playerId: userId,
      actionType: ActionType.USE_CONSUMABLE,
      step: 0,
      remainingChoices: [
        { type: 'target_ally', labelFA: 'متحد را انتخاب کنید', options: [] },
      ],
      collectedChoices: { consumableId },
    });

    const allies = session.getAlivePlayers();
    const buttons = allies.map((ally) => ({
      text: `${ally.nameFA} (${S.HP}: ${ally.hp}/${ally.maxHp})`,
      callback_data: `t:a:${ally.userId}`,
    }));

    const buttonRows: any[] = [];
    for (let i = 0; i < buttons.length; i += 2) {
      buttonRows.push(buttons.slice(i, i + 2));
    }

    await ctx.editMessageReplyMarkup({ inline_keyboard: buttonRows });
    await ctx.answerCbQuery('متحد را انتخاب کنید');
  } else {
    // Execute immediately
    const { executeConsumable } = await import('../../engine/combat/ConsumableExecutor.js');
    const result = executeConsumable(consumableId, player);

    await ctx.editMessageText(result.descriptionFA);
    await ctx.answerCbQuery('');

    // Show free movement
    if (player && !player.freeMovementUsed && !player.cannotMoveThisTurn) {
      await ctx.telegram.sendMessage(
        session.chatId,
        S.FREE_MOVEMENT,
        Markup.inlineKeyboard([
          [
            Markup.button.callback(S.MOVE_FORWARD, 'fm:-1'),
            Markup.button.callback(S.NO_MOVEMENT, 'fm:0'),
            Markup.button.callback(S.MOVE_BACKWARD, 'fm:1'),
          ],
        ]),
      );
    } else {
      await advanceBattleTurn(ctx, session);
    }
  }
}

async function handleUpgrade(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  const action = parts[1]; // mastery, shop, done
  const targetUserId = parseInt(parts[2]);

  // Only the player can upgrade themselves
  if (userId !== targetUserId) {
    await ctx.answerCbQuery('فقط خودتان می‌توانید ارتقا کنید');
    return;
  }

  const player = session.getPlayer(userId);
  if (!player) {
    await ctx.answerCbQuery('');
    return;
  }

  switch (action) {
    case 'mastery': {
      if (player.xp < 10) {
        await ctx.answerCbQuery('تجربه کافی ندارید');
        return;
      }

      // Roll mastery dice
      const { rollMastery } = await import('../../engine/phases/UpgradePhase.js');
      const result = rollMastery(player);

      await ctx.answerCbQuery('تاس کارکشتگی انداخته شد');

      const abilityMessage = result.abilityUnlocked
        ? `توانایی شماره ${result.unlockIndex} باز شد!`
        : 'توانایی جدیدی باز نشد.';

      await ctx.telegram.sendMessage(
        session.chatId,
        [
          `${player.nameFA}: ${S.MASTERY_ROLL.replace('{total}', String(result.total))}`,
          abilityMessage,
        ].join('\n'),
      );
      break;
    }
    case 'shop': {
      // TODO: Implement shop interface
      await ctx.answerCbQuery('فروشگاه هنوز پیاده‌سازی نشده است');
      break;
    }
    case 'done': {
      await ctx.answerCbQuery('ارتقا تمام شد');
      await ctx.editMessageText(`✅ ${player.nameFA} ارتقا را تمام کرد.`);

      // Check if all players are done
      // For now, just transition to rest phase after first player
      // TODO: Implement proper tracking of who's done
      await ctx.telegram.sendMessage(
        session.chatId,
        'همه بازیکنان ارتقا را تمام کردند.',
        Markup.inlineKeyboard([
          [Markup.button.callback(`ادامه به ${S.PHASE_REST}`, 'cmd:to_rest')],
        ]),
      );
      break;
    }
  }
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

  // Player turn - show action buttons
  const player = next.combatant as import('../../engine/entities/Player.js').Player;
  await sendBattleActionButtons(ctx, session, player);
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

// ── Lobby Message Update ──

async function updateLobbyMessage(ctx: Context, session: GameSession): Promise<void> {
  // Get taken characters
  const takenCharacters = new Set(
    Array.from(session.players.values()).map((p) => p.characterId),
  );

  // Build list of joined players
  const playerList = Array.from(session.players.values())
    .map((p) => `${p.userName} - ${S.CHARACTER[p.characterId]}`)
    .join('\n');

  // Build character selection buttons for available characters
  const availableChars = CHARACTERS.filter((c) => !takenCharacters.has(c.id));
  const characterButtons = availableChars.map((char) =>
    Markup.button.callback(
      `${char.nameFA} (${char.roleFA})`,
      `join:${char.id}`,
    ),
  );

  // Organize buttons in rows of 2
  const buttonRows: any[] = [];
  for (let i = 0; i < characterButtons.length; i += 2) {
    buttonRows.push(characterButtons.slice(i, i + 2));
  }

  // Add start game button at the bottom
  buttonRows.push([Markup.button.callback(S.START_GAME, 'cmd:start_game')]);

  const message = [
    S.GAME_CREATED,
    '',
    playerList ? `بازیکنان:\n${playerList}\n` : '',
    S.PICK_CHARACTER,
  ].join('\n');

  await ctx.editMessageText(message, Markup.inlineKeyboard(buttonRows));
}

// ── Battle Action Buttons ──

async function sendBattleActionButtons(
  ctx: Context,
  session: GameSession,
  player: import('../../engine/entities/Player.js').Player,
): Promise<void> {
  if (!session.combat) return;

  const { canAttackFromPosition } = await import('../../engine/combat/DamageCalculator.js');

  const buttons: any[] = [];

  // Attack button
  if (canAttackFromPosition(player)) {
    buttons.push(Markup.button.callback(`⚔️ ${S.ATTACK}`, 'action:attack'));
  }

  // Abilities
  const { getCharacterAbilities } = await import('../../data/abilityRegistry.js');
  const abilities = getCharacterAbilities(player.characterId);

  for (let i = 0; i < abilities.length; i++) {
    const ability = abilities[i];

    // Check if unlocked
    if (!player.isAbilityUnlocked(i)) continue;

    // Check if usable (not on cooldown or already used if LIMITED)
    if (!player.isAbilityUsable(ability.id)) continue;

    // Check position requirement
    if (ability.positionRequirement && !ability.positionRequirement.includes(player.position)) {
      continue;
    }

    buttons.push(
      Markup.button.callback(
        `✨ ${ability.nameFA}`,
        `action:ability:${ability.id}`,
      ),
    );
  }

  // Reposition button
  buttons.push(Markup.button.callback(`🔄 ${S.REPOSITION}`, 'action:reposition'));

  // Defend button
  buttons.push(Markup.button.callback(`🛡️ ${S.DEFEND}`, 'action:defend'));

  // Consumables
  for (const consumable of player.consumables) {
    buttons.push(
      Markup.button.callback(
        `🧪 ${consumable.nameFA}`,
        `action:consumable:${consumable.id}`,
      ),
    );
  }

  // Organize into rows of 2
  const buttonRows: any[] = [];
  for (let i = 0; i < buttons.length; i += 2) {
    buttonRows.push(buttons.slice(i, i + 2));
  }

  await ctx.telegram.sendMessage(
    session.chatId,
    [
      `${S.YOUR_TURN.replace('{name}', player.nameFA)}`,
      `${S.HP}: ${player.hp}/${player.maxHp} | ${S.POSITION}: ${player.position}`,
    ].join('\n'),
    Markup.inlineKeyboard(buttonRows),
  );
}

// ── Upgrade Phase ──

async function sendUpgradeOptions(ctx: Context, session: GameSession): Promise<void> {
  // Send upgrade options to each player
  for (const player of session.getAllPlayers()) {
    const buttons: any[] = [];

    // Mastery dice purchase
    if (player.xp >= 10) {
      buttons.push(
        Markup.button.callback(
          `${S.BUY_XP_DICE} (10 XP)`,
          `upgrade:mastery:${player.userId}`,
        ),
      );
    }

    // Shop
    buttons.push(
      Markup.button.callback(`${S.SHOP_TITLE}`, `upgrade:shop:${player.userId}`),
    );

    // Done with upgrade
    buttons.push(
      Markup.button.callback('✅ پایان ارتقا', `upgrade:done:${player.userId}`),
    );

    const buttonRows: any[] = [];
    for (let i = 0; i < buttons.length; i += 1) {
      buttonRows.push([buttons[i]]);
    }

    await ctx.telegram.sendMessage(
      session.chatId,
      [
        `📊 ${player.nameFA}:`,
        `${S.XP}: ${player.xp}`,
        `پشیز: ${player.coins} | آهن‌پاره: ${player.ironScraps}`,
      ].join('\n'),
      Markup.inlineKeyboard(buttonRows),
    );
  }
}

// ── Rest Phase ──

async function startRestPhase(ctx: Context, session: GameSession): Promise<void> {
  const { resolveRest } = await import('../../engine/phases/RestPhase.js');

  const results = resolveRest(session.getAllPlayers());

  const messages = results.map((r) =>
    S.REST_HEALED.replace('{player}', r.playerName).replace('{hp}', String(r.hpAfter)),
  );

  await ctx.telegram.sendMessage(
    session.chatId,
    [
      `💤 ${S.PHASE_REST}`,
      '',
      ...messages,
    ].join('\n'),
    Markup.inlineKeyboard([
      [Markup.button.callback('ادامه به مرحله‌ی بعد', 'cmd:next_stage')],
    ]),
  );
}
