import { EquipmentDefinition } from '../types/game.js';

export const WEAPONS: EquipmentDefinition[] = [
  {
    id: 'rusted_hammer',
    nameFA: 'چکش لگدشده',
    descriptionFA: 'حملات آسیب زخم شما از خانه‌ی ۱ دارای +۲ آسیب هستند',
    category: 'weapon',
    priceIron: 15,
  },
  {
    id: 'poison_dagger',
    nameFA: 'خنجر سمی',
    descriptionFA: 'حملات آسیب مریضی شما +۱ تاس ۴ وجهی آسیب اضافی می‌زنند',
    category: 'weapon',
    priceIron: 12,
  },
  {
    id: 'smoky_torch',
    nameFA: 'مشعل دود‌آلود',
    descriptionFA: 'حملات آسیب سوختگی شما +۲ آسیب می‌زنند. شما در هر دور ۱ آسیب می‌خورید',
    category: 'weapon',
    priceIron: 14,
  },
  {
    id: 'stunning_club',
    nameFA: 'چماق گیج‌کننده',
    descriptionFA: 'حملات آسیب گیجی شما از ۱ تاس ۴ وجهی به ۱ تاس ۶ وجهی تغییر می‌کنند',
    category: 'weapon',
    priceIron: 13,
  },
  {
    id: 'double_edged_sword',
    nameFA: 'شمشیر دوزبانه',
    descriptionFA: 'وقتی حمله می‌کنید، می‌توانید دو نوع آسیب انتخاب کنید و هر دو را جداگانه وارد کنید',
    category: 'weapon',
    priceIron: 18,
  },
  {
    id: 'longbow',
    nameFA: 'کمان بلند',
    descriptionFA: 'حملات شما از خانه‌های ۳ و ۴ دارای +۳ آسیب هستند. از خانه‌ی ۱ نمی‌توانید حمله کنید',
    category: 'weapon',
    priceIron: 16,
  },
  {
    id: 'vampire_blade',
    nameFA: 'تیغه‌ی خون‌آشام',
    descriptionFA: 'وقتی دشمنی را می‌کشید، ۴ جان بهبود می‌یابید',
    category: 'weapon',
    priceIron: 20,
  },
];

export const ARMORS: EquipmentDefinition[] = [
  {
    id: 'heavy_armor',
    nameFA: 'زره‌ی سنگین',
    descriptionFA: 'مقاومت زخم شما +۳ می‌شود. زرنگی شما ۲- می‌شود',
    category: 'armor',
    priceIron: 18,
  },
  {
    id: 'smoky_cloak',
    nameFA: 'عبای دودزده',
    descriptionFA: 'مقاومت سوختگی شما +۳ می‌شود. وقتی آسیب سوختگی می‌خورید، می‌توانید بلافاصله ۱ خانه حرکت کنید',
    category: 'armor',
    priceIron: 12,
  },
  {
    id: 'infirmary_mask',
    nameFA: 'ماسک بهداری',
    descriptionFA: 'مقاومت مریضی شما +۴ می‌شود. اثرهای منفی مریضی روی شما نصف می‌شوند',
    category: 'armor',
    priceIron: 14,
  },
  {
    id: 'heavy_helmet',
    nameFA: 'کلاه سنگین',
    descriptionFA: 'مقاومت گیجی شما +۴ می‌شود. اگر گیج شوید، تاس ۶ وجهی بیندازید - با ۵ یا بیشتر لغو',
    category: 'armor',
    priceIron: 16,
  },
  {
    id: 'leather_outfit',
    nameFA: 'لباس چرمی',
    descriptionFA: 'همه‌ی مقاومت‌های شما +۱ می‌شوند',
    category: 'armor',
    priceIron: 10,
  },
  {
    id: 'thorned_armor',
    nameFA: 'زره‌ی خاردار',
    descriptionFA: 'وقتی آسیب زخم می‌خورید، دشمن حمله‌کننده نصف آن آسیب را می‌خورد',
    category: 'armor',
    priceIron: 22,
  },
];

export const ACCESSORIES: EquipmentDefinition[] = [
  {
    id: 'lucky_coin',
    nameFA: 'سکه‌ی خوش‌یمن',
    descriptionFA: 'یک‌بار در هر نبرد، می‌توانید هر تاسی را دوباره بیندازید',
    category: 'accessory',
    priceIron: 10,
  },
  {
    id: 'guardian_necklace',
    nameFA: 'گردنبند محافظ',
    descriptionFA: 'اولین بار در هر نبرد که جان شما به ۰ می‌رسد، به‌جای آن در ۱ جان باقی می‌مانید',
    category: 'accessory',
    priceIron: 15,
  },
  {
    id: 'theft_ring',
    nameFA: 'انگشتر سرقت',
    descriptionFA: 'وقتی دشمنی را می‌کشید، ۱ تاس ۶ وجهی پشیز دریافت می‌کنید',
    category: 'accessory',
    priceIron: 12,
  },
  {
    id: 'speed_bracelet',
    nameFA: 'دستبند سرعت',
    descriptionFA: 'در شروع هر نبرد، زرنگی شما برای تعیین ترتیب نوبت +۴ می‌شود',
    category: 'accessory',
    priceIron: 18,
  },
  {
    id: 'healing_amulet',
    nameFA: 'تعویذ شفا',
    descriptionFA: 'در شروع هر دور خود، ۱ جان بهبود می‌یابید',
    category: 'accessory',
    priceIron: 14,
  },
  {
    id: 'curse_ring',
    nameFA: 'حلقه‌ی نفرین',
    descriptionFA: 'آسیب شما +۳ می‌شود. جان شروع شما در هر مرحله ۵ کمتر می‌شود (حداقل ۱۰)',
    category: 'accessory',
    priceIron: 20,
  },
  {
    id: 'broken_mirror',
    nameFA: 'آینه‌ی شکسته',
    descriptionFA: 'وقتی دشمنی حمله می‌کند، تاس ۶ وجهی بیندازید. با ۵ یا ۶ آسیب برمی‌گردد',
    category: 'accessory',
    priceIron: 16,
  },
];

export const TOOLS: EquipmentDefinition[] = [
  {
    id: 'long_rope',
    nameFA: 'طناب بلند',
    descriptionFA: 'یک‌بار در هر نبرد، می‌توانید یک دشمن را ۱ موقعیت به سمت خودتان بکشید',
    category: 'tool',
    priceIron: 8,
  },
  {
    id: 'heavy_chain',
    nameFA: 'زنجیر سنگین',
    descriptionFA: 'یک‌بار در هر نبرد، می‌توانید یک دشمن را برای ۱ دور قفل کنید',
    category: 'tool',
    priceIron: 14,
  },
  {
    id: 'spell_book',
    nameFA: 'کتاب جادو',
    descriptionFA: 'توانایی‌های محدود شما را می‌توانید ۲ بار در هر نبرد استفاده کنید',
    category: 'tool',
    priceIron: 25,
  },
  {
    id: 'big_bag',
    nameFA: 'کیسه‌ی بزرگ',
    descriptionFA: 'می‌توانید حداکثر ۸ مصرفی حمل کنید (به‌جای ۵)',
    category: 'tool',
    priceIron: 6,
  },
  {
    id: 'old_lantern',
    nameFA: 'چراغ قدیمی',
    descriptionFA: 'در ابتدای هر نبرد، می‌توانید ترتیب نوبت یک دشمن و یک متحد را عوض کنید',
    category: 'tool',
    priceIron: 10,
  },
];

export const ALL_EQUIPMENT: EquipmentDefinition[] = [
  ...WEAPONS,
  ...ARMORS,
  ...ACCESSORIES,
  ...TOOLS,
];

export function getEquipmentById(id: string): EquipmentDefinition | undefined {
  return ALL_EQUIPMENT.find((e) => e.id === id);
}
