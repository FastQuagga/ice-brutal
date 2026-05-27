import { state } from "./state.js";
import { on, emit } from "./bus.js";

const PLAYER_KEYS = ["tank", "mage", "hunter"];
const ENEMY_ATTACK_INTERVAL = 4000;
const BOSS_ATTACK_INTERVAL = 6500;
const HERO_MIN_HP = 5;

const els = {};
let enemyAttackHandle = null;
let bossAttackHandle = null;

function setHpBar(unitEl, hp) {
  const fill = unitEl.querySelector(".unit-hp-fill");
  if (fill) fill.style.width = `${Math.max(0, hp)}%`;
}

function bossHpPercent() {
  return Math.max(0, (state.bossHp / state.bossHpMax) * 100);
}

function setBossHpVisual() {
  const fill = document.querySelector(".boss-health-fill");
  if (fill) fill.style.width = `${bossHpPercent()}%`;
}

export function getBossMaxHp() { return state.bossHpMax; }

export function setBossMaxHp(value) {
  const next = Math.max(1, Math.floor(value));
  state.bossHpMax = next;
  state.bossHp = next;
  state.gameOver = false;
  setBossHpVisual();
  emit("battle:boss-damage", { amount: 0, source: null });
}

export function getBossHpPercent() { return bossHpPercent(); }

function flash(el, cls = "is-hit", duration = 320) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), duration);
}

function shoot(player, duration = 380) {
  player.classList.add("is-shooting");
  setTimeout(() => player.classList.remove("is-shooting"), duration);
}

function cast(player, duration = 520) {
  player.classList.add("is-casting");
  setTimeout(() => player.classList.remove("is-casting"), duration);
}

function cardOf(playerKey) {
  const card = state.players[playerKey].cardKey;
  return document.querySelector(`.hero-card--${card}`);
}

function renderHeroHp(playerKey) {
  const p = state.players[playerKey];
  if (els.players[playerKey]) setHpBar(els.players[playerKey], p.hp);
  const cardEl = cardOf(playerKey);
  if (cardEl) {
    const fill = cardEl.querySelector(".hero-health-fill");
    if (fill) fill.style.width = `${p.hp}%`;
    const text = cardEl.querySelector(".hero-hp-text");
    if (text) text.textContent = `${Math.round(p.hp)}/${p.hpMax}`;
  }
}

function renderHeroXp(playerKey) {
  const p = state.players[playerKey];
  const cardEl = cardOf(playerKey);
  if (!cardEl) return;
  const fill = cardEl.querySelector(".hero-xp-fill");
  if (fill) fill.style.width = `${(p.xp / p.xpMax) * 100}%`;
}

function renderHeroLevel(playerKey) {
  const p = state.players[playerKey];
  const cardEl = cardOf(playerKey);
  if (!cardEl) return;
  cardEl.style.setProperty("--hero-level", `"${p.level}"`);
}

function addXp(playerKey, amount) {
  const p = state.players[playerKey];
  p.xp += amount;
  while (p.xp >= p.xpMax) {
    p.xp -= p.xpMax;
    p.level += 1;
    const cardEl = cardOf(playerKey);
    if (cardEl) {
      renderHeroLevel(playerKey);
      flash(cardEl, "is-leveled-up", 740);
    }
  }
  renderHeroXp(playerKey);
}

function damageBoss(amount, source) {
  if (state.gameOver) return;
  state.bossHp = Math.max(0, state.bossHp - amount);
  flash(els.boss, "is-hit", 360);
  setBossHpVisual();
  emit("battle:boss-damage", { amount, source });
  if (source && PLAYER_KEYS.includes(playerForSource(source))) {
    addXp(playerForSource(source), Math.max(2, Math.round(amount * 1.2)));
  }
  if (state.bossHp <= 0) handleVictory();
}

function handleVictory() {
  if (state.gameOver) return;
  state.gameOver = true;
  state.paused = true;
  stopAiLoops();
  if (els.boss) els.boss.classList.add("is-defeated");
  emit("game:victory", {});
}

function playerForSource(source) {
  if (source === "warrior") return "tank";
  if (source === "mage") return "mage";
  if (source === "hunter") return "hunter";
  return null;
}

function pickRandomAliveEnemy() {
  const alive = state.enemies.filter((e) => e.alive);
  if (alive.length === 0) return null;
  return alive[Math.floor(Math.random() * alive.length)];
}

function damageEnemy(enemy, amount, xpSource) {
  enemy.hp = Math.max(0, enemy.hp - amount);
  const el = els.enemies[enemy.id - 1];
  if (!el) return;

  flash(el, "is-hit", 280);
  setHpBar(el, enemy.hp);

  if (enemy.hp <= 0 && enemy.alive) {
    enemy.alive = false;
    el.classList.add("is-dead");
    if (xpSource && PLAYER_KEYS.includes(xpSource)) addXp(xpSource, 25);
    else for (const k of PLAYER_KEYS) addXp(k, 8);
  } else if (xpSource && PLAYER_KEYS.includes(xpSource)) {
    addXp(xpSource, 4);
  }
}

function damagePlayer(playerKey, amount) {
  const p = state.players[playerKey];
  p.hp = Math.max(HERO_MIN_HP, p.hp - amount);
  renderHeroHp(playerKey);
  const cardEl = cardOf(playerKey);
  if (cardEl) flash(cardEl, "is-damaged", 400);
  const playerEl = els.players[playerKey];
  if (playerEl) flash(playerEl, "is-hurt", 320);
}

function healAllPlayers(percent) {
  for (const key of PLAYER_KEYS) {
    const p = state.players[key];
    p.hp = Math.min(p.hpMax, p.hp + percent);
    renderHeroHp(key);
    const cardEl = cardOf(key);
    if (cardEl) flash(cardEl, "is-healing", 540);
  }
}

function pickRandomAlivePlayer() {
  const alive = PLAYER_KEYS.filter((k) => state.players[k].hp > HERO_MIN_HP);
  const pool = alive.length > 0 ? alive : PLAYER_KEYS;
  return pool[Math.floor(Math.random() * pool.length)];
}

function bossAttack() {
  if (state.paused) return;
  if (state.bossHp <= 0) return;
  const target = pickRandomAlivePlayer();
  damagePlayer(target, 8 + Math.floor(Math.random() * 6));
  flash(els.boss, "is-attacking", 420);
}

function enemiesAttack() {
  if (state.paused) return;
  const alive = state.enemies.filter((e) => e.alive);
  if (alive.length === 0) return;
  const attackerCount = Math.min(2, Math.max(1, Math.floor(alive.length / 3)));
  for (let i = 0; i < attackerCount; i++) {
    const enemy = alive[Math.floor(Math.random() * alive.length)];
    const enemyEl = els.enemies[enemy.id - 1];
    if (enemyEl) flash(enemyEl, "is-attacking", 320);
    const target = pickRandomAlivePlayer();
    damagePlayer(target, 2 + Math.floor(Math.random() * 4));
  }
}

function startAiLoops() {
  stopAiLoops();
  enemyAttackHandle = setInterval(enemiesAttack, Math.round(ENEMY_ATTACK_INTERVAL / state.speed));
  bossAttackHandle = setInterval(bossAttack, Math.round(BOSS_ATTACK_INTERVAL / state.speed));
}

function stopAiLoops() {
  if (enemyAttackHandle) clearInterval(enemyAttackHandle);
  if (bossAttackHandle) clearInterval(bossAttackHandle);
  enemyAttackHandle = null;
  bossAttackHandle = null;
}

function handleSpinResult({ symbols }) {
  const counts = symbols.reduce((acc, s) => ((acc[s] = (acc[s] || 0) + 1), acc), {});
  const multi = Object.values(counts).some((c) => c >= 2) ? 1.6 : 1;
  const triple = Object.values(counts).some((c) => c === 3);

  const baseTarget = pickRandomAliveEnemy();
  if (baseTarget) damageEnemy(baseTarget, 18 + Math.floor(Math.random() * 14), "tank");

  if (counts.bullets) {
    shoot(els.players.tank);
    shoot(els.players.hunter);
    damageBoss(4 * counts.bullets * multi, "warrior");
    const enemy = pickRandomAliveEnemy();
    if (enemy) damageEnemy(enemy, 35 * counts.bullets, "hunter");
  }

  if (counts.ice) {
    cast(els.players.mage);
    damageBoss(6 * counts.ice * multi, "mage");
  }

  if (counts.fire) {
    damageBoss(8 * counts.fire * multi, "hunter");
    const enemy = pickRandomAliveEnemy();
    if (enemy) damageEnemy(enemy, 60, "hunter");
  }

  if (counts.medkit) {
    healAllPlayers(8 * counts.medkit);
  }

  if (counts.shield) {
    const icon = document.querySelector(".status-icon--shield");
    if (icon) flash(icon, "is-flash", 320);
  }

  if (triple) {
    flash(els.boss, "is-hit", 420);
    damageBoss(12, "mage");
  }
}

export function initBattle() {
  els.boss = document.querySelector(".boss");
  els.enemies = [
    document.querySelector(".enemy--1"),
    document.querySelector(".enemy--2"),
    document.querySelector(".enemy--3"),
    document.querySelector(".enemy--4"),
    document.querySelector(".enemy--5"),
    document.querySelector(".enemy--6"),
    document.querySelector(".enemy--7"),
  ];
  els.players = {
    tank: document.querySelector(".player--tank"),
    mage: document.querySelector(".player--mage"),
    hunter: document.querySelector(".player--hunter"),
  };

  for (const enemy of state.enemies) {
    const el = els.enemies[enemy.id - 1];
    if (el) setHpBar(el, enemy.hp);
  }
  for (const key of PLAYER_KEYS) {
    renderHeroHp(key);
    renderHeroXp(key);
    renderHeroLevel(key);
  }

  on("slot:result", handleSpinResult);
  on("hud:speed", () => startAiLoops());

  startAiLoops();
}
