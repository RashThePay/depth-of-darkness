import { CanvasRenderingContext2D } from 'canvas';
import { COLORS, drawRoundedRect, drawPersianText } from './canvasUtils.js';

export function drawHPBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  current: number,
  max: number,
  showText: boolean = true,
): void {
  const ratio = Math.max(0, Math.min(1, current / max));

  // Background
  drawRoundedRect(ctx, x, y, width, height, 3, '#333333');

  // HP fill
  const fillWidth = width * ratio;
  let fillColor: string;
  if (ratio > 0.6) fillColor = COLORS.HP_GREEN;
  else if (ratio > 0.3) fillColor = COLORS.HP_YELLOW;
  else fillColor = COLORS.HP_RED;

  if (fillWidth > 0) {
    drawRoundedRect(ctx, x, y, fillWidth, height, 3, fillColor);
  }

  // Border
  drawRoundedRect(ctx, x, y, width, height, 3, undefined, COLORS.BORDER);

  // Text
  if (showText) {
    drawPersianText(ctx, `${current}/${max}`, x + width / 2, y + height - 3, {
      fontSize: Math.min(height - 2, 12),
      color: '#ffffff',
      align: 'center',
    });
  }
}
