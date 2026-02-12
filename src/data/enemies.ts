import { DamageType, LocationId, TargetingStrategy } from '../types/enums.js';
import { EnemyDefinition } from '../types/game.js';

export const ENEMIES: Record<LocationId, EnemyDefinition[]> = {

  // ── جنگل (Forest) ──────────────────────────────────────────────────

  forest: [
    {
      id: 'forest_wolf',
      nameFA: 'گرگ شکارچی',
      dangerRating: 3,
      xp: 8,
      hp: 9,
      resistances: { wound: 1, sickness: 2, burn: 0, daze: 1 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'hp_below',
            threshold: 5,
            override: {
              attack: {
                dice: [{ count: 1, die: 'd8' }],
                damageType: DamageType.WOUND,
                flatBonus: 0,
              },
            },
          },
        ],
      },
    },
    {
      id: 'forest_vine',
      nameFA: 'پیچک خونخوار',
      dangerRating: 4,
      xp: 10,
      hp: 12,
      resistances: { wound: 2, sickness: 4, burn: 1, daze: 0 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        attack: {
          dice: [{ count: 1, die: 'd4' }],
          damageType: DamageType.SICKNESS,
          flatBonus: 0,
        },
        healOnHit: true,
        healAmount: 2,
      },
    },
    {
      id: 'forest_bear',
      nameFA: 'خرس مجروح',
      dangerRating: 6,
      xp: 15,
      hp: 18,
      resistances: { wound: 3, sickness: 1, burn: 2, daze: 3 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd10' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'took_damage_this_round',
            override: {
              attack: {
                dice: [{ count: 1, die: 'd10' }],
                damageType: DamageType.WOUND,
                flatBonus: 3,
              },
            },
          },
        ],
      },
    },
    {
      id: 'forest_treejinn',
      nameFA: 'جن درختان',
      dangerRating: 5,
      xp: 12,
      hp: 14,
      resistances: { wound: 1, sickness: 3, burn: 0, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.POSITION,
        targetPosition: 4,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.DAZE,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'no_enemy_in_pos_1',
            override: {
              targetPosition: 3,
            },
          },
        ],
      },
    },
    {
      id: 'forest_hunter',
      nameFA: 'شکارچی وحشی',
      dangerRating: 4,
      xp: 10,
      hp: 10,
      resistances: { wound: 0, sickness: 1, burn: 1, daze: 2 },
      behavior: {
        targeting: TargetingStrategy.LOWEST_HP,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.WOUND,
          flatBonus: 2,
        },
      },
    },
    {
      id: 'forest_treant',
      nameFA: 'درخت متحرک',
      dangerRating: 7,
      xp: 18,
      hp: 22,
      resistances: { wound: 4, sickness: 2, burn: -1, daze: 5 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        periodicBehavior: {
          everyNRounds: 2,
          action: 'move_forward',
        },
      },
    },
  ],

  // ── بیابان (Desert) ────────────────────────────────────────────────

  desert: [
    {
      id: 'desert_scorpion',
      nameFA: 'عقرب آتشین',
      dangerRating: 3,
      xp: 8,
      hp: 8,
      resistances: { wound: 0, sickness: 1, burn: 3, daze: 1 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd4' }],
          damageType: DamageType.BURN,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'apply_status',
            damageType: DamageType.BURN,
            dice: { count: 1, die: 'd4' },
            duration: 1,
          },
        ],
      },
    },
    {
      id: 'desert_bandit',
      nameFA: 'راهزن صحرا',
      dangerRating: 4,
      xp: 10,
      hp: 11,
      resistances: { wound: 1, sickness: 0, burn: 2, daze: 2 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'no_enemy_in_pos_1',
            override: {
              targeting: TargetingStrategy.NEAREST,
            },
          },
        ],
      },
    },
    {
      id: 'desert_sandmage',
      nameFA: 'جادوگر ریگ',
      dangerRating: 5,
      xp: 12,
      hp: 13,
      resistances: { wound: 1, sickness: 2, burn: 4, daze: 0 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        aoe: true,
        attack: {
          dice: [{ count: 1, die: 'd4' }],
          damageType: DamageType.BURN,
          flatBonus: 0,
        },
        selfDamage: 2,
        periodicBehavior: {
          everyNRounds: 2,
          action: 'skip',
        },
      },
    },
    {
      id: 'desert_sandworm',
      nameFA: 'کرم شنی',
      dangerRating: 6,
      xp: 15,
      hp: 20,
      resistances: { wound: 2, sickness: 1, burn: 3, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        attack: {
          dice: [{ count: 1, die: 'd10' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'is_dazed',
            override: {
              targeting: TargetingStrategy.RANDOM,
            },
          },
        ],
      },
    },
    {
      id: 'desert_lizard',
      nameFA: 'مارمولک غول‌پیکر',
      dangerRating: 5,
      xp: 12,
      hp: 15,
      resistances: { wound: 3, sickness: 0, burn: 5, daze: 1 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'damage_above',
            threshold: 5,
            override: {
              healAmount: 3,
              healOnHit: true,
            },
          },
        ],
      },
    },
    {
      id: 'desert_firejinn',
      nameFA: 'جن آتش',
      dangerRating: 7,
      xp: 18,
      hp: 16,
      resistances: { wound: 0, sickness: 1, burn: 6, daze: 2 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        aoe: true,
        aoePositions: [1, 2],
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.BURN,
          flatBonus: 0,
        },
        selfDamage: 2,
      },
    },
  ],

  // ── قلعه (Castle) ──────────────────────────────────────────────────

  castle: [
    {
      id: 'castle_deadsoldier',
      nameFA: 'سرباز مرده',
      dangerRating: 3,
      xp: 8,
      hp: 10,
      resistances: { wound: 2, sickness: 3, burn: 0, daze: 2 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
      },
    },
    {
      id: 'castle_towerarcher',
      nameFA: 'تیرانداز برج',
      dangerRating: 4,
      xp: 10,
      hp: 9,
      resistances: { wound: 0, sickness: 1, burn: 1, daze: 3 },
      behavior: {
        targeting: TargetingStrategy.POSITION,
        targetPosition: 4,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.WOUND,
          flatBonus: 2,
        },
        conditionalBehaviors: [
          {
            condition: 'no_enemy_in_pos_1',
            override: {
              targetPosition: 3,
            },
          },
        ],
      },
    },
    {
      id: 'castle_blackknight',
      nameFA: 'شوالیه‌ی سیاه',
      dangerRating: 8,
      xp: 20,
      hp: 24,
      resistances: { wound: 4, sickness: 1, burn: 2, daze: 3 },
      behavior: {
        targeting: TargetingStrategy.POSITION,
        targetPosition: 1,
        attack: {
          dice: [{ count: 1, die: 'd10' }],
          damageType: DamageType.WOUND,
          flatBonus: 2,
        },
        conditionalBehaviors: [
          {
            condition: 'no_enemy_in_pos_1',
            override: {
              targeting: TargetingStrategy.NEAREST,
            },
          },
          {
            condition: 'hp_below',
            threshold: 12,
            override: {
              attack: {
                dice: [{ count: 1, die: 'd10' }],
                damageType: DamageType.WOUND,
                flatBonus: 4,
              },
            },
          },
        ],
      },
    },
    {
      id: 'castle_executioner',
      nameFA: 'جلاد',
      dangerRating: 5,
      xp: 12,
      hp: 14,
      resistances: { wound: 3, sickness: 0, burn: 1, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.LOWEST_HP,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'target_hp_below',
            threshold: 8,
            override: {
              attack: {
                dice: [{ count: 1, die: 'd8' }],
                damageType: DamageType.WOUND,
                flatBonus: 4,
              },
            },
          },
        ],
      },
    },
    {
      id: 'castle_knightspirit',
      nameFA: 'روح شوالیه',
      dangerRating: 6,
      xp: 15,
      hp: 16,
      resistances: { wound: 1, sickness: 4, burn: 3, daze: 1 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'apply_status',
            damageType: DamageType.DAZE,
            dice: { count: 1, die: 'd4' },
            duration: 1,
          },
        ],
      },
    },
    {
      id: 'castle_commander',
      nameFA: 'فرمانده‌ی قلعه',
      dangerRating: 9,
      xp: 25,
      hp: 28,
      resistances: { wound: 4, sickness: 2, burn: 2, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 2, die: 'd6' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'buff_allies_damage',
            amount: 1,
          },
        ],
        conditionalBehaviors: [
          {
            condition: 'is_dazed',
            override: {
              additionalEffects: [],
            },
          },
        ],
      },
    },
  ],

  // ── اسکله (Dock) ──────────────────────────────────────────────────

  dock: [
    {
      id: 'dock_drunkpirate',
      nameFA: 'دزد دریایی مست',
      dangerRating: 3,
      xp: 8,
      hp: 9,
      resistances: { wound: 1, sickness: 2, burn: 1, daze: 0 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
      },
    },
    {
      id: 'dock_fishman',
      nameFA: 'ماهی‌مرد',
      dangerRating: 4,
      xp: 10,
      hp: 12,
      resistances: { wound: 2, sickness: 4, burn: 0, daze: 1 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd4' }],
          damageType: DamageType.SICKNESS,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'reduce_damage',
            amount: 2,
            duration: 1,
          },
        ],
      },
    },
    {
      id: 'dock_giant',
      nameFA: 'حبشی غول‌پیکر',
      dangerRating: 7,
      xp: 18,
      hp: 22,
      resistances: { wound: 3, sickness: 3, burn: 1, daze: 5 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd10' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'push_back',
            amount: 1,
          },
        ],
      },
    },
    {
      id: 'dock_watermage',
      nameFA: 'جادوگر آب',
      dangerRating: 5,
      xp: 12,
      hp: 14,
      resistances: { wound: 0, sickness: 1, burn: 4, daze: 2 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.DAZE,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'is_dazed',
            override: {
              additionalEffects: [
                {
                  type: 'push_back',
                  amount: 1,
                },
                {
                  type: 'debuff_target',
                  condition: 'skip_turn',
                },
              ],
            },
          },
        ],
      },
    },
    {
      id: 'dock_giantcrab',
      nameFA: 'خرچنگ غول',
      dangerRating: 6,
      xp: 15,
      hp: 20,
      resistances: { wound: 5, sickness: 2, burn: 1, daze: 2 },
      behavior: {
        targeting: TargetingStrategy.POSITION,
        targetPosition: 1,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'damage_above',
            threshold: 6,
            override: {
              additionalEffects: [
                {
                  type: 'lock',
                  duration: 1,
                },
              ],
            },
          },
        ],
      },
    },
    {
      id: 'dock_deadcaptain',
      nameFA: 'کاپیتان مرده',
      dangerRating: 8,
      xp: 20,
      hp: 20,
      resistances: { wound: 2, sickness: 5, burn: 2, daze: 3 },
      behavior: {
        targeting: TargetingStrategy.HIGHEST_HP,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'heal_ally',
            amount: 4,
          },
        ],
      },
    },
  ],

  // ── صومعه (Monastery) ──────────────────────────────────────────────

  monastery: [
    {
      id: 'monastery_madmonk',
      nameFA: 'راهب دیوانه',
      dangerRating: 3,
      xp: 8,
      hp: 8,
      resistances: { wound: 0, sickness: 1, burn: 4, daze: 3 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd4' }],
          damageType: DamageType.BURN,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'took_damage_this_round',
            override: {
              attack: {
                dice: [{ count: 2, die: 'd4' }],
                damageType: DamageType.BURN,
                flatBonus: 0,
              },
            },
          },
        ],
      },
    },
    {
      id: 'monastery_firedemon',
      nameFA: 'شیطان آتش',
      dangerRating: 5,
      xp: 12,
      hp: 12,
      resistances: { wound: 1, sickness: 0, burn: 6, daze: 1 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        aoe: true,
        attack: {
          dice: [{ count: 1, die: 'd4' }],
          damageType: DamageType.BURN,
          flatBonus: 0,
        },
        selfDamage: 2,
      },
    },
    {
      id: 'monastery_burntpriest',
      nameFA: 'کشیش سوخته',
      dangerRating: 4,
      xp: 10,
      hp: 11,
      resistances: { wound: 1, sickness: 2, burn: 5, daze: 2 },
      behavior: {
        targeting: TargetingStrategy.POSITION,
        targetPosition: 4,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.BURN,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'no_enemy_in_pos_1',
            override: {
              targetPosition: 3,
            },
          },
        ],
        additionalEffects: [
          {
            type: 'apply_status',
            damageType: DamageType.DAZE,
            dice: { count: 1, die: 'd4' },
            duration: 1,
          },
        ],
      },
    },
    {
      id: 'monastery_livingstatue',
      nameFA: 'مجسمه‌ی زنده',
      dangerRating: 6,
      xp: 15,
      hp: 20,
      resistances: { wound: 4, sickness: 1, burn: 4, daze: 6 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd10' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        periodicBehavior: {
          everyNRounds: 3,
          action: 'heal',
          healAmount: 8,
        },
      },
    },
    {
      id: 'monastery_fallenangel',
      nameFA: 'فرشته‌ی ساقط',
      dangerRating: 7,
      xp: 18,
      hp: 18,
      resistances: { wound: 2, sickness: 2, burn: 5, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        aoe: true,
        aoePositions: [1, 2],
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.BURN,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'is_dazed',
            override: {
              aoe: false,
              aoePositions: undefined,
            },
          },
        ],
      },
    },
    {
      id: 'monastery_hereticalbishop',
      nameFA: 'اسقف کافر',
      dangerRating: 9,
      xp: 25,
      hp: 26,
      resistances: { wound: 3, sickness: 1, burn: 6, daze: 3 },
      behavior: {
        targeting: TargetingStrategy.HIGHEST_HP,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.BURN,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'buff_allies_resistance',
            amount: 2,
          },
        ],
      },
    },
  ],

  // ── بهداری (Infirmary) ────────────────────────────────────────────

  infirmary: [
    {
      id: 'infirmary_madpatient',
      nameFA: 'بیمار دیوانه',
      dangerRating: 3,
      xp: 8,
      hp: 7,
      resistances: { wound: 0, sickness: 5, burn: 1, daze: 1 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.SICKNESS,
          flatBonus: 0,
        },
        onDeath: {
          type: 'damage_all_players',
          damageType: DamageType.SICKNESS,
          dice: { count: 1, die: 'd4' },
        },
      },
    },
    {
      id: 'infirmary_ghostnurse',
      nameFA: 'پرستار شبح',
      dangerRating: 4,
      xp: 10,
      hp: 10,
      resistances: { wound: 1, sickness: 4, burn: 1, daze: 2 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        attack: {
          dice: [{ count: 1, die: 'd4' }],
          damageType: DamageType.SICKNESS,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'heal_ally',
            amount: 4,
          },
        ],
      },
    },
    {
      id: 'infirmary_surgeon',
      nameFA: 'جراح پاره‌تن',
      dangerRating: 6,
      xp: 15,
      hp: 15,
      resistances: { wound: 2, sickness: 5, burn: 1, daze: 0 },
      behavior: {
        targeting: TargetingStrategy.LOWEST_HP,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'apply_status',
            damageType: DamageType.SICKNESS,
            dice: { count: 1, die: 'd4' },
            duration: 1,
          },
          {
            type: 'debuff_target',
            condition: 'no_heal',
            duration: 1,
          },
        ],
      },
    },
    {
      id: 'infirmary_failedexperiment',
      nameFA: 'آزمایش شکست‌خورده',
      dangerRating: 5,
      xp: 12,
      hp: 14,
      resistances: { wound: 3, sickness: 6, burn: 2, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        attack: {
          dice: [{ count: 1, die: 'd10' }],
          damageType: DamageType.SICKNESS,
          flatBonus: 0,
        },
        selfDamage: 3,
      },
    },
    {
      id: 'infirmary_pusmonster',
      nameFA: 'هیولای چرک',
      dangerRating: 7,
      xp: 18,
      hp: 20,
      resistances: { wound: 2, sickness: 8, burn: 1, daze: 1 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        aoe: true,
        aoePositions: [1, 2],
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.SICKNESS,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'reduce_damage',
            amount: 2,
            duration: 1,
          },
        ],
      },
    },
    {
      id: 'infirmary_doctorslaughter',
      nameFA: 'دکتر کشتار',
      dangerRating: 8,
      xp: 20,
      hp: 22,
      resistances: { wound: 2, sickness: 6, burn: 2, daze: 3 },
      behavior: {
        targeting: TargetingStrategy.LOWEST_HP,
        attack: {
          dice: [{ count: 2, die: 'd6' }],
          damageType: DamageType.SICKNESS,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'target_hp_below',
            threshold: 10,
            override: {
              additionalEffects: [
                {
                  type: 'apply_status',
                  damageType: DamageType.DAZE,
                  dice: { count: 1, die: 'd4' },
                  duration: 1,
                },
              ],
            },
          },
        ],
      },
    },
  ],

  // ── قبرستان (Graveyard) ────────────────────────────────────────────

  graveyard: [
    {
      id: 'graveyard_zombie',
      nameFA: 'مرده‌ی متحرک',
      dangerRating: 3,
      xp: 8,
      hp: 11,
      resistances: { wound: 3, sickness: 4, burn: 0, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
      },
    },
    {
      id: 'graveyard_skeleton',
      nameFA: 'اسکلت سرباز',
      dangerRating: 4,
      xp: 10,
      hp: 9,
      resistances: { wound: 2, sickness: 5, burn: 1, daze: 3 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        onDeath: {
          type: 'buff_allies',
          buffAmount: 2,
        },
      },
    },
    {
      id: 'graveyard_cryingspirit',
      nameFA: 'روح گریان',
      dangerRating: 5,
      xp: 12,
      hp: 12,
      resistances: { wound: 0, sickness: 2, burn: 2, daze: 5 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        aoe: true,
        attack: {
          dice: [{ count: 1, die: 'd4' }],
          damageType: DamageType.DAZE,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'is_dazed',
            override: {
              additionalEffects: [
                {
                  type: 'debuff_target',
                  condition: 'skip_turn',
                },
              ],
            },
          },
        ],
      },
    },
    {
      id: 'graveyard_blackshroud',
      nameFA: 'کفن‌سیاه',
      dangerRating: 6,
      xp: 15,
      hp: 14,
      resistances: { wound: 1, sickness: 3, burn: 2, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.POSITION,
        targetPosition: 4,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.DAZE,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'no_enemy_in_pos_1',
            override: {
              targetPosition: 3,
            },
          },
        ],
        additionalEffects: [
          {
            type: 'apply_status',
            damageType: DamageType.WOUND,
            dice: { count: 1, die: 'd4' },
            duration: 1,
          },
          {
            type: 'push_back',
            amount: 1,
          },
        ],
      },
    },
    {
      id: 'graveyard_gravegiant',
      nameFA: 'غول قبر',
      dangerRating: 7,
      xp: 18,
      hp: 24,
      resistances: { wound: 4, sickness: 3, burn: 1, daze: 5 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd12' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'took_damage_this_round',
            override: {
              healAmount: 6,
              healOnHit: true,
            },
          },
        ],
      },
    },
    {
      id: 'graveyard_kingofthedead',
      nameFA: 'شاه مردگان',
      dangerRating: 10,
      xp: 30,
      hp: 30,
      resistances: { wound: 3, sickness: 6, burn: 2, daze: 6 },
      behavior: {
        targeting: TargetingStrategy.HIGHEST_HP,
        attack: {
          dice: [{ count: 1, die: 'd10' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'apply_status',
            damageType: DamageType.DAZE,
            dice: { count: 1, die: 'd6' },
            duration: 1,
          },
        ],
        conditionalBehaviors: [
          {
            condition: 'hp_below',
            threshold: 15,
            override: {
              periodicBehavior: {
                everyNRounds: 1,
                action: 'summon',
                summonId: 'graveyard_zombie',
                summonCount: 2,
              },
            },
          },
        ],
      },
    },
  ],

  // ── کشتارگاه (Slaughterhouse) ──────────────────────────────────────

  slaughterhouse: [
    {
      id: 'slaughterhouse_madbutcher',
      nameFA: 'قصاب دیوانه',
      dangerRating: 4,
      xp: 10,
      hp: 12,
      resistances: { wound: 3, sickness: 1, burn: 1, daze: 2 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'damage_above',
            threshold: 6,
            override: {
              attack: {
                dice: [{ count: 1, die: 'd8' }],
                damageType: DamageType.WOUND,
                flatBonus: 0,
              },
            },
          },
        ],
      },
    },
    {
      id: 'slaughterhouse_livingmeat',
      nameFA: 'گوشت متحرک',
      dangerRating: 3,
      xp: 8,
      hp: 14,
      resistances: { wound: 4, sickness: 2, burn: 1, daze: 1 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd4' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
      },
    },
    {
      id: 'slaughterhouse_hellhound',
      nameFA: 'سگ جهنمی',
      dangerRating: 5,
      xp: 12,
      hp: 10,
      resistances: { wound: 1, sickness: 2, burn: 3, daze: 0 },
      behavior: {
        targeting: TargetingStrategy.LOWEST_HP,
        attack: {
          dice: [{ count: 1, die: 'd10' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'target_hp_below',
            threshold: 8,
            override: {
              attack: {
                dice: [{ count: 1, die: 'd10' }],
                damageType: DamageType.WOUND,
                flatBonus: 3,
              },
            },
          },
        ],
      },
    },
    {
      id: 'slaughterhouse_greatexecutioner',
      nameFA: 'جلاد عظیم',
      dangerRating: 7,
      xp: 18,
      hp: 20,
      resistances: { wound: 5, sickness: 1, burn: 2, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.POSITION,
        targetPosition: 1,
        attack: {
          dice: [{ count: 2, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'damage_above',
            threshold: 10,
            override: {
              additionalEffects: [
                {
                  type: 'push_back',
                  amount: 2,
                },
              ],
            },
          },
        ],
      },
    },
    {
      id: 'slaughterhouse_blooddemon',
      nameFA: 'شیطان خونخوار',
      dangerRating: 6,
      xp: 15,
      hp: 16,
      resistances: { wound: 2, sickness: 3, burn: 1, daze: 2 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        healOnHit: true,
      },
    },
    {
      id: 'slaughterhouse_lord',
      nameFA: 'ارباب کشتارگاه',
      dangerRating: 9,
      xp: 25,
      hp: 28,
      resistances: { wound: 5, sickness: 2, burn: 2, daze: 3 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 2, die: 'd10' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'hp_below',
            threshold: 14,
            override: {
              aoe: true,
              aoePositions: [1, 2],
              attack: {
                dice: [{ count: 1, die: 'd10' }],
                damageType: DamageType.WOUND,
                flatBonus: 0,
              },
            },
          },
        ],
      },
    },
  ],

  // ── دخمه (Dungeon) ────────────────────────────────────────────────

  dungeon: [
    {
      id: 'dungeon_crawlingshadow',
      nameFA: 'سایه‌ی خزنده',
      dangerRating: 4,
      xp: 10,
      hp: 8,
      resistances: { wound: 0, sickness: 2, burn: 1, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.DAZE,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'push_back',
            amount: 1,
          },
        ],
      },
    },
    {
      id: 'dungeon_stoneguardian',
      nameFA: 'محافظ سنگی',
      dangerRating: 6,
      xp: 15,
      hp: 22,
      resistances: { wound: 5, sickness: 2, burn: 3, daze: 6 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'is_dazed',
            override: {
              additionalEffects: [],
            },
          },
        ],
        additionalEffects: [
          {
            type: 'buff_allies_resistance',
            amount: 1,
          },
        ],
      },
    },
    {
      id: 'dungeon_darkmage',
      nameFA: 'جادوگر تاریکی',
      dangerRating: 7,
      xp: 18,
      hp: 14,
      resistances: { wound: 1, sickness: 3, burn: 2, daze: 3 },
      behavior: {
        targeting: TargetingStrategy.RANDOM,
        aoe: true,
        aoePositions: [1, 2],
        attack: {
          dice: [{ count: 1, die: 'd4' }],
          damageType: DamageType.DAZE,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'apply_status',
            damageType: DamageType.SICKNESS,
            dice: { count: 1, die: 'd4' },
            duration: 1,
          },
          {
            type: 'apply_status',
            damageType: DamageType.BURN,
            dice: { count: 1, die: 'd4' },
            duration: 1,
          },
        ],
      },
    },
    {
      id: 'dungeon_ancientmummy',
      nameFA: 'مومیایی باستانی',
      dangerRating: 8,
      xp: 20,
      hp: 24,
      resistances: { wound: 3, sickness: 5, burn: 1, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.HIGHEST_HP,
        attack: {
          dice: [{ count: 1, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        additionalEffects: [
          {
            type: 'apply_status',
            damageType: DamageType.SICKNESS,
            dice: { count: 1, die: 'd6' },
            duration: 1,
          },
          {
            type: 'debuff_target',
            condition: 'no_heal',
            duration: 1,
          },
        ],
      },
    },
    {
      id: 'dungeon_chaineddemon',
      nameFA: 'شیطان زنجیری',
      dangerRating: 9,
      xp: 25,
      hp: 26,
      resistances: { wound: 4, sickness: 2, burn: 4, daze: 5 },
      behavior: {
        targeting: TargetingStrategy.NEAREST,
        aoe: true,
        attack: {
          dice: [{ count: 1, die: 'd6' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        conditionalBehaviors: [
          {
            condition: 'hp_below',
            threshold: 13,
            override: {
              attack: {
                dice: [{ count: 2, die: 'd6' }],
                damageType: DamageType.WOUND,
                flatBonus: 0,
              },
            },
          },
        ],
      },
    },
    {
      id: 'dungeon_theeldest',
      nameFA: 'قدیمی‌ترین',
      dangerRating: 12,
      xp: 40,
      hp: 35,
      resistances: { wound: 4, sickness: 4, burn: 4, daze: 4 },
      behavior: {
        targeting: TargetingStrategy.HIGHEST_HP,
        attack: {
          dice: [{ count: 2, die: 'd8' }],
          damageType: DamageType.WOUND,
          flatBonus: 0,
        },
        periodicBehavior: {
          everyNRounds: 2,
          action: 'summon',
          summonId: 'dungeon_crawlingshadow',
          summonCount: 1,
        },
        conditionalBehaviors: [
          {
            condition: 'is_dazed',
            override: {
              periodicBehavior: undefined,
            },
          },
        ],
      },
    },
  ],
};
/**
 * Returns all enemy definitions for a given location.
 */
export function getEnemiesByLocation(locationId: LocationId): EnemyDefinition[] {
  return ENEMIES[locationId] ?? [];
}
