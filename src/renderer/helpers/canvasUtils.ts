import { createCanvas, CanvasRenderingContext2D, registerFont } from 'canvas';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__dirname, '../../assets');

// Color palette
export const COLORS = {
  BG_DARK: '#1a1a2e',
  BG_PANEL: '#16213e',
  BG_CARD: '#0f3460',
  TEXT_PRIMARY: '#e0e0e0',
  TEXT_SECONDARY: '#a0a0a0',
  TEXT_ACCENT: '#e94560',
  HP_GREEN: '#4ade80',
  HP_YELLOW: '#facc15',
  HP_RED: '#ef4444',
  BORDER: '#334155',
  HIGHLIGHT: '#f59e0b',
  WOUND: '#dc2626',
  BURN: '#f97316',
  SICKNESS: '#22c55e',
  DAZE: '#a855f7',
  PLAYER_BG: '#1e3a5f',
  ENEMY_BG: '#5f1e1e',
  POSITION_BG: '#2d2d44',
  POSITION_ACTIVE: '#3d3d64',
};

let fontRegistered = false;

export function registerGameFont(fontPath?: string): void {
  if (fontRegistered) return;

  try {
    const font = fontPath || path.join(ASSETS_DIR, 'Vazirmatn-Regular.ttf');
    registerFont(font, { family: 'Vazirmatn' });
    fontRegistered = true;
    console.log('Font registered:', font);
  } catch (e) {
    console.warn('Could not register Vazirmatn font, using default:', e);
  }
}

export function createGameCanvas(width: number, height: number) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Fill background
  ctx.fillStyle = COLORS.BG_DARK;
  ctx.fillRect(0, 0, width, height);

  return { canvas, ctx };
}

export function drawPersianText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    fontSize?: number;
    color?: string;
    align?: CanvasTextAlign;
    font?: string;
    bold?: boolean;
  } = {},
): void {
  const {
    fontSize = 16,
    color = COLORS.TEXT_PRIMARY,
    align = 'right',
    font = 'Vazirmatn, Arial, sans-serif',
    bold = false,
  } = options;

  ctx.save();
  ctx.font = `${bold ? 'bold ' : ''}${fontSize}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.direction = 'rtl';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fillColor?: string,
  strokeColor?: string,
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();

  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function canvasToBuffer(canvas: ReturnType<typeof createCanvas>): Buffer {
  return canvas.toBuffer('image/png');
}
