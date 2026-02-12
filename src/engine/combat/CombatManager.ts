import { DamageType, LocationId } from '../../types/enums.js';
import { EnemyDefinition, LocationDefinition } from '../../types/game.js';
import { PlayerAction, ActionResult, BattleOutcome } from '../../types/combat.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { rollInitiative, TurnQueue, InitiativeEntry } from './TurnOrder.js';
import { resolvePlayerAction, applyFreeMovement } from './ActionResolver.js';
import { executeEnemyTurn } from './EnemyAI.js';
import { tickStatusEffects, StatusTickResult } from './StatusEffects.js';

export class CombatManager {
  players: Player[];
  enemies: Enemy[];
  turnQueue: TurnQueue;
  turnCount: number = 0;
  location: LocationDefinition;

  private enemyInstanceCounter: Map<string, number> = new Map();

  constructor(
    players: Player[],
    enemyDefs: EnemyDefinition[],
    location: LocationDefinition,
  ) {
    this.players = players;
    this.location = location;

    // Instantiate enemies with positions
    this.enemies = this.createEnemyInstances(enemyDefs);

    // Roll initiative
    const initiative = rollInitiative(this.players, this.enemies);
    this.turnQueue = new TurnQueue(initiative);
  }

  private createEnemyInstances(defs: EnemyDefinition[]): Enemy[] {
    const enemies: Enemy[] = [];
    let posIndex = 1;

    for (const def of defs) {
      const count = this.enemyInstanceCounter.get(def.id) ?? 0;
      this.enemyInstanceCounter.set(def.id, count + 1);
      const enemy = new Enemy(def, count, Math.min(posIndex, 4));
      enemies.push(enemy);
      posIndex++;
    }

    return enemies;
  }

  // ── Turn Management ──

  get currentTurn(): InitiativeEntry | null {
    return this.turnQueue.current;
  }

  get currentCombatant() {
    return this.currentTurn?.combatant ?? null;
  }

  get isPlayerTurn(): boolean {
    return this.currentTurn?.isEnemy === false;
  }

  get isEnemyTurn(): boolean {
    return this.currentTurn?.isEnemy === true;
  }

  get currentPlayerId(): number | null {
    if (!this.isPlayerTurn) return null;
    const combatant = this.currentCombatant;
    if (combatant instanceof Player) return combatant.userId;
    return null;
  }

  get round(): number {
    return this.turnQueue.round;
  }

  /** Process start-of-turn effects for the current combatant */
  processStartOfTurn(): StatusTickResult[] {
    const combatant = this.currentCombatant;
    if (!combatant) return [];

    combatant.startOfTurn();

    // Tick status effects
    const statusResults = tickStatusEffects(combatant);

    // Healing amulet
    if (combatant instanceof Player && combatant.hasEquipment('healing_amulet')) {
      combatant.heal(1);
    }

    // Smoky torch self-damage
    if (combatant instanceof Player && combatant.hasEquipment('smoky_torch')) {
      combatant.applyDamage(1);
    }

    return statusResults;
  }

  /** Execute a player's action */
  executePlayerAction(action: PlayerAction): ActionResult {
    const player = this.players.find((p) => p.userId === action.playerId);
    if (!player) {
      return {
        descriptionFA: 'بازیکن یافت نشد.',
        diceRolls: [],
        damageDealt: [],
        healingDone: [],
        statusesApplied: [],
        movements: [],
        kills: [],
        triggeredReactions: [],
      };
    }

    this.turnCount++;
    const result = resolvePlayerAction(action, player, this.enemies, this.players);

    // Handle kills - remove from turn queue
    for (const killId of result.kills) {
      this.turnQueue.removeCombatant(killId);
    }

    return result;
  }

  /** Execute the current enemy's turn automatically */
  executeCurrentEnemyTurn(): ActionResult {
    const entry = this.currentTurn;
    if (!entry || !entry.isEnemy) {
      return {
        descriptionFA: '',
        diceRolls: [],
        damageDealt: [],
        healingDone: [],
        statusesApplied: [],
        movements: [],
        kills: [],
        triggeredReactions: [],
      };
    }

    const enemy = entry.combatant as Enemy;
    this.turnCount++;
    const result = executeEnemyTurn(enemy, this.players, this.enemies);

    // Check for summons
    if (enemy.shouldUsePeriodicBehavior() && enemy.behavior.periodicBehavior?.action === 'summon') {
      this.handleSummon(enemy);
    }

    // Check one-time summons (e.g., King of Dead)
    if (!enemy.hasSummoned && enemy.behavior.conditionalBehaviors) {
      for (const cond of enemy.behavior.conditionalBehaviors) {
        if (cond.condition === 'hp_below' && enemy.hp < (cond.threshold ?? 0)) {
          if (cond.override && (cond.override as any).periodicBehavior?.action === 'summon') {
            this.handleSummon(enemy);
            enemy.hasSummoned = true;
          }
        }
      }
    }

    // Handle player kills
    for (const killId of result.kills) {
      this.turnQueue.removeCombatant(killId);
    }

    return result;
  }

  /** Apply free movement for a player */
  applyFreeMovement(playerId: number, direction: number): { from: number; to: number } | null {
    const player = this.players.find((p) => p.userId === playerId);
    if (!player) return null;
    return applyFreeMovement(player, direction, this.players);
  }

  /** Advance to the next turn */
  advanceTurn(): InitiativeEntry | null {
    // Start of round processing
    const prev = this.currentTurn;
    const next = this.turnQueue.advance();

    // Check if new round
    if (next && prev) {
      const prevRound = this.round;
      // Start of round: reset round-level flags
      if (this.turnQueue.round > prevRound) {
        this.startNewRound();
      }
    }

    if (next) {
      // Reset per-turn state
      const combatant = next.combatant;
      if (combatant instanceof Player) {
        combatant.resetTurnState();
      }
    }

    return next;
  }

  private startNewRound(): void {
    for (const player of this.players) {
      player.startOfRound();
    }
    for (const enemy of this.enemies) {
      enemy.startOfRound();
    }
  }

  /** Check the battle outcome */
  checkOutcome(): BattleOutcome {
    const allEnemiesDead = this.enemies.every((e) => !e.isAlive);
    const allPlayersDead = this.players.every((p) => !p.isAlive);

    if (allEnemiesDead) return BattleOutcome.VICTORY;
    if (allPlayersDead) return BattleOutcome.DEFEAT;
    return BattleOutcome.IN_PROGRESS;
  }

  /** Revive knocked-out players after victory */
  reviveKnockedOutPlayers(): void {
    for (const player of this.players) {
      if (player.isKnockedOut) {
        player.revive(5);
      }
    }
  }

  /** Calculate total XP from defeated enemies */
  getTotalXP(): number {
    return this.enemies
      .filter((e) => !e.isAlive)
      .reduce((sum, e) => sum + e.xpValue, 0);
  }

  /** Get alive enemies */
  getAliveEnemies(): Enemy[] {
    return this.enemies.filter((e) => e.isAlive);
  }

  /** Get alive players */
  getAlivePlayers(): Player[] {
    return this.players.filter((p) => p.isAlive);
  }

  private handleSummon(enemy: Enemy): void {
    const periodic = enemy.behavior.periodicBehavior;
    if (!periodic || periodic.action !== 'summon') return;

    // Summon logic would need access to enemy definitions
    // This is handled via a callback or by the phase manager
  }
}
