import { state } from "./state.js";

const CARD_TO_PLAYER = {
  warrior: "tank",
  mage: "mage",
  hunter: "hunter",
};

export function initCards() {
  const cards = [...document.querySelectorAll(".hero-card")];
  const players = {
    tank: document.querySelector(".player--tank"),
    mage: document.querySelector(".player--mage"),
    hunter: document.querySelector(".player--hunter"),
  };

  function highlight(cardKey) {
    for (const c of cards) c.classList.remove("is-selected");
    for (const p of Object.values(players)) p.classList.remove("is-highlighted");

    if (!cardKey) {
      state.selectedHero = null;
      return;
    }

    const card = cards.find((c) => c.classList.contains(`hero-card--${cardKey}`));
    if (card) card.classList.add("is-selected");
    const playerKey = CARD_TO_PLAYER[cardKey];
    if (playerKey && players[playerKey]) {
      players[playerKey].classList.add("is-highlighted");
    }
    state.selectedHero = cardKey;
  }

  for (const card of cards) {
    card.addEventListener("click", () => {
      const key = card.classList.contains("hero-card--warrior")
        ? "warrior"
        : card.classList.contains("hero-card--mage")
          ? "mage"
          : card.classList.contains("hero-card--hunter")
            ? "hunter"
            : null;
      if (!key) return;
      highlight(state.selectedHero === key ? null : key);
    });
  }
}
