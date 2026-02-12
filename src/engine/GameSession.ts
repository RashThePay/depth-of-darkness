import { GamePhase, LocationId, CharacterId } from '../types/enums.js';
import { LocationDefinition, CharacterDefinition } from '../types/game.js';
import { PendingAction } from '../types/combat.js';
import { Player } from './entities/Player.js';
import { assertTransition } from './StateMachine.js';
import { getCharacterById } from '../data/characters.js';
import { getLocationById } from '../data/locations.js';

export class GameSession {
  readonly chatId: number;
  phase: GamePhase = GamePhase.LOBBY;
  stage: number = 0;

  players: Map<number, Player> = new Map(); // keyed by telegram userId
  playerOrder: number[] = []; // userId array for consistent ordering

  // Location tracking
  currentLocation: LocationDefinition | null = null;
  previousLocation: LocationDefinition | null = null;
  trapCount: number = 0;

  // Resource caps per location
  locationVisits: Map<LocationId, { xpGiven: number; coinsGiven: number; scrapsGiven: number }> =
    new Map();

  // Combat (set during battle phase)
  combat: import('./combat/CombatManager.js').CombatManager | null = null;

  // Pending multi-step action
  pendingAction: PendingAction | null = null;
  pendingActionTimer: ReturnType<typeof setTimeout> | null = null;

  // Callbacks for bot layer
  onTimeout?: (playerId: number) => void;

  constructor(chatId: number) {
    this.chatId = chatId;
  }

  // ── Lobby ──

  addPlayer(userId: number, userName: string, characterId: CharacterId): string | null {
    if (this.phase !== GamePhase.LOBBY) return 'بازی شروع شده است.';
    if (this.players.size >= 4) return 'حداکثر ۴ بازیکن.';
    if (this.players.has(userId)) return 'قبلاً پیوسته‌اید.';

    // Check character not taken
    for (const p of this.players.values()) {
      if (p.characterId === characterId) return 'این شخصیت انتخاب شده است.';
    }

    const charDef = getCharacterById(characterId);
    if (!charDef) return 'شخصیت نامعتبر.';

    const player = new Player(userId, userName, charDef);
    this.players.set(userId, player);
    this.playerOrder.push(userId);
    return null; // success
  }

  removePlayer(userId: number): boolean {
    if (this.phase !== GamePhase.LOBBY) return false;
    if (!this.players.has(userId)) return false;
    this.players.delete(userId);
    this.playerOrder = this.playerOrder.filter((id) => id !== userId);
    return true;
  }

  startGame(): string | null {
    console.log(this)
    if (this.phase !== GamePhase.LOBBY) return 'بازی قبلاً شروع شده.';
    if (this.players.size < 2) return 'حداقل ۲ بازیکن نیاز است.';

    this.setPhase(GamePhase.CROSSROADS);
    this.stage = 1;
    return null;
  }

  // ── Phase Management ──

  setPhase(newPhase: GamePhase): void {
    assertTransition(this.phase, newPhase);
    this.phase = newPhase;
    this.clearPendingAction();
  }

  advanceToNextStage(): void {
    this.stage++;
    this.previousLocation = this.currentLocation;
    this.currentLocation = null;
    this.setPhase(GamePhase.CROSSROADS);
  }

  // ── Pending Actions ──

  setPendingAction(action: PendingAction, timeoutMs: number = 120_000): void {
    this.clearPendingAction();
    this.pendingAction = action;
    this.pendingActionTimer = setTimeout(() => {
      const playerId = this.pendingAction?.playerId;
      this.clearPendingAction();
      if (playerId !== undefined && this.onTimeout) {
        this.onTimeout(playerId);
      }
    }, timeoutMs);
  }

  clearPendingAction(): void {
    this.pendingAction = null;
    if (this.pendingActionTimer) {
      clearTimeout(this.pendingActionTimer);
      this.pendingActionTimer = null;
    }
  }

  // ── Resource Caps ──

  getResourceCap(locationId: LocationId): { xpCap: number; coinsCap: number; scrapsCap: number } {
    const playerCount = this.players.size;
    return {
      xpCap: playerCount * 100,
      coinsCap: playerCount * 25,
      scrapsCap: playerCount * 15,
    };
  }

  // ── Helpers ──

  getPlayer(userId: number): Player | undefined {
    return this.players.get(userId);
  }

  getAlivePlayers(): Player[] {
    return Array.from(this.players.values()).filter((p) => p.isAlive);
  }

  getAllPlayers(): Player[] {
    return Array.from(this.players.values());
  }

  isGameOver(): boolean {
    return this.phase === GamePhase.GAME_OVER;
  }
}
