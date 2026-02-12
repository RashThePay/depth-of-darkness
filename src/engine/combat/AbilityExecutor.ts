import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { DamageType, ActionType } from '../../types/enums.js';
import { ActionResult, DamageEntry } from '../../types/combat.js';
import { getAbilityById } from '../../data/abilityRegistry.js';
import { AbilityType } from '../../types/game.js';
import { rollDie } from '../dice.js';

export interface AbilityExecutionContext {
  caster: Player;
  target?: Enemy | Player;
  allPlayers: Player[];
  allEnemies: Enemy[];
  damageType?: DamageType;
  subChoices?: Record<string, string>;
}

/**
 * Execute an ability and return the action result
 */
export function executeAbility(
  abilityId: string,
  context: AbilityExecutionContext,
): ActionResult {
  const ability = getAbilityById(abilityId);
  if (!ability) {
    return createEmptyResult('توانایی پیدا نشد');
  }

  const { caster } = context;

  // Mark ability as used
  if (ability.type === AbilityType.LIMITED) {
    caster.usedLimitedAbilities.add(abilityId);
  } else if (ability.type === AbilityType.CONDITIONAL && ability.cooldownRounds) {
    caster.usedConditionalCooldowns.set(abilityId, ability.cooldownRounds);
  }

  // Execute ability based on ID
  // This is a simplified implementation - each ability would have its own logic
  return executeAbilityLogic(abilityId, ability.nameFA, context);
}

function executeAbilityLogic(
  abilityId: string,
  abilityName: string,
  context: AbilityExecutionContext,
): ActionResult {
  const { caster, target, allPlayers, allEnemies, damageType, subChoices } = context;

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

  // ══════════════════════════════════════════════════════════════
  // LEPER ABILITIES
  // ══════════════════════════════════════════════════════════════
  if (abilityId === 'leper_heavy_strike' && target && target instanceof Enemy) {
    const roll = rollDie('d20');
    const baseDamage = roll + 4;
    const finalDamage = Math.max(0, baseDamage - (target.resistances[damageType || DamageType.WOUND] || 0));

    target.takeDamage(finalDamage);
    result.damageDealt.push({
      targetId: target.entityId,
      targetName: target.nameFA,
      amount: finalDamage,
      type: damageType || DamageType.WOUND,
      rawRoll: roll,
      positionMod: 4,
      resistanceReduction: target.resistances[damageType || DamageType.WOUND] || 0,
    });

    if (!target.isAlive) result.kills.push(target.entityId);
    result.descriptionFA = `⚔️ ${caster.nameFA}: ${abilityName}\n${target.nameFA} ${finalDamage} آسیب خورد (تاس: ${roll})`;
  }

  else if (abilityId === 'leper_endurance') {
    caster.defenseBonus = 6;
    result.descriptionFA = `🛡️ ${caster.nameFA}: ${abilityName}\nدفاع قوی فعال شد (-۶ آسیب)`;
  }

  else if (abilityId === 'leper_tainted_touch' && target && target instanceof Enemy) {
    const roll = rollDie('d20');
    const baseDamage = roll;
    const finalDamage = Math.max(0, baseDamage - (target.resistances[DamageType.WOUND] || 0));

    target.takeDamage(finalDamage);
    target.applyStatusEffect({ type: DamageType.BURN, stacks: 2 });

    result.damageDealt.push({
      targetId: target.entityId,
      targetName: target.nameFA,
      amount: finalDamage,
      type: DamageType.WOUND,
      rawRoll: roll,
      positionMod: 0,
      resistanceReduction: target.resistances[DamageType.WOUND] || 0,
    });
    result.statusesApplied.push({
      targetId: target.entityId,
      effect: { type: DamageType.BURN, stacks: 2 },
    });

    if (!target.isAlive) result.kills.push(target.entityId);
    result.descriptionFA = `🔥 ${caster.nameFA}: ${abilityName}\n${target.nameFA} ${finalDamage} آسیب و ۲ سوختگی خورد`;
  }

  else if (abilityId === 'leper_fortress') {
    caster.defenseBonus = 10;
    result.descriptionFA = `🏰 ${caster.nameFA}: ${abilityName}\nدفاع مطلق فعال شد (-۱۰ آسیب)`;
  }

  // ══════════════════════════════════════════════════════════════
  // HERBALIST ABILITIES
  // ══════════════════════════════════════════════════════════════
  else if (abilityId === 'herbalist_healing_salve' && target && target instanceof Player) {
    const healAmount = 5;
    target.heal(healAmount);

    result.healingDone.push({
      targetId: String(target.userId),
      targetName: target.nameFA,
      amount: healAmount,
    });
    result.descriptionFA = `💚 ${caster.nameFA}: ${abilityName}\n${target.nameFA} ${healAmount} جان گرفت`;
  }

  else if (abilityId === 'herbalist_poison_arrow' && target && target instanceof Enemy) {
    const roll = rollDie('d20');
    const baseDamage = roll;
    const finalDamage = Math.max(0, baseDamage - (target.resistances[DamageType.WOUND] || 0));

    target.takeDamage(finalDamage);
    target.applyStatusEffect({ type: DamageType.SICKNESS, stacks: 1 });

    result.damageDealt.push({
      targetId: target.entityId,
      targetName: target.nameFA,
      amount: finalDamage,
      type: DamageType.WOUND,
      rawRoll: roll,
      positionMod: 0,
      resistanceReduction: target.resistances[DamageType.WOUND] || 0,
    });
    result.statusesApplied.push({
      targetId: target.entityId,
      effect: { type: DamageType.SICKNESS, stacks: 1 },
    });

    if (!target.isAlive) result.kills.push(target.entityId);
    result.descriptionFA = `🏹 ${caster.nameFA}: ${abilityName}\n${target.nameFA} ${finalDamage} آسیب و ۱ مریضی خورد`;
  }

  else if (abilityId === 'herbalist_herbal_remedy' && target && target instanceof Player) {
    target.clearNegativeStatuses();
    result.descriptionFA = `🌿 ${caster.nameFA}: ${abilityName}\n${target.nameFA} تمیز شد`;
  }

  // ══════════════════════════════════════════════════════════════
  // BANDIT ABILITIES
  // ══════════════════════════════════════════════════════════════
  else if (abilityId === 'bandit_quick_strike' && target && target instanceof Enemy) {
    const roll = rollDie('d20');
    const baseDamage = roll;
    const finalDamage = Math.max(0, baseDamage - (target.resistances[damageType || DamageType.WOUND] || 0));

    target.takeDamage(finalDamage);
    result.damageDealt.push({
      targetId: target.entityId,
      targetName: target.nameFA,
      amount: finalDamage,
      type: damageType || DamageType.WOUND,
      rawRoll: roll,
      positionMod: 0,
      resistanceReduction: target.resistances[damageType || DamageType.WOUND] || 0,
    });

    // Move 1 space (simplified - would need actual movement logic)
    result.descriptionFA = `⚡ ${caster.nameFA}: ${abilityName}\n${target.nameFA} ${finalDamage} آسیب خورد و حرکت کرد`;
    if (!target.isAlive) result.kills.push(target.entityId);
  }

  else if (abilityId === 'bandit_backstab' && target && target instanceof Enemy) {
    const roll = rollDie('d20');
    const baseDamage = roll + 6; // +6 from backstab position bonus
    const finalDamage = Math.max(0, baseDamage - (target.resistances[damageType || DamageType.WOUND] || 0));

    target.takeDamage(finalDamage);
    result.damageDealt.push({
      targetId: target.entityId,
      targetName: target.nameFA,
      amount: finalDamage,
      type: damageType || DamageType.WOUND,
      rawRoll: roll,
      positionMod: 6,
      resistanceReduction: target.resistances[damageType || DamageType.WOUND] || 0,
    });

    if (!target.isAlive) result.kills.push(target.entityId);
    result.descriptionFA = `🗡️ ${caster.nameFA}: ${abilityName}\n${target.nameFA} ${finalDamage} آسیب خورد (تاس: ${roll})`;
  }

  // ══════════════════════════════════════════════════════════════
  // GENERIC/FALLBACK - Basic damage ability
  // ══════════════════════════════════════════════════════════════
  else if (target && target instanceof Enemy) {
    const roll = rollDie('d20');
    const baseDamage = roll + 2;
    const finalDamage = Math.max(0, baseDamage - (target.resistances[damageType || DamageType.WOUND] || 0));

    target.takeDamage(finalDamage);
    result.damageDealt.push({
      targetId: target.entityId,
      targetName: target.nameFA,
      amount: finalDamage,
      type: damageType || DamageType.WOUND,
      rawRoll: roll,
      positionMod: 2,
      resistanceReduction: target.resistances[damageType || DamageType.WOUND] || 0,
    });

    if (!target.isAlive) result.kills.push(target.entityId);
    result.descriptionFA = `✨ ${caster.nameFA}: ${abilityName}\n${target.nameFA} ${finalDamage} آسیب خورد`;
  }

  else {
    result.descriptionFA = `✨ ${caster.nameFA}: ${abilityName}\n(این توانایی هنوز کامل پیاده‌سازی نشده است)`;
  }

  return result;
}

function createEmptyResult(description: string): ActionResult {
  return {
    descriptionFA: description,
    diceRolls: [],
    damageDealt: [],
    healingDone: [],
    statusesApplied: [],
    movements: [],
    kills: [],
    triggeredReactions: [],
  };
}
