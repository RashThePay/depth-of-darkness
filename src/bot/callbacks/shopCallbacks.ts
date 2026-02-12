import { Context } from 'telegraf';
import { GameSession } from '../../engine/GameSession.js';
import { S } from '../../data/strings.js';
import { rollShopPrice, ShopRoll } from '../../engine/phases/UpgradePhase.js';
import { getEquipmentById } from '../../data/equipment.js';
import { getConsumableById } from '../../data/consumables.js';

export async function handleShopCallback(
  ctx: Context,
  session: GameSession,
  parts: string[],
  userId: number,
): Promise<void> {
  const action = parts[1]; // 'buy', 'discard'
  const itemId = parts[2];

  const player = session.getPlayer(userId);
  if (!player) {
    await ctx.answerCbQuery('بازیکن یافت نشد');
    return;
  }

  switch (action) {
    case 'buy_eq': {
      const equipment = getEquipmentById(itemId);
      if (!equipment) {
        await ctx.answerCbQuery('کالا یافت نشد');
        return;
      }

      const { roll, modifier, adjustedPrice } = rollShopPrice(equipment.priceIron);

      if (modifier === ShopRoll.UNAVAILABLE) {
        await ctx.answerCbQuery(`${equipment.nameFA}: ${S.SHOP_UNAVAILABLE} (تاس: ${roll})`);
        return;
      }

      if (adjustedPrice > player.ironScraps) {
        await ctx.answerCbQuery(S.NOT_ENOUGH_CURRENCY);
        return;
      }

      if (!player.addEquipment(equipment)) {
        await ctx.answerCbQuery('جای تجهیزات پر است');
        return;
      }

      player.ironScraps -= adjustedPrice;
      await ctx.answerCbQuery(`${equipment.nameFA} خریداری شد (${adjustedPrice} آهن‌پاره)`);
      break;
    }

    case 'buy_con': {
      const consumable = getConsumableById(itemId);
      if (!consumable) {
        await ctx.answerCbQuery('کالا یافت نشد');
        return;
      }

      const { roll, modifier, adjustedPrice } = rollShopPrice(consumable.priceCoins);

      if (modifier === ShopRoll.UNAVAILABLE) {
        await ctx.answerCbQuery(`${consumable.nameFA}: ${S.SHOP_UNAVAILABLE} (تاس: ${roll})`);
        return;
      }

      if (adjustedPrice > player.coins) {
        await ctx.answerCbQuery(S.NOT_ENOUGH_CURRENCY);
        return;
      }

      if (!player.addConsumable(consumable)) {
        await ctx.answerCbQuery('جای مصرفی پر است');
        return;
      }

      player.coins -= adjustedPrice;
      await ctx.answerCbQuery(`${consumable.nameFA} خریداری شد (${adjustedPrice} پشیز)`);
      break;
    }

    case 'discard': {
      const removed = player.removeEquipment(itemId) || player.removeConsumable(itemId);
      if (removed) {
        await ctx.answerCbQuery('دور انداخته شد');
      } else {
        await ctx.answerCbQuery('کالا یافت نشد');
      }
      break;
    }
  }
}
