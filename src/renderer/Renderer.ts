import { CombatManager } from '../engine/combat/CombatManager.js';
import { GameSession } from '../engine/GameSession.js';
import { renderBattlefield } from './BattlefieldRenderer.js';
import { spriteManager } from './helpers/spriteManager.js';
import { registerGameFont } from './helpers/canvasUtils.js';

export class Renderer {
  async init(fontPath?: string): Promise<void> {
    registerGameFont(fontPath);
    await spriteManager.loadAll();
  }

  renderBattlefield(combat: CombatManager): Buffer {
    return renderBattlefield(combat);
  }

  // Additional renderers can be added here:
  // renderCharacterSheet(player: Player): Buffer { ... }
  // renderShop(session: GameSession): Buffer { ... }
  // renderDiceResult(rolls: DiceRollResult[]): Buffer { ... }
  // renderCrossroads(location: LocationDefinition): Buffer { ... }
}

export const renderer = new Renderer();
