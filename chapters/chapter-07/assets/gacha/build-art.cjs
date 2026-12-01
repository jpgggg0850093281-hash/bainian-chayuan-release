// Run from a repository checkout with npm install.
const fs = require("node:fs");
const path = require("node:path");
const { PNG } = require("pngjs");

const make = (width, height) => new PNG({ width, height });
const ink = "#27181b";
const gold = "#f7cc72";
const darkGold = "#975224";

function rect(p, x, y, w, h, hex) {
  const colour = Number.parseInt(hex.slice(1), 16);
  for (let j = Math.max(0, y); j < Math.min(y + h, p.height); j++) {
    for (let i = Math.max(0, x); i < Math.min(x + w, p.width); i++) {
      const at = (j * p.width + i) * 4;
      p.data[at] = colour >> 16;
      p.data[at + 1] = colour >> 8;
      p.data[at + 2] = colour;
      p.data[at + 3] = 255;
    }
  }
}

function oval(p, x, y, rx, ry, colour) {
  for (let dy = -ry; dy <= ry; dy++) {
    const dx = Math.floor(rx * Math.sqrt(1 - (dy / ry) ** 2));
    rect(p, x - dx, y + dy, dx * 2 + 1, 1, colour);
  }
}

function shape(p, x, y, pattern, colour) {
  pattern.split("/").forEach((line, j) => [...line].forEach((bit, i) => {
    if (bit === "1") rect(p, x + i, y + j, 1, 1, colour);
  }));
}

function goldCubicText(p, mask, left, top, width, height, scale) {
  const glyphWidth = mask[0].length * scale;
  const glyphHeight = mask.length * scale;
  // Include the one-pixel relief shadow when centring the visible glyph.
  const x = left + Math.floor((width - glyphWidth - 1) / 2);
  const y = top + Math.floor((height - glyphHeight - 1) / 2);
  const marks = (draw) => {
    mask.forEach((row, rowIndex) => [...row].forEach((bit, column) => {
      if (bit === "1") draw(x + column * scale, y + rowIndex * scale, rowIndex, column);
    }));
  };
  marks((x, y) => rect(p, x + 1, y + 1, scale, scale, "#623227"));
  marks((x, y) => rect(p, x, y, scale, scale, "#efbc62"));
  marks((x, y, row, column) => {
    if (row === 0 || mask[row - 1][column] === "0") rect(p, x, y, scale, 1, "#fff0b0");
  });
}

function save(p, file) {
  fs.writeFileSync(path.join(__dirname, file), PNG.sync.write(p));
}

function polygon(p, points, colour) {
  const top = Math.min(...points.map(([, y]) => y));
  const bottom = Math.max(...points.map(([, y]) => y));
  for (let y = top; y < bottom; y++) {
    const edges = [];
    for (let i = 0; i < points.length; i++) {
      const [a, b] = points[i], [c, d] = points[(i + 1) % points.length];
      if ((b <= y && y < d) || (d <= y && y < b)) edges.push(a + (c - a) * (y - b) / (d - b));
    }
    edges.sort((a, b) => a - b);
    for (let i = 0; i < edges.length; i += 2) rect(p, Math.ceil(edges[i]), y, Math.ceil(edges[i + 1]) - Math.ceil(edges[i]), 1, colour);
  }
}

// festival.png is the separately authored portrait background.

const machine = make(216, 372);
function metal(p, x, y, w, h) {
  rect(p, x, y, w, h, "#30333a");
  const bands = [
    [0, "#a39e93"], [.13, "#e8e1ca"], [.26, "#a7afae"], [.44, "#737e83"],
    [.55, "#cbd6cd"], [.69, "#949b97"], [.82, "#56616a"]
  ];
  for (let row = 1; row < h - 1; row++) {
    const colour = bands.findLast(([position]) => position <= row / h)[1];
    rect(p, x + 1, y + row, w - 2, 1, colour);
    rect(p, x + 2, y + row, Math.max(1, Math.round(w * .1)), 1, row < h / 3 ? "#fff1cc" : "#cfab82");
  }
  rect(p, x + w - 3, y + 2, 2, h - 4, "#545f69");
}

function rivet(p, x, y) {
  oval(p, x, y, 3, 3, "#515663");
  oval(p, x - 1, y - 1, 2, 2, "#c6c6b0");
  rect(p, x - 2, y - 2, 2, 1, "#fff0d3");
}

for (const [i, foot] of [18, 56, 145, 182].entries()) {
  metal(machine, foot, 327, 18, i === 0 || i === 3 ? 32 : 26);
}
rect(machine, 5, 174, 206, 162, ink);
rect(machine, 7, 177, 202, 155, "#8a3138");
rect(machine, 15, 180, 185, 142, "#bc4545");
rect(machine, 15, 180, 8, 142, "#eb7861");
rect(machine, 191, 180, 9, 143, "#7a2b39");
rect(machine, 27, 190, 162, 126, "#d2564e");
rect(machine, 27, 190, 162, 2, "#f08362");
const lacquer = ["#f49b64","#e57954","#c65243","#b74440","#a73738","#8b3038","#732a37"];
for (let y = 181; y < 322; y++) {
  for (let x = 16; x < 198; x++) {
    const reflection = ((x + y * .17 - 49) / 77) ** 2 + ((y - 194) / 139) ** 2 * .54;
    const grain = ((x * 61 + (y >> 1) * 7) % 29 < 3 ? .13 : 0);
    const shade = Math.min(6, Math.floor(2 + reflection * 2.5 + grain - (x < 25 ? 3 : 0)));
    rect(machine, x, y, 1, 1, lacquer[Math.max(0, shade)]);
  }
}
rect(machine, 17, 188, 2, 126, "#ffd08a");
rect(machine, 22, 190, 1, 124, "#ed8e60");
rect(machine, 26, 190, 158, 1, "#f58a64");
rect(machine, 27, 315, 163, 2, "#702a36");
rect(machine, 190, 189, 2, 125, "#642533");
for (const x of [32, 182]) for (const y of [197, 307]) rivet(machine, x, y);
metal(machine, 4, 327, 208, 15);
for (const x of [15, 45, 170, 198]) rivet(machine, x, 334);
rect(machine, 79, 281, 58, 38, ink);
metal(machine, 80, 282, 56, 37);
rect(machine, 84, 286, 48, 29, "#282530");
polygon(machine, [[85,307],[131,307],[143,320],[74,320]], "#535762");
polygon(machine, [[85,308],[131,308],[139,318],[77,318]], "#979991");
rect(machine, 75, 319, 68, 3, "#e8cfaa");
rect(machine, 76, 322, 66, 3, "#525965");
metal(machine, 151, 219, 40, 31);
rect(machine, 167, 224, 8, 20, "#cfbb9d");
rect(machine, 169, 225, 5, 17, "#342a30");
for (const x of [157, 184]) rivet(machine, x, 242);
rect(machine, 36, 193, 46, 60, "#391d28");
rect(machine, 38, 195, 42, 56, "#dfa64f");
rect(machine, 41, 198, 36, 50, "#803439");
// 「魚池」 vertical label, rasterized with Cubic_11.woff2 at 20 px, binary alpha.
const festivalGlyph = [
  "0000011111111111000",
  "0000111111111111000",
  "0000110000001100000",
  "0011111111111111100",
  "0011111111111111110",
  "1111000001100001110",
  "0111111111111111110",
  "0011111111111111110",
  "0011111111111111110",
  "0011000001100001110",
  "0011000001100001110",
  "0011111111111111110",
  "0011111111111111110",
  "0011111111111111100",
  "0000000000000000000",
  "0011011100111001110",
  "0111001110011100111",
  "1110000110001100011",
  "0100000110001100011",
  "0000000000000000000",
  "0000000000000000000",
  "0000000000000000000",
  "0000000000111000000",
  "0100000110111011100",
  "1110000110111011110",
  "0111000110111111110",
  "0011000110111101110",
  "0000000111111001110",
  "0100001111111001110",
  "1110011110111001110",
  "0111001110111001110",
  "0011000110111001110",
  "0000000110111011110",
  "0011000110111011100",
  "0011000110111000000",
  "0011000110010000011",
  "0011000110000000011",
  "1110000110000000011",
  "1110000111111111111",
  "1110000111111111111",
  "0100000111111111111"
];
goldCubicText(machine, festivalGlyph, 41, 198, 36, 50, 1);
for (const x of [54, 159]) {
  oval(machine, x, 271, 11, 4, "#a7393b");
  polygon(machine, [[x-10,272],[x-2,266],[x+9,263],[x+5,269],[x-2,272]], "#f1ae60");
  rect(machine, x-8, 273, 15, 1, "#e39656");
}
oval(machine, 108, 99, 98, 88, ink);
oval(machine, 108, 99, 96, 86, "#727c7e");
oval(machine, 106, 98, 93, 83, "#a5aaa1");
oval(machine, 109, 101, 90, 80, "#566f76");
oval(machine, 109, 103, 86, 77, "#2a3c51");
oval(machine, 107, 111, 76, 64, "#394f60");
oval(machine, 93, 75, 57, 40, "#4b606c");
metal(machine, 49, 5, 118, 24);
for (const x of [60, 155]) rivet(machine, x, 19);
metal(machine, 7, 170, 202, 15);
for (const x of [16, 199]) rivet(machine, x, 177);
save(machine, "machine-body.png");

const flap = make(52, 14);
metal(flap, 0, 0, 52, 14);
rect(flap, 7, 9, 38, 2, "#4f4c56");
save(flap, "outlet-flap.png");

const glass = make(216, 372);
for (const [start, end, rx, ry, width, colour] of [
  [3.26,4.29,93,82,3,"#deb382"], [3.41,4.22,89,78,2,"#ffe4aa"],
  [3.43,4.26,78,68,5,"#b8cfc6"], [3.62,4.23,77,67,3,"#fff8dc"],
  [3.67,4.09,73,62,2,"#f5f9e7"], [4.93,5.61,85,73,3,"#82919a"],
  [5.15,5.58,85,73,1,"#b5c7c3"], [.29,.93,94,83,2,"#9eadab"],
  [.6,1.14,89,75,1,"#74858e"], [2.34,2.91,90,79,2,"#d39468"]
]) {
  for (let angle = start; angle < end; angle += .008) {
    rect(glass, Math.round(108 + Math.cos(angle) * rx), Math.round(99 + Math.sin(angle) * ry), width, width, colour);
  }
}
for (const [x,y,w,h] of [[34,109,10,15],[29,126,5,8],[173,91,5,10]]) {
  oval(glass, x, y, w, h, "#a2765c");
  oval(glass, x - 1, y, w - 3, h - 2, "#d2a477");
  rect(glass, x - 2, y - 4, 2, 8, "#f0c694");
}
save(glass, "machine-glass.png");

const shells = {
  red: ["#542935","#843849","#b44752","#d8625b","#f58970","#ffd0a7"],
  blue: ["#284056","#365972","#4e7999","#6aa7bb","#98cede","#d9f0e1"],
  green: ["#344438","#486649","#65884e","#8eaa65","#b7ce83","#e6ebae"]
};
const pearl = ["#626c79","#879b9e","#b2beb8","#d9dcd0","#f2ecdb","#fff9e5"];
const capsuleArt = [];
for (const [color, palette] of Object.entries(shells)) {
  const shell = make(137, 137);
  for (let y = -68; y <= 68; y++) {
    for (let x = -68; x <= 68; x++) {
      const radius = Math.hypot(x, y);
      if (radius > 68) continue;
      const normal = Math.sqrt(1 - (radius / 68) ** 2);
      const light = normal * .75 - x / 68 * .35 - y / 68 * .23;
      const colours = y < 0 ? palette : pearl;
      const fringe = y > 0 && y < 59 && light < .56;
      let colour = colours[Math.max(0, Math.min(5, Math.floor(light * 6 + (y > 0 ? 1 : 0))))];
      if (radius > 66.7) colour = "#332838";
      else if (y === 0 || y === 1) colour = "#5c4856";
      else if (y === 2 || y === 3) colour = x < 24 ? "#f2dec3" : "#9b9f9c";
      else if (y === -2 || y === -3) colour = x < 24 ? palette[4] : palette[2];
      else if ((x + 24) ** 2 / 19 ** 2 + (y + 31 + x * .36) ** 2 / 6 ** 2 < 1) colour = "#fff1da";
      else if ((x + 44) ** 2 / 5 ** 2 + (y + 17) ** 2 / 8 ** 2 < 1) colour = palette[5];
      else if (fringe && (x + 30) ** 2 / 30 ** 2 + (y - 21) ** 2 / 17 ** 2 < 1) colour = "#d3c2b6";
      rect(shell, x + 68, y + 68, 1, 1, colour);
      if (fringe && radius <= 66.7) shell.data[((y + 68) * 137 + x + 68) * 4 + 3] = 205;
    }
  }
  save(shell, `capsule-${color}.png`);
  capsuleArt.push(shell);
}

const ballClusters = [
  [73,84,12,-.6],[102,67,13,2.7],[126,79,12,1.2],[152,84,13,-.75],
  [51,103,14,2.9],[77,106,15,.54],[102,97,15,-1.1],[131,101,15,.23],[163,113,15,2.77],
  [43,127,14,.85],[65,132,15,-.41],[91,126,17,2.71],[123,126,17,-.64],[151,127,16,.39],[175,134,12,-1.1],
  [57,152,14,-.81],[81,153,15,.39],[107,150,18,-.20],[136,151,16,2.77],[160,151,15,.70]
];
for (const [i, [x, y, r, angle]] of ballClusters.entries()) {
  const sprite = capsuleArt[i % capsuleArt.length];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const sx = Math.round(68 + (dx * Math.cos(angle) + dy * Math.sin(angle)) * 68 / r);
    const sy = Math.round(68 + (dy * Math.cos(angle) - dx * Math.sin(angle)) * 68 / r);
    if (sx < 0 || sy < 0 || sx > 136 || sy > 136) continue;
    const source = (sy * 137 + sx) * 4;
    if (sprite.data[source + 3] === 0) continue;
    const target = ((y + dy) * machine.width + x + dx) * 4;
    const tone = i < 9 ? .74 : i < 15 ? .91 : 1;
    for (let c = 0; c < 3; c++) {
      const a = sprite.data[source + 3] / 255;
      machine.data[target + c] = Math.round(machine.data[target + c] * (1 - a) + sprite.data[source + c] * tone * a);
    }
    machine.data[target + 3] = 255;
  }
}
for (let i = 0; i < glass.data.length; i += 4) {
  if (glass.data[i + 3]) glass.data.copy(machine.data, i, i, i + 4);
}
oval(machine, 108, 248, 24, 24, ink);
oval(machine, 108, 248, 21, 21, "#999d9d");
oval(machine, 107, 247, 18, 18, "#cbd1c6");
metal(machine, 101, 227, 15, 42);
flap.bitblt(machine, 0, 0, flap.width, flap.height, 82, 285);
save(machine, "machine.png");

const box = make(96, 96);
polygon(box, [[13,36],[54,21],[83,32],[88,40],[88,72],[48,89],[13,76]], ink);
polygon(box, [[15,42],[48,53],[48,87],[15,75]], "#a54849");
polygon(box, [[48,53],[86,39],[86,71],[48,87]], "#6e2e41");
polygon(box, [[15,36],[54,22],[85,33],[48,47]], "#db8468");
polygon(box, [[14,36],[48,47],[48,56],[14,45]], "#cc6661");
polygon(box, [[48,47],[86,33],[87,43],[48,56]], "#ab4c51");
polygon(box, [[16,37],[54,24],[81,34],[48,46]], "#e29a76");
for (let i = 0; i < 92; i++) {
  const x = 17 + (i * 31 % 67), y = 28 + (i * 17 % 57);
  const p = (y * 96 + x) * 4;
  if (!box.data[p + 3] || box.data[p] < 77) continue;
  const offset = i % 2 ? -8 : 8;
  for (let j = 0; j < 3; j++) box.data[p + j] = Math.max(0, Math.min(255, box.data[p + j] + offset));
}
polygon(box, [[37,28],[45,25],[78,37],[70,40],[70,79],[63,82],[63,43]], "#b87137");
polygon(box, [[40,28],[46,26],[76,37],[68,40],[68,80],[64,82],[64,42]], "#f4c775");
polygon(box, [[21,39],[62,25],[69,28],[29,42],[29,80],[23,78],[23,41]], "#e0a553");
polygon(box, [[22,39],[62,26],[66,27],[25,42],[25,78],[23,77],[23,41]], "#ffe19a");
for (const [x, y, rx, ry] of [[40,24,13,7],[59,23,13,8]]) {
  oval(box, x, y, rx, ry, "#703d32");
  oval(box, x, y - 1, rx - 1, ry - 1, "#d7964a");
  oval(box, x, y - 2, rx - 3, ry - 3, "#fcdb8a");
  oval(box, x + (x < 50 ? -3 : 3), y - 2, rx - 6, 3, "#9b5934");
}
oval(box, 50, 23, 7, 5, "#9b5736");
oval(box, 50, 22, 5, 4, "#ffdc87");
const question = "01110/11011/00011/00110/00100/00000/00100";
question.split("/").forEach((row, y) => [...row].forEach((bit, x) => {
  if (bit !== "1") return;
  rect(box, 35 + x * 2, 53 + y * 3, 2, 3, "#6f3831");
  rect(box, 34 + x * 2, 52 + y * 3, 2, 3, y < 3 ? "#ffe19a" : "#e5aa55");
}));
save(box, "prize.png");

const emblems = [
  "00100/01110/11111/01111/00110",
  "01110/01010/01110/01010/01110",
  "11011/11111/10101/11111/01010",
  "11111/10001/10101/10001/11111",
  "01110/11111/10101/10101/11111",
  "11111/11011/10101/10001/11111",
  "11001/10011/10001/01110/11111"
];
const digits = ["111/101/101/101/111", "010/110/010/010/111", "111/001/111/100/111",
  "111/001/111/001/111", "101/101/111/001/001", "111/100/111/001/111", "111/100/111/101/111",
  "111/001/010/010/010", "111/101/111/101/111", "111/101/111/001/111"];
const coinAngles = [0, 60, 120, 180, 240, 300];
const coinFile = angle => `coin/${String(angle).padStart(3, "0")}.png`;

function coinFace(angle) {
  const face = PNG.sync.read(fs.readFileSync(path.join(__dirname, coinFile(angle))));
  let left = face.width, right = -1;
  for (let x = 0; x < face.width; x++) {
    for (let y = 0; y < face.height; y++) {
      if (!face.data[(y * face.width + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  return { face, left, right };
}

function obliqueCoin({ face, left, right }, side) {
  const frame = make(face.width, face.height);
  const width = Math.round((right - left + 1) * .62);
  const thickness = 29; // Approximate visible metal depth from the chapter-one coin at 60 degrees.
  const start = Math.floor((face.width - width - thickness) / 2) + (side < 0 ? thickness : 0);
  for (let y = 0; y < face.height; y++) {
    const first = (y * face.width) * 4;
    let edge;
    for (let x = 0; x < width; x++) {
      const sx = left + Math.round(x * (right - left) / (width - 1));
      const from = first + sx * 4;
      if (!face.data[from + 3]) continue;
      face.data.copy(frame.data, first + (start + x) * 4, from, from + 4);
      if (edge === undefined || side > 0) edge = start + x;
    }
    if (edge === undefined) continue;
    const mid = face.height / 2;
    const profile = Math.sqrt(Math.max(0, 1 - ((y - mid) / 185) ** 2));
    const depth = Math.round(thickness * profile);
    for (let d = 0; d <= depth && depth > 0; d++) {
      const stripe = Math.floor((y + d * .27) / 3) % 6;
      const colour = d === depth ? ink : d < 3 ? "#bd8036" : d > depth - 5 ? "#87531d" :
        ["#b5782d", "#d79a42", "#e5b45f", "#bc7c32", "#9d6022", "#9d6022"][stripe];
      rect(frame, edge + d * side, y, 1, 1, colour);
    }
  }
  return frame;
}

const coinFront = coinFace(0);
const coinBack = coinFace(180);
const tile = 144;
const summary = make(tile * 3, (tile + 25) * 2);
rect(summary, 0, 0, summary.width, summary.height, "#12271e");

for (const [index, angle] of coinAngles.entries()) {
  const source = angle >= 120 && angle <= 240 ? coinBack : coinFront;
  const side = angle === 60 || angle === 240 ? 1 : -1;
  const direct = angle === 0 || angle === 180;
  const frame = direct ? source.face : obliqueCoin(source, side);
  if (!direct) save(frame, coinFile(angle));
  const left = index % 3 * tile;
  const top = Math.floor(index / 3) * (tile + 25);
  for (let y = 0; y < tile; y++) {
    for (let x = 0; x < tile; x++) {
      const from = (Math.floor(y * frame.height / tile) * frame.width + Math.floor(x * frame.width / tile)) * 4;
      if (frame.data[from + 3]) frame.data.copy(summary.data, ((top + y) * summary.width + left + x) * 4, from, from + 4);
    }
  }
  const label = String(angle);
  const labelX = left + Math.floor((tile - (label.length * 8 + 4)) / 2);
  for (const [i, digit] of [...label].entries()) {
    digits[digit].split("/").forEach((row, y) => [...row].forEach((bit, x) => {
      if (bit === "1") rect(summary, labelX + i * 8 + x * 2, top + tile + y * 2, 2, 2, gold);
    }));
  }
  rect(summary, labelX + label.length * 8, top + tile, 4, 4, gold);
}
save(summary, "coin-frames.png");
const standIns = make(6 * 32, 7 * 32);
for (let i = 0; i < emblems.length; i++) {
  for (let frame = 0; frame < 6; frame++) {
    const x = frame * 32 + 16, y = i * 32 + 16;
    const width = frame % 3 === 0 ? 13 : 8;
    oval(standIns, x, y, width, 13, ink);
    oval(standIns, x, y, width - 1, 12, darkGold);
    oval(standIns, x, y - 1, width - 2, 10, gold);
    shape(standIns, x - 2, y - 3, emblems[i], "#5d4932");
  }
}
save(standIns, "badge-placeholders.png");
