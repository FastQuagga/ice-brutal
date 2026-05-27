import { state, damageMax } from "./state.js";
import { on, emit } from "./bus.js";

const buttons = {};
const els = {};

let tickHandle = null;

function formatTimer(totalSeconds) {
  const mm = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const ss = String(totalSeconds % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function renderTimer() {
  els.timer.textContent = formatTimer(state.timerSeconds);
}

function renderBossHp() {
  const current = Math.max(0, Math.round(state.bossHp));
  const pct = Math.max(0, Math.round((current / state.bossHpMax) * 100));
  els.bossHpFill.style.width = `${pct}%`;
  els.bossPercent.textContent = `${current}/${state.bossHpMax}`;
  if (pct <= 25) els.bossPercent.style.color = "#ff8a7a";
  else els.bossPercent.style.color = "";
}

function renderDamagePanel() {
  const max = damageMax();
  const rows = [
    { row: els.damageMage, value: state.damageDealt.mage },
    { row: els.damageWarrior, value: state.damageDealt.warrior },
    { row: els.damageHunter, value: state.damageDealt.hunter },
  ];
  for (const { row, value } of rows) {
    const fill = row.querySelector(".damage-fill");
    const valueEl = row.querySelector(".damage-value");
    const pct = Math.min(100, Math.round((value / max) * 100));
    fill.style.width = `${pct}%`;
    valueEl.textContent = `${value.toFixed(1)}M`;
  }
}

function startTicker() {
  if (tickHandle !== null) clearInterval(tickHandle);
  const intervalMs = Math.round(1000 / state.speed);
  tickHandle = setInterval(() => {
    if (state.paused) return;
    state.timerSeconds += 1;
    renderTimer();
  }, intervalMs);
}

function togglePause() {
  if (state.gameOver) return;
  state.paused = !state.paused;
  buttons.pause.classList.toggle("is-active", state.paused);
  els.timer.classList.toggle("is-paused", state.paused);
  emit("hud:pause", { paused: state.paused });
}

function toggleAuto() {
  if (state.gameOver) return;
  state.auto = !state.auto;
  buttons.auto.classList.toggle("is-active", state.auto);
  emit("hud:auto", { auto: state.auto });
}

function cycleSpeed() {
  if (state.gameOver) return;
  const next = state.speed === 1 ? 2 : state.speed === 2 ? 3 : 1;
  state.speed = next;
  buttons.speed.textContent = `x${next}`;
  buttons.speed.classList.toggle("is-active", next !== 1);
  startTicker();
  emit("hud:speed", { speed: next });
}

function flashStatus(icon) {
  icon.classList.remove("is-flash");
  void icon.offsetWidth;
  icon.classList.add("is-flash");
}

export function initHud() {
  const panel = document.querySelector(".hud");
  buttons.pause = panel.querySelector(".hud-btn--pause");
  buttons.auto = panel.querySelector(".hud-btn--auto");
  buttons.speed = panel.querySelector(".hud-btn--speed");

  els.timer = panel.querySelector(".timer");
  els.bossHpFill = panel.querySelector(".boss-health-fill");
  els.bossPercent = panel.querySelector(".boss-percent");
  els.bossPanel = panel.querySelector(".boss-panel");
  els.damageMage = panel.querySelector(".damage-row--mage");
  els.damageWarrior = panel.querySelector(".damage-row--warrior");
  els.damageHunter = panel.querySelector(".damage-row--hunter");
  els.settingsBtn = panel.querySelector(".settings-btn");

  buttons.pause.addEventListener("click", togglePause);
  buttons.auto.addEventListener("click", toggleAuto);
  buttons.speed.addEventListener("click", cycleSpeed);
  els.settingsBtn.addEventListener("click", () => emit("hud:settings", {}));

  for (const icon of panel.querySelectorAll(".status-icon")) {
    icon.addEventListener("click", () => flashStatus(icon));
  }

  on("game:victory", () => {
    if (tickHandle !== null) clearInterval(tickHandle);
    tickHandle = null;
  });

  on("battle:boss-damage", ({ amount, source }) => {
    state.bossHp = Math.max(0, state.bossHp - amount);
    renderBossHp();
    els.bossPanel.classList.remove("is-boss-hit");
    void els.bossPanel.offsetWidth;
    els.bossPanel.classList.add("is-boss-hit");

    if (source && state.damageDealt[source] !== undefined) {
      state.damageDealt[source] += amount / 30;
      renderDamagePanel();
    }
  });

  renderTimer();
  renderBossHp();
  renderDamagePanel();
  startTicker();
}
