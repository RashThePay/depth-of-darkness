import { ConsumableDefinition } from '../types/game.js';

export const HEALING_CONSUMABLES: ConsumableDefinition[] = [
  {
    id: 'simple_bandage',
    nameFA: 'باند ساده',
    descriptionFA: '۱ تاس ۶ وجهی + ۲ جان بهبود یابید',
    category: 'healing',
    priceCoins: 3,
  },
  {
    id: 'strong_potion',
    nameFA: 'معجون قوی',
    descriptionFA: '۲ تاس ۸ وجهی جان بهبود یابید',
    category: 'healing',
    priceCoins: 8,
  },
  {
    id: 'healing_medicine',
    nameFA: 'داروی شفابخش',
    descriptionFA: 'به جان کامل (۲۰) برسید. فقط زمانی که جان کمتر از ۱۰ باشد',
    category: 'healing',
    priceCoins: 15,
  },
  {
    id: 'antiseptic_ointment',
    nameFA: 'پماد ضدعفونی',
    descriptionFA: 'یک اثر منفی از خود بردارید و ۳ جان بهبود یابید',
    category: 'healing',
    priceCoins: 5,
  },
  {
    id: 'warm_food',
    nameFA: 'غذای گرم',
    descriptionFA: 'شما و یک متحد هر کدام ۱ تاس ۶ وجهی جان بهبود می‌یابید',
    category: 'healing',
    priceCoins: 4,
  },
];

export const TACTICAL_CONSUMABLES: ConsumableDefinition[] = [
  {
    id: 'smoke_bomb_item',
    nameFA: 'بمب دود',
    descriptionFA: 'همه‌ی متحدان ۱ خانه حرکت + تا پایان دور ۳- آسیب',
    category: 'tactical',
    priceCoins: 6,
  },
  {
    id: 'fire_bottle',
    nameFA: 'شیشه‌ی آتش',
    descriptionFA: 'به یک دشمن ۲ تاس ۶ وجهی آسیب سوختگی',
    category: 'tactical',
    priceCoins: 8,
  },
  {
    id: 'deadly_poison',
    nameFA: 'سم کشنده',
    descriptionFA: '۱ تاس ۸ وجهی آسیب مریضی + ۲ نوبت ۱ تاس ۴ وجهی',
    category: 'tactical',
    priceCoins: 7,
  },
  {
    id: 'blinding_light',
    nameFA: 'چراغ کور‌کننده',
    descriptionFA: '۱ تاس ۶ وجهی آسیب گیجی. اگر گیج شود ۲ نوبت از دست می‌دهد',
    category: 'tactical',
    priceCoins: 6,
  },
  {
    id: 'explosive_powder',
    nameFA: 'پودر انفجاری',
    descriptionFA: 'به همه‌ی دشمنان در یک موقعیت ۱ تاس ۸ وجهی آسیب زخم',
    category: 'tactical',
    priceCoins: 12,
  },
  {
    id: 'deadly_trap',
    nameFA: 'دام مرگبار',
    descriptionFA: 'دشمن با زرنگی کمتر از ۱۰ را ۲ دور قفل کنید',
    category: 'tactical',
    priceCoins: 10,
  },
];

export const BOOST_CONSUMABLES: ConsumableDefinition[] = [
  {
    id: 'weapon_oil',
    nameFA: 'روغن سلاح',
    descriptionFA: 'حمله‌ی بعدی شما +۳ آسیب',
    category: 'boost',
    priceCoins: 5,
  },
  {
    id: 'courage_cup',
    nameFA: 'جام شهامت',
    descriptionFA: 'تا پایان دور، آسیب +۲ و مقاومت‌ها +۲',
    category: 'boost',
    priceCoins: 7,
  },
  {
    id: 'speed_elixir',
    nameFA: 'اکسیر سرعت',
    descriptionFA: 'بلافاصله نوبت دیگری بگیرید',
    category: 'boost',
    priceCoins: 8,
  },
  {
    id: 'flight_powder',
    nameFA: 'پودر پرواز',
    descriptionFA: 'به هر موقعیت دلخواه بروید',
    category: 'boost',
    priceCoins: 6,
  },
  {
    id: 'protective_prayer',
    nameFA: 'دعای محافظ',
    descriptionFA: 'تا پایان دور، نمی‌توانید به کمتر از ۱ جان برسید',
    category: 'boost',
    priceCoins: 10,
  },
  {
    id: 'knowledge_elixir',
    nameFA: 'نوشدارو دانش',
    descriptionFA: 'یک توانایی محدود استفاده‌شده را دوباره فعال کنید',
    category: 'boost',
    priceCoins: 12,
  },
];

export const ALL_CONSUMABLES: ConsumableDefinition[] = [
  ...HEALING_CONSUMABLES,
  ...TACTICAL_CONSUMABLES,
  ...BOOST_CONSUMABLES,
];

export function getConsumableById(id: string): ConsumableDefinition | undefined {
  return ALL_CONSUMABLES.find((c) => c.id === id);
}
