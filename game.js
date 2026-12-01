"use strict";

const SAVE_KEY = "swirl-and-weigh.v1";
const formatCurrency = new Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD", currencyDisplay: "narrowSymbol" });
const money = cents => formatCurrency.format(cents / 100);
const byId = id => document.getElementById(id);
const weightOf = cup => cup.reduce((weight, portion) => weight + portion.grams, 0);
const hasYoghurt = cup => cup.some(({ id }) => Object.hasOwn(FLAVOURS, id));
const stations = [
  { title: "Choose your yoghurt", help: "Set your portion size, then choose a flavour.", group: "flavour-group", choices: Object.keys(FLAVOURS), name: "Yoghurt" },
  { title: "Fruit & chewy toppings", help: "Set your portion size, then scoop from this tray.", group: "fruit-group", choices: [...RACE_FRUIT_TOPPINGS], name: "Fruit & chewy" },
  { title: "Crunchy toppings", help: "Add crunch if it’s on the ticket.", group: "crunch-group", choices: Object.keys(TOPPINGS).filter(id => !RACE_FRUIT_TOPPINGS.has(id)), name: "Crunch" },
  { title: "Weigh & serve", help: "Happy with your cup? Serve it to see how close you got.", group: "weigh-guide", choices: [], name: "Weigh & serve" },
];
const LAST_STATION = stations.length - 1;
const raceOrders = SHIFTS.flatMap(shift => shift.orders.map(order => ({ order, tolerance: shift.tolerance })));

function newGame() {
  return { shift: 0, receipts: [], cup: [], station: 0, phase: "build", bestTips: 0, sound: false };
}

function restoreCup(saved) {
  if (!Array.isArray(saved)) return null;
  const cup = saved.map(portion => typeof portion === "string" && Object.hasOwn(MENU, portion) ? portionFor(portion) : portion);
  const valid = cup.every(portion => portion && Object.hasOwn(MENU, portion.id) &&
    Number.isInteger(portion.grams) && portion.grams >= portionFor(portion.id, 1).grams && portion.grams <= portionFor(portion.id, 5).grams);
  return valid && weightOf(cup) <= CUP_CAPACITY ? cup : null;
}

function readSave() {
  const initial = newGame();
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!saved || !Number.isInteger(saved.shift) || !SHIFTS[saved.shift]) return initial;
    const { shift, phase, bestTips, sound } = saved;
    const receipts = Array.isArray(saved.receipts) ? saved.receipts.map(restoreCup) : null;
    const cup = restoreCup(saved.cup);
    const orderCount = SHIFTS[shift].orders.length;
    if (!receipts || !receipts.every(receipt => receipt && hasYoghurt(receipt))) return initial;
    if (!cup || receipts.length > orderCount) return initial;
    const validPhase = (phase === "build" && receipts.length < orderCount)
      || (phase === "result" && receipts.length > 0)
      || (phase === "summary" && receipts.length === orderCount);
    if (!validPhase) return initial;
    const station = phase !== "build" ? LAST_STATION : Number.isInteger(saved.station) && stations[saved.station] && hasYoghurt(cup) ? saved.station : 0;
    return { shift, receipts, cup, station, phase, bestTips: Number.isInteger(bestTips) && bestTips >= 0 && bestTips <= orderCount * 400 ? bestTips : 0, sound: sound === true };
  } catch {
    return initial;
  }
}

function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* The counter still works when storage is unavailable. */ }
}

function gradeOrder(order, cup, tolerance) {
  const wanted = [order.flavour, ...order.toppings];
  const ids = new Set(cup.map(portion => portion.id));
  const missing = wanted.filter(id => !ids.has(id));
  const extras = [...ids].filter(id => !wanted.includes(id));
  const weight = weightOf(cup);
  const difference = weight - order.target;
  const inRange = Math.abs(difference) <= tolerance;
  const clean = missing.length === 0 && extras.length === 0;
  const perfect = clean && difference === 0;
  const recipeTip = Math.round(200 * Math.max(0, wanted.length - missing.length - extras.length) / wanted.length);
  const tips = recipeTip + (inRange ? 150 : 0) + (perfect ? 50 : 0);
  return { missing, extras, weight, difference, inRange, clean, perfect, tips, sales: weight * PRICE_PER_GRAM };
}

const state = readSave();
const ingredientButtons = new Map();
const helpDialog = byId("help-dialog");
const resultDialog = byId("result-dialog");
const serveButton = byId("serve-button");
const undoButton = byId("undo-button");
const advanceButton = byId("advance-button");
const exitRaceButton = byId("exit-race");
const backButton = byId("back-button");
const nextButton = byId("next-button");
const raceStart = byId("race-start");
const portionInput = byId("portion-size");
const cupCanvas = byId("cup-art");
const shopTrack = byId("shop-track");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let audioContext;
let mode = "solo";
let match = null;
let raceOrderIndex = 0;
let raceTimer;

const currentShift = () => SHIFTS[state.shift];
const currentOrderIndex = () => state.receipts.length - (state.phase === "build" ? 0 : 1);
const currentOrder = () => mode === "race" ? match.order : currentShift().orders[currentOrderIndex()];
const currentTolerance = () => mode === "race" ? match.tolerance : currentShift().tolerance;
const currentStation = () => (mode === "race" ? match : state).station;
const currentCup = () => mode === "race" ? match.cup : state.phase === "build" ? state.cup : state.receipts.at(-1);
const canBuild = () => mode === "race" ? match.phase === "running" && !match.submission : state.phase === "build";
const seconds = timeMs => `${(timeMs / 1000).toFixed(1)}s`;
const currentPortionSize = () => portionInput.valueAsNumber;
const currentPortionLabel = () => PORTION_LABELS[currentPortionSize() - 1];

function playSound(kind) {
  if (!state.sound || !window.AudioContext) return;
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    const notes = { scoop: [420], undo: [315], click: [490], serve: [480, 610, 780] }[kind];
    notes.forEach((note, index) => {
      const start = audioContext.currentTime + index * .075;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.frequency.setValueAtTime(note, start);
      oscillator.frequency.exponentialRampToValueAtTime(note * .79, start + .13);
      gain.gain.setValueAtTime(.001, start);
      gain.gain.exponentialRampToValueAtTime(.05, start + .014);
      gain.gain.exponentialRampToValueAtTime(.001, start + .14);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + .15);
    });
  } catch { /* Sound is optional. */ }
}

function announce(message) {
  byId("announcer").textContent = message;
}

function makeIngredients(entries, container, category) {
  for (const [index, id] of entries.entries()) {
    const ingredient = MENU[id];
    const button = document.createElement("button");
    button.className = `ingredient ${category}`;
    button.type = "button";
    button.setAttribute("aria-keyshortcuts", String(index + 1));
    if (ingredient.swatch) {
      button.style.setProperty("--swatch", ingredient.swatch);
      button.style.setProperty("--edge", ingredient.edge);
    }
    const icon = document.createElement("canvas");
    icon.width = icon.height = 56;
    icon.setAttribute("aria-hidden", "true");
    paintIngredient(icon, id);
    const name = document.createElement("span");
    name.textContent = ingredient.name;
    const shortcut = document.createElement("kbd");
    shortcut.className = "ingredient-key";
    shortcut.textContent = index + 1;
    shortcut.setAttribute("aria-hidden", "true");
    button.append(icon, name, shortcut);
    button.addEventListener("click", () => addIngredient(id));
    container.append(button);
    ingredientButtons.set(id, button);
  }
}

function renderTicket() {
  const index = currentOrderIndex();
  const order = currentOrder();
  const number = mode === "race" ? raceOrderIndex + 1 : 1 + index + SHIFTS.slice(0, state.shift).reduce((total, entry) => total + entry.orders.length, 0);
  byId("order-number").textContent = `#${String(number).padStart(2, "0")}`;
  byId("customer-name").textContent = order.customer;
  byId("customer-line").textContent = `“${order.quote}”`;
  byId("target-label").textContent = `${order.target} g`;
  byId("tolerance-label").textContent = `Within ±${currentTolerance()} g`;
  paintAvatar(byId("avatar"), CUSTOMERS[order.customer]);

  const rows = [order.flavour, ...order.toppings].map(id => {
    const row = document.createElement("li");
    const icon = document.createElement("canvas");
    row.className = "request-item";
    icon.className = "request-icon";
    icon.width = icon.height = 56;
    icon.setAttribute("aria-hidden", "true");
    paintIngredient(icon, id);
    row.append(icon, MENU[id].name);
    return row;
  });
  byId("request-list").replaceChildren(...rows);
  renderQueue();
}

function renderQueue() {
  byId("queue-dots").hidden = mode === "race";
  if (mode === "race") {
    byId("queue-label").textContent = "Both racers get this ticket";
    return;
  }
  const orders = currentShift().orders;
  byId("queue-label").textContent = `Order ${currentOrderIndex() + 1} of ${orders.length}`;
  const dots = orders.map((_, index) => {
    const dot = document.createElement("span");
    dot.className = "queue-dot";
    if (index < state.receipts.length) {
      dot.classList.add("done");
      dot.textContent = "✓";
    } else if (index === state.receipts.length) {
      dot.classList.add("current");
      dot.textContent = index + 1;
    }
    return dot;
  });
  byId("queue-dots").replaceChildren(...dots);
}

function renderCup(animate = false) {
  const cup = currentCup();
  const totals = new Map();
  for (const { id } of cup) totals.set(id, (totals.get(id) || 0) + 1);
  const active = canBuild();
  const station = currentStation();
  const revealed = mode === "race" ? match.phase === "result" && Boolean(match.submission.cup) : state.phase !== "build";
  portionInput.disabled = !active;

  for (const [id, button] of ingredientButtons) {
    const count = totals.get(id) || 0;
    button.disabled = !active || !stations[station].choices.includes(id);
    button.classList.toggle("is-added", count > 0);
    button.setAttribute("aria-label", `${MENU[id].name}, add ${currentPortionLabel().toLowerCase()} portion${count ? `, ${count} additions in cup` : ""}`);
  }
  byId("weight").textContent = revealed ? `${weightOf(cup)} g` : "Hidden";
  byId("scale-note").textContent = revealed ? "Weight at checkout" : "Revealed when you serve";
  byId("scale").classList.toggle("is-hidden-weight", !revealed);
  byId("stage-label").textContent = revealed ? "Served" : cup.length ? `${cup.length} ${cup.length === 1 ? "addition" : "additions"}` : "Empty cup";
  const hasBase = hasYoghurt(cup);
  serveButton.disabled = !active || station !== LAST_STATION || !hasBase;
  undoButton.disabled = !active || !cup.length;
  backButton.disabled = !active || station === 0;
  nextButton.disabled = !active || !hasBase || station === LAST_STATION;
  nextButton.hidden = station === LAST_STATION;
  serveButton.hidden = station !== LAST_STATION;
  paintCup(cupCanvas, cup);
  if (animate && !reducedMotion.matches) {
    cupCanvas.classList.remove("bump");
    void cupCanvas.offsetWidth;
    cupCanvas.classList.add("bump");
  }
}

function renderStation() {
  const index = currentStation();
  const station = stations[index];
  byId("counter").dataset.station = index;
  byId("ingredients-heading").textContent = station.title;
  byId("station-help").textContent = station.help;
  byId("portion-control").hidden = index === LAST_STATION;
  if (index < LAST_STATION) nextButton.textContent = `${stations[index + 1].name} →`;
  shopTrack.style.setProperty("--lane-position", `${12.5 + index * 25}%`);
  for (const [position, stop] of Array.from(byId("station-list").children).entries()) {
    if (position === index) stop.setAttribute("aria-current", "step");
    else stop.removeAttribute("aria-current");
    stop.classList.toggle("visited", position < index);
    byId(stations[position].group).hidden = position !== index;
  }
}

function renderPortion() {
  byId("portion-label").value = currentPortionLabel();
  portionInput.setAttribute("aria-valuetext", currentPortionLabel());
  byId("portion-control").style.setProperty("--portion-progress", `${(currentPortionSize() - 1) * 25}%`);
}

function moveStation(offset) {
  if (!canBuild()) return;
  const index = currentStation() + offset;
  if (!stations[index] || (offset > 0 && !hasYoghurt(currentCup()))) return;
  const game = mode === "race" ? match : state;
  game.station = index;
  if (mode === "solo") saveGame();
  playSound("click");
  renderStation();
  renderCup();
  if (mode === "race") renderRaceProgress();
  byId("ingredients-heading").focus({ preventScroll: true });
  announce(`At ${stations[index].name}.`);
}

function shiftTotals() {
  const shift = currentShift();
  return state.receipts.reduce((totals, cup, index) => {
    const result = gradeOrder(shift.orders[index], cup, shift.tolerance);
    totals.tips += result.tips;
    totals.sales += result.sales;
    totals.perfect += Number(result.perfect);
    return totals;
  }, { tips: 0, sales: 0, perfect: 0 });
}

function renderStats() {
  const race = mode === "race";
  byId("solo-mode").setAttribute("aria-pressed", String(!race));
  byId("race-mode").setAttribute("aria-pressed", String(race));
  byId("solo-stats").hidden = race;
  byId("race-board").hidden = !race;
  shopTrack.querySelector(".rival-marker").hidden = !race;
  byId("game-intro").textContent = race ? "Same ticket, same line. Beat the AI on speed and accuracy." : "Walk the froyo line and build the cup on your ticket.";
  byId("shift-stat").textContent = `${state.shift + 1} / ${SHIFTS.length}`;
  byId("served-stat").textContent = `${state.receipts.length} / ${currentShift().orders.length}`;
  byId("tips-stat").textContent = money(shiftTotals().tips);
  byId("best-stat").textContent = money(state.bestTips);
  byId("sound-button").setAttribute("aria-pressed", String(state.sound));
  byId("sound-label").textContent = state.sound ? "Sound on" : "Sound";
  if (race) renderRaceProgress();
}

function line(text) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  return paragraph;
}

function weightDifference(difference) {
  return difference === 0 ? "on target" : `${Math.abs(difference)} g ${difference < 0 ? "under" : "over"} target`;
}

function renderResult() {
  exitRaceButton.hidden = true;
  const title = byId("result-title");
  const description = byId("result-description");
  const details = byId("result-details");
  if (state.phase === "result") {
    const order = currentOrder();
    const result = gradeOrder(order, state.receipts.at(-1), currentShift().tolerance);
    title.textContent = result.perfect ? "Perfect cup!" : result.clean && result.inRange ? "Nicely served!" : "Cup served";
    description.textContent = `${order.customer} tipped ${money(result.tips)}.`;
    const weightNote = weightDifference(result.difference) + (result.difference && result.inRange ? ", within range" : "");
    const notes = [line(`${result.weight} g served (${weightNote})`)];
    if (result.clean) notes.push(line("All ingredients matched"));
    if (result.missing.length) notes.push(line(`Missing: ${result.missing.map(id => MENU[id].name).join(", ")}`));
    if (result.extras.length) notes.push(line(`Extra: ${result.extras.map(id => MENU[id].name).join(", ")}`));
    details.replaceChildren(...notes);
    advanceButton.textContent = state.receipts.length === currentShift().orders.length ? "View shift summary" : "Next order";
  } else {
    const totals = shiftTotals();
    const lastShift = state.shift === SHIFTS.length - 1;
    title.textContent = lastShift ? "Shop’s closed!" : `Shift ${state.shift + 1} complete`;
    description.textContent = lastShift ? "You finished all three shifts." : `The next shift has a tighter ±${SHIFTS[state.shift + 1].tolerance} g tolerance.`;
    details.replaceChildren(line(`Cup sales: ${money(totals.sales)}`), line(`Tips: ${money(totals.tips)}`), line(`Perfect orders: ${totals.perfect} / ${state.receipts.length}`));
    advanceButton.textContent = lastShift ? "Play again" : "Start next shift";
  }
  if (!resultDialog.open) resultDialog.showModal();
  advanceButton.focus();
}

function newRace() {
  const { order, tolerance } = raceOrders[raceOrderIndex];
  return { order, tolerance, phase: "ready", cup: [], station: 0, started: 0, opponent: null, submission: null };
}

function raceElapsed() {
  return Math.min(RACE_TIME_LIMIT_MS, performance.now() - match.started);
}

function renderRaceProgress() {
  const { phase, opponent, submission } = match;
  const elapsed = phase === "ready" ? 0 : raceElapsed();
  const rivalFinished = opponent && (phase === "result" || elapsed >= opponent.timeMs);
  const rivalStation = !opponent ? 0 : rivalFinished ? LAST_STATION : opponent.checkpoints.findIndex(point => elapsed < point);
  shopTrack.style.setProperty("--rival-position", `${12.5 + rivalStation * 25}%`);
  byId("player-race-status").textContent = phase === "ready" ? "Ready to race"
    : submission ? submission.cup ? `Served in ${seconds(submission.timeMs)}` : "Time’s up"
    : stations[match.station].name;
  byId("rival-race-status").textContent = phase === "ready" ? "Ready to race"
    : rivalFinished ? `Served in ${seconds(opponent.timeMs)}` : stations[rivalStation].name;
  byId("race-clock-label").textContent = submission ? "Your time" : "Time left";
  byId("race-clock").textContent = submission ? seconds(submission.timeMs) : `${Math.ceil((RACE_TIME_LIMIT_MS - elapsed) / 1000)}s`;
  raceStart.hidden = phase === "result" || (phase === "running" && !submission);
  raceStart.textContent = phase === "ready" ? "Start race" : "Show result";
}

function raceScoreCard(label, result) {
  const card = document.createElement("div");
  const name = document.createElement("strong");
  card.className = "race-score";
  name.textContent = `${label} · ${result.total} pts`;
  card.append(name);
  if (!result.completed) {
    card.append(line("Time ran out"));
    return card;
  }
  card.append(line(`${result.weight} g · ${weightDifference(result.difference)}`), line(`Served in ${seconds(result.timeMs)}`), line(`Accuracy ${result.accuracy}/70 · Speed ${result.speed}/30`));
  return card;
}

function finishRace() {
  clearInterval(raceTimer);
  match.phase = "result";
  const { order, tolerance, opponent, submission } = match;
  const you = scoreRaceOrder(order, submission.cup, tolerance, submission.timeMs);
  const ai = scoreRaceOrder(order, opponent.cup, tolerance, opponent.timeMs);
  const outcome = compareRaceScores(you, ai);
  const heading = { win: "You win!", loss: "AI wins!", tie: "It’s a tie!" }[outcome];
  byId("result-title").textContent = heading;
  byId("result-description").textContent = `${order.customer} ordered ${order.target} g. Accuracy was worth 70 points, and speed was worth 30.`;
  const comparison = document.createElement("div");
  comparison.className = "race-comparison";
  comparison.append(raceScoreCard("You", you), raceScoreCard("AI rival", ai));
  const details = byId("result-details");
  details.replaceChildren(comparison);
  if (you.completed && (you.missing.length || you.extras.length)) {
    const breakdown = document.createElement("div");
    breakdown.className = "race-breakdown";
    if (you.missing.length) breakdown.append(line(`Your cup was missing ${you.missing.map(id => MENU[id].name.toLowerCase()).join(", ")}.`));
    if (you.extras.length) breakdown.append(line(`Your cup had extra ${you.extras.map(id => MENU[id].name.toLowerCase()).join(", ")}.`));
    details.append(breakdown);
  }
  advanceButton.textContent = "Race again";
  exitRaceButton.hidden = false;
  renderRaceProgress();
  renderCup();
  if (helpDialog.open) helpDialog.close();
  if (!resultDialog.open) resultDialog.showModal();
  advanceButton.focus();
}

function tickRace() {
  const elapsed = raceElapsed();
  if (!match.submission && elapsed >= RACE_TIME_LIMIT_MS) match.submission = { cup: null, timeMs: RACE_TIME_LIMIT_MS };
  if (match.submission && elapsed >= match.opponent.timeMs) finishRace();
  else renderRaceProgress();
}

function startRace() {
  match.opponent = planOpponent(match.order, match.tolerance);
  match.started = performance.now();
  match.phase = "running";
  raceTimer = setInterval(tickRace, 100);
  renderRaceProgress();
  renderCup();
  byId("ingredients-heading").focus();
  announce(`Race started. You and the AI have the same order and ${RACE_TIME_LIMIT_MS / 1000} seconds.`);
}

function renderGame() {
  portionInput.value = 3;
  renderPortion();
  renderTicket();
  renderStation();
  renderStats();
  renderCup();
  if (mode === "solo" && state.phase !== "build") renderResult();
}

function switchMode(nextMode) {
  if (nextMode === mode) return;
  clearInterval(raceTimer);
  if (resultDialog.open) resultDialog.close();
  mode = nextMode;
  match = mode === "race" ? newRace() : null;
  renderGame();
  announce(mode === "race" ? "Vs AI mode. Read the shared ticket, then start the race." : "Solo shift restored.");
}

function addIngredient(id) {
  if (!canBuild() || !stations[currentStation()].choices.includes(id)) return;
  const cup = currentCup();
  const portion = portionFor(id, currentPortionSize());
  if (weightOf(cup) + portion.grams > CUP_CAPACITY) {
    byId("stage-label").textContent = "Cup full";
    announce("Cup full. Undo the last ingredient or serve the cup.");
    return;
  }
  cup.push(portion);
  playSound("scoop");
  if (mode === "solo") saveGame();
  renderCup(true);
  announce(`${currentPortionLabel()} portion of ${MENU[id].name.toLowerCase()} added.`);
}

undoButton.addEventListener("click", () => {
  if (!canBuild()) return;
  const game = mode === "race" ? match : state;
  const removed = game.cup.pop();
  if (!removed) return;
  playSound("undo");
  if (!hasYoghurt(game.cup) && game.station !== 0) {
    game.station = 0;
    renderStation();
    if (mode === "race") renderRaceProgress();
  }
  if (mode === "solo") saveGame();
  renderCup();
  if (!game.cup.length) ingredientButtons.get(currentOrder().flavour).focus();
  announce(`${MENU[removed.id].name} removed.`);
});

serveButton.addEventListener("click", () => {
  if (!canBuild() || serveButton.disabled) return;
  if (mode === "race") {
    const timeMs = raceElapsed();
    if (timeMs < RACE_TIME_LIMIT_MS) {
      match.submission = { cup: match.cup, timeMs };
      playSound("serve");
    }
    tickRace();
    if (match.phase === "running") {
      renderCup();
      raceStart.focus();
      announce(`Your cup was served in ${seconds(timeMs)}. The AI is still on the line.`);
    }
    return;
  }
  state.receipts.push(state.cup);
  state.cup = [];
  state.phase = "result";
  if (state.receipts.length === currentShift().orders.length) state.bestTips = Math.max(state.bestTips, shiftTotals().tips);
  playSound("serve");
  saveGame();
  renderQueue();
  renderStats();
  renderResult();
  renderCup();
});

advanceButton.addEventListener("click", () => {
  if (mode === "race") {
    raceOrderIndex = (raceOrderIndex + 1) % raceOrders.length;
    match = newRace();
    resultDialog.close();
    renderGame();
    raceStart.focus();
    return;
  }
  const finishedShift = state.receipts.length === currentShift().orders.length;
  if (state.phase === "result" && finishedShift) {
    state.phase = "summary";
    saveGame();
    renderResult();
    return;
  }
  if (state.phase === "summary") {
    state.shift = (state.shift + 1) % SHIFTS.length;
    state.receipts = [];
  }
  state.cup = [];
  state.station = 0;
  state.phase = "build";
  saveGame();
  resultDialog.close();
  renderGame();
  const ticket = byId("ticket-heading");
  ticket.tabIndex = -1;
  ticket.focus();
  announce(`New order for ${currentOrder().customer}. Target weight ${currentOrder().target} grams.`);
});

byId("sound-button").addEventListener("click", () => {
  state.sound = !state.sound;
  playSound("click");
  saveGame();
  renderStats();
});

byId("help-button").addEventListener("click", () => helpDialog.showModal());
for (const button of helpDialog.querySelectorAll("[data-close]")) {
  button.addEventListener("click", () => helpDialog.close());
}
resultDialog.addEventListener("cancel", event => event.preventDefault());

byId("solo-mode").addEventListener("click", () => switchMode("solo"));
byId("race-mode").addEventListener("click", () => switchMode("race"));
exitRaceButton.addEventListener("click", () => {
  switchMode("solo");
  if (!resultDialog.open) byId("solo-mode").focus();
});
raceStart.addEventListener("click", () => {
  if (match.phase === "ready") startRace();
  else if (match.submission) finishRace();
});
backButton.addEventListener("click", () => moveStation(-1));
nextButton.addEventListener("click", () => moveStation(1));
portionInput.addEventListener("input", () => {
  renderPortion();
  renderCup();
});

document.addEventListener("keydown", event => {
  if (!canBuild() || helpDialog.open || resultDialog.open || event.target === portionInput || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();
    moveStation(event.key === "ArrowRight" ? 1 : -1);
    return;
  }
  const choice = stations[currentStation()].choices[Number(event.key) - 1];
  if (choice) addIngredient(choice);
});

makeIngredients(stations[0].choices, byId("flavours"), "flavour");
makeIngredients(stations[1].choices, byId("fruit-toppings"), "topping");
makeIngredients(stations[2].choices, byId("crunch-toppings"), "topping");
paintRival(byId("rival-avatar"));
renderGame();
