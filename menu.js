"use strict";

// Weights are in grams. All prices and tips are in cents.
const PRICE_PER_GRAM = 5;
const CUP_CAPACITY = 300;

const FLAVOURS = {
  original: { name: "Original tart", weight: 30, swatch: "#fff0c9", edge: "#e9d394", colours: ["#fffcef", "#ffe8a4", "#e6b96d"] },
  strawberry: { name: "Strawberry", weight: 30, swatch: "#ffdfeb", edge: "#ecb6ce", colours: ["#fff0f8", "#ffabc9", "#df729f"] },
  mango: { name: "Mango", weight: 30, swatch: "#ffe6c5", edge: "#edc78d", colours: ["#fff3ba", "#ffc367", "#e2894e"] },
  matcha: { name: "Matcha", weight: 30, swatch: "#eff4cf", edge: "#d5df9d", colours: ["#f9ffd2", "#c3dd82", "#86ac61"] },
};

const TOPPINGS = {
  berry: { name: "Strawberries", weight: 14 },
  pearls: { name: "Popping pearls", weight: 10 },
  cookie: { name: "Cookie crumbs", weight: 12 },
  mochi: { name: "Mini mochi", weight: 16 },
  chocolate: { name: "Choc chips", weight: 8 },
  granola: { name: "Granola", weight: 18 },
};

const MENU = { ...FLAVOURS, ...TOPPINGS };
const PORTION_LABELS = ["Light", "Small", "Regular", "Generous", "Heaped"];

function portionFor(id, size = 3) {
  return { id, grams: Math.round(MENU[id].weight * size / 3) };
}

const CUSTOMERS = {
  Maya: { shirt: "#7157a9", background: "#efd1ed", skin: "#b87353", hair: "#382136", cut: "buns" },
  Jules: { shirt: "#cc5c78", background: "#fde3a6", skin: "#efad83", hair: "#783f32", cut: "short", glasses: true },
  Zane: { shirt: "#536aa8", background: "#dcdef9", skin: "#a86b48", hair: "#382437", cut: "cap" },
  Bea: { shirt: "#bf5351", background: "#f4d6be", skin: "#ffbd8e", hair: "#8e463c", cut: "bob" },
  Sol: { shirt: "#517957", background: "#e3edb8", skin: "#bc8059", hair: "#4f292e", cut: "short" },
  Ari: { shirt: "#8559b5", background: "#e6d6fb", skin: "#e99878", hair: "#42404d", cut: "bob", glasses: true },
};

const SHIFTS = [
  {
    tolerance: 10,
    orders: [
      { customer: "Maya", quote: "Make mine pop!", flavour: "original", toppings: ["pearls"], target: 100 },
      { customer: "Jules", quote: "A little crunch, please.", flavour: "mango", toppings: ["granola"], target: 108 },
      { customer: "Zane", quote: "Double the strawberry.", flavour: "strawberry", toppings: ["berry"], target: 104 },
      { customer: "Bea", quote: "Something soft and fruity.", flavour: "matcha", toppings: ["mochi", "berry"], target: 120 },
    ],
  },
  {
    tolerance: 6,
    orders: [
      { customer: "Sol", quote: "Crispy and fizzy, please.", flavour: "original", toppings: ["granola", "pearls"], target: 118 },
      { customer: "Ari", quote: "I’m choosing both.", flavour: "mango", toppings: ["mochi", "pearls"], target: 116 },
      { customer: "Maya", quote: "Going full chocolate today.", flavour: "strawberry", toppings: ["cookie", "chocolate"], target: 110 },
      { customer: "Jules", quote: "A bit of everything chewy.", flavour: "matcha", toppings: ["mochi", "granola", "pearls"], target: 134 },
    ],
  },
  {
    tolerance: 3,
    orders: [
      { customer: "Bea", quote: "I saved room for a big one.", flavour: "strawberry", toppings: ["granola", "chocolate"], target: 146 },
      { customer: "Zane", quote: "Give me the whole rainbow.", flavour: "mango", toppings: ["berry", "mochi", "pearls"], target: 130 },
      { customer: "Sol", quote: "Sweet, crunchy, and chewy.", flavour: "matcha", toppings: ["pearls", "cookie", "mochi"], target: 128 },
      { customer: "Ari", quote: "One big cup for the road.", flavour: "original", toppings: ["berry", "granola", "chocolate"], target: 160 },
    ],
  },
];
