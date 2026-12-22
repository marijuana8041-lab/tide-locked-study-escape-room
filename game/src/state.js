// Game state for The Tide-Locked Study: flags, inventory, codes and hints.
export const DRAWER_CODE = [3, 1, 4];
export const SAFE_CODE = '7291';

export function freshState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    clicks: 0,
    hintsUsed: 0,
    message: 'The study door clicked shut behind you. Three locks. One room. Find a way out.',
    overlay: null, // 'dial' | 'keypad' | null
    dial: [0, 0, 0],
    keypadEntry: '',
    inventory: [], // item ids in pickup order
    selected: null,
    flags: {
      sawBooks: false,
      drawerOpen: false,
      tookFlashlight: false,
      rugLifted: false,
      tookScrewdriver: false,
      paintingLit: false,
      safeOpen: false,
      tookKeyFuse: false,
      fuseBoxOpen: false,
      fuseIn: false,
      powered: false,
      escaped: false,
    },
  };
}

export const ITEMS = {
  screwdriver: { name: 'Screwdriver', desc: 'A flat-head screwdriver, still warm from under the rug.' },
  flashlight: { name: 'UV flashlight', desc: 'A violet UV torch. Some inks only speak under its light.' },
  ironKey: { name: 'Iron key', desc: 'Heavy, cold, cut for the study door.' },
  fuse: { name: 'Ceramic fuse', desc: 'A spare fuse, rated for the door circuit.' },
};

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

// The next useful hint, following the chain of locks in order.
export function nextHint(state) {
  const f = state.flags;
  if (f.escaped) return 'You are out. The tide can keep the study.';
  if (!f.sawBooks) return 'Three gold book spines on the shelf are numbered. Read them left to right.';
  if (!f.drawerOpen) return 'The desk drawer has a three-wheel dial. The gold books gave you its numbers.';
  if (!f.tookFlashlight) return 'Open the drawer again — something violet glints inside.';
  if (!f.rugLifted) return 'The rug corner curls up, as if something flat hides beneath it.';
  if (!f.paintingLit) return 'Shine the UV torch on the lighthouse painting. Hidden ink loves violet light.';
  if (!f.safeOpen) return 'The painting hid four digits. The safe keypad is waiting for them.';
  if (!f.tookKeyFuse) return 'The safe is open. Take what is inside.';
  if (!f.fuseBoxOpen) return 'The fuse box panel is screwed shut. Your screwdriver fits.';
  if (!f.fuseIn) return 'Slot the ceramic fuse into the open fuse box.';
  return 'Power hums in the door lock. Turn the iron key in the door.';
}

export function locksSolved(state) {
  const f = state.flags;
  return (f.drawerOpen ? 1 : 0) + (f.safeOpen ? 1 : 0) + (f.escaped ? 1 : 0);
}
