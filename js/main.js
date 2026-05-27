import { initHud } from "./hud.js";
import { initSlot } from "./slot.js";
import { initBattle } from "./battle.js";
import { initCards } from "./cards.js";
import { initSettings } from "./settings.js";
import { on } from "./bus.js";

function fitScreen() {
  const shell = document.querySelector(".screen-shell");
  if (!shell) return;
  const scale = Math.min(window.innerWidth / 668, window.innerHeight / 1448, 1);
  shell.style.setProperty("--screen-scale", scale.toFixed(4));
}

function initVictoryOverlay() {
  const overlay = document.querySelector(".victory-overlay");
  const restart = overlay && overlay.querySelector(".victory-restart");
  if (!overlay || !restart) return;

  on("game:victory", () => {
    overlay.hidden = false;
  });

  restart.addEventListener("click", () => {
    window.location.reload();
  });
}

function init() {
  initHud();
  initBattle();
  initSlot();
  initCards();
  initSettings();
  initVictoryOverlay();
  fitScreen();
  window.addEventListener("resize", fitScreen);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
