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

function paintAvatar(canvas, avatar) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 124, 124);
  ctx.save();
  ctx.beginPath();
  ctx.arc(62, 62, 59, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = avatar.background;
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

function swirlLayer(ctx, x, y, width, height, colours, tip = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width / 100, height / 100);
  const cream = ctx.createLinearGradient(0, -54, 7, 40);
  cream.addColorStop(0, colours[0]);
  cream.addColorStop(.68, colours[1]);
  cream.addColorStop(1, colours[2]);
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
  ctx.moveTo(-37, 9);
  ctx.bezierCurveTo(-29, -7, -9, -12, 5, -12);
  ctx.strokeStyle = colours[0];
  ctx.lineWidth = 3.6;
  ctx.lineCap = "round";
  ctx.globalAlpha = .71;
  ctx.stroke();
  ctx.restore();
}

function paintTopping(ctx, id, x, y, size, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(size / 28, size / 28);
  if (id === "berry") {
    shape(ctx, "#f46a81", () => {
      ctx.moveTo(-12, -5);
      ctx.bezierCurveTo(-12, -16, 12, -15, 12, -5);
      ctx.quadraticCurveTo(6, 16, 0, 14);
      ctx.quadraticCurveTo(-7, 13, -12, -5);
    }, "#b84267");
    oval(ctx, -4, -11, 5, 2, "#668e51", .48);
    oval(ctx, 4, -11, 5, 2, "#668e51", -.48);
    for (const [sx, sy] of [[-6, -3], [3, -4], [-2, 2], [6, 2], [1, 8]]) oval(ctx, sx, sy, 1, 1.8, "#ffe0a8", -.25);
  } else if (id === "pearls") {
    for (const [sx, sy, tone] of [[-6, 3, "#e88abe"], [5, 4, "#d98ecb"], [1, -6, "#f8a0c9"]]) {
      oval(ctx, sx, sy, 6.7, 6.7, "#a558a2");
      oval(ctx, sx, sy - .7, 5.9, 5.9, tone);
      oval(ctx, sx - 1.8, sy - 2.9, 1.8, 1.3, "#ffecfb", -.35);
    }
  } else if (id === "mochi") {
    for (const [sx, sy, tone] of [[-6, 4, "#efafcf"], [5, 3, "#abcbb0"], [0, -6, "#fff1b5"]]) {
      ctx.beginPath();
      ctx.roundRect(sx - 6, sy - 5.5, 12, 11, 3);
      ctx.fillStyle = tone;
      ctx.fill();
      ctx.strokeStyle = "#9f7a95";
      ctx.lineWidth = .8;
      ctx.stroke();
      oval(ctx, sx - 2, sy - 3, 1.5, .7, "#fffdf3");
    }
  } else {
    const palettes = { cookie: ["#876052", "#67483f", "#c69a73"], chocolate: ["#764938", "#513331", "#ab7863"], granola: ["#ce9959", "#a66c40", "#f3c484"] };
    const [light, dark, glint] = palettes[id];
    for (const [sx, sy, r] of [[-6, 2, 6], [6, 4, 6], [1, -6, 5]]) {
      shape(ctx, light, () => {
        ctx.moveTo(sx - r, sy - 1);
        ctx.lineTo(sx - r * .2, sy - r);
        ctx.lineTo(sx + r * .7, sy - r * .4);
        ctx.lineTo(sx + r, sy + r * .55);
        ctx.lineTo(sx - r * .4, sy + r);
      }, dark);
      oval(ctx, sx - 1.5, sy - 1.4, 1.6, .9, glint, -.5);
    }
  }
  ctx.restore();
}

function paintIngredient(canvas, id) {
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  if (FLAVOURS[id]) {
    const { colours } = FLAVOURS[id];
    swirlLayer(ctx, 14, 20, 25, 15, colours);
    swirlLayer(ctx, 14, 14, 18, 16, colours);
    swirlLayer(ctx, 14, 9.5, 12, 13, colours, true);
  } else {
    paintTopping(ctx, id, 14, 14, 24, -.14);
  }
}

function paintCup(canvas, cup) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(2, 2);
  ctx.translate(185, 176);

  oval(ctx, 5, 76, 129, 17, "#a480d185");
  oval(ctx, 3, 78, 101, 11, "#7e57b35e");
  const pedestal = ctx.createLinearGradient(0, 61, 0, 88);
  pedestal.addColorStop(0, "#865fc6");
  pedestal.addColorStop(1, "#5c3b95");
  shape(ctx, pedestal, () => {
    ctx.moveTo(-107, 64);
    ctx.lineTo(109, 64);
    ctx.lineTo(106, 76);
    ctx.bezierCurveTo(91, 96, -94, 96, -105, 76);
  }, "#63419f", 1.4);
  oval(ctx, 0, 65, 108, 18, "#ae8ce2");
  oval(ctx, 0, 65, 95, 13, "#c9a9ed");

  const rimY = -61;
  oval(ctx, 0, rimY, 111, 35, "#3f255c");
  oval(ctx, 0, rimY, 103, 29, "#738e42");
  oval(ctx, 0, rimY + 6, 92, 19, "#526735");
  oval(ctx, 0, rimY - 8, 99, 20, "#a7bf64");

  const flavours = cup.filter(id => FLAVOURS[id]);
  const toppings = cup.filter(id => TOPPINGS[id]);
  const frosting = flavours.slice(-5);
  if (frosting.length) {
    const layers = frosting.length + 1;
    const rise = Math.min(110, 35 + layers * 13);
    for (let index = 0; index < layers; index += 1) {
      const id = frosting[Math.min(index, frosting.length - 1)];
      const top = index === layers - 1;
      const progress = index / (layers - 1);
      swirlLayer(ctx, index % 2 ? 4 : -3, rimY + 11 - progress * rise * .76, 185 - progress * 112, top ? 59 : 47, FLAVOURS[id].colours, top);
    }
  }

  const spots = [[-48, -11, -.43], [37, -11, .32], [-18, -36, -.34], [58, 7, .6], [13, -46, .2], [11, -14, .42], [-69, 4, -.17], [36, -33, .11], [-14, -5, -.36]];
  toppings.slice(0, spots.length).forEach((id, index) => {
    const [x, y, angle] = spots[index];
    const lift = frosting.length ? Math.max(0, frosting.length - 1) * Math.max(1, 8 - Math.abs(x) / 10) : -26;
    paintTopping(ctx, id, x, rimY + Math.max(y - lift * .55, frosting.length ? -105 : -16), 26, angle);
  });

  const paper = ctx.createLinearGradient(-106, -19, 109, 48);
  paper.addColorStop(0, "#b4d952");
  paper.addColorStop(.28, "#e9fa91");
  paper.addColorStop(.63, "#d7f76f");
  paper.addColorStop(1, "#9bbc47");
  const cupOutline = () => {
    ctx.moveTo(-110, rimY);
    ctx.bezierCurveTo(-101, rimY + 42, 101, rimY + 42, 110, rimY);
    ctx.lineTo(86, 51);
    ctx.bezierCurveTo(81, 81, -82, 81, -87, 51);
  };
  shape(ctx, paper, cupOutline, "#3f255c", 2.2);

  ctx.save();
  ctx.beginPath();
  cupOutline();
  ctx.closePath();
  ctx.clip();
  for (let x = -139; x < 140; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, -24);
    ctx.quadraticCurveTo(x + 5, 19, x + 25, 67);
    ctx.strokeStyle = "#a5c95980";
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-109, rimY + 2);
  ctx.bezierCurveTo(-96, rimY + 43, 96, rimY + 43, 109, rimY + 2);
  ctx.strokeStyle = "#3f255c";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.strokeStyle = "#edfca2";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-77, 55);
  ctx.bezierCurveTo(-51, 73, 52, 73, 77, 55);
  ctx.strokeStyle = "#789441";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.save();
  ctx.translate(0, 18);
  ctx.rotate(-.09);
  oval(ctx, 0, 1, 61, 31, "#4a2b71");
  oval(ctx, 0, 1, 57, 27, "#704ca8");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic bold 34px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = "#f4ffd2";
  ctx.fillText("swirl!", 0, -1);
  ctx.restore();
  ctx.restore();
}
