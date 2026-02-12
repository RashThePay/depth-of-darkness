import { DamageType } from '../../types/enums.js';
import { Resistances, StatusEffect } from '../../types/game.js';

export abstract class Combatant {
  abstract readonly entityId: string;
  abstract readonly nameFA: string;

  hp: number;
  maxHp: number;
  position: number;
  resistances: Resistances;
  statusEffects: StatusEffect[] = [];

  defending: boolean = false;
  damageReductionUntilNextTurn: number = 0;
  temporaryDamageModifier: number = 0;
  temporaryResistanceBonus: number = 0;
  skipNextTurn: boolean = false;
  lockedTurns: number = 0;
  tookDamageThisRound: boolean = false;
  tookDamageLastRound: boolean = false;

  constructor(hp: number, resistances: Resistances, position: number) {
    this.hp = hp;
    this.maxHp = hp;
    this.resistances = { ...resistances };
    this.position = position;
  }

  get isAlive(): boolean {
    return this.hp > 0;
  }

  get isKnockedOut(): boolean {
    return this.hp <= 0;
  }

  getResistance(type: DamageType): number {
    return this.resistances[type] + this.temporaryResistanceBonus;
  }

  hasStatusEffect(type: DamageType): boolean {
    return this.statusEffects.some((e) => e.type === type);
  }

  getStatusEffect(type: DamageType): StatusEffect | undefined {
    return this.statusEffects.find((e) => e.type === type);
  }

  addStatusEffect(effect: StatusEffect): void {
    // Status effects don't stack - replace existing of same type
    this.removeStatusEffect(effect.type);
    this.statusEffects.push(effect);
  }

  removeStatusEffect(type: DamageType): void {
    this.statusEffects = this.statusEffects.filter((e) => e.type !== type);
  }

  removeAllStatusEffects(): void {
    this.statusEffects = [];
  }

  applyDamage(amount: number): number {
    const actual = Math.max(0, amount);
    this.hp = Math.max(0, this.hp - actual);
    if (actual > 0) {
      this.tookDamageThisRound = true;
    }
    return actual;
  }

  heal(amount: number): number {
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + Math.max(0, amount));
    return this.hp - before;
  }

  startOfRound(): void {
    this.tookDamageLastRound = this.tookDamageThisRound;
    this.tookDamageThisRound = false;
    this.temporaryDamageModifier = 0;
    this.temporaryResistanceBonus = 0;
  }

  startOfTurn(): void {
    this.defending = false;
    this.damageReductionUntilNextTurn = 0;
  }
}
