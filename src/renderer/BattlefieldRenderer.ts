import { createCanvas, CanvasRenderingContext2D } from 'canvas';
import { CombatManager } from '../engine/combat/CombatManager.js';
import { Player } from '../engine/entities/Player.js';
import { Enemy } from '../engine/entities/Enemy.js';
import { Combatant } from '../engine/entities/Combatant.js';
import { S } from '../data/strings.js';
import {
  createGameCanvas,
  drawRoundedRect,
  drawPersianText,
  canvasToBuffer,
  COLORS,
} from './helpers/canvasUtils.js';
import { drawHPBar } from './helpers/hpBar.js';
import { drawStatusEffects } from './helpers/statusIcons.js';
import { spriteManager } from './helpers/spriteManager.js';

const WIDTH = 900;
const HEIGHT = 500;

const CELL_WIDTH = 90;
const CELL_HEIGHT = 120;
const CELL_GAP = 10;
const GRID_Y = 120;

export function renderBattlefield(combat: CombatManager): Buffer {
  const { canvas, ctx } = createGameCanvas(WIDTH, HEIGHT);

  // ── Header ──
  drawRoundedRect(ctx, 10, 10, WIDTH - 20, 40, 8, COLORS.BG_PANEL, COLORS.BORDER);
  drawPersianText(
    ctx,
    `${S.PHASE_BATTLE} - ${combat.location.nameFA} - ${S.ROUND_N.replace('{n}', String(combat.round))}`,
    WIDTH - 20,
    38,
    { fontSize: 20, bold: true, color: COLORS.TEXT_ACCENT },
  );

  // ── Labels ──
  drawPersianText(ctx, 'جبهه‌ی حریف', 200, 95, {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    align: 'center',
  });
  drawPersianText(ctx, 'جبهه‌ی خودی', WIDTH - 200, 95, {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    align: 'center',
  });

  // ── Divider line ──
  ctx.strokeStyle = COLORS.BORDER;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2, GRID_Y - 10);
  ctx.lineTo(WIDTH / 2, GRID_Y + CELL_HEIGHT + 50);
  ctx.stroke();
  ctx.setLineDash([]);

  // ── Enemy positions (4 → 1, left to right) ──
  const enemyStartX = 30;
  for (let pos = 4; pos >= 1; pos--) {
    const cellX = enemyStartX + (4 - pos) * (CELL_WIDTH + CELL_GAP);
    const cellY = GRID_Y;

    drawRoundedRect(ctx, cellX, cellY, CELL_WIDTH, CELL_HEIGHT, 6, COLORS.POSITION_BG, COLORS.BORDER);

    // Position number
    drawPersianText(ctx, String(pos), cellX + CELL_WIDTH / 2, cellY + 14, {
      fontSize: 11,
      color: COLORS.TEXT_SECONDARY,
      align: 'center',
    });

    // Draw enemies at this position
    const enemiesHere = combat.enemies.filter((e) => e.isAlive && e.position === pos);
    for (let i = 0; i < enemiesHere.length; i++) {
      drawCombatantCard(ctx, enemiesHere[i], cellX, cellY + 18, CELL_WIDTH, true, combat);
    }
  }

  // ── Player positions (1 → 4, left to right from center) ──
  const playerStartX = WIDTH / 2 + 20;
  for (let pos = 1; pos <= 4; pos++) {
    const cellX = playerStartX + (pos - 1) * (CELL_WIDTH + CELL_GAP);
    const cellY = GRID_Y;

    drawRoundedRect(ctx, cellX, cellY, CELL_WIDTH, CELL_HEIGHT, 6, COLORS.POSITION_BG, COLORS.BORDER);

    // Position number
    drawPersianText(ctx, String(pos), cellX + CELL_WIDTH / 2, cellY + 14, {
      fontSize: 11,
      color: COLORS.TEXT_SECONDARY,
      align: 'center',
    });

    // Draw players at this position
    const playersHere = combat.players.filter((p) => p.isAlive && p.position === pos);
    for (const player of playersHere) {
      drawCombatantCard(ctx, player, cellX, cellY + 18, CELL_WIDTH, false, combat);
    }
  }

  // ── Turn Order Bar ──
  const turnY = GRID_Y + CELL_HEIGHT + 40;
  drawRoundedRect(ctx, 10, turnY, WIDTH - 20, 50, 8, COLORS.BG_PANEL, COLORS.BORDER);

  drawPersianText(ctx, S.TURN_ORDER, WIDTH - 20, turnY + 20, {
    fontSize: 13,
    color: COLORS.TEXT_SECONDARY,
  });

  const entries = combat.turnQueue.allEntries;
  const turnTextX = WIDTH - 100;
  let turnOffset = 0;
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry.combatant.isKnockedOut) continue;

    const isCurrent = combat.currentTurn === entry;
    const nameColor = isCurrent
      ? COLORS.HIGHLIGHT
      : entry.isEnemy
        ? COLORS.TEXT_ACCENT
        : COLORS.TEXT_PRIMARY;

    const name = entry.combatant.nameFA;
    const displayName = isCurrent ? `▸ ${name}` : name;

    drawPersianText(ctx, displayName, turnTextX - turnOffset, turnY + 42, {
      fontSize: 12,
      color: nameColor,
      align: 'right',
    });

    turnOffset += ctx.measureText(displayName).width + 15;
  }

  // ── Stats Panel (bottom) ──
  const statsY = turnY + 60;
  if (statsY + 80 <= HEIGHT) {
    drawRoundedRect(ctx, 10, statsY, WIDTH - 20, 70, 8, COLORS.BG_PANEL, COLORS.BORDER);

    let statX = WIDTH - 20;
    for (const player of combat.players) {
      const stat = `${player.nameFA}: ${S.HP} ${player.hp}/${player.maxHp}`;
      drawPersianText(ctx, stat, statX, statsY + 25, {
        fontSize: 13,
        color: player.isAlive ? COLORS.TEXT_PRIMARY : COLORS.TEXT_SECONDARY,
      });
      statX -= 200;
    }
  }

  return canvasToBuffer(canvas);
}

function drawCombatantCard(
  ctx: CanvasRenderingContext2D,
  combatant: Combatant,
  x: number,
  y: number,
  width: number,
  isEnemy: boolean,
  combat: CombatManager,
): void {
  const bgColor = isEnemy ? COLORS.ENEMY_BG : COLORS.PLAYER_BG;
  const isCurrent = combat.currentTurn?.combatant === combatant;

  // Highlight current turn
  if (isCurrent) {
    drawRoundedRect(ctx, x - 2, y - 2, width + 4, 84, 5, COLORS.HIGHLIGHT);
  }

  drawRoundedRect(ctx, x, y, width, 80, 4, bgColor, isCurrent ? COLORS.HIGHLIGHT : COLORS.BORDER);

  // Try to draw sprite
  const spriteKey = isEnemy
    ? (combatant as Enemy).definitionId
    : (combatant as Player).characterId;

  if (spriteManager.has(spriteKey)) {
    const sprite = spriteManager.get(spriteKey)!;
    ctx.drawImage(sprite, x + 5, y + 5, 30, 30);
  }

  // Name
  drawPersianText(ctx, combatant.nameFA, x + width - 4, y + 18, {
    fontSize: 11,
    color: COLORS.TEXT_PRIMARY,
    bold: true,
  });

  // HP bar
  drawHPBar(ctx, x + 4, y + 40, width - 8, 12, combatant.hp, combatant.maxHp);

  // Status effects
  if (combatant.statusEffects.length > 0) {
    drawStatusEffects(ctx, x + 4, y + 58, combatant.statusEffects, 14);
  }

  // Defending indicator
  if (combatant.defending) {
    drawPersianText(ctx, '🛡', x + width - 18, y + 72, {
      fontSize: 12,
      align: 'center',
    });
  }
}
