// Flashcards — vanilla JS, no dependencies, GH Pages friendly.
"use strict";

const STORAGE_KEYS = {
  deck: "flashcards.deck",
  direction: "flashcards.direction",
};

const DIRECTION = {
  TERM_FIRST: "term-first",
  DEFINITION_FIRST: "definition-first",
};

const state = {
  deck: [],         // [{term, definition}]
  order: [],        // shuffled indices into deck
  position: 0,
  flipped: false,
  direction: DIRECTION.TERM_FIRST,
};

// --- Parsing --------------------------------------------------------------

function parseDeck(text) {
  if (typeof text !== "string") return [];
  const cards = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const commaIdx = line.indexOf(",");
    if (commaIdx === -1) continue;
    const term = line.slice(0, commaIdx).trim();
    const definition = line.slice(commaIdx + 1).trim();
    if (!term || !definition) continue;
    cards.push({ term, definition });
  }
  return cards;
}

// --- Shuffle (Fisher–Yates) -----------------------------------------------

function shuffle(array) {
  const copy = array.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// --- Persistence ----------------------------------------------------------

function safeSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (_) {
    // quota exceeded, disabled, or unavailable — fail silently
  }
}

function safeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (_) {
    return null;
  }
}

// --- DOM references -------------------------------------------------------

const inputView = document.getElementById("input-view");
const quizView = document.getElementById("quiz-view");
const pasteArea = document.getElementById("paste-area");
const fileInput = document.getElementById("file-input");
const directionInput = document.getElementById("direction-toggle-input");
const directionQuiz = document.getElementById("direction-toggle-quiz");
const startBtn = document.getElementById("start-btn");
const cardEl = document.getElementById("card");
const cardText = document.getElementById("card-text");
const prevBtn = document.getElementById("prev-btn");
const flipBtn = document.getElementById("flip-btn");
const nextBtn = document.getElementById("next-btn");
const newDeckBtn = document.getElementById("new-deck-btn");
const positionIndicator = document.getElementById("position-indicator");

// --- Views ----------------------------------------------------------------

function showInput() {
  inputView.classList.remove("hidden");
  quizView.classList.add("hidden");
}

function showQuiz() {
  quizView.classList.remove("hidden");
  inputView.classList.add("hidden");
}

// --- Render ---------------------------------------------------------------

function currentCard() {
  if (state.deck.length === 0) return null;
  const idx = state.order[state.position];
  return state.deck[idx];
}

function renderCard() {
  const card = currentCard();
  if (!card) {
    cardText.textContent = "";
    positionIndicator.textContent = "0 / 0";
    return;
  }

  const frontIsTerm = state.direction === DIRECTION.TERM_FIRST;
  const showingFront = !state.flipped;
  const showTerm = showingFront ? frontIsTerm : !frontIsTerm;
  cardText.textContent = showTerm ? card.term : card.definition;

  cardEl.classList.toggle("flipped", state.flipped);
  positionIndicator.textContent = `${state.position + 1} / ${state.deck.length}`;
}

// --- Deck loading ---------------------------------------------------------

function loadDeck(text) {
  const cards = parseDeck(text);
  if (cards.length === 0) return false;

  state.deck = cards;
  state.order = shuffle(cards.map((_, i) => i));
  state.position = 0;
  state.flipped = false;

  safeSet(STORAGE_KEYS.deck, text);
  showQuiz();
  renderCard();
  return true;
}

// --- Direction ------------------------------------------------------------

function setDirection(dir) {
  state.direction = dir;
  state.flipped = false;
  safeSet(STORAGE_KEYS.direction, dir);
  // keep both checkboxes in sync
  const isDefFirst = dir === DIRECTION.DEFINITION_FIRST;
  directionInput.checked = isDefFirst;
  directionQuiz.checked = isDefFirst;
  renderCard();
}

// --- Navigation -----------------------------------------------------------

function flip() {
  state.flipped = !state.flipped;
  renderCard();
}

function next() {
  if (state.deck.length === 0) return;
  state.position = (state.position + 1) % state.deck.length;
  state.flipped = false;
  renderCard();
}

function prev() {
  if (state.deck.length === 0) return;
  state.position = (state.position - 1 + state.deck.length) % state.deck.length;
  state.flipped = false;
  renderCard();
}

// --- Wiring ---------------------------------------------------------------

startBtn.addEventListener("click", () => {
  const text = pasteArea.value;
  loadDeck(text);
});

fileInput.addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || "");
    pasteArea.value = text;
    loadDeck(text);
  };
  reader.readAsText(file);
  // reset so re-selecting the same file fires change again
  e.target.value = "";
});

flipBtn.addEventListener("click", flip);
cardEl.addEventListener("click", flip);
cardEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") flip();
});

nextBtn.addEventListener("click", next);
prevBtn.addEventListener("click", prev);

newDeckBtn.addEventListener("click", () => {
  showInput();
});

directionInput.addEventListener("change", (e) => {
  setDirection(e.target.checked ? DIRECTION.DEFINITION_FIRST : DIRECTION.TERM_FIRST);
});
directionQuiz.addEventListener("change", (e) => {
  setDirection(e.target.checked ? DIRECTION.DEFINITION_FIRST : DIRECTION.TERM_FIRST);
});

document.addEventListener("keydown", (e) => {
  // ignore when input view is showing or focus is in a form field
  if (!inputView.classList.contains("hidden")) return;
  const tag = e.target && e.target.tagName;
  if (tag === "TEXTAREA" || tag === "INPUT") return;

  if (e.key === " " || e.code === "Space") {
    e.preventDefault();
    flip();
  } else if (e.key === "ArrowRight") {
    next();
  } else if (e.key === "ArrowLeft") {
    prev();
  }
});

// --- Bootstrap ------------------------------------------------------------

function init() {
  const savedDirection = safeGet(STORAGE_KEYS.direction);
  if (savedDirection === DIRECTION.DEFINITION_FIRST) {
    state.direction = DIRECTION.DEFINITION_FIRST;
    directionInput.checked = true;
    directionQuiz.checked = true;
  }

  const savedDeck = safeGet(STORAGE_KEYS.deck);
  if (savedDeck && savedDeck.trim()) {
    pasteArea.value = savedDeck;
    if (loadDeck(savedDeck)) return;
  }

  showInput();
}

init();
