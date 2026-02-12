import { Context, Markup } from 'telegraf';
import { GameContext, getSession, createSession } from '../middleware/sessionMiddleware.js';
import { S } from '../../data/strings.js';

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
    const botInfo = await ctx.telegram.getMe();
    const message = S.GAME_CREATED.replace('{botUsername}', botInfo.username || 'bot');

    await ctx.reply(
      message,
      Markup.inlineKeyboard([
        Markup.button.callback(S.START_GAME, 'cmd:start_game'),
      ]),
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
      `برای بازی از @botname استفاده کنید.`,
    ].join('\n');

    await ctx.reply(help);
  });
}
