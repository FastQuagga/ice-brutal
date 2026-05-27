import { on } from "./bus.js";
import { state } from "./state.js";
import { getSpinCost, setSpinCost, getManaRegen, setManaRegen } from "./slot.js";
import { setBossMaxHp } from "./battle.js";

const STORAGE_KEY = "ice-brutal-settings";
const els = {};

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveStored(patch) {
  try {
    const current = loadStored() || {};
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...patch }));
  } catch {
    /* localStorage недоступен — игнорируем */
  }
}

function applyStoredOnBoot() {
  const stored = loadStored();
  if (!stored) return;
  if (typeof stored.manaRegen === "number") setManaRegen(stored.manaRegen);
  if (typeof stored.spinCost === "number") setSpinCost(stored.spinCost);
  if (typeof stored.bossMaxHp === "number") setBossMaxHp(stored.bossMaxHp);
}

function syncRangeFill(input) {
  const min = Number(input.min);
  const max = Number(input.max);
  const val = Number(input.value);
  const pct = ((val - min) / (max - min)) * 100;
  input.style.setProperty("--fill", `${pct}%`);
}

function bindRange(input, valueEl, apply) {
  const update = () => {
    valueEl.textContent = input.value;
    syncRangeFill(input);
    apply(Number(input.value));
  };
  input.addEventListener("input", update);
  syncRangeFill(input);
}

function openSettings() {
  if (!els.overlay) return;

  els.regen.value = String(getManaRegen());
  els.regenValue.textContent = els.regen.value;
  syncRangeFill(els.regen);

  els.cost.value = String(getSpinCost());
  els.costValue.textContent = els.cost.value;
  syncRangeFill(els.cost);

  els.hp.value = String(state.bossHpMax);
  els.hpValue.textContent = els.hp.value;
  syncRangeFill(els.hp);

  els.overlay.hidden = false;
}

function closeSettings() {
  if (els.overlay) els.overlay.hidden = true;
}

export function initSettings() {
  els.overlay = document.querySelector(".settings-overlay");
  if (!els.overlay) return;

  els.regen = document.getElementById("setting-regen");
  els.regenValue = document.getElementById("setting-regen-value");
  els.cost = document.getElementById("setting-cost");
  els.costValue = document.getElementById("setting-cost-value");
  els.hp = document.getElementById("setting-hp");
  els.hpValue = document.getElementById("setting-hp-value");
  els.close = els.overlay.querySelector(".settings-close");

  bindRange(els.regen, els.regenValue, (v) => {
    setManaRegen(v);
    saveStored({ manaRegen: v });
  });
  bindRange(els.cost, els.costValue, (v) => {
    setSpinCost(v);
    saveStored({ spinCost: v });
  });
  bindRange(els.hp, els.hpValue, (v) => {
    setBossMaxHp(v);
    saveStored({ bossMaxHp: v });
  });

  els.close.addEventListener("click", closeSettings);

  on("hud:settings", openSettings);
  on("game:victory", closeSettings);

  applyStoredOnBoot();
}
