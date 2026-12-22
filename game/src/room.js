// Drawing the one room of The Tide-Locked Study, plus its clickable hotspots.
import { ITEMS, has, locksSolved } from './state.js';

export const W = 1280;
export const H = 720;

export const HOTSPOTS = [
  { id: 'books', x: 44, y: 118, w: 252, h: 318, label: 'Bookshelf' },
  { id: 'desk', x: 336, y: 372, w: 292, h: 188, label: 'Desk drawer — dial lock' },
  { id: 'painting', x: 664, y: 86, w: 244, h: 216, label: 'Lighthouse painting' },
  { id: 'clock', x: 938, y: 76, w: 92, h: 112, label: 'Stopped clock' },
  { id: 'safe', x: 684, y: 384, w: 188, h: 168, label: 'Safe — keypad lock' },
  { id: 'fusebox', x: 902, y: 326, w: 96, h: 132, label: 'Fuse box' },
  { id: 'rug', x: 372, y: 562, w: 452, h: 38, label: 'Curling rug' },
  { id: 'door', x: 1046, y: 104, w: 192, h: 456, label: 'Study door — final lock' },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, s, x, y, size, color, align = 'center', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawWalls(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#233044');
  wall.addColorStop(0.62, '#1a2436');
  wall.addColorStop(1, '#141b29');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 600);
  // Wallpaper stripes and wainscot panels.
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let x = 0; x < W; x += 64) ctx.fillRect(x, 0, 30, 452);
  ctx.fillStyle = '#101623';
  ctx.fillRect(0, 452, W, 8);
  ctx.strokeStyle = 'rgba(190,160,90,0.18)';
  ctx.lineWidth = 2;
  for (let x = 24; x < W - 120; x += 168) ctx.strokeRect(x, 472, 132, 104);
  // Floorboards in perspective.
  const floor = ctx.createLinearGradient(0, 600, 0, 720);
  floor.addColorStop(0, '#3a2a1c');
  floor.addColorStop(1, '#241a10');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 600, W, 120);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + (i - 5) * 92, 600);
    ctx.lineTo(640 + (i - 5) * 190, 720);
    ctx.stroke();
  }
  // Moonlight wash from the left.
  const moon = ctx.createRadialGradient(120, 40, 30, 120, 40, 720);
  moon.addColorStop(0, 'rgba(170,200,255,0.16)');
  moon.addColorStop(1, 'rgba(170,200,255,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(0, 0, W, 620);
  // Drifting dust in the light.
  ctx.fillStyle = 'rgba(220,230,255,0.35)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + Math.sin(t / 2400 + i) * 14) % W;
    const y = 60 + ((i * 97 + t / 90) % 480);
    ctx.fillRect(x, y, 2, 2);
  }
}

function drawBookshelf(ctx, state) {
  ctx.fillStyle = '#2c1e12';
  rr(ctx, 44, 118, 252, 318, 6); ctx.fill();
  ctx.fillStyle = '#1d130b';
  rr(ctx, 58, 132, 224, 290, 4); ctx.fill();
  const palette = ['#7a3b2e', '#2e5a6b', '#6b5a2e', '#3f6b3a', '#5a2e5e', '#8a6a3a', '#33415e'];
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let shelf = 0; shelf < 3; shelf++) {
    const baseY = 226 + shelf * 96;
    let x = 66;
    let idx = 0;
    while (x < 262) {
      const bw = 15 + rand() * 13;
      const bh = 62 + rand() * 22;
      const gold = shelf === 0 && (idx === 2 || idx === 5 || idx === 8);
      ctx.fillStyle = gold ? '#c9a227' : palette[Math.floor(rand() * palette.length)];
      ctx.fillRect(x, baseY - bh, bw - 2, bh);
      ctx.fillStyle = 'rgba(255,240,200,0.5)';
      ctx.fillRect(x + 2, baseY - bh + 8, bw - 6, 2);
      if (gold) {
        const numeral = idx === 2 ? 'III' : idx === 5 ? 'I' : 'IV';
        text(ctx, numeral, x + bw / 2 - 1, baseY - bh / 2, 13, '#2a1f05', 'center', '800');
      }
      x += bw;
      idx++;
    }
    ctx.fillStyle = '#3a2817';
    ctx.fillRect(58, baseY, 224, 10);
  }
  if (state.flags.sawBooks) text(ctx, 'gold spines: III · I · IV', 170, 452, 17, '#e8cf8a');
}

function drawDesk(ctx, state) {
  // Lamp glow.
  const glow = ctx.createRadialGradient(560, 330, 8, 560, 330, 210);
  glow.addColorStop(0, 'rgba(255,196,96,0.34)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(336, 140, 330, 330);
  ctx.fillStyle = '#3a2817';
  rr(ctx, 336, 420, 292, 22, 4); ctx.fill();
  ctx.fillRect(350, 442, 18, 118);
  ctx.fillRect(596, 442, 18, 118);
  // Papers and an inkwell on top.
  ctx.save();
  ctx.translate(430, 408); ctx.rotate(-0.06);
  ctx.fillStyle = '#e6dcc2'; ctx.fillRect(-52, -14, 104, 26);
  ctx.fillStyle = '#8a7a55';
  for (let i = 0; i < 3; i++) ctx.fillRect(-42, -7 + i * 7, 72 - i * 14, 2);
  ctx.restore();
  ctx.fillStyle = '#151a26';
  rr(ctx, 506, 398, 26, 22, 4); ctx.fill();
  // Lamp.
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(560, 420); ctx.lineTo(560, 348); ctx.stroke();
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath(); ctx.moveTo(528, 350); ctx.lineTo(592, 350); ctx.lineTo(578, 316); ctx.lineTo(542, 316); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe2a8';
  ctx.beginPath(); ctx.arc(560, 352, 9, 0, Math.PI * 2); ctx.fill();
  // Drawer with its three-wheel dial.
  const open = state.flags.drawerOpen;
  ctx.fillStyle = open ? '#241708' : '#2e2011';
  rr(ctx, 392, 452, 196, 76, 6); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
  rr(ctx, 392, 452, 196, 76, 6); ctx.stroke();
  if (open) {
    ctx.fillStyle = '#120c05';
    rr(ctx, 402, 460, 176, 60, 4); ctx.fill();
    if (!state.flags.tookFlashlight) {
      ctx.fillStyle = '#8a5cff';
      rr(ctx, 452, 480, 66, 16, 8); ctx.fill();
      ctx.fillStyle = '#d9c8ff';
      ctx.beginPath(); ctx.arc(522, 488, 11, 0, Math.PI * 2); ctx.fill();
      text(ctx, 'UV torch — click to take', 490, 544, 15, '#cbb8ff');
    } else {
      text(ctx, 'drawer open', 490, 490, 16, '#9a8a68');
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const cx = 448 + i * 42;
      ctx.fillStyle = '#151a26';
      rr(ctx, cx - 16, 468, 32, 44, 6); ctx.fill();
      ctx.strokeStyle = '#8a6a3a'; ctx.stroke();
      text(ctx, String(state.dial[i]), cx, 491, 26, '#f2d98c', 'center', '800');
    }
    text(ctx, 'dial lock', 490, 544, 15, '#9a8a68');
  }
}

function drawPainting(ctx, state) {
  ctx.fillStyle = '#6b4d1e';
  rr(ctx, 664, 86, 244, 216, 4); ctx.fill();
  ctx.fillStyle = '#0e2233';
  ctx.fillRect(678, 100, 216, 188);
  // Sea, moon and lighthouse.
  const sea = ctx.createLinearGradient(0, 200, 0, 288);
  sea.addColorStop(0, '#1c4a63'); sea.addColorStop(1, '#0a2436');
  ctx.fillStyle = sea; ctx.fillRect(678, 206, 216, 82);
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath(); ctx.arc(846, 132, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0e2233';
  ctx.beginPath(); ctx.arc(838, 126, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(244,234,208,0.5)';
  for (let i = 0; i < 7; i++) ctx.fillRect(700 + (i * 37) % 170, 222 + i * 9, 26, 2);
  ctx.fillStyle = '#20242e';
  ctx.beginPath(); ctx.moveTo(700, 288); ctx.lineTo(736, 196); ctx.lineTo(772, 288); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d8d2c4'; ctx.fillRect(728, 150, 16, 52);
  ctx.fillStyle = '#a63d2e'; ctx.fillRect(728, 162, 16, 10); ctx.fillRect(728, 182, 16, 10);
  ctx.fillStyle = '#ffd873';
  ctx.beginPath(); ctx.arc(736, 144, 8, 0, Math.PI * 2); ctx.fill();
  const beam = ctx.createLinearGradient(736, 144, 890, 190);
  beam.addColorStop(0, 'rgba(255,216,115,0.4)'); beam.addColorStop(1, 'rgba(255,216,115,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(736, 140); ctx.lineTo(892, 176); ctx.lineTo(892, 214); ctx.closePath(); ctx.fill();
  if (state.flags.paintingLit) {
    ctx.fillStyle = 'rgba(120,70,255,0.20)';
    ctx.fillRect(678, 100, 216, 188);
    ctx.save();
    ctx.shadowColor = '#b18cff'; ctx.shadowBlur = 16;
    text(ctx, '7 2 9 1', 812, 262, 40, '#e2d4ff', 'center', '800');
    ctx.restore();
    text(ctx, 'hidden ink, lit by UV', 786, 320, 15, '#cbb8ff');
  }
}

function drawClock(ctx) {
  ctx.fillStyle = '#2c1e12';
  rr(ctx, 938, 76, 92, 112, 10); ctx.fill();
  ctx.fillStyle = '#e6dcc2';
  ctx.beginPath(); ctx.arc(984, 122, 36, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2a1f05'; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(984 + Math.sin(a) * 29, 122 - Math.cos(a) * 29);
    ctx.lineTo(984 + Math.sin(a) * 34, 122 - Math.cos(a) * 34);
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(984, 122); ctx.lineTo(984 + 16, 122 - 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(984, 122); ctx.lineTo(984 - 4, 122 - 27); ctx.stroke();
  text(ctx, 'stopped at 7:20', 984, 202, 14, '#9a8a68');
}

function drawSafe(ctx, state) {
  const open = state.flags.safeOpen;
  ctx.fillStyle = '#232a36';
  rr(ctx, 684, 384, 188, 168, 10); ctx.fill();
  ctx.strokeStyle = '#4a5668'; ctx.lineWidth = 3;
  rr(ctx, 684, 384, 188, 168, 10); ctx.stroke();
  if (open) {
    ctx.fillStyle = '#0c0f16';
    rr(ctx, 700, 400, 156, 136, 8); ctx.fill();
    if (!state.flags.tookKeyFuse) {
      drawItemIcon(ctx, 'ironKey', 742, 452, 1.5);
      drawItemIcon(ctx, 'fuse', 812, 452, 1.5);
      text(ctx, 'iron key + fuse — click to take', 778, 570, 15, '#e8cf8a');
    } else {
      text(ctx, 'safe open', 778, 468, 16, '#8a97a8');
    }
  } else {
    ctx.fillStyle = '#151a26';
    rr(ctx, 706, 402, 84, 40, 6); ctx.fill();
    const shown = state.keypadEntry.padEnd(4, '·').split('').join(' ');
    text(ctx, shown, 748, 423, 24, '#7fe0b2', 'center', '800');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      ctx.fillStyle = '#313b4c';
      rr(ctx, 710 + c * 27, 452 + r * 27, 22, 22, 4); ctx.fill();
      text(ctx, String(r * 3 + c + 1), 721 + c * 27, 464 + r * 27, 13, '#cfd8e6');
    }
    // Big dial wheel beside the keypad.
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(832, 468, 27, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(832, 468);
      ctx.lineTo(832 + Math.cos(a) * 27, 468 + Math.sin(a) * 27);
      ctx.stroke();
    }
    text(ctx, 'keypad lock', 778, 570, 15, '#8a97a8');
  }
}

function drawFuseBox(ctx, state) {
  const f = state.flags;
  ctx.fillStyle = '#3a3325';
  rr(ctx, 902, 326, 96, 132, 8); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
  rr(ctx, 902, 326, 96, 132, 8); ctx.stroke();
  if (!f.fuseBoxOpen) {
    ctx.fillStyle = '#c9a227';
    for (const [x, y] of [[914, 338], [986, 338], [914, 446], [986, 446]]) {
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, 'FUSE', 950, 380, 20, '#e8cf8a', 'center', '800');
    text(ctx, 'screwed shut', 950, 474, 14, '#9a8a68');
  } else {
    ctx.fillStyle = '#14100a';
    rr(ctx, 912, 336, 76, 112, 6); ctx.fill();
    ctx.strokeStyle = '#5a4a2e';
    ctx.beginPath(); ctx.moveTo(950, 348); ctx.lineTo(950, 378); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(950, 412); ctx.lineTo(950, 440); ctx.stroke();
    if (f.fuseIn) {
      drawItemIcon(ctx, 'fuse', 950, 395, 1.3);
      ctx.fillStyle = '#7fe0b2';
      ctx.beginPath(); ctx.arc(950, 352, 5, 0, Math.PI * 2); ctx.fill();
      text(ctx, 'power on', 950, 474, 14, '#7fe0b2');
    } else {
      text(ctx, 'empty socket', 950, 474, 14, '#e8a33d');
    }
  }
}

function drawRug(ctx, state) {
  ctx.fillStyle = '#5e2e35';
  ctx.beginPath();
  ctx.moveTo(392, 562); ctx.lineTo(804, 562); ctx.lineTo(836, 600); ctx.lineTo(360, 600);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(412, 568); ctx.lineTo(788, 568); ctx.lineTo(812, 594); ctx.lineTo(388, 594);
  ctx.closePath(); ctx.stroke();
  if (state.flags.rugLifted && !state.flags.tookScrewdriver) {
    ctx.fillStyle = '#7a3b2e';
    ctx.beginPath(); ctx.moveTo(360, 600); ctx.lineTo(470, 562); ctx.lineTo(500, 600); ctx.closePath(); ctx.fill();
    drawItemIcon(ctx, 'screwdriver', 560, 584, 1.2);
    text(ctx, 'screwdriver — click to take', 640, 548, 15, '#e8cf8a');
  }
}

function drawDoor(ctx, state, t) {
  const f = state.flags;
  ctx.fillStyle = '#241708';
  rr(ctx, 1046, 104, 192, 456, 8); ctx.fill();
  if (f.escaped) {
    const light = ctx.createLinearGradient(1058, 0, 1226, 0);
    light.addColorStop(0, '#ffe9b8'); light.addColorStop(1, '#ffb85e');
    ctx.fillStyle = light;
    ctx.fillRect(1058, 116, 168, 444);
    text(ctx, 'DAWN', 1142, 300, 30, '#7a4a12', 'center', '800');
  } else {
    const wood = ctx.createLinearGradient(1058, 0, 1226, 0);
    wood.addColorStop(0, '#4a3220'); wood.addColorStop(0.5, '#5c4028'); wood.addColorStop(1, '#3d2a19');
    ctx.fillStyle = wood;
    ctx.fillRect(1058, 116, 168, 444);
    ctx.strokeStyle = 'rgba(20,12,5,0.6)'; ctx.lineWidth = 3;
    ctx.strokeRect(1076, 140, 132, 150);
    ctx.strokeRect(1076, 316, 132, 150);
    // Electronic lock plate: red until powered, green when live.
    ctx.fillStyle = '#151a26';
    rr(ctx, 1096, 478, 92, 58, 8); ctx.fill();
    const live = f.powered;
    ctx.fillStyle = live ? '#7fe0b2' : (Math.sin(t / 420) > 0 ? '#e05a4e' : '#8a332a');
    ctx.beginPath(); ctx.arc(1116, 498, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, live ? 'POWERED' : 'NO POWER', 1156, 498, 13, live ? '#7fe0b2' : '#e08a7e', 'center', '800');
    // Keyhole and handle.
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(1142, 522, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(1139, 522, 6, 12);
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(1196, 340, 17, 0, Math.PI * 2); ctx.stroke();
  }
  text(ctx, 'final lock', 1142, 578, 15, '#9a8a68');
}

export function drawItemIcon(ctx, item, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (item === 'screwdriver') {
    ctx.strokeStyle = '#cfd8e6'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.fillStyle = '#a63d2e';
    rr(ctx, -30, -7, 26, 14, 6); ctx.fill();
  } else if (item === 'flashlight') {
    ctx.fillStyle = '#8a5cff';
    rr(ctx, -24, -8, 36, 16, 7); ctx.fill();
    ctx.fillStyle = '#d9c8ff';
    ctx.beginPath(); ctx.arc(16, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(177,140,255,0.35)';
    ctx.beginPath(); ctx.moveTo(22, -6); ctx.lineTo(40, -14); ctx.lineTo(40, 14); ctx.lineTo(22, 6); ctx.closePath(); ctx.fill();
  } else if (item === 'ironKey') {
    ctx.strokeStyle = '#e8cf8a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-16, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(28, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(20, 11); ctx.moveTo(28, 0); ctx.lineTo(28, 14); ctx.stroke();
  } else if (item === 'fuse') {
    ctx.fillStyle = '#e6dcc2';
    rr(ctx, -10, -20, 20, 40, 5); ctx.fill();
    ctx.fillStyle = '#8a97a8';
    ctx.fillRect(-10, -26, 20, 8); ctx.fillRect(-10, 18, 20, 8);
    ctx.strokeStyle = '#a63d2e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke();
  }
  ctx.restore();
}

function drawHud(ctx, state) {
  // Title and lock progress.
  ctx.fillStyle = 'rgba(10,14,22,0.72)';
  rr(ctx, 36, 18, 470, 76, 12); ctx.fill();
  text(ctx, 'THE TIDE-LOCKED STUDY', 58, 44, 25, '#f2d98c', 'left', '800');
  const solved = locksSolved(state);
  for (let i = 0; i < 3; i++) {
    const x = 66 + i * 52;
    ctx.strokeStyle = i < solved ? '#7fe0b2' : '#8a97a8';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, 70, 9, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = i < solved ? '#7fe0b2' : '#4a5668';
    rr(ctx, x - 12, 70, 24, 16, 3); ctx.fill();
  }
  text(ctx, `${solved} / 3 locks open`, 232, 78, 17, '#cfd8e6', 'left');
  // Timer and hint button.
  const secs = Math.floor(state.elapsed / 1000);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  ctx.fillStyle = 'rgba(10,14,22,0.72)';
  rr(ctx, 1052, 22, 192, 52, 12); ctx.fill();
  text(ctx, clock, 1096, 48, 24, '#cfd8e6', 'center', '800');
  ctx.fillStyle = '#2e4a63';
  rr(ctx, 1148, 30, 84, 36, 9); ctx.fill();
  text(ctx, 'Hint (H)', 1190, 48, 16, '#eaf2ff', 'center', '800');
}

export function inventorySlots(state) {
  return state.inventory.map((item, i) => ({ item, x: 560 + i * 104, y: 640, w: 92, h: 64 }));
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(8,11,18,0.92)';
  ctx.fillRect(0, 604, W, 116);
  ctx.strokeStyle = 'rgba(201,162,39,0.4)';
  ctx.beginPath(); ctx.moveTo(0, 604); ctx.lineTo(W, 604); ctx.stroke();
  // Message, wrapped to two lines.
  ctx.fillStyle = '#e8e2d2';
  ctx.font = "600 19px Georgia, 'Times New Roman', serif";
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = state.message.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(trial).width > 500 && lines.length < 3) lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  lines.forEach((line, i) => ctx.fillText(line, 36, 634 + i * 26));
  // Inventory.
  text(ctx, 'INVENTORY', 560, 622, 14, '#9a8a68', 'left', '800');
  if (state.inventory.length === 0) text(ctx, 'empty — click objects to search', 560, 668, 16, '#6a7688', 'left');
  for (const slot of inventorySlots(state)) {
    ctx.fillStyle = state.selected === slot.item ? '#2e4a63' : '#171e2c';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
    ctx.strokeStyle = state.selected === slot.item ? '#7fe0b2' : '#3a465c';
    ctx.lineWidth = 2;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.stroke();
    drawItemIcon(ctx, slot.item, slot.x + slot.w / 2, slot.y + 24, 0.85);
    text(ctx, ITEMS[slot.item].name, slot.x + slot.w / 2, slot.y + 52, 13, '#e8e2d2');
  }
  text(ctx, 'click objects · H hint · R restart', 1244, 622, 14, '#6a7688', 'right');
}

export function drawRoom(ctx, state, hover, t) {
  drawWalls(ctx, t);
  drawBookshelf(ctx, state);
  drawPainting(ctx, state);
  drawClock(ctx);
  drawDesk(ctx, state);
  drawSafe(ctx, state);
  drawFuseBox(ctx, state);
  drawRug(ctx, state);
  drawDoor(ctx, state, t);
  if (hover && !state.overlay && !state.flags.escaped) {
    ctx.strokeStyle = 'rgba(242,217,140,0.85)';
    ctx.lineWidth = 3;
    rr(ctx, hover.x - 4, hover.y - 4, hover.w + 8, hover.h + 8, 12);
    ctx.stroke();
    ctx.fillStyle = 'rgba(10,14,22,0.88)';
    const label = hover.label;
    ctx.font = "700 17px Georgia, serif";
    const w = ctx.measureText(label).width + 28;
    const lx = Math.min(Math.max(hover.x + hover.w / 2 - w / 2, 8), W - w - 8);
    const ly = Math.max(hover.y - 46, 92);
    rr(ctx, lx, ly, w, 34, 9); ctx.fill();
    text(ctx, label, lx + w / 2, ly + 17, 17, '#f2d98c');
  }
  drawHud(ctx, state);
  drawBottomBar(ctx, state);
}
