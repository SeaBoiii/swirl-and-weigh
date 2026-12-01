"use strict";

const RACE_TIME_LIMIT_MS = 45_000;
const RACE_FRUIT_TOPPINGS = new Set(["berry", "pearls", "mochi"]);
const RACE_MAX_INGREDIENT_POINTS = 46;
const RACE_MAX_WEIGHT_POINTS = 24;
const RACE_MAX_SPEED_POINTS = 30;

function raceWeightPoints(error, tolerance) {
  if (error === 0) return RACE_MAX_WEIGHT_POINTS;
  const edgePoints = RACE_MAX_WEIGHT_POINTS - 5;
  if (error <= tolerance) return RACE_MAX_WEIGHT_POINTS - Math.ceil(5 * error / tolerance);
  return Math.max(0, edgePoints - Math.ceil(edgePoints * (error - tolerance) / 30));
}

function scoreRaceOrder(order, cup, tolerance, timeMs) {
  const elapsed = Number.isFinite(timeMs) ? Math.max(0, timeMs) : RACE_TIME_LIMIT_MS;
  const completed = Array.isArray(cup) && elapsed < RACE_TIME_LIMIT_MS && cup.some(portion => Object.hasOwn(FLAVOURS, portion.id));
  const contents = completed ? cup : [];
  const selected = new Set(contents.map(portion => portion.id));
  const wanted = [order.flavour, ...order.toppings];
  const missing = wanted.filter(id => !selected.has(id));
  const extras = [...selected].filter(id => !wanted.includes(id));
  const weight = contents.reduce((sum, portion) => sum + portion.grams, 0);
  const difference = weight - order.target;
  const error = Math.abs(difference);
  const inRange = completed && error <= tolerance;
  const exact = completed && error === 0 && missing.length === 0 && extras.length === 0;
  const matched = wanted.length - missing.length;

  const ingredientPoints = completed ? Math.round(RACE_MAX_INGREDIENT_POINTS * matched / (wanted.length + extras.length)) : 0;
  const weightPoints = completed ? raceWeightPoints(error, tolerance) : 0;
  const speed = completed ? Math.round(RACE_MAX_SPEED_POINTS * (1 - elapsed / RACE_TIME_LIMIT_MS)) : 0;
  const accuracy = ingredientPoints + weightPoints;

  return { accuracy, speed, total: accuracy + speed, ingredientPoints, weightPoints, timeMs: elapsed, completed, weight, difference, inRange, exact, missing, extras };
}

function compareRaceScores(player, opponent) {
  if (player.total === opponent.total) return "tie";
  return player.total > opponent.total ? "win" : "loss";
}

function planOpponent(order, tolerance, random = Math.random) {
  const toppings = [...order.toppings];
  const toppingWeight = toppings.reduce((sum, id) => sum + MENU[id].weight, 0);
  const swirlWeight = FLAVOURS[order.flavour].weight;
  const swirls = Math.max(1, Math.round((order.target - toppingWeight) / swirlWeight));
  const mistake = random();
  if (toppings.length && mistake < .08) {
    toppings.splice(Math.floor(random() * toppings.length), 1);
  } else if (toppings.length && mistake < .28) {
    const room = CUP_CAPACITY - (swirls * swirlWeight + toppingWeight);
    const keepsWithinCapacity = toppings.filter(id => MENU[id].weight <= room);
    const pushesOutOfRange = keepsWithinCapacity.filter(id => MENU[id].weight > tolerance);
    const candidates = pushesOutOfRange.length ? pushesOutOfRange : keepsWithinCapacity;
    if (candidates.length) toppings.push(candidates[Math.floor(random() * candidates.length)]);
  }

  const fruit = toppings.filter(id => RACE_FRUIT_TOPPINGS.has(id));
  const crunch = toppings.filter(id => !RACE_FRUIT_TOPPINGS.has(id));
  const scoops = [...Array(swirls).fill(order.flavour), ...fruit, ...crunch];
  const cup = scoops.map(id => ({ id, grams: MENU[id].weight }));
  const jitter = maximum => Math.floor(random() * maximum);
  const durations = [
    3300 + swirls * 700 + jitter(1700),
    2150 + fruit.length * 850 + jitter(2300),
    2050 + crunch.length * 850 + jitter(2300),
    3300 + jitter(4700),
  ];
  let elapsed = 0;
  const checkpoints = durations.map(duration => {
    elapsed += duration;
    return elapsed;
  });

  return { cup, timeMs: elapsed, checkpoints };
}
