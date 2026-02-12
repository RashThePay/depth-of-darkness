import {
  DamageType,
  DieType,
  AbilityType,
  TargetingStrategy,
  LocationId,
  CharacterId,
} from './enums.js';

// ── Dice ──

export interface DiceSpec {
  count: number;
  die: DieType;
}

export interface DiceRollResult {
  spec: DiceSpec;
  rolls: number[];
  total: number;
}

// ── Resistances ──

export interface Resistances {
  [DamageType.WOUND]: number;
  [DamageType.BURN]: number;
  [DamageType.SICKNESS]: number;
  [DamageType.DAZE]: number;
}

// ── Status Effects ──

export interface StatusEffect {
  type: DamageType;
  remainingTurns: number;
  tickDamage?: DiceSpec;
  attackModifier?: number;
  skipNextTurn?: boolean;
}

// ── Location ──

export interface LocationDefinition {
  id: LocationId;
  nameFA: string;
  descriptionFA: string;
  diceValue: number;
  trapType: DamageType | null;
}

// ── Character ──

export interface CharacterDefinition {
  id: CharacterId;
  nameFA: string;
  descriptionFA: string;
  roleFA: string;
  baseHP: number;
  agility: number;
  resistances: Resistances;
  abilityIds: string[];
}

// ── Ability ──

export interface AbilityDefinition {
  id: string;
  characterId: CharacterId;
  nameFA: string;
  descriptionFA: string;
  type: AbilityType;
  locked: boolean;
  unlockOrder: number; // 1, 2, 3 for locked; 0 for starting
  positionRequirement?: number[];
  cooldownRounds?: number;
}

// ── Enemy ──

export interface AttackDefinition {
  dice: DiceSpec[];
  damageType: DamageType;
  flatBonus: number;
}

export interface ConditionalBehavior {
  condition: 'hp_below' | 'hp_above' | 'took_damage_this_round' | 'is_dazed' | 'no_enemy_in_pos_1' | 'target_hp_below' | 'damage_above';
  threshold?: number;
  override?: Partial<EnemyBehavior>;
}

export interface PeriodicBehavior {
  everyNRounds: number;
  action: 'move_forward' | 'heal' | 'summon' | 'skip';
  healAmount?: number;
  summonId?: string;
  summonCount?: number;
}

export interface OnDeathEffect {
  type: 'damage_all_players' | 'buff_allies';
  damageType?: DamageType;
  dice?: DiceSpec;
  buffAmount?: number;
}

export interface EnemyBehavior {
  targeting: TargetingStrategy;
  targetPosition?: number;
  attack: AttackDefinition;
  conditionalBehaviors?: ConditionalBehavior[];
  periodicBehavior?: PeriodicBehavior;
  onDeath?: OnDeathEffect;
  aoe?: boolean;
  aoePositions?: number[];
  selfDamage?: number;
  healOnHit?: boolean;
  healAmount?: number;
  additionalEffects?: AdditionalEffect[];
}

export interface AdditionalEffect {
  type: 'push_back' | 'lock' | 'reduce_damage' | 'heal_ally' | 'buff_allies_resistance' | 'buff_allies_damage' | 'debuff_target' | 'apply_status';
  amount?: number;
  duration?: number;
  damageType?: DamageType;
  dice?: DiceSpec;
  condition?: string;
}

export interface EnemyDefinition {
  id: string;
  nameFA: string;
  dangerRating: number;
  xp: number;
  hp: number;
  resistances: Resistances;
  behavior: EnemyBehavior;
}

// ── Items ──

export interface EquipmentDefinition {
  id: string;
  nameFA: string;
  descriptionFA: string;
  category: 'weapon' | 'armor' | 'accessory' | 'tool';
  priceIron: number;
}

export interface ConsumableDefinition {
  id: string;
  nameFA: string;
  descriptionFA: string;
  category: 'healing' | 'tactical' | 'boost';
  priceCoins: number;
}
