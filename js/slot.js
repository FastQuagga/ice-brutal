import { state } from "./state.js";
import { on, emit } from "./bus.js";

const SYMBOLS = ["bullets", "ice", "gem", "shield", "fire", "medkit"];
const ROW_HEIGHT = 52;
const VISIBLE_ROWS = 3;
const FILLER_ROWS = 14;

const els = {};
let isSpinning = false;

function randomSymbol() {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

function symbolEl(name) {
  const span = document.createElement("span");
  span.className = `reel-symbol symbol--${name}`;
  return span;
}

function buildStrip(reel, finalSymbols) {
  reel.innerHTML = "";
  const strip = document.createElement("div");
  strip.className = "reel-strip";

  for (let i = 0; i < FILLER_ROWS; i++) {
    strip.appendChild(symbolEl(randomSymbol()));
  }
  for (const s of finalSymbols) {
    strip.appendChild(symbolEl(s));
  }

  reel.appendChild(strip);
  return strip;
}

function wrapInitialSymbols() {
  for (const reel of els.reels) {
    const symbols = [...reel.querySelectorAll(".reel-symbol")];
    reel.innerHTML = "";
    const strip = document.createElement("div");
    strip.className = "reel-strip";
    symbols.forEach((s) => strip.appendChild(s));
    reel.appendChild(strip);
  }
}

function renderEnergy() {
  els.energyValue.textContent = String(state.energy);
  els.progressLabel.textContent = `${state.energy}/${state.energyMax}`;
  const pct = Math.min(100, (state.energy / state.energyMax) * 100);
  els.progressFill.style.width = `${pct}%`;
  els.energyDial.classList.toggle("is-full", state.energy >= state.energyMax);
}

function addEnergy(delta) {
  state.energy = Math.max(0, Math.min(state.energyMax, state.energy + delta));
  renderEnergy();

  if (state.energy >= state.energyMax) {
    emit("slot:ulti", {});
    setTimeout(() => {
      state.energy = 0;
      renderEnergy();
    }, 900);
  }
}

function pickResultRow() {
  return [randomSymbol(), randomSymbol(), randomSymbol()];
}

function spin() {
  if (isSpinning) return;
  if (state.paused) return;

  isSpinning = true;
  els.lever.classList.add("is-pulled");
  setTimeout(() => els.lever.classList.remove("is-pulled"), 320);

  const result = pickResultRow();

  els.reelsContainer.classList.remove("is-result");
  for (let i = 0; i < els.reels.length; i++) {
    const reel = els.reels[i];
    buildStrip(reel, [randomSymbol(), randomSymbol(), result[i]]);
  }

  els.reelsContainer.classList.add("is-spinning");

  const baseDuration = 700 / state.speed;
  const reelStops = [baseDuration, baseDuration + 200 / state.speed, baseDuration + 400 / state.speed];

  reelStops.forEach((delay, i) => {
    setTimeout(() => {
      const reel = els.reels[i];
      const strip = reel.querySelector(".reel-strip");
      strip.style.animation = "none";

      reel.innerHTML = "";
      const finalStrip = document.createElement("div");
      finalStrip.className = "reel-strip";
      [randomSymbol(), randomSymbol(), result[i]].forEach((s) =>
        finalStrip.appendChild(symbolEl(s))
      );
      reel.appendChild(finalStrip);

      if (i === reelStops.length - 1) {
        els.reelsContainer.classList.remove("is-spinning");
        els.reelsContainer.classList.add("is-result");
        setTimeout(() => els.reelsContainer.classList.remove("is-result"), 420);
        isSpinning = false;

        const energyGain = computeEnergyGain(result);
        if (energyGain > 0) addEnergy(energyGain);

        emit("slot:result", { symbols: result });
      }
    }, delay);
  });
}

function computeEnergyGain(result) {
  let gain = 0;
  for (const s of result) {
    if (s === "gem") gain += 12;
    else if (s === "fire") gain += 5;
    else gain += 2;
  }
  const counts = result.reduce((acc, s) => ((acc[s] = (acc[s] || 0) + 1), acc), {});
  const max = Math.max(...Object.values(counts));
  if (max >= 2) gain += 6;
  if (max === 3) gain += 14;
  return gain;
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

  els.lever.addEventListener("click", spin);

  on("hud:pause", ({ paused }) => {
    els.lever.classList.toggle("is-disabled", paused);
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
