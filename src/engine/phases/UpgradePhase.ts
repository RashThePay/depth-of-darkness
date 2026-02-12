import { DieType } from '../../types/enums.js';
import { DiceSpec, DiceRollResult } from '../../types/game.js';
import { Player } from '../entities/Player.js';
import { rollDie, rollSpec } from '../dice.js';

// ── Mastery ──

const MASTERY_COSTS: Record<DieType, number> = {
  d4: 0, // not used for mastery
  d6: 10,
  d8: 20,
  d10: 30,
  d12: 40,
  d20: 50,
};

const MASTERY_THRESHOLDS = [20, 30, 40];

export function buyMasteryDie(player: Player, die: DieType): boolean {
  const cost = MASTERY_COSTS[die];
  if (cost === 0 || player.xp < cost) return false;

  player.xp -= cost;
  player.masteryDice.push({ count: 1, die });
  return true;
}

export interface MasteryRollResult {
  rolls: DiceRollResult[];
  total: number;
  abilityUnlocked: boolean;
  unlockIndex: number; // which ability was unlocked (1, 2, or 3)
}

export function rollMastery(player: Player): MasteryRollResult {
  if (player.masteryDice.length === 0) {
    return { rolls: [], total: 0, abilityUnlocked: false, unlockIndex: 0 };
  }

  const rolls: DiceRollResult[] = [];
  let total = 0;

  for (const spec of player.masteryDice) {
    const roll = rollSpec(spec);
    rolls.push(roll);
    total += roll.total;
  }

  // Check thresholds
  const currentUnlocked = player.unlockedAbilities;
  let abilityUnlocked = false;
  let unlockIndex = 0;

  if (currentUnlocked < 3 && total >= MASTERY_THRESHOLDS[currentUnlocked]) {
    player.unlockedAbilities++;
    abilityUnlocked = true;
    unlockIndex = player.unlockedAbilities;
    // Clear mastery dice after unlocking
    player.masteryDice = [];
  }

  return { rolls, total, abilityUnlocked, unlockIndex };
}

// ── Shop ──

export enum ShopRoll {
  UNAVAILABLE = 1,
  DOUBLE_PRICE = 2,
  MARKUP = 3,
  NORMAL = 4,
  HALF_PRICE = 5,
  FREE_WITH_PURCHASE = 6,
}

export interface ShopItemResult {
  itemId: string;
  roll: number;
  modifier: ShopRoll;
  adjustedPrice: number;
  originalPrice: number;
}

export function rollShopPrice(basePrice: number): { roll: number; modifier: ShopRoll; adjustedPrice: number } {
  const roll = rollDie('d6') as ShopRoll;

  let adjustedPrice: number;
  switch (roll) {
    case ShopRoll.UNAVAILABLE:
      adjustedPrice = -1; // unavailable
      break;
    case ShopRoll.DOUBLE_PRICE:
      adjustedPrice = basePrice * 2;
      break;
    case ShopRoll.MARKUP:
      adjustedPrice = Math.ceil(basePrice * 1.3);
      break;
    case ShopRoll.NORMAL:
      adjustedPrice = basePrice;
      break;
    case ShopRoll.HALF_PRICE:
      adjustedPrice = Math.floor(basePrice / 2);
      break;
    case ShopRoll.FREE_WITH_PURCHASE:
      adjustedPrice = 0; // free with more expensive item
      break;
    default:
      adjustedPrice = basePrice;
  }

  return { roll, modifier: roll, adjustedPrice };
}

export function canPlayerBuyEquipment(player: Player): boolean {
  return player.equipment.length < player.maxEquipmentSlots;
}

export function canPlayerBuyConsumable(player: Player): boolean {
  return player.consumables.length < player.maxConsumableSlots;
}
