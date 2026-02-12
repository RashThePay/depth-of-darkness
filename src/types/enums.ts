export enum GamePhase {
  LOBBY = 'lobby',
  CROSSROADS = 'crossroads',
  BATTLE = 'battle',
  REWARD = 'reward',
  UPGRADE = 'upgrade',
  REST = 'rest',
  GAME_OVER = 'game_over',
}

export enum DamageType {
  WOUND = 'wound',
  BURN = 'burn',
  SICKNESS = 'sickness',
  DAZE = 'daze',
}

export enum ActionType {
  ATTACK = 'attack',
  ABILITY = 'ability',
  DEFEND = 'defend',
  REPOSITION = 'reposition',
  USE_CONSUMABLE = 'use_consumable',
}

export enum TargetingStrategy {
  NEAREST = 'nearest',
  RANDOM = 'random',
  LOWEST_HP = 'lowest_hp',
  HIGHEST_HP = 'highest_hp',
  POSITION = 'position',
}

export enum AbilityType {
  FREE = 'free',
  LIMITED = 'limited',
  CONDITIONAL = 'conditional',
}

export type DieType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20';

export type LocationId =
  | 'forest'
  | 'desert'
  | 'castle'
  | 'dock'
  | 'monastery'
  | 'infirmary'
  | 'graveyard'
  | 'slaughterhouse'
  | 'dungeon';

export type CharacterId =
  | 'leper'
  | 'jester'
  | 'bandit'
  | 'fortuneteller'
  | 'herbalist'
  | 'fugitive'
  | 'bully'
  | 'graverobber'
  | 'mercenary';
