import { Context, Markup } from 'telegraf';
import { GameContext, getSession, createSession } from '../middleware/sessionMiddleware.js';
import { S } from '../../data/strings.js';
import { CHARACTERS } from '../../data/characters.js';

export function registerStartCommand(bot: any): void {
  bot.command('start', async (ctx: GameContext) => {
    if (!ctx.chat || ctx.chat.type === 'private') {
      await ctx.reply('این بات فقط در گروه‌ها کار می‌کند.');
      return;
    }

    const chatId = ctx.chat.id;
    const existing = getSession(chatId);

    if (existing) {
      await ctx.reply(S.GAME_ALREADY_EXISTS);
      return;
    }

    const session = createSession(chatId);

    // Build character selection buttons
    const characterButtons = CHARACTERS.map((char) =>
      Markup.button.callback(
        `${char.nameFA} (${char.roleFA})`,
        `join:${char.id}`,
      ),
    );

    // Organize buttons in rows of 2
    const buttonRows: any[] = [];
    for (let i = 0; i < characterButtons.length; i += 3) {
      buttonRows.push(characterButtons.slice(i, i + 3));
    }

    // Add start game button at the bottom
    buttonRows.push([Markup.button.callback(S.START_GAME, 'cmd:start_game')]);

    await ctx.reply(
      [S.GAME_CREATED, '', S.PICK_CHARACTER].join('\n'),
      Markup.inlineKeyboard(buttonRows),
    );
  });

  bot.command('status', async (ctx: GameContext) => {
    if (!ctx.gameSession) {
      await ctx.reply(S.NO_ACTIVE_GAME);
      return;
    }

    const session = ctx.gameSession;
    const playerList = session
      .getAllPlayers()
      .map((p) => `${p.userName} - ${S.CHARACTER[p.characterId]} (${S.HP}: ${p.hp}/${p.maxHp})`)
      .join('\n');

    const phaseNames: Record<string, string> = {
      lobby: 'لابی',
      crossroads: S.PHASE_CROSSROADS,
      battle: S.PHASE_BATTLE,
      reward: S.PHASE_REWARD,
      upgrade: S.PHASE_UPGRADE,
      rest: S.PHASE_REST,
      game_over: 'پایان بازی',
    };

    const status = [
      `🎮 ${S.GAME_NAME}`,
      `مرحله: ${session.stage} - ${phaseNames[session.phase] || session.phase}`,
      '',
      'بازیکنان:',
      playerList || '(هنوز کسی نپیوسته)',
    ].join('\n');

    await ctx.reply(status);
  });

  bot.command('help', async (ctx: Context) => {
    const help = [
      `📖 ${S.GAME_NAME}`,
      '',
      'دستورات:',
      '/start - ساخت بازی جدید',
      '/status - وضعیت بازی',
      '/help - راهنما',
      '',
      'از دکمه‌های زیر پیام‌ها برای بازی استفاده کنید.',
    ].join('\n');

    await ctx.reply(help);
  });
}
