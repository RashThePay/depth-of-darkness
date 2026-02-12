import { DamageType } from '../types/enums.js';
import { LocationDefinition } from '../types/game.js';

export const LOCATIONS: LocationDefinition[] = [
  {
    id: 'forest',
    nameFA: 'جنگل',
    descriptionFA: 'جنگلی تاریک و انبوه. درختان به هم تنیده‌اند و صدای جانوران وحشی در هوا پیچیده است.',
    diceValue: 2,
    trapType: DamageType.SICKNESS,
  },
  {
    id: 'desert',
    nameFA: 'بیابان',
    descriptionFA: 'بیابانی سوزان و بی‌پایان. خورشید بی‌رحمانه می‌تابد و گرمای شن‌ها استخوان را می‌سوزاند.',
    diceValue: 3,
    trapType: DamageType.BURN,
  },
  {
    id: 'castle',
    nameFA: 'قلعه',
    descriptionFA: 'قلعه‌ای ویران و متروک. دیوارهای سنگی خون‌آلوده‌اند و شمشیرهای شکسته روی زمین پراکنده.',
    diceValue: 4,
    trapType: DamageType.WOUND,
  },
  {
    id: 'dock',
    nameFA: 'اسکله',
    descriptionFA: 'اسکله‌ای تاریک و خیس. بوی مرگ و دریای فاسد در هوا پیچیده است.',
    diceValue: 5,
    trapType: DamageType.DAZE,
  },
  {
    id: 'monastery',
    nameFA: 'صومعه',
    descriptionFA: 'صومعه‌ای سوخته و ویران. بت‌های شکسته و شمع‌های خاموش در همه‌جا پراکنده‌اند.',
    diceValue: 6,
    trapType: DamageType.BURN,
  },
  {
    id: 'infirmary',
    nameFA: 'بهداری',
    descriptionFA: 'بهداری متروک و تاریک. بوی مواد شیمیایی و مرگ در هوا است.',
    diceValue: 7,
    trapType: DamageType.SICKNESS,
  },
  {
    id: 'graveyard',
    nameFA: 'قبرستان',
    descriptionFA: 'قبرستانی کهنه و مه‌آلود. سنگ قبرهای شکسته و قبرهای باز در همه‌جا دیده می‌شوند.',
    diceValue: 8,
    trapType: DamageType.DAZE,
  },
  {
    id: 'slaughterhouse',
    nameFA: 'کشتارگاه',
    descriptionFA: 'کشتارگاهی خونین و وحشتناک. قلاب‌های گوشتی از سقف آویزان‌اند.',
    diceValue: 9,
    trapType: DamageType.WOUND,
  },
  {
    id: 'dungeon',
    nameFA: 'دخمه',
    descriptionFA: 'دخمه‌ای عمیق و تاریک در زیر زمین. سکوت مرگبار و سنگ‌های سرد.',
    diceValue: 10,
    trapType: null,
  },
];

export function getLocationByDiceValue(value: number): LocationDefinition | undefined {
  return LOCATIONS.find((l) => l.diceValue === value);
}

export function getLocationById(id: string): LocationDefinition | undefined {
  return LOCATIONS.find((l) => l.id === id);
}
