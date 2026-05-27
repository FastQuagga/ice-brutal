import { initHud } from "./hud.js";
import { initSlot } from "./slot.js";
import { initBattle } from "./battle.js";
import { initCards } from "./cards.js";

function fitScreen() {
  const shell = document.querySelector(".screen-shell");
  if (!shell) return;
  const scale = Math.min(window.innerWidth / 668, window.innerHeight / 1448, 1);
  shell.style.setProperty("--screen-scale", scale.toFixed(4));
}

function init() {
  initHud();
  initBattle();
  initSlot();
  initCards();
  fitScreen();
  window.addEventListener("resize", fitScreen);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
