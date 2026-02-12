import { Combatant } from '../entities/Combatant.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { rollDie } from '../dice.js';

export interface InitiativeEntry {
  combatant: Combatant;
  roll: number;
  agility: number;
  total: number;
  isEnemy: boolean;
}

/** Roll initiative for all combatants and return sorted order */
export function rollInitiative(players: Player[], enemies: Enemy[]): InitiativeEntry[] {
  const entries: InitiativeEntry[] = [];

  for (const player of players) {
    if (!player.isAlive) continue;
    const roll = rollDie('d6');
    let agility = player.agility;
    // Speed bracelet bonus for initiative
    if (player.hasEquipment('speed_bracelet')) {
      agility += 4;
    }
    entries.push({
      combatant: player,
      roll,
      agility,
      total: roll + agility,
      isEnemy: false,
    });
  }

  for (const enemy of enemies) {
    if (!enemy.isAlive) continue;
    const roll = rollDie('d6');
    entries.push({
      combatant: enemy,
      roll,
      agility: 0,
      total: roll,
      isEnemy: true,
    });
  }

  // Sort descending by total. Enemies win ties.
  entries.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    // Enemies have priority on ties
    if (a.isEnemy && !b.isEnemy) return -1;
    if (!a.isEnemy && b.isEnemy) return 1;
    return 0;
  });

  return entries;
}

export class TurnQueue {
  private entries: InitiativeEntry[] = [];
  private currentIndex: number = 0;
  private roundNumber: number = 1;

  constructor(entries: InitiativeEntry[]) {
    this.entries = entries;
  }

  get current(): InitiativeEntry | null {
    if (this.entries.length === 0) return null;
    return this.entries[this.currentIndex] ?? null;
  }

  get round(): number {
    return this.roundNumber;
  }

  get allEntries(): InitiativeEntry[] {
    return [...this.entries];
  }

  /** Advance to the next living combatant. Returns the new current entry. */
  advance(): InitiativeEntry | null {
    if (this.entries.length === 0) return null;

    this.currentIndex++;
    if (this.currentIndex >= this.entries.length) {
      this.currentIndex = 0;
      this.roundNumber++;
    }

    // Skip dead combatants
    const startIndex = this.currentIndex;
    while (this.entries[this.currentIndex]?.combatant.isKnockedOut) {
      this.currentIndex++;
      if (this.currentIndex >= this.entries.length) {
        this.currentIndex = 0;
        this.roundNumber++;
      }
      // Prevent infinite loop if all dead
      if (this.currentIndex === startIndex) return null;
    }

    return this.current;
  }

  /** Remove a combatant from the turn order (when killed) */
  removeCombatant(entityId: string): void {
    const idx = this.entries.findIndex((e) => e.combatant.entityId === entityId);
    if (idx === -1) return;

    this.entries.splice(idx, 1);
    // Adjust current index if needed
    if (idx < this.currentIndex) {
      this.currentIndex--;
    }
    if (this.currentIndex >= this.entries.length) {
      this.currentIndex = 0;
    }
  }

  /** Add a new combatant (e.g., summoned enemy) */
  addCombatant(entry: InitiativeEntry): void {
    // Add at end of current round
    this.entries.push(entry);
  }

  /** Swap order of two combatants (fortune teller ability) */
  swapOrder(entityIdA: string, entityIdB: string): void {
    const idxA = this.entries.findIndex((e) => e.combatant.entityId === entityIdA);
    const idxB = this.entries.findIndex((e) => e.combatant.entityId === entityIdB);
    if (idxA === -1 || idxB === -1) return;

    [this.entries[idxA], this.entries[idxB]] = [this.entries[idxB], this.entries[idxA]];
  }
}
