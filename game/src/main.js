// The Tide-Locked Study — entry point: canvas, input, shot states, win screen.
import { freshState, give } from './state.js';
import { W, H, HOTSPOTS, drawRoom, inventorySlots } from './room.js';
import { clickHotspot, clickInventory, clickOverlay, drawOverlay, keyOverlay, useHint } from './puzzles.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let state = freshState();
let hover = null;
let scale = 1;
let offsetX = 0;
let offsetY = 0;

function resize() {
  canvas.width = window.innerWidth * devicePixelRatio;
  canvas.height = window.innerHeight * devicePixelRatio;
  scale = Math.min(canvas.width / W, canvas.height / H);
  offsetX = (canvas.width - W * scale) / 2;
  offsetY = (canvas.height - H * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * devicePixelRatio;
  const py = (event.clientY - rect.top) * devicePixelRatio;
  return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
}

const inside = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function announce() {
  status.textContent = state.message;
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGame(event);
  hover = HOTSPOTS.find((h) => inside(x, y, h)) || null;
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGame(event);
  if (state.flags.escaped) {
    if (inside(x, y, { x: 520, y: 470, w: 240, h: 56 })) restart();
    return;
  }
  if (clickOverlay(state, x, y)) { announce(); return; }
  if (inside(x, y, { x: 1148, y: 30, w: 84, h: 36 })) { useHint(state); announce(); return; }
  for (const slot of inventorySlots(state)) {
    if (inside(x, y, slot)) { clickInventory(state, slot.item); announce(); return; }
  }
  const spot = HOTSPOTS.find((h) => inside(x, y, h));
  if (spot) clickHotspot(state, spot.id);
  announce();
});

function restart() {
  state = freshState();
  announce();
}

window.addEventListener('keydown', (event) => {
  if (keyOverlay(state, event.key)) { announce(); return; }
  const k = event.key.toLowerCase();
  if (k === 'h') useHint(state);
  else if (k === 'r') restart();
  announce();
});

// Screenshot states: ?shot=start|play|end pose the room mid-story.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'play') {
  state.flags.sawBooks = true;
  state.flags.drawerOpen = true;
  state.flags.tookFlashlight = true;
  state.flags.rugLifted = true;
  state.flags.tookScrewdriver = true;
  state.flags.paintingLit = true;
  state.dial = [3, 1, 4];
  state.keypadEntry = '729';
  give(state, 'screwdriver');
  give(state, 'flashlight');
  state.elapsed = 154000;
  state.message = 'UV light showed 7 2 9 1 on the painting. One digit left on the safe keypad.';
} else if (shot === 'end') {
  state.flags.sawBooks = true;
  state.flags.drawerOpen = true;
  state.flags.tookFlashlight = true;
  state.flags.rugLifted = true;
  state.flags.tookScrewdriver = true;
  state.flags.paintingLit = true;
  state.flags.safeOpen = true;
  state.flags.tookKeyFuse = true;
  state.flags.fuseBoxOpen = true;
  state.flags.fuseIn = true;
  state.flags.powered = true;
  state.flags.escaped = true;
  give(state, 'screwdriver');
  give(state, 'flashlight');
  give(state, 'ironKey');
  give(state, 'fuse');
  state.elapsed = 342000;
  state.hintsUsed = 1;
  state.clicks = 23;
  state.message = 'The key turns, the bolt sighs back, and dawn pours in. You are out!';
}
announce();

function drawWin(ctx2) {
  ctx2.fillStyle = 'rgba(8,10,16,0.55)';
  ctx2.fillRect(0, 0, W, H);
  ctx2.fillStyle = '#16202f';
  ctx2.beginPath();
  ctx2.roundRect(340, 190, 600, 360, 20);
  ctx2.fill();
  ctx2.strokeStyle = '#c9a227';
  ctx2.lineWidth = 3;
  ctx2.stroke();
  ctx2.textAlign = 'center';
  ctx2.textBaseline = 'middle';
  ctx2.fillStyle = '#f2d98c';
  ctx2.font = "800 52px Georgia, serif";
  ctx2.fillText('YOU ESCAPED', 640, 262);
  const secs = Math.floor(state.elapsed / 1000);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  ctx2.fillStyle = '#e8e2d2';
  ctx2.font = "600 24px Georgia, serif";
  ctx2.fillText(`Three locks, one room, out in ${clock}.`, 640, 326);
  ctx2.fillStyle = '#9aa8bc';
  ctx2.font = "600 20px Georgia, serif";
  ctx2.fillText(`${state.clicks} clicks · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} used`, 640, 366);
  ctx2.fillStyle = '#cbb8ff';
  ctx2.fillText('The tide can keep the study.', 640, 406);
  ctx2.fillStyle = '#2e6b4a';
  ctx2.beginPath();
  ctx2.roundRect(520, 470, 240, 56, 12);
  ctx2.fill();
  ctx2.fillStyle = '#eafff2';
  ctx2.font = "800 21px Georgia, serif";
  ctx2.fillText('PLAY AGAIN (R)', 640, 499);
}

function frame(t) {
  if (!state.flags.escaped && !shot) state.elapsed = performance.now() - state.startedAt;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawRoom(ctx, state, hover, t);
  drawOverlay(ctx, state);
  if (state.flags.escaped) drawWin(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
