import { DamageType, CharacterId } from '../../types/enums.js';
import { CharacterDefinition, DiceSpec, EquipmentDefinition, ConsumableDefinition } from '../../types/game.js';
import { Combatant } from './Combatant.js';

export class Player extends Combatant {
  readonly entityId: string;
  readonly nameFA: string;
  readonly userId: number;
  readonly userName: string;
  readonly characterId: CharacterId;
  readonly character: CharacterDefinition;

  agility: number;
  baseAgility: number;

  // Resources
  xp: number = 0;
  coins: number = 0;
  ironScraps: number = 0;

  // Mastery
  masteryDice: DiceSpec[] = [];
  unlockedAbilities: number = 0; // 0, 1, 2, or 3

  // Inventory
  equipment: EquipmentDefinition[] = [];
  consumables: ConsumableDefinition[] = [];

  // Combat state
  usedLimitedAbilities: Set<string> = new Set();
  usedConditionalCooldowns: Map<string, number> = new Map();
  cannotHealThisTurn: boolean = false;
  cannotMoveThisTurn: boolean = false;
  cannotAttackThisTurn: boolean = false;
  extraDamageNext: number = 0;
  freeMovementUsed: boolean = false;

  // Battle-level state
  usedLuckyCoin: boolean = false;
  guardianNecklaceUsed: boolean = false;

  constructor(
    userId: number,
    userName: string,
    character: CharacterDefinition,
    position: number = 1,
  ) {
    super(character.baseHP, character.resistances, position);
    this.entityId = `player_${userId}`;
    this.userId = userId;
    this.userName = userName;
    this.characterId = character.id;
    this.character = character;
    this.nameFA = userName;
    this.agility = character.agility;
    this.baseAgility = character.agility;
  }

  get maxConsumableSlots(): number {
    return this.hasEquipment('big_bag') ? 8 : 5;
  }

  get maxEquipmentSlots(): number {
    return 3;
  }

  hasEquipment(id: string): boolean {
    return this.equipment.some((e) => e.id === id);
  }

  addEquipment(item: EquipmentDefinition): boolean {
    if (this.equipment.length >= this.maxEquipmentSlots) return false;
    this.equipment.push(item);
    this.applyEquipmentPassives(item);
    return true;
  }

  removeEquipment(id: string): EquipmentDefinition | null {
    const idx = this.equipment.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const item = this.equipment.splice(idx, 1)[0];
    this.removeEquipmentPassives(item);
    return item;
  }

  addConsumable(item: ConsumableDefinition): boolean {
    if (this.consumables.length >= this.maxConsumableSlots) return false;
    this.consumables.push(item);
    return true;
  }

  removeConsumable(id: string): ConsumableDefinition | null {
    const idx = this.consumables.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    return this.consumables.splice(idx, 1)[0];
  }

  isAbilityUnlocked(abilityIndex: number): boolean {
    // First 3 abilities (0,1,2) are always unlocked
    // Abilities 3,4,5 unlock with mastery (unlockedAbilities 1,2,3)
    if (abilityIndex < 3) return true;
    return this.unlockedAbilities >= abilityIndex - 2;
  }

  isAbilityUsable(abilityId: string): boolean {
    if (this.usedLimitedAbilities.has(abilityId)) return false;
    const cooldown = this.usedConditionalCooldowns.get(abilityId);
    if (cooldown !== undefined && cooldown > 0) return false;
    return true;
  }

  resetBattleState(): void {
    this.usedLimitedAbilities.clear();
    this.usedConditionalCooldowns.clear();
    this.defending = false;
    this.damageReductionUntilNextTurn = 0;
    this.temporaryDamageModifier = 0;
    this.temporaryResistanceBonus = 0;
    this.skipNextTurn = false;
    this.lockedTurns = 0;
    this.cannotHealThisTurn = false;
    this.cannotMoveThisTurn = false;
    this.cannotAttackThisTurn = false;
    this.extraDamageNext = 0;
    this.freeMovementUsed = false;
    this.usedLuckyCoin = false;
    this.guardianNecklaceUsed = false;
    this.removeAllStatusEffects();
    this.tookDamageThisRound = false;
    this.tookDamageLastRound = false;
  }

  resetTurnState(): void {
    this.cannotHealThisTurn = false;
    this.cannotMoveThisTurn = false;
    this.cannotAttackThisTurn = false;
    this.freeMovementUsed = false;
  }

  tickCooldowns(): void {
    for (const [id, rounds] of this.usedConditionalCooldowns) {
      if (rounds > 0) {
        this.usedConditionalCooldowns.set(id, rounds - 1);
      }
      if (rounds <= 1) {
        this.usedConditionalCooldowns.delete(id);
      }
    }
  }

  revive(hp: number = 5): void {
    this.hp = hp;
    this.removeAllStatusEffects();
  }

  private applyEquipmentPassives(item: EquipmentDefinition): void {
    switch (item.id) {
      case 'heavy_armor':
        this.resistances[DamageType.WOUND] += 3;
        this.agility -= 2;
        break;
      case 'smoky_cloak':
        this.resistances[DamageType.BURN] += 3;
        break;
      case 'infirmary_mask':
        this.resistances[DamageType.SICKNESS] += 4;
        break;
      case 'heavy_helmet':
        this.resistances[DamageType.DAZE] += 4;
        break;
      case 'leather_outfit':
        this.resistances[DamageType.WOUND] += 1;
        this.resistances[DamageType.BURN] += 1;
        this.resistances[DamageType.SICKNESS] += 1;
        this.resistances[DamageType.DAZE] += 1;
        break;
    }
  }

  private removeEquipmentPassives(item: EquipmentDefinition): void {
    switch (item.id) {
      case 'heavy_armor':
        this.resistances[DamageType.WOUND] -= 3;
        this.agility += 2;
        break;
      case 'smoky_cloak':
        this.resistances[DamageType.BURN] -= 3;
        break;
      case 'infirmary_mask':
        this.resistances[DamageType.SICKNESS] -= 4;
        break;
      case 'heavy_helmet':
        this.resistances[DamageType.DAZE] -= 4;
        break;
      case 'leather_outfit':
        this.resistances[DamageType.WOUND] -= 1;
        this.resistances[DamageType.BURN] -= 1;
        this.resistances[DamageType.SICKNESS] -= 1;
        this.resistances[DamageType.DAZE] -= 1;
        break;
    }
  }
}
