"use strict";

function oval(ctx, x, y, radiusX, radiusY, colour, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
}

function shape(ctx, colour, trace, stroke, width = 1) {
  ctx.beginPath();
  trace();
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

function material(ctx, fromX, fromY, toX, toY, stops) {
  const gradient = ctx.createLinearGradient(fromX, fromY, toX, toY);
  for (const [offset, colour] of stops) gradient.addColorStop(offset, colour);
  return gradient;
}

function paintAvatar(canvas, avatar) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 124, 124);
  ctx.save();
  ctx.beginPath();
  ctx.arc(62, 62, 59, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = material(ctx, 12, 15, 112, 115, [[0, "#fff8e8"], [.35, avatar.background], [1, avatar.background]]);
  ctx.fillRect(0, 0, 124, 124);
  oval(ctx, 62, 116, 40, 27, avatar.shirt);
  oval(ctx, 62, 60, avatar.cut === "bob" ? 37 : 32, 37, avatar.hair);
  if (avatar.cut === "buns") {
    oval(ctx, 36, 30, 18, 18, avatar.hair);
    oval(ctx, 90, 30, 17, 17, avatar.hair);
  }
  oval(ctx, 62, 88, 13, 14, avatar.skin);
  oval(ctx, 36, 65, 7, 10, avatar.skin);
  oval(ctx, 88, 65, 7, 10, avatar.skin);
  oval(ctx, 62, 60, 26, 30, avatar.skin);
  shape(ctx, avatar.hair, () => {
    ctx.moveTo(35, 58);
    ctx.bezierCurveTo(20, 24, 85, 14, 91, 54);
    ctx.quadraticCurveTo(75, 51, 63, 39);
    ctx.quadraticCurveTo(52, 51, 35, 58);
  });
  if (avatar.cut === "cap") {
    oval(ctx, 63, 35, 32, 17, avatar.shirt);
    oval(ctx, 74, 47, 35, 5, avatar.shirt, -.08);
  }
  oval(ctx, 52, 60, 2.8, 3.7, "#322036");
  oval(ctx, 74, 60, 2.8, 3.7, "#322036");
  oval(ctx, 47, 70, 5.8, 3.5, "#c65f63");
  oval(ctx, 79, 70, 5.8, 3.5, "#c65f63");
  ctx.beginPath();
  ctx.moveTo(57, 74);
  ctx.quadraticCurveTo(63, 80, 69, 73);
  ctx.strokeStyle = "#4d2639";
  ctx.lineWidth = 2;
  ctx.stroke();
  if (avatar.glasses) {
    ctx.beginPath();
    ctx.arc(51, 60, 9, 0, Math.PI * 2);
    ctx.moveTo(85, 60);
    ctx.arc(74, 60, 9, 0, Math.PI * 2);
    ctx.moveTo(60, 59);
    ctx.lineTo(65, 59);
    ctx.strokeStyle = "#4d2639";
    ctx.stroke();
  }
  ctx.restore();
}

function paintRival(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  const scale = Math.min(canvas.width, canvas.height) / 124;
  ctx.translate((canvas.width - 124 * scale) / 2, (canvas.height - 124 * scale) / 2);
  ctx.scale(scale, scale);

  oval(ctx, 62, 62, 59, 59, material(ctx, 12, 12, 112, 108, [[0, "#f2e6ff"], [1, "#bd9eeb"]]));
  oval(ctx, 64, 94, 32, 8, "#603c875c");
  ctx.beginPath();
  ctx.moveTo(62, 49);
  ctx.quadraticCurveTo(60, 34, 70, 27);
  ctx.strokeStyle = "#6e4fa3";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.stroke();
  oval(ctx, 73, 25, 7, 7, "#9370c4");
  oval(ctx, 72, 23, 6, 6, "#e1ff8f");
  oval(ctx, 31, 65, 9, 12, "#684895");
  oval(ctx, 93, 65, 9, 12, "#684895");

  ctx.beginPath();
  ctx.roundRect(29, 39, 67, 49, 18);
  ctx.fillStyle = material(ctx, 34, 39, 85, 88, [[0, "#f6e9ff"], [.42, "#ac88dc"], [1, "#7351a8"]]);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(36, 46, 53, 33, 13);
  ctx.fillStyle = "#3e2a5a";
  ctx.fill();
  oval(ctx, 52, 61, 4, 5, "#e2ff7b");
  oval(ctx, 73, 61, 4, 5, "#e2ff7b");
  ctx.beginPath();
  ctx.moveTo(59, 67);
  ctx.quadraticCurveTo(62, 71, 66, 67);
  ctx.strokeStyle = "#e2ff7b";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function swirlLayer(ctx, x, y, width, height, colours, tip = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width / 100, height / 100);
  const cream = material(ctx, -25, -35, 18, 39, [[0, colours[0]], [.52, colours[1]], [1, colours[2]]]);
  shape(ctx, cream, () => {
    ctx.moveTo(-50, 17);
    if (tip) {
      ctx.bezierCurveTo(-45, -18, -2, -18, 4, -60);
      ctx.bezierCurveTo(16, -51, 9, -30, 32, -14);
      ctx.bezierCurveTo(43, -6, 50, 0, 50, 17);
    } else {
      ctx.bezierCurveTo(-51, -24, -28, -35, 0, -34);
      ctx.bezierCurveTo(31, -34, 50, -20, 50, 13);
    }
    ctx.bezierCurveTo(54, 43, -50, 46, -50, 17);
  }, colours[2], 1.1);
  ctx.beginPath();
  ctx.moveTo(-35, 5);
  ctx.bezierCurveTo(-24, -9, -7, -12, 5, -15);
  ctx.strokeStyle = colours[0];
  ctx.lineWidth = 3.6;
  ctx.lineCap = "round";
  ctx.globalAlpha = .9;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-43, 22);
  ctx.quadraticCurveTo(-6, 42, 44, 20);
  ctx.lineWidth = 1.35;
  ctx.globalAlpha = .29;
  ctx.stroke();
  ctx.restore();
}

function paintTopping(ctx, id, x, y, size, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(size / 28, size / 28);
  if (id === "berry") {
    const fruit = material(ctx, -9, -11, 9, 14, [[0, "#ffabac"], [.4, "#f56d7d"], [1, "#b83258"]]);
    shape(ctx, fruit, () => {
      ctx.moveTo(-12, -5);
      ctx.bezierCurveTo(-12, -16, 12, -15, 12, -5);
      ctx.quadraticCurveTo(6, 16, 0, 14);
      ctx.quadraticCurveTo(-7, 13, -12, -5);
    }, "#c0556c", .55);
    oval(ctx, -4, -11, 5, 2, "#668e51", .48);
    oval(ctx, 4, -11, 5, 2, "#668e51", -.48);
    for (const [sx, sy] of [[-6, -3], [3, -4], [-2, 2], [6, 2], [1, 8]]) oval(ctx, sx, sy, 1, 1.8, "#ffe0a8", -.25);
  } else if (id === "pearls") {
    for (const [sx, sy, tone] of [[-6, 3, "#e685b1"], [5, 4, "#ce83dd"], [1, -6, "#f990bc"]]) {
      const jelly = ctx.createRadialGradient(sx - 2, sy - 3, .7, sx, sy, 7.2);
      jelly.addColorStop(0, "#ffdef2");
      jelly.addColorStop(.5, tone);
      jelly.addColorStop(1, "#a95897");
      oval(ctx, sx, sy, 6.7, 6.7, jelly);
      oval(ctx, sx - 1.8, sy - 2.9, 1.8, 1.3, "#ffecfb", -.35);
    }
  } else if (id === "mochi") {
    for (const [sx, sy, tone] of [[-6, 4, "#efafcf"], [5, 3, "#abcbb0"], [0, -6, "#fff1b5"]]) {
      ctx.beginPath();
      ctx.roundRect(sx - 6, sy - 5.5, 12, 11, 3);
      ctx.fillStyle = material(ctx, sx - 4, sy - 5, sx + 6, sy + 5, [[0, "#fff8e8"], [.47, tone], [1, tone]]);
      ctx.fill();
      ctx.strokeStyle = "#9f7a95";
      ctx.lineWidth = .8;
      ctx.stroke();
      oval(ctx, sx - 2, sy - 3, 1.5, .7, "#fffdf3");
    }
  } else if (id === "chocolate") {
    for (const [sx, sy, r] of [[-6, 4, 6], [6, 4, 6], [0, -5, 5.2]]) {
      const cocoa = material(ctx, sx - r, sy - r, sx + r, sy + r, [[0, "#c28366"], [.52, "#814a34"], [1, "#482a2a"]]);
      shape(ctx, cocoa, () => {
        ctx.moveTo(sx - r, sy + r * .3);
        ctx.bezierCurveTo(sx - r, sy - r * .38, sx + r * .05, sy - r * .52, sx - r * .16, sy - r * 1.4);
        ctx.quadraticCurveTo(sx + r * .65, sy - r * .78, sx + r, sy + r * .3);
        ctx.bezierCurveTo(sx + r, sy + r, sx - r, sy + r, sx - r, sy + r * .3);
      }, "#482a2a", .7);
      oval(ctx, sx - r * .4, sy + .3, r * .2, r * .14, "#c68c71", -.3);
    }
  } else {
    const palettes = { cookie: ["#665057", "#493742", "#ad8d80"], granola: ["#d9a153", "#995b36", "#f6d192"] };
    const [light, dark, glint] = palettes[id];
    for (const [sx, sy, r] of [[-6, 2, 6], [6, 4, 6], [1, -6, 5]]) {
      const crumb = material(ctx, sx - r / 2, sy - r, sx + r / 2, sy + r, [[0, glint], [.51, light], [1, dark]]);
      shape(ctx, crumb, () => {
        ctx.moveTo(sx - r, sy - 1);
        ctx.lineTo(sx - r * .5, sy - r);
        ctx.lineTo(sx + r * .24, sy - r * .8);
        ctx.lineTo(sx + r * .89, sy - r * .38);
        ctx.lineTo(sx + r * .8, sy + r * .45);
        ctx.lineTo(sx + r * .2, sy + r);
        ctx.lineTo(sx - r * .64, sy + r * .6);
      }, dark, .7);
      oval(ctx, sx - 1.5, sy - 1.4, 1.6, .9, glint, -.5);
      oval(ctx, sx + 1.6, sy + 2.4, 1.35, .65, glint, .4);
    }
  }
  ctx.restore();
}

function paintIngredient(canvas, id) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(canvas.width / 28, canvas.height / 28);
  if (FLAVOURS[id]) {
    const { colours } = FLAVOURS[id];
    swirlLayer(ctx, 14, 20, 25, 15, colours);
    swirlLayer(ctx, 14, 14, 18, 16, colours);
    swirlLayer(ctx, 14, 9.5, 12, 13, colours, true);
  } else {
    paintTopping(ctx, id, 14, 14, 25, -.14);
  }
  ctx.restore();
}

function paintCup(canvas, cup) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  const scale = Math.min(canvas.width / 370, canvas.height / 275);
  ctx.translate((canvas.width - 370 * scale) / 2, (canvas.height - 275 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.translate(185, 176);

  const shadow = ctx.createRadialGradient(3, 0, 35, 3, 0, 137);
  shadow.addColorStop(0, "#44286972");
  shadow.addColorStop(1, "#44286900");
  ctx.save();
  ctx.translate(2, 77);
  ctx.scale(1, .18);
  oval(ctx, 0, 0, 138, 131, shadow);
  ctx.restore();
  const pedestal = material(ctx, -91, 60, 101, 86, [[0, "#b192d1"], [.45, "#8c69b8"], [1, "#674790"]]);
  shape(ctx, pedestal, () => {
    ctx.moveTo(-107, 64);
    ctx.lineTo(109, 64);
    ctx.quadraticCurveTo(109, 74, 105, 78);
    ctx.bezierCurveTo(90, 96, -94, 95, -105, 77);
    ctx.quadraticCurveTo(-108, 71, -107, 64);
  });
  oval(ctx, 0, 64, 108, 19, material(ctx, -90, 49, 92, 77, [[0, "#f1e5ff"], [.62, "#d8bcec"], [1, "#a684c9"]]));
  oval(ctx, 1, 64, 94, 14, "#976eb350");

  const rimY = -61;
  const interior = material(ctx, 0, rimY - 29, 7, rimY + 23, [[0, "#d8ecaa"], [.32, "#a7bf64"], [1, "#536735"]]);
  oval(ctx, 0, rimY, 112, 35, "#5b6844");
  oval(ctx, 0, rimY - 1, 109, 33, "#f5ffd0");
  oval(ctx, 0, rimY + 1, 103, 28.5, interior);
  oval(ctx, 0, rimY + 10, 89, 19, "#61793871");

  const flavours = new Map();
  const toppings = [];
  let froyoGrams = 0;
  for (const portion of cup) {
    const { id, grams } = typeof portion === "string" ? { id: portion, grams: MENU[portion].weight } : portion;
    if (Object.hasOwn(FLAVOURS, id)) {
      froyoGrams += grams;
      flavours.set(id, (flavours.get(id) ?? 0) + grams);
    } else {
      toppings.push({ id, grams });
    }
  }

  const volume = Math.sqrt(froyoGrams / FLAVOURS.original.weight);
  const baseWidth = Math.min(191, 57 + volume * 68);
  const rise = Math.min(108, 22 + volume * 28);
  if (froyoGrams) {
    const layers = Math.min(8, Math.max(3, flavours.size + Math.round(volume * 1.6)));
    const frosting = [];
    let gramsPainted = 0;
    let coloursPainted = 0;
    for (const [id, grams] of flavours) {
      gramsPainted += grams;
      coloursPainted += 1;
      const allocation = Math.round(gramsPainted / froyoGrams * (layers - flavours.size)) + coloursPainted;
      while (frosting.length < allocation) frosting.push(FLAVOURS[id].colours);
    }
    const bandHeight = Math.min(51, 23 + volume * 13);
    oval(ctx, 0, rimY + 9, baseWidth * .49, 16, "#3d3d2962");
    for (let index = 0; index < layers; index += 1) {
      const top = index === layers - 1;
      const progress = index / (layers - 1);
      swirlLayer(ctx, index % 2 ? 4 : -3, rimY + 11 - progress * rise * .76, baseWidth * (1 - progress * .61), top ? bandHeight * 1.14 : bandHeight, frosting[index], top);
    }
  }

  const spots = [
    [-49, .29, -.42], [45, .39, .36], [-18, .55, -.24], [12, .25, .42], [68, .15, .42], [-71, .12, -.18],
    [33, .62, .35], [-33, .73, .65], [13, .8, .2], [57, .22, -.34], [-17, .16, -.21], [25, .08, .48],
  ];
  const toppingsToPaint = toppings.slice(-spots.length).map((portion, index) => ({ ...portion, spot: spots[index] }));
  toppingsToPaint.sort((a, b) => b.spot[1] - a.spot[1]);
  for (const { id, grams, spot: [offset, depth, angle] } of toppingsToPaint) {
    const x = froyoGrams ? offset * baseWidth / 185 : offset;
    const y = rimY + 11 - depth * (froyoGrams ? rise : 24);
    const portionScale = .43 + .57 * grams / TOPPINGS[id].weight;
    oval(ctx, x + 1, y + 9 * portionScale, 13 * portionScale, 3.5 * portionScale, "#5a324e30", angle / 2);
    paintTopping(ctx, id, x, y, (id === "berry" ? 32 : 28) * portionScale, angle);
  }

  const paper = material(ctx, -103, -16, 107, 34, [[0, "#aac94d"], [.25, "#e8fc93"], [.56, "#d8f37a"], [.82, "#b7d458"], [1, "#8eaa43"]]);
  const cupOutline = () => {
    ctx.moveTo(-110, rimY);
    ctx.bezierCurveTo(-101, rimY + 42, 101, rimY + 42, 110, rimY);
    ctx.lineTo(86, 51);
    ctx.bezierCurveTo(81, 81, -82, 81, -87, 51);
  };
  shape(ctx, paper, cupOutline, "#6d8540", 1.65);

  ctx.save();
  ctx.beginPath();
  cupOutline();
  ctx.closePath();
  ctx.clip();
  for (let index = -5; index <= 5; index += 1) {
    const x = index * 24;
    ctx.beginPath();
    ctx.moveTo(x, -38);
    ctx.quadraticCurveTo(x * .95, 23, x * .81, 69);
    ctx.strokeStyle = "#8ca64342";
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.fillStyle = material(ctx, 0, rimY, 0, rimY + 46, [[0, "#557833bc"], [1, "#55783300"]]);
  ctx.fillRect(-111, rimY, 222, 48);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-109, rimY + 2);
  ctx.bezierCurveTo(-96, rimY + 43, 96, rimY + 43, 109, rimY + 2);
  ctx.strokeStyle = "#778e4a";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = material(ctx, -100, rimY, 102, rimY + 13, [[0, "#d9ee8e"], [.37, "#f7ffcb"], [1, "#c7da80"]]);
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-77, 55);
  ctx.bezierCurveTo(-51, 73, 52, 73, 77, 55);
  ctx.strokeStyle = "#789441a8";
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.save();
  ctx.translate(0, 18);
  ctx.rotate(-.09);
  oval(ctx, 1, 2, 62, 31.5, "#4a2b71a0");
  oval(ctx, 0, 0, 60, 30, material(ctx, -38, -20, 45, 29, [[0, "#906bc5"], [1, "#634294"]]));
  ctx.beginPath();
  ctx.ellipse(0, 0, 54, 24, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#dcc4fa88";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic bold 32px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = "#fff7e6";
  ctx.fillText("swirl!", 0, -1);
  ctx.restore();
  ctx.restore();
}
