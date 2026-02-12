import { ActionType, DamageType } from './enums.js';
import { DiceRollResult, StatusEffect } from './game.js';

// ── Player Action ──

export interface PlayerAction {
  type: ActionType;
  playerId: number;
  targetId?: string;
  damageType?: DamageType;
  abilityId?: string;
  preMovement?: number;
  postMovement?: number;
  consumableId?: string;
  subChoices?: Record<string, unknown>;
}

// ── Action Result ──

export interface DamageEntry {
  targetId: string;
  targetName: string;
  amount: number;
  type: DamageType;
  rawRoll: number;
  positionMod: number;
  resistanceReduction: number;
}

export interface HealingEntry {
  targetId: string;
  targetName: string;
  amount: number;
}

export interface MovementEntry {
  entityId: string;
  entityName: string;
  from: number;
  to: number;
}

export interface ActionResult {
  descriptionFA: string;
  diceRolls: DiceRollResult[];
  damageDealt: DamageEntry[];
  healingDone: HealingEntry[];
  statusesApplied: { targetId: string; effect: StatusEffect }[];
  movements: MovementEntry[];
  kills: string[];
  triggeredReactions: string[];
}

// ── Pending Action (multi-step) ──

export interface SubChoiceOption {
  id: string;
  labelFA: string;
  enabled: boolean;
}

export interface SubChoiceRequirement {
  type:
    | 'target_enemy'
    | 'target_ally'
    | 'damage_type'
    | 'position'
    | 'yes_no'
    | 'fight_or_flight'
    | 'select_item'
    | 'select_ability';
  labelFA: string;
  options: SubChoiceOption[];
}

export interface PendingAction {
  playerId: number;
  actionType: ActionType;
  abilityId?: string;
  step: number;
  collectedChoices: Record<string, string>;
  remainingChoices: SubChoiceRequirement[];
}

// ── Battle Outcome ──

export enum BattleOutcome {
  IN_PROGRESS = 'in_progress',
  VICTORY = 'victory',
  DEFEAT = 'defeat',
}
