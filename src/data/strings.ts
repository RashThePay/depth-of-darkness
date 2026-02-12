import { DamageType, LocationId, CharacterId } from '../types/enums.js';

export const S = {
  // ── General ──
  GAME_NAME: 'عمق تاریکی',
  GAME_CREATED: 'بازی ساخته شد! بازیکنان با @{botUsername} به بازی بپیوندید.',
  GAME_STARTED: 'بازی شروع شد!',
  GAME_OVER: 'بازی تمام شد! تا مرحله‌ی {stage} پیش رفتید.',
  PICK_CHARACTER: 'شخصیت خود را انتخاب کنید:',
  CHARACTER_CHOSEN: '{player} شخصیت {character} را انتخاب کرد.',
  START_GAME: 'شروع بازی',
  NOT_ENOUGH_PLAYERS: 'حداقل ۲ بازیکن نیاز است.',
  TOO_MANY_PLAYERS: 'حداکثر ۴ بازیکن می‌توانند بازی کنند.',
  ALREADY_JOINED: 'شما قبلاً به بازی پیوسته‌اید.',
  CHARACTER_TAKEN: 'این شخصیت قبلاً انتخاب شده است.',
  NO_ACTIVE_GAME: 'بازی فعالی در این گروه وجود ندارد.',
  GAME_ALREADY_EXISTS: 'یک بازی در حال انجام است.',
  NOT_YOUR_TURN: 'الان نوبت شما نیست!',
  ACTION_TIMEOUT: '{player} اقدامی نکرد. نوبت رد شد.',

  // ── Phases ──
  STAGE_N: 'مرحله‌ی {n}',
  PHASE_CROSSROADS: 'دوراهی',
  PHASE_BATTLE: 'نبرد',
  PHASE_REWARD: 'پاداش',
  PHASE_UPGRADE: 'ارتقا',
  PHASE_REST: 'استراحت',

  // ── Crossroads ──
  ROLL_LOCATION: 'تاس مکان: {die1} و {die2}',
  CHOOSE_LOCATION: 'مکان را انتخاب کنید:',
  TRAP_TRIGGERED: 'تله! هر بازیکن تاس ۲۰ وجهی بیندازد.',
  TRAP_ESCAPED: '{player} از تله فرار کرد! (تاس: {roll} + {agility} = {total})',
  TRAP_HIT: '{player} به تله افتاد! {damage} آسیب {type}',
  NO_TRAP: 'تله‌ای نیست (مکان قبلی دخمه بود).',
  DANGER_RATING: 'درجه‌ی خطر: {rating}',

  // ── Battle ──
  YOUR_TURN: 'نوبت {name} است.',
  ENEMY_TURN: 'نوبت {name} (دشمن)',
  CHOOSE_POSITION: 'خانه‌ی خود را انتخاب کنید:',
  TURN_ORDER: 'ترتیب نوبت:',
  ROUND_N: 'دور {n}',

  // ── Actions ──
  ATTACK: 'حمله',
  ABILITY: 'توانایی',
  DEFEND: 'دفاع',
  REPOSITION: 'تغییر موضع',
  USE_CONSUMABLE: 'استفاده از مصرفی',
  FREE_MOVEMENT: 'حرکت آزاد',
  NO_MOVEMENT: 'بدون حرکت',
  MOVE_FORWARD: 'یک خانه جلو',
  MOVE_BACKWARD: 'یک خانه عقب',

  // ── Combat Results ──
  ATTACK_RESULT: '{attacker} به {target} {damage} آسیب {type} زد!',
  DICE_RESULT: '(تاس: {roll})',
  ENEMY_DEFEATED: '{enemy} شکست خورد!',
  PLAYER_DOWN: '{player} از پا درآمد!',
  DEFEND_ACTIVE: '{player} حالت دفاعی گرفت.',
  REPOSITION_RESULT: '{player} به خانه‌ی {pos} رفت و {damage} آسیب زد.',

  // ── Damage Types ──
  DAMAGE_TYPE: {
    [DamageType.WOUND]: 'زخم',
    [DamageType.BURN]: 'سوختگی',
    [DamageType.SICKNESS]: 'مریضی',
    [DamageType.DAZE]: 'گیجی',
  } as Record<DamageType, string>,

  // ── Battle Outcome ──
  VICTORY: 'پیروزی! همه‌ی دشمنان شکست خوردند.',
  DEFEAT: 'شکست! همه‌ی بازیکنان از پا درآمدند.',
  PLAYER_REVIVED: '{player} با ۵ جان برگشت.',

  // ── Reward ──
  XP_EARNED: 'تجربه: {xp} (هر نفر {perPlayer})',
  LOOT_EARNED: 'غنیمت: {coins} پشیز و {scraps} آهن‌پاره (هر نفر)',
  TURNS_TAKEN: 'تعداد نوبت: {turns}',

  // ── Upgrade ──
  MASTERY_ROLL: 'تاس کارکشتگی: {total}',
  ABILITY_UNLOCKED: 'توانایی «{ability}» باز شد!',
  BUY_XP_DICE: 'خرید تاس کارکشتگی:',
  SHOP_TITLE: 'بازار',
  SHOP_ROLL: 'تاس بازار برای {item}: {roll}',
  SHOP_UNAVAILABLE: 'موجود نیست',
  SHOP_DOUBLE_PRICE: 'قیمت دوبرابر',
  SHOP_MARKUP: 'قیمت +۳۰٪',
  SHOP_NORMAL: 'قیمت عادی',
  SHOP_HALF: 'قیمت نصف',
  SHOP_FREE_WITH: 'با خرید کالای گران‌تر رایگان',
  NOT_ENOUGH_CURRENCY: 'منابع کافی ندارید.',

  // ── Rest ──
  REST_HEALED: '{player} به {hp} جان رسید.',

  // ── Locations ──
  LOCATION: {
    forest: 'جنگل',
    desert: 'بیابان',
    castle: 'قلعه',
    dock: 'اسکله',
    monastery: 'صومعه',
    infirmary: 'بهداری',
    graveyard: 'قبرستان',
    slaughterhouse: 'کشتارگاه',
    dungeon: 'دخمه',
  } as Record<LocationId, string>,

  // ── Characters ──
  CHARACTER: {
    leper: 'جذامی',
    jester: 'دلقک',
    bandit: 'راهزن',
    fortuneteller: 'رمال',
    herbalist: 'علفی',
    fugitive: 'فراری',
    bully: 'قلدر',
    graverobber: 'کفن‌دزد',
    mercenary: 'مزدور',
  } as Record<CharacterId, string>,

  CHARACTER_ROLE: {
    leper: 'جبهه‌دار',
    jester: 'هرج‌ومرج',
    bandit: 'چابک‌رو',
    fortuneteller: 'حامی',
    herbalist: 'درمانگر',
    fugitive: 'جان‌سخت',
    bully: 'آسیب‌زن',
    graverobber: 'انفجاری',
    mercenary: 'همه‌کاره',
  } as Record<CharacterId, string>,

  // ── UI ──
  HP: 'جان',
  POSITION: 'خانه',
  AGILITY: 'زرنگی',
  RESISTANCE: 'مقاومت',
  XP: 'تجربه',
  COINS: 'پشیز',
  IRON_SCRAPS: 'آهن‌پاره',
  EQUIPMENT: 'تجهیزات',
  CONSUMABLES: 'مصرفی‌ها',
  TARGET: 'هدف را انتخاب کنید',
  DAMAGE_TYPE_CHOICE: 'نوع آسیب را انتخاب کنید',
  CONFIRM: 'تأیید',
  CANCEL: 'لغو',
  YES: 'بله',
  NO: 'خیر',
  LOCKED: 'قفل',
} as const;
