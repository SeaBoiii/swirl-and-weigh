"use strict";

const SAVE_KEY = "swirl-and-weigh.v1";
const formatCurrency = new Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD", currencyDisplay: "narrowSymbol" });
const money = cents => formatCurrency.format(cents / 100);
const byId = id => document.getElementById(id);
const weightOf = cup => cup.reduce((weight, id) => weight + MENU[id].weight, 0);

function newGame() {
  return { shift: 0, receipts: [], cup: [], phase: "build", bestTips: 0, sound: false };
}

function validCup(cup) {
  return Array.isArray(cup) && cup.every(id => typeof id === "string" && Object.hasOwn(MENU, id)) && weightOf(cup) <= CUP_CAPACITY;
}

function readSave() {
  const initial = newGame();
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!saved || !Number.isInteger(saved.shift) || !SHIFTS[saved.shift]) return initial;
    const { shift, receipts, cup, phase, bestTips, sound } = saved;
    const orderCount = SHIFTS[shift].orders.length;
    if (!Array.isArray(receipts) || !receipts.every(receipt => validCup(receipt) && receipt.some(id => Object.hasOwn(FLAVOURS, id)))) return initial;
    if (!validCup(cup) || receipts.length > orderCount) return initial;
    const validPhase = (phase === "build" && receipts.length < orderCount)
      || (phase === "result" && receipts.length > 0)
      || (phase === "summary" && receipts.length === orderCount);
    if (!validPhase) return initial;
    return { shift, receipts, cup, phase, bestTips: Number.isInteger(bestTips) && bestTips >= 0 && bestTips <= orderCount * 400 ? bestTips : 0, sound: sound === true };
  } catch {
    return initial;
  }
}

function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* The counter still works when storage is unavailable. */ }
}

function gradeOrder(order, cup, tolerance) {
  const wanted = [order.flavour, ...order.toppings];
  const missing = wanted.filter(id => !cup.includes(id));
  const extras = [...new Set(cup.filter(id => !wanted.includes(id)))];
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
const cupCanvas = byId("cup-art");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let audioContext;

const currentShift = () => SHIFTS[state.shift];
const currentOrderIndex = () => state.receipts.length - (state.phase === "build" ? 0 : 1);
const currentOrder = () => currentShift().orders[currentOrderIndex()];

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
  for (const [id, ingredient] of Object.entries(entries)) {
    const button = document.createElement("button");
    button.className = `ingredient ${category}`;
    button.type = "button";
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
    if (category === "topping") {
      const grams = document.createElement("span");
      grams.className = "ingredient-weight";
      grams.textContent = `+${ingredient.weight} g`;
      name.append(grams);
    }
    button.append(icon, name);
    button.addEventListener("click", () => addIngredient(id));
    container.append(button);
    ingredientButtons.set(id, button);
  }
}

function renderTicket() {
  const shift = currentShift();
  const index = currentOrderIndex();
  const order = currentOrder();
  const number = 1 + index + SHIFTS.slice(0, state.shift).reduce((total, entry) => total + entry.orders.length, 0);
  byId("order-number").textContent = `#${String(number).padStart(2, "0")}`;
  byId("customer-name").textContent = order.customer;
  byId("customer-line").textContent = `“${order.quote}”`;
  byId("target-label").textContent = `${order.target} g`;
  byId("tolerance-label").textContent = `Within ±${shift.tolerance} g`;
  paintAvatar(byId("avatar"), CUSTOMERS[order.customer]);

  const rows = [order.flavour, ...order.toppings].map(id => {
    const row = document.createElement("li");
    const checkbox = document.createElement("span");
    const status = document.createElement("span");
    row.className = "request-item";
    row.dataset.ingredient = id;
    checkbox.className = "request-check";
    checkbox.setAttribute("aria-hidden", "true");
    status.className = "sr-only";
    row.append(checkbox, MENU[id].name, status);
    return row;
  });
  byId("request-list").replaceChildren(...rows);
  renderQueue();
}

function renderQueue() {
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
  const order = currentOrder();
  const cup = state.phase === "build" ? state.cup : state.receipts.at(-1);
  const weight = weightOf(cup);
  const totals = new Map();
  for (const id of cup) totals.set(id, (totals.get(id) || 0) + 1);
  const active = state.phase === "build";
  const ready = Math.abs(weight - order.target) <= currentShift().tolerance;

  for (const [id, button] of ingredientButtons) {
    const count = totals.get(id) || 0;
    button.disabled = !active;
    button.classList.toggle("is-added", count > 0);
    button.setAttribute("aria-label", `${MENU[id].name}, add ${MENU[id].weight} grams${count ? `, ${count} in cup` : ""}`);
  }
  for (const row of byId("request-list").children) {
    const added = totals.has(row.dataset.ingredient);
    row.classList.toggle("is-matched", added);
    row.firstElementChild.textContent = added ? "✓" : "";
    row.lastElementChild.textContent = added ? ", added" : ", needed";
  }

  byId("weight").value = weight;
  byId("price").textContent = money(weight * PRICE_PER_GRAM);
  byId("scale").classList.toggle("is-in-range", ready);
  byId("stage-label").textContent = ready ? "In range" : !weight ? "Empty cup" : weight > order.target ? "Over target" : "Under target";
  serveButton.disabled = !active || !cup.some(id => Object.hasOwn(FLAVOURS, id));
  undoButton.disabled = !active || cup.length === 0;
  paintCup(cupCanvas, cup);
  if (animate && !reducedMotion.matches) {
    cupCanvas.classList.remove("bump");
    void cupCanvas.offsetWidth;
    cupCanvas.classList.add("bump");
  }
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
  byId("shift-stat").textContent = `${state.shift + 1} / ${SHIFTS.length}`;
  byId("served-stat").textContent = `${state.receipts.length} / ${currentShift().orders.length}`;
  byId("tips-stat").textContent = money(shiftTotals().tips);
  byId("best-stat").textContent = money(state.bestTips);
  byId("sound-button").setAttribute("aria-pressed", String(state.sound));
  byId("sound-label").textContent = state.sound ? "Sound on" : "Sound";
}

function line(text) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  return paragraph;
}

function renderResult() {
  const title = byId("result-title");
  const description = byId("result-description");
  const details = byId("result-details");
  if (state.phase === "result") {
    const order = currentOrder();
    const result = gradeOrder(order, state.receipts.at(-1), currentShift().tolerance);
    title.textContent = result.perfect ? "Perfect cup!" : result.clean && result.inRange ? "Nicely served!" : "Cup served";
    description.textContent = `${order.customer} tipped ${money(result.tips)}.`;
    const weightNote = result.difference === 0 ? "exactly on target" : `${Math.abs(result.difference)} g ${result.difference < 0 ? "under" : "over"} target${result.inRange ? ", within range" : ""}`;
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

function addIngredient(id) {
  if (state.phase !== "build") return;
  const weight = weightOf(state.cup) + MENU[id].weight;
  if (weight > CUP_CAPACITY) {
    byId("stage-label").textContent = "Cup full";
    announce("Cup full. Undo the last ingredient or serve the cup.");
    return;
  }
  state.cup.push(id);
  playSound("scoop");
  saveGame();
  renderCup(true);
  announce(`${MENU[id].name} added. ${weight} grams.`);
}

undoButton.addEventListener("click", () => {
  const removed = state.cup.pop();
  if (!removed) return;
  playSound("undo");
  saveGame();
  renderCup();
  if (!state.cup.length) ingredientButtons.get(currentOrder().flavour).focus();
  announce(`${MENU[removed].name} removed. ${weightOf(state.cup)} grams.`);
});

serveButton.addEventListener("click", () => {
  if (state.phase !== "build" || serveButton.disabled) return;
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
  state.phase = "build";
  saveGame();
  renderTicket();
  renderStats();
  renderCup();
  resultDialog.close();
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

makeIngredients(FLAVOURS, byId("flavours"), "flavour");
makeIngredients(TOPPINGS, byId("toppings"), "topping");
byId("rate-label").textContent = `${money(PRICE_PER_GRAM)} per g`;
renderTicket();
renderStats();
renderCup();
if (state.phase !== "build") renderResult();
