import { state } from "./state.js";
import { on, emit } from "./bus.js";

const SYMBOLS = ["bullets", "ice", "gem", "shield", "fire", "medkit"];
const ROW_HEIGHT = 52;
const VISIBLE_ROWS = 3;
const FILLER_ROWS = 14;
let SPIN_COST = 10;
let REGEN_PER_TICK = 5;

export function getSpinCost() { return SPIN_COST; }
export function getManaRegen() { return REGEN_PER_TICK; }

export function setSpinCost(value) {
  SPIN_COST = Math.max(1, Math.floor(value));
  if (els.lever) updateLeverState();
}

export function setManaRegen(value) {
  REGEN_PER_TICK = Math.max(1, Math.floor(value));
}

const els = {};
let isSpinning = false;
let regenHandle = null;

function randomSymbol() {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

function symbolEl(name) {
  const span = document.createElement("span");
  span.className = `reel-symbol symbol--${name}`;
  return span;
}

function buildSpinStrip(reel) {
  reel.innerHTML = "";
  const strip = document.createElement("div");
  strip.className = "reel-strip";
  for (let i = 0; i < FILLER_ROWS + 3; i++) {
    strip.appendChild(symbolEl(randomSymbol()));
  }
  reel.appendChild(strip);
  return strip;
}

function buildFinalStrip(reel, centerSymbol) {
  reel.innerHTML = "";
  const strip = document.createElement("div");
  strip.className = "reel-strip is-snapped";
  strip.appendChild(symbolEl(randomSymbol()));
  strip.appendChild(symbolEl(centerSymbol));
  strip.appendChild(symbolEl(randomSymbol()));
  reel.appendChild(strip);
  return strip;
}

function wrapInitialSymbols() {
  for (const reel of els.reels) {
    const symbols = [...reel.querySelectorAll(".reel-symbol")];
    reel.innerHTML = "";
    const strip = document.createElement("div");
    strip.className = "reel-strip";
    if (symbols.length >= 3) {
      strip.appendChild(symbols[0]);
      strip.appendChild(symbols[1]);
      strip.appendChild(symbols[2]);
    } else {
      symbols.forEach((s) => strip.appendChild(s));
    }
    reel.appendChild(strip);
  }
}

function renderEnergy() {
  els.energyValue.textContent = String(state.energy);
  els.progressLabel.textContent = `${state.energy}/${state.energyMax}`;
  const pct = Math.min(100, (state.energy / state.energyMax) * 100);
  els.progressFill.style.width = `${pct}%`;
  els.energyDial.classList.toggle("is-full", state.energy >= state.energyMax);
  updateLeverState();
}

function updateLeverState() {
  const notEnough = state.energy < SPIN_COST;
  els.lever.classList.toggle("is-disabled", state.paused || state.gameOver || notEnough);
}

function startRegen() {
  if (regenHandle !== null) clearInterval(regenHandle);
  const intervalMs = Math.max(50, Math.round(1000 / state.speed));
  regenHandle = setInterval(() => {
    if (state.paused) return;
    if (state.energy >= state.energyMax) return;
    state.energy = Math.min(state.energyMax, state.energy + REGEN_PER_TICK);
    renderEnergy();
  }, intervalMs);
}

function pickResultRow() {
  return [randomSymbol(), randomSymbol(), randomSymbol()];
}

function spin() {
  if (isSpinning) return;
  if (state.paused || state.gameOver) return;
  if (state.energy < SPIN_COST) return;

  state.energy -= SPIN_COST;
  renderEnergy();

  isSpinning = true;
  els.lever.classList.add("is-pulled");
  setTimeout(() => els.lever.classList.remove("is-pulled"), 130);

  const result = pickResultRow();

  els.reelsContainer.classList.remove("is-result");
  for (const reel of els.reels) buildSpinStrip(reel);

  els.reelsContainer.classList.add("is-spinning");

  const baseDuration = 400 / state.speed;
  const reelStops = [baseDuration, baseDuration + 140 / state.speed, baseDuration + 280 / state.speed];

  reelStops.forEach((delay, i) => {
    setTimeout(() => {
      buildFinalStrip(els.reels[i], result[i]);

      if (i === reelStops.length - 1) {
        els.reelsContainer.classList.remove("is-spinning");
        els.reelsContainer.classList.add("is-result");
        setTimeout(() => els.reelsContainer.classList.remove("is-result"), 700);
        isSpinning = false;

        emit("slot:result", { symbols: result });
      }
    }, delay);
  });
}

export function initSlot() {
  els.lever = document.querySelector(".slot-lever");
  els.reelsContainer = document.querySelector(".reels");
  els.reels = [...document.querySelectorAll(".reel")];
  els.energyValue = document.querySelector(".energy-value");
  els.progressFill = document.querySelector(".slot-progress-fill");
  els.progressLabel = document.querySelector(".slot-progress-label");
  els.energyDial = document.querySelector(".energy-dial");

  wrapInitialSymbols();
  renderEnergy();
  startRegen();

  els.lever.addEventListener("click", spin);

  on("hud:pause", () => {
    updateLeverState();
  });

  on("hud:speed", () => {
    startRegen();
  });

  on("game:victory", () => {
    if (regenHandle) clearInterval(regenHandle);
    regenHandle = null;
    updateLeverState();
  });

  on("hud:auto", ({ auto }) => {
    if (auto) {
      const autoLoop = () => {
        if (!state.auto) return;
        if (!state.paused && !isSpinning) spin();
        const wait = 1800 / state.speed;
        state._autoTimer = setTimeout(autoLoop, wait);
      };
      autoLoop();
    } else if (state._autoTimer) {
      clearTimeout(state._autoTimer);
      state._autoTimer = null;
    }
  });
}
