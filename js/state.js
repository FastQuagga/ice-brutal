export const state = {
  paused: false,
  auto: false,
  speed: 1,
  gameOver: false,

  timerSeconds: 84,

  bossHp: 68,
  bossHpMax: 100,

  enemies: [
    { id: 1, hp: 62, alive: true },
    { id: 2, hp: 62, alive: true },
    { id: 3, hp: 62, alive: true },
    { id: 4, hp: 62, alive: true },
    { id: 5, hp: 62, alive: true },
    { id: 6, hp: 62, alive: true },
    { id: 7, hp: 62, alive: true },
  ],

  players: {
    tank: { hp: 78, hpMax: 100, xp: 0, xpMax: 100, level: 8, cardKey: "warrior" },
    mage: { hp: 78, hpMax: 100, xp: 0, xpMax: 100, level: 12, cardKey: "mage" },
    hunter: { hp: 78, hpMax: 100, xp: 0, xpMax: 100, level: 9, cardKey: "hunter" },
  },

  energy: 35,
  energyMax: 100,

  damageDealt: {
    mage: 2.3,
    warrior: 1.8,
    hunter: 1.1,
  },

  selectedHero: null,
};

export const damageMax = () => 4.5;
