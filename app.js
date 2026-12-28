// Developed by Anuz Yadav, https://www.instagram.com/anuzz_yadu
import { BOWLS, PARTIALS, pattern } from "./bowl.js";

const MAP = 256;
const GRAINS = 30000;
const $ = (id) => document.getElementById(id);
const canvas = $("plate");
const ctx = canvas.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* Sound */

let audio;
let room;

function openAudio() {
  if (audio) return audio.resume();
  audio = new AudioContext();
  const press = audio.createDynamicsCompressor();
  press.connect(audio.destination);
  room = audio.createGain();
  room.gain.value = 0.5;
  room.connect(press);
  // An empty stone room: noise that fades over four seconds.
  const tail = audio.createBuffer(2, audio.sampleRate * 4, audio.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = tail.getChannelData(side);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  }
  const echo = audio.createConvolver();
  echo.buffer = tail;
  const wet = audio.createGain();
  wet.gain.value = 0.35;
  room.connect(echo).connect(wet).connect(press);
}

function strikeSound(bowl, force) {
  const now = audio.currentTime;
  for (const { ratio, gain, fade } of PARTIALS) {
    // A handmade bowl is never quite round, so each tone is a pair that beats.
    for (const side of [-1, 1]) {
      const tone = audio.createOscillator();
      const level = audio.createGain();
      tone.frequency.value = bowl.pitch * ratio + side * 0.45 * Math.sqrt(ratio);
      level.gain.setValueAtTime(0, now);
      level.gain.linearRampToValueAtTime((gain * force) / 2, now + 0.006);
      level.gain.exponentialRampToValueAtTime(0.0001, now + fade);
      tone.connect(level).connect(room);
      tone.start(now);
      tone.stop(now + fade);
    }
  }
}

let singing = null;

function sing(bowl) {
  const level = audio.createGain();
  level.gain.value = 0;
  level.connect(room);
  const tones = PARTIALS.slice(0, 2).flatMap(({ ratio, gain }) =>
    [-0.4, 0.4].map((off) => {
      const tone = audio.createOscillator();
      const part = audio.createGain();
      tone.frequency.value = bowl.pitch * ratio + off;
      part.gain.value = gain / 2;
      tone.connect(part).connect(level);
      tone.start();
      return tone;
    }));
  return { level, tones, power: 0 };
}

function stopSinging() {
  if (!singing) return;
  const { level, tones } = singing;
  level.gain.setTargetAtTime(0, audio.currentTime, 1.4);
  for (const tone of tones) tone.stop(audio.currentTime + 7);
  singing = null;
}

/* Sand */

const shapes = [];
function shapeOf(index) {
  if (!shapes[index]) {
    const { shape, blend } = BOWLS[index];
    const main = pattern(...shape, MAP);
    const extra = pattern(...blend, MAP);
    shapes[index] = main.map((value, i) => value * 0.78 + extra[i] * 0.34);
  }
  return shapes[index];
}

const px = new Float32Array(GRAINS);
const py = new Float32Array(GRAINS);
const shade = new Uint8Array(GRAINS);
for (let i = 0; i < GRAINS; i++) scatter(i);

function scatter(i) {
  const r = Math.sqrt(Math.random()) * 0.985;
  const a = Math.random() * Math.PI * 2;
  px[i] = Math.cos(a) * r;
  py[i] = Math.sin(a) * r;
  shade[i] = 90 + Math.random() * 130;
}

let current = 3;
let shake = 0;

/** Grains jump where the metal moves and rest where it is still. */
function moveSand(power) {
  const map = shapeOf(current);
  const half = (MAP - 1) / 2;
  for (let i = 0; i < GRAINS; i++) {
    const c = Math.round((px[i] + 1) * half);
    const r = Math.round((py[i] + 1) * half);
    const at = r * MAP + c;
    const here = Math.abs(map[at]);
    const push = (here + 0.09) * power;
    if (push < 0.0004) continue;
    const slopeX = Math.abs(map[at + 1] ?? 0) - Math.abs(map[at - 1] ?? 0);
    const slopeY = Math.abs(map[at + MAP] ?? 0) - Math.abs(map[at - MAP] ?? 0);
    px[i] += (Math.random() - 0.5) * push * 0.085 - slopeX * here * power * 0.16;
    py[i] += (Math.random() - 0.5) * push * 0.085 - slopeY * here * power * 0.16;
    if (px[i] ** 2 + py[i] ** 2 > 0.972) scatter(i);
  }
}

/* Drawing */

let size = 0;
let sand;
let bronze;

function fit() {
  const box = canvas.parentElement.getBoundingClientRect();
  const side = Math.max(200, Math.min(box.width - 24, box.height - 12, 900));
  const scale = Math.min(devicePixelRatio, 2);
  canvas.style.width = canvas.style.height = `${side}px`;
  size = canvas.width = canvas.height = Math.round(side * scale);
  sand = ctx.createImageData(size, size);
  bronze = drawBronze();
}

function drawBronze() {
  const plate = document.createElement("canvas");
  plate.width = plate.height = size;
  const p = plate.getContext("2d");
  const c = size / 2;
  const ring = (r, fill) => {
    p.beginPath();
    p.arc(c, c, r * c, 0, Math.PI * 2);
    p.fillStyle = fill;
    p.fill();
  };
  const metal = p.createConicGradient(0.6, c, c);
  ["#7a4a18", "#e9b765", "#8b5a22", "#f6d08c", "#7a4a18", "#c98c3b", "#6b3f13", "#e9b765", "#7a4a18"]
    .forEach((colour, i, all) => metal.addColorStop(i / (all.length - 1), colour));
  ring(0.995, metal);
  ring(0.955, "#4a2a0f");
  const deep = p.createRadialGradient(c * 0.8, c * 0.75, 0, c, c, c * 0.95);
  deep.addColorStop(0, "#4b2b52");
  deep.addColorStop(0.55, "#321c42");
  deep.addColorStop(1, "#1a0d27");
  ring(0.94, deep);
  // Hammer marks.
  p.strokeStyle = "rgba(255,214,140,.05)";
  p.lineWidth = Math.max(1, size / 700);
  for (let r = 0.12; r < 0.92; r += 0.055) {
    p.beginPath();
    p.arc(c, c, r * c, 0, Math.PI * 2);
    p.stroke();
  }
  return plate;
}

const layer = document.createElement("canvas");
function draw() {
  const data = sand.data;
  data.fill(0);
  const c = size / 2;
  const reach = c * 0.93;
  const grain = size > 900 ? 2 : 1;
  for (let i = 0; i < GRAINS; i++) {
    const x = (c + px[i] * reach) | 0;
    const y = (c + py[i] * reach) | 0;
    for (let dy = 0; dy < grain; dy++) {
      for (let dx = 0; dx < grain; dx++) {
        const at = ((y + dy) * size + x + dx) * 4;
        data[at] = 255;
        data[at + 1] = 214 + (shade[i] >> 4);
        data[at + 2] = 140 + (shade[i] >> 2);
        data[at + 3] = Math.min(255, data[at + 3] + shade[i]);
      }
    }
  }
  if (layer.width !== size) layer.width = layer.height = size;
  layer.getContext("2d").putImageData(sand, 0, 0);
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(bronze, 0, 0);
  if (shake > 0.02) {
    ctx.strokeStyle = `rgba(255,231,179,${Math.min(0.7, shake * 0.6)})`;
    ctx.lineWidth = size * 0.006;
    ctx.beginPath();
    ctx.arc(c, c, c * (0.972 + Math.sin(performance.now() / 28) * 0.004 * shake), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.drawImage(layer, 0, 0);
}

function frame() {
  if (singing) {
    singing.power *= 0.965;
    singing.level.gain.setTargetAtTime(singing.power * 0.8, audio.currentTime, 0.12);
    shake = Math.max(shake, singing.power * 0.8);
  }
  if (shake > 0.002) {
    moveSand(shake);
    shake *= 0.988;
    draw();
  }
  requestAnimationFrame(frame);
}

/* Playing */

const nav = $("bowls");
BOWLS.forEach((bowl, i) => {
  const w = 74 - i * 5.5;
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", `Bowl ${i + 1}, note ${bowl.note}`);
  button.innerHTML = `<svg width="${w}" height="${w * 0.6}" viewBox="0 0 74 44" aria-hidden="true">
    <path d="M2 10C3 32 20 44 37 44S71 32 72 10z"/><ellipse cx="37" cy="10" rx="35" ry="8"/></svg><span>${i + 1}</span>`;
  button.addEventListener("click", () => strike(i));
  nav.append(button);
});

function choose(index) {
  current = index;
  [...nav.children].forEach((b, i) => b.classList.toggle("on", i === index));
}

function strike(index, force = 1, silent = false) {
  choose(index);
  shake = Math.min(1.3, shake * 0.4 + force);
  if (!silent) {
    openAudio();
    strikeSound(BOWLS[index], force * 0.8);
  }
  if (calm.matches) {
    // No moving picture: work the pattern out at once and show the result.
    for (let i = 0; i < 260; i++) moveSand(0.9 * 0.985 ** i);
    shake = 0;
    draw();
  }
}

let last = null;
const angle = (event) => {
  const box = canvas.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  return { a: Math.atan2(y, x), r: Math.hypot(x, y) * 2 };
};
canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture(event.pointerId);
  last = { ...angle(event), time: event.timeStamp };
  strike(current, 0.7);
});
canvas.addEventListener("pointermove", (event) => {
  if (!last) return;
  const next = angle(event);
  let turn = next.a - last.a;
  if (turn > Math.PI) turn -= 2 * Math.PI;
  if (turn < -Math.PI) turn += 2 * Math.PI;
  if (next.r > 0.45) {
    singing ??= sing(BOWLS[current]);
    singing.power = Math.min(1, singing.power + Math.abs(turn) * 0.16);
  }
  last = { ...next, time: event.timeStamp };
});
for (const end of ["pointerup", "pointercancel"]) {
  canvas.addEventListener(end, () => {
    last = null;
    stopSinging();
  });
}
addEventListener("keydown", (event) => {
  const index = Number(event.key) - 1;
  if (BOWLS[index] && !event.repeat && !event.ctrlKey && !event.metaKey) strike(index);
});

let timer;
$("auto").addEventListener("click", () => {
  const on = $("auto").getAttribute("aria-pressed") !== "true";
  $("auto").setAttribute("aria-pressed", on);
  $("auto").textContent = on ? "Stop" : "Play for me";
  clearTimeout(timer);
  const next = () => {
    let pick = Math.floor(Math.random() * BOWLS.length);
    if (pick === current) pick = (pick + 2) % BOWLS.length;
    strike(pick, 0.75 + Math.random() * 0.3);
    timer = setTimeout(next, 4200 + Math.random() * 1800);
  };
  if (on) next();
});

addEventListener("resize", () => {
  fit();
  draw();
});
fit();
draw();
strike(4, 1.1, true);
frame();
