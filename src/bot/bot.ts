import { Telegraf } from 'telegraf';
import { GameContext, sessionMiddleware } from './middleware/sessionMiddleware.js';
import { registerStartCommand } from './commands/startCommand.js';
import { registerInlineHandler } from './inline/inlineRouter.js';
import { registerCallbackHandler } from './callbacks/callbackRouter.js';
import { HttpProxyAgent } from 'http-proxy-agent';

export function createBot(token: string): Telegraf<GameContext> {
  const bot = new Telegraf<GameContext>(token, {
    // use httpproxy if this is local 
    // telegram: {
    //   agent: process.env.NODE_ENV === 'development' && process.env.HTTP_PROXY 
    //     ? new HttpProxyAgent(process.env.HTTP_PROXY) 
    //     : undefined,
    // },
    
  });

  // Middleware
  bot.use(sessionMiddleware());

  // Commands
  registerStartCommand(bot);

  // Inline queries
  registerInlineHandler(bot);

  // Callback queries (inline keyboard buttons)
  registerCallbackHandler(bot);

  // Error handling
  bot.catch((err: any, ctx: GameContext) => {
    console.error('Bot error:', err);
  });

  return bot;
}
