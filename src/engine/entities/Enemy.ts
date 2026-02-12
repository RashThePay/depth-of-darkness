import { EnemyDefinition, EnemyBehavior } from '../../types/game.js';
import { Combatant } from './Combatant.js';

export class Enemy extends Combatant {
  readonly entityId: string;
  readonly nameFA: string;
  readonly definitionId: string;
  readonly definition: EnemyDefinition;
  readonly behavior: EnemyBehavior;

  roundCounter: number = 0;
  tauntTarget: number | null = null; // forced to attack specific player userId
  hasSummoned: boolean = false; // for one-time summon abilities

  constructor(definition: EnemyDefinition, instanceIndex: number, position: number) {
    super(definition.hp, definition.resistances, position);
    this.definitionId = definition.id;
    this.definition = definition;
    this.nameFA = definition.nameFA;
    this.entityId = `${definition.id}_${instanceIndex}`;
    this.behavior = definition.behavior;
  }

  get dangerRating(): number {
    return this.definition.dangerRating;
  }

  get xpValue(): number {
    return this.definition.xp;
  }

  incrementRound(): void {
    this.roundCounter++;
  }

  shouldUsePeriodicBehavior(): boolean {
    if (!this.behavior.periodicBehavior) return false;
    const { everyNRounds } = this.behavior.periodicBehavior;
    return this.roundCounter > 0 && this.roundCounter % everyNRounds === 0;
  }
}
