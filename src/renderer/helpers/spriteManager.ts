import { loadImage, Image } from 'canvas';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__dirname, '../../assets');

export class SpriteManager {
  private cache: Map<string, Image> = new Map();
  private loaded: boolean = false;

  async loadAll(): Promise<void> {
    if (this.loaded) return;

    console.log('Loading sprites from:', ASSETS_DIR);

    if (!fs.existsSync(ASSETS_DIR)) {
      console.warn('Assets directory does not exist:', ASSETS_DIR);
      fs.mkdirSync(ASSETS_DIR, { recursive: true });
      this.loaded = true;
      return;
    }

    const files = fs.readdirSync(ASSETS_DIR).filter(
      (f) => f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.svg'),
    );

    for (const file of files) {
      try {
        const img = await loadImage(path.join(ASSETS_DIR, file));
        const key = path.basename(file, path.extname(file));
        this.cache.set(key, img);
        console.log('  Loaded sprite:', key);
      } catch (e) {
        console.warn('  Failed to load sprite:', file, e);
      }
    }

    this.loaded = true;
    console.log(`Loaded ${this.cache.size} sprites.`);
  }

  get(key: string): Image | undefined {
    return this.cache.get(key);
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }
}

// Singleton
export const spriteManager = new SpriteManager();
