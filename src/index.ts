import 'dotenv/config';
import { createBot } from './bot/bot.js';
import { renderer } from './renderer/Renderer.js';

async function main() {
  
  const token = process.env.BOT_TOKEN;
  if (!token) {
    console.error('BOT_TOKEN environment variable is not set.');
    console.error('Create a .env file with BOT_TOKEN=your_token_here');
    process.exit(1);
  }

  // Initialize renderer (load fonts and sprites)
  await renderer.init();

  // Create and launch bot
  const bot = createBot(token);

  // Enable graceful shutdown
  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));

  console.log('🎮 عمق تاریکی - Starting bot...');
  bot.launch(()=>console.log('✅ Bot is running!')).catch((err) => {
    console.error('Failed to launch bot:', err);
  });
  
}

main().catch(console.error);
