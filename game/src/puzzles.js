// Puzzle logic and lock overlays: the dial drawer, the keypad safe, the door.
import { DRAWER_CODE, SAFE_CODE, ITEMS, give, has, nextHint } from './state.js';
import { sfx } from './audio.js';

function say(state, message) {
  state.message = message;
}

export function useHint(state) {
  state.hintsUsed++;
  say(state, `Hint: ${nextHint(state)}`);
  sfx.click();
}

// Clicking a room hotspot. Returns true when something changed.
export function clickHotspot(state, id) {
  const f = state.flags;
  state.clicks++;
  switch (id) {
    case 'books':
      f.sawBooks = true;
      say(state, 'Three gold spines stand out among the novels: III, then I, then IV. A code hiding in plain sight.');
      sfx.click();
      return true;
    case 'clock':
      say(state, 'The clock stopped at 7:20, the hour the tide took the harbour road. It is only a clock now.');
      sfx.click();
      return true;
    case 'desk':
      if (!f.drawerOpen) {
        state.overlay = 'dial';
        say(state, 'A three-wheel dial lock. Click a wheel to turn it, then pull the handle.');
        sfx.click();
      } else if (!f.tookFlashlight) {
        f.tookFlashlight = true;
        give(state, 'flashlight');
        say(state, 'Taken: UV flashlight. Violet light reveals what daylight hides.');
        sfx.pickup();
      } else {
        say(state, 'The drawer holds only dust and a smell of cedar.');
        sfx.click();
      }
      return true;
    case 'rug':
      if (!f.rugLifted) {
        f.rugLifted = true;
        say(state, 'Under the rug: a screwdriver, hidden flat against the boards. Click it to take it.');
        sfx.creak();
      } else if (!f.tookScrewdriver) {
        f.tookScrewdriver = true;
        give(state, 'screwdriver');
        say(state, 'Taken: screwdriver. Flat-head, sturdy, recently used.');
        sfx.pickup();
      } else {
        say(state, 'Just floorboards and old tide-marks under the rug now.');
        sfx.click();
      }
      return true;
    case 'painting':
      if (has(state, 'flashlight') && !f.paintingLit) {
        f.paintingLit = true;
        say(state, 'UV light blooms on the canvas: four glowing digits — 7 2 9 1 — painted over the waves.');
        sfx.unlock();
      } else if (f.paintingLit) {
        say(state, 'The hidden digits still glow under UV: 7 2 9 1.');
        sfx.click();
      } else {
        say(state, 'A lighthouse over a black sea. The paint looks newer in one corner, as if something was written there.');
        sfx.click();
      }
      return true;
    case 'safe':
      if (!f.safeOpen) {
        state.overlay = 'keypad';
        say(state, 'A keypad safe. Four digits, then ENTER. Wrong codes just blink and forget.');
        sfx.click();
      } else if (!f.tookKeyFuse) {
        f.tookKeyFuse = true;
        give(state, 'ironKey');
        give(state, 'fuse');
        say(state, 'Taken: iron key and ceramic fuse. The door needs both power and a key.');
        sfx.pickup();
      } else {
        say(state, 'The safe is empty except for a tide table from 1962.');
        sfx.click();
      }
      return true;
    case 'fusebox':
      if (!f.fuseBoxOpen) {
        if (has(state, 'screwdriver')) {
          f.fuseBoxOpen = true;
          say(state, 'Four screws out. Inside: an empty fuse socket, wired to the door lock.');
          sfx.unlock();
        } else {
          say(state, 'The fuse box panel is screwed shut. You need a screwdriver.');
          sfx.denied();
        }
      } else if (!f.fuseIn) {
        if (has(state, 'fuse')) {
          f.fuseIn = true;
          f.powered = true;
          say(state, 'The fuse seats with a click. Somewhere in the door, a lock wakes up and hums.');
          sfx.power();
        } else {
          say(state, 'An empty socket. A ceramic fuse would fit exactly.');
          sfx.click();
        }
      } else {
        say(state, 'Power flows to the door lock. The green lamp holds steady.');
        sfx.click();
      }
      return true;
    case 'door':
      if (f.escaped) return false;
      if (!f.powered) {
        say(state, 'The electronic lock is dead — no power. Even the right key would not turn.');
        sfx.denied();
      } else if (!has(state, 'ironKey')) {
        say(state, 'The lock hums, awake, waiting for its iron key.');
        sfx.click();
      } else {
        f.escaped = true;
        state.overlay = null;
        say(state, 'The key turns, the bolt sighs back, and dawn pours in. You are out!');
        sfx.win();
      }
      return true;
    default:
      return false;
  }
}

export function clickInventory(state, item) {
  state.selected = state.selected === item ? null : item;
  say(state, `${ITEMS[item].name}: ${ITEMS[item].desc}`);
  sfx.click();
}

// ---- Overlays -------------------------------------------------------------
// Geometry shared by drawing and clicking.
export const OVERLAY = {
  panel: { x: 390, y: 150, w: 500, h: 360 },
  close: { x: 828, y: 166, w: 44, h: 44 },
  dialWheels: [0, 1, 2].map((i) => ({ x: 492 + i * 118, y: 268, w: 92, h: 118 })),
  dialPull: { x: 520, y: 420, w: 240, h: 56 },
  keypadKeys: '123456789C0E'.split('').map((k, i) => ({
    key: k,
    x: 512 + (i % 3) * 92,
    y: 286 + Math.floor(i / 3) * 56,
    w: 76,
    h: 44,
  })),
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, s, x, y, size, color, weight = '700') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawOverlay(ctx, state) {
  if (!state.overlay) return;
  ctx.fillStyle = 'rgba(5,8,14,0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  const p = OVERLAY.panel;
  ctx.fillStyle = '#1a2233';
  rr(ctx, p.x, p.y, p.w, p.h, 18); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
  rr(ctx, p.x, p.y, p.w, p.h, 18); ctx.stroke();
  ctx.fillStyle = '#313b4c';
  rr(ctx, OVERLAY.close.x, OVERLAY.close.y, OVERLAY.close.w, OVERLAY.close.h, 10); ctx.fill();
  text(ctx, '×', OVERLAY.close.x + 22, OVERLAY.close.y + 23, 30, '#e8e2d2');

  if (state.overlay === 'dial') {
    text(ctx, 'DESK DRAWER — DIAL LOCK', 640, 196, 26, '#f2d98c', '800');
    text(ctx, 'click a wheel to turn it · the gold books know the code', 640, 232, 16, '#9aa8bc', '600');
    OVERLAY.dialWheels.forEach((wheel, i) => {
      ctx.fillStyle = '#101623';
      rr(ctx, wheel.x, wheel.y, wheel.w, wheel.h, 12); ctx.fill();
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
      rr(ctx, wheel.x, wheel.y, wheel.w, wheel.h, 12); ctx.stroke();
      text(ctx, '▲', wheel.x + wheel.w / 2, wheel.y + 20, 18, '#8a97a8');
      text(ctx, String(state.dial[i]), wheel.x + wheel.w / 2, wheel.y + 60, 56, '#f2d98c', '800');
      text(ctx, '▼', wheel.x + wheel.w / 2, wheel.y + 100, 18, '#8a97a8');
    });
    ctx.fillStyle = '#2e6b4a';
    rr(ctx, OVERLAY.dialPull.x, OVERLAY.dialPull.y, OVERLAY.dialPull.w, OVERLAY.dialPull.h, 12); ctx.fill();
    text(ctx, 'PULL THE HANDLE', 640, OVERLAY.dialPull.y + 29, 21, '#eafff2', '800');
  } else if (state.overlay === 'keypad') {
    text(ctx, 'SAFE — KEYPAD LOCK', 640, 196, 26, '#f2d98c', '800');
    ctx.fillStyle = '#0c1410';
    rr(ctx, 512, 222, 256, 50, 10); ctx.fill();
    const shown = state.keypadEntry.padEnd(4, '·').split('').join('  ');
    text(ctx, shown, 640, 248, 34, '#7fe0b2', '800');
    for (const k of OVERLAY.keypadKeys) {
      ctx.fillStyle = k.key === 'E' ? '#2e6b4a' : k.key === 'C' ? '#6b2e2e' : '#313b4c';
      rr(ctx, k.x, k.y, k.w, k.h, 9); ctx.fill();
      text(ctx, k.key === 'E' ? 'ENTER' : k.key, k.x + k.w / 2, k.y + k.h / 2 + 1, k.key === 'E' ? 17 : 24, '#eaf2ff', '800');
    }
  }
}

function tryDial(state) {
  if (state.dial.every((d, i) => d === DRAWER_CODE[i])) {
    state.flags.drawerOpen = true;
    state.overlay = null;
    say(state, 'Click — click — thunk. The drawer slides open: a UV flashlight inside. Click it to take it.');
    sfx.unlock();
  } else {
    say(state, 'The handle strains but holds. Wrong combination. The gold books: III, I, IV.');
    sfx.denied();
  }
}

function pressKey(state, key) {
  if (key === 'C') {
    state.keypadEntry = '';
    sfx.click();
  } else if (key === 'E') {
    if (state.keypadEntry === SAFE_CODE) {
      state.flags.safeOpen = true;
      state.overlay = null;
      state.keypadEntry = '';
      say(state, 'The safe sighs open: an iron key and a ceramic fuse inside. Click to take both.');
      sfx.unlock();
    } else {
      state.keypadEntry = '';
      say(state, 'Red blink. Wrong code — the keypad forgets and waits.');
      sfx.denied();
    }
  } else if (state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    sfx.key();
  }
}

const inside = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

// Click while an overlay is open. Returns true when handled.
export function clickOverlay(state, x, y) {
  if (!state.overlay) return false;
  if (inside(x, y, OVERLAY.close) || !inside(x, y, OVERLAY.panel)) {
    state.overlay = null;
    sfx.click();
    return true;
  }
  if (state.overlay === 'dial') {
    OVERLAY.dialWheels.forEach((wheel, i) => {
      if (inside(x, y, wheel)) {
        const up = y < wheel.y + wheel.h / 2;
        state.dial[i] = (state.dial[i] + (up ? 1 : 9)) % 10;
        sfx.dial();
      }
    });
    if (inside(x, y, OVERLAY.dialPull)) tryDial(state);
  } else if (state.overlay === 'keypad') {
    for (const k of OVERLAY.keypadKeys) {
      if (inside(x, y, k)) pressKey(state, k.key);
    }
  }
  return true;
}

export function keyOverlay(state, key) {
  if (state.overlay === 'keypad') {
    if (/^[0-9]$/.test(key)) pressKey(state, key);
    else if (key === 'Enter') pressKey(state, 'E');
    else if (key === 'Backspace') pressKey(state, 'C');
    else if (key === 'Escape') state.overlay = null;
    return true;
  }
  if (state.overlay === 'dial') {
    if (key === 'Enter') tryDial(state);
    else if (key === 'Escape') state.overlay = null;
    return true;
  }
  return false;
}
