import { GamePhase } from '../types/enums.js';

const VALID_TRANSITIONS: Record<GamePhase, GamePhase[]> = {
  [GamePhase.LOBBY]: [GamePhase.CROSSROADS],
  [GamePhase.CROSSROADS]: [GamePhase.BATTLE, GamePhase.CROSSROADS], // CROSSROADS again if trapped
  [GamePhase.BATTLE]: [GamePhase.REWARD, GamePhase.GAME_OVER],
  [GamePhase.REWARD]: [GamePhase.UPGRADE],
  [GamePhase.UPGRADE]: [GamePhase.REST],
  [GamePhase.REST]: [GamePhase.CROSSROADS],
  [GamePhase.GAME_OVER]: [],
};

export function canTransition(from: GamePhase, to: GamePhase): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertTransition(from: GamePhase, to: GamePhase): void {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid phase transition: ${from} -> ${to}`);
  }
}
