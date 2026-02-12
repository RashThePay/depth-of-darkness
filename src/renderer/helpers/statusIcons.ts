import { CanvasRenderingContext2D } from 'canvas';
import { DamageType } from '../../types/enums.js';
import { StatusEffect } from '../../types/game.js';
import { COLORS, drawPersianText } from './canvasUtils.js';

const STATUS_SYMBOLS: Record<DamageType, string> = {
  [DamageType.WOUND]: '🗡',
  [DamageType.BURN]: '🔥',
  [DamageType.SICKNESS]: '🤢',
  [DamageType.DAZE]: '💫',
};

const STATUS_COLORS: Record<DamageType, string> = {
  [DamageType.WOUND]: COLORS.WOUND,
  [DamageType.BURN]: COLORS.BURN,
  [DamageType.SICKNESS]: COLORS.SICKNESS,
  [DamageType.DAZE]: COLORS.DAZE,
};

export function drawStatusEffects(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  effects: StatusEffect[],
  iconSize: number = 16,
): void {
  let offsetX = 0;

  for (const effect of effects) {
    const color = STATUS_COLORS[effect.type];

    // Draw small colored circle
    ctx.beginPath();
    ctx.arc(x + offsetX + iconSize / 2, y + iconSize / 2, iconSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw initial letter
    const labels: Record<DamageType, string> = {
      [DamageType.WOUND]: 'ز',
      [DamageType.BURN]: 'س',
      [DamageType.SICKNESS]: 'م',
      [DamageType.DAZE]: 'گ',
    };

    drawPersianText(ctx, labels[effect.type], x + offsetX + iconSize / 2, y + iconSize - 2, {
      fontSize: 10,
      color: '#ffffff',
      align: 'center',
    });

    offsetX += iconSize + 2;
  }
}
