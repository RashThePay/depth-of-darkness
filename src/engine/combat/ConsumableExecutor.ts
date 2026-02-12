import { Player } from '../entities/Player.js';
import { ActionResult } from '../../types/combat.js';
import { rollDie, rollSpec } from '../dice.js';

/**
 * Execute consumable usage
 */
export function executeConsumable(
  consumableId: string,
  user: Player,
  target?: Player,
): ActionResult {
  const result: ActionResult = {
    descriptionFA: '',
    diceRolls: [],
    damageDealt: [],
    healingDone: [],
    statusesApplied: [],
    movements: [],
    kills: [],
    triggeredReactions: [],
  };

  // Find and remove consumable from player inventory
  const consumableIndex = user.consumables.findIndex((c) => c.id === consumableId);
  if (consumableIndex === -1) {
    result.descriptionFA = 'مصرفی پیدا نشد';
    return result;
  }

  const consumable = user.consumables[consumableIndex];
  user.consumables.splice(consumableIndex, 1);

  // Execute based on consumable ID
  switch (consumableId) {
    case 'simple_bandage': {
      const roll = rollDie('d6');
      const healAmount = roll + 2;
      user.heal(healAmount);
      result.healingDone.push({
        targetId: String(user.userId),
        targetName: user.nameFA,
        amount: healAmount,
      });
      result.descriptionFA = `🩹 ${user.nameFA}: ${consumable.nameFA}\n${healAmount} جان گرفت (تاس: ${roll})`;
      break;
    }

    case 'strong_potion': {
      const roll1 = rollDie('d8');
      const roll2 = rollDie('d8');
      const healAmount = roll1 + roll2;
      user.heal(healAmount);
      result.healingDone.push({
        targetId: String(user.userId),
        targetName: user.nameFA,
        amount: healAmount,
      });
      result.descriptionFA = `🧪 ${user.nameFA}: ${consumable.nameFA}\n${healAmount} جان گرفت (تاس: ${roll1}, ${roll2})`;
      break;
    }

    case 'healing_medicine': {
      if (user.hp < 10) {
        const healAmount = 20 - user.hp;
        user.heal(healAmount);
        result.healingDone.push({
          targetId: String(user.userId),
          targetName: user.nameFA,
          amount: healAmount,
        });
        result.descriptionFA = `💊 ${user.nameFA}: ${consumable.nameFA}\nبه جان کامل رسید`;
      } else {
        result.descriptionFA = `💊 ${user.nameFA}: ${consumable.nameFA}\nجان کافی است، مصرفی استفاده نشد`;
        // Add it back since it wasn't used
        user.consumables.push(consumable);
      }
      break;
    }

    case 'antiseptic_ointment': {
      user.clearNegativeStatuses();
      user.heal(3);
      result.healingDone.push({
        targetId: String(user.userId),
        targetName: user.nameFA,
        amount: 3,
      });
      result.descriptionFA = `🧴 ${user.nameFA}: ${consumable.nameFA}\nپاکسازی شد و ۳ جان گرفت`;
      break;
    }

    case 'warm_food': {
      const roll1 = rollDie('d6');
      user.heal(roll1);
      result.healingDone.push({
        targetId: String(user.userId),
        targetName: user.nameFA,
        amount: roll1,
      });

      if (target && target.userId !== user.userId) {
        const roll2 = rollDie('d6');
        target.heal(roll2);
        result.healingDone.push({
          targetId: String(target.userId),
          targetName: target.nameFA,
          amount: roll2,
        });
        result.descriptionFA = `🍲 ${user.nameFA}: ${consumable.nameFA}\n${user.nameFA} ${roll1} جان، ${target.nameFA} ${roll2} جان گرفتند`;
      } else {
        result.descriptionFA = `🍲 ${user.nameFA}: ${consumable.nameFA}\n${roll1} جان گرفت`;
      }
      break;
    }

    default:
      result.descriptionFA = `${user.nameFA}: ${consumable.nameFA}\n(این مصرفی هنوز کامل پیاده‌سازی نشده است)`;
  }

  return result;
}
