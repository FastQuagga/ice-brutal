import { state } from "./state.js";
import { on, emit } from "./bus.js";

const els = {};

function setHpBar(unitEl, hp) {
  const fill = unitEl.querySelector(".unit-hp-fill");
  if (fill) fill.style.width = `${Math.max(0, hp)}%`;
}

function setBossHpVisual() {
  const fill = document.querySelector(".boss-health-fill");
  if (fill) fill.style.width = `${Math.max(0, state.bossHp)}%`;
}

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

function damageBoss(amount, source) {
  state.bossHp = Math.max(0, state.bossHp - amount);
  flash(els.boss, "is-hit", 360);
  setBossHpVisual();
  emit("battle:boss-damage", { amount, source });
}

function pickRandomAliveEnemy() {
  const alive = state.enemies.filter((e) => e.alive);
  if (alive.length === 0) return null;
  return alive[Math.floor(Math.random() * alive.length)];
}

function damageEnemy(enemy, amount) {
  enemy.hp = Math.max(0, enemy.hp - amount);
  const el = els.enemies[enemy.id - 1];
  if (!el) return;

  flash(el, "is-hit", 280);
  setHpBar(el, enemy.hp);

  if (enemy.hp <= 0 && enemy.alive) {
    enemy.alive = false;
    el.classList.add("is-dead");
  }
}

function healAllPlayers(percent) {
  for (const key of Object.keys(state.players)) {
    const p = state.players[key];
    p.hp = Math.min(p.hpMax, p.hp + percent);
    const playerEl = els.players[key];
    if (playerEl) setHpBar(playerEl, p.hp);
    const cardEl = document.querySelector(`.hero-card--${key === "tank" ? "warrior" : key}`);
    if (cardEl) {
      const cardFill = cardEl.querySelector(".hero-health-fill");
      if (cardFill) cardFill.style.width = `${p.hp}%`;
      flash(cardEl, "is-healing", 540);
    }
  }
}

function handleSpinResult({ symbols }) {
  const counts = symbols.reduce((acc, s) => ((acc[s] = (acc[s] || 0) + 1), acc), {});
  const multi = Object.values(counts).some((c) => c >= 2) ? 1.6 : 1;
  const triple = Object.values(counts).some((c) => c === 3);

  if (counts.bullets) {
    shoot(els.players.tank);
    shoot(els.players.hunter);
    const dmg = 4 * counts.bullets * multi;
    damageBoss(dmg, "warrior");
    const enemy = pickRandomAliveEnemy();
    if (enemy) damageEnemy(enemy, 35 * counts.bullets);
  }

  if (counts.ice) {
    cast(els.players.mage);
    damageBoss(6 * counts.ice * multi, "mage");
  }

  if (counts.fire) {
    damageBoss(8 * counts.fire * multi, "hunter");
    const enemy = pickRandomAliveEnemy();
    if (enemy) damageEnemy(enemy, 60);
  }

  if (counts.medkit) {
    healAllPlayers(8 * counts.medkit);
  }

  if (counts.shield) {
    const icon = document.querySelector(".status-icon--shield");
    if (icon) {
      icon.classList.remove("is-flash");
      void icon.offsetWidth;
      icon.classList.add("is-flash");
    }
  }

  if (triple) {
    flash(els.boss, "is-hit", 420);
    damageBoss(12, "mage");
  }
}

function handleUlti() {
  cast(els.players.mage, 800);
  shoot(els.players.tank, 600);
  shoot(els.players.hunter, 600);
  damageBoss(18, "mage");
  for (const enemy of state.enemies) {
    if (enemy.alive) damageEnemy(enemy, 80);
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
  for (const key of Object.keys(state.players)) {
    setHpBar(els.players[key], state.players[key].hp);
  }

  on("slot:result", handleSpinResult);
  on("slot:ulti", handleUlti);
}
