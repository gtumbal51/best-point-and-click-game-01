// Engine: walking, hotspot clicks, dialogue queue, inventory combining,
// NPC memory (Bram and Miso remember what you did), hints and the loop.
import { VIEW, WALK, ITEMS } from './config.js';
import { freshState, buildRooms, BRAM_LINES, MISO_LINES } from './story.js';
import { paintRoom, drawWren, drawMoth } from './paint.js';
import { drawGoalRibbon, drawDialogue, drawInventoryStrip, drawHotspotLabel,
         drawSparkles, drawJournal, drawTitleCard, drawWinBanner,
         drawCursor, inventorySlotAt } from './hud.js';
import { unlockAudio, playSound, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

const G = {
  state: freshState(),
  wren: { x: 640, facing: 1, targetX: null, pending: null, phase: 0, moving: false },
  mouse: { x: 640, y: 400 },
  dialogue: null, queue: [], started: false, journalOpen: false, time: 0,
  say(speaker, text) { G.queue.push({ speaker, text }); pumpDialogue(); },
  give(id) { if (!G.state.inventory.includes(id)) G.state.inventory.push(id); },
  take(id) {
    G.state.inventory = G.state.inventory.filter(i => i !== id);
    if (G.state.selected === id) G.state.selected = null;
  },
  journal(entry) { if (!G.state.journal.includes(entry)) G.state.journal.push(entry); },
  sound: playSound,
  goto(room, x) {
    G.state.room = room; G.wren.x = x; G.wren.targetX = null; G.wren.pending = null;
    playSound('step');
  },
  talkBram() {
    const s = G.state; playSound('hoot');
    if (s.won) return G.say(...BRAM_LINES.won);
    if (!s.metBram) {
      s.metBram = true;
      BRAM_LINES.first.forEach(line => G.say(...line));
      G.journal('Bram: gear in the fountain, key under Miso, crank with tomatoes.');
      return;
    }
    const choices = [
      { label: 'About the gear in the fountain…', run: () => G.say(...(s.flags.gearTaken ? BRAM_LINES.afterGear : BRAM_LINES.hintGear)) },
      { label: 'About the greenhouse key…', run: () => G.say(...BRAM_LINES.hintKey) },
      { label: 'About the winding crank…', run: () => G.say(...BRAM_LINES.hintCrank) },
    ];
    if (s.pettedMiso) choices.push({ label: 'I petted Miso. She purred.',
      run: () => { s.bramThanks++; G.say('Bram', 'Then the ledger of cats records you kindly. As do I, Wren.'); } });
    G.queue.push({ speaker: 'Bram', text: 'Ask, apprentice. Owls keep the night\u2019s index.', choices });
    pumpDialogue();
  },
  talkMiso() {
    const s = G.state;
    if (!s.pettedMiso) {
      G.say(...MISO_LINES.before);
      G.queue.push({ speaker: 'Wren', text: 'May I pet the guardian of the mat?', choices: [
        { label: 'Pet Miso gently', run: () => {
            s.pettedMiso = true; playSound('purr'); G.say(...MISO_LINES.petted);
            G.journal('Petted Miso. She purred. The mat may be lifted.');
          } },
        { label: 'Not yet', run: () => G.say('Wren', 'Later, then. Cats set their own clocks.') },
      ] });
      pumpDialogue();
    } else { playSound('purr'); G.say(...MISO_LINES.after); }
  },
};
const rooms = buildRooms(G);
function pumpDialogue() {
  if (!G.dialogue && G.queue.length) G.dialogue = G.queue.shift();
}
function currentHotspots() { return rooms[G.state.room].hotspots; }
function hotspotAt(mx, my) {
  return currentHotspots().find(h => mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) || null;
}
function walkTo(x, pending) {
  const [lo, hi] = rooms[G.state.room].walkBand;
  G.wren.targetX = Math.max(lo, Math.min(hi, x));
  G.wren.pending = pending || null;
  G.wren.facing = G.wren.targetX >= G.wren.x ? 1 : -1;
}
function combine(a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'magnet+string') {
    G.take('magnet'); G.take('string'); G.give('magnetString'); G.state.selected = 'magnetString';
    playSound('clink');
    G.say('Wren', 'Magnet, meet string. A gear-fishing rig. Now, the fountain.');
    G.journal('Tied the magnet to the kite string.');
    return true;
  }
  G.say('Wren', `The ${ITEMS[a].name} and the ${ITEMS[b].name} decline to combine.`);
  return false;
}
function useItemOnHotspot(item, hotspot) {
  const s = G.state;
  const right = { gear: 'gearslot', oil: 'lever', crank: 'crankhole',
                  magnetString: 'fountain', key: 'doorGreen' }[item];
  if (right === hotspot.id) { s.selected = null; hotspot.use(); return; }
  if (item === 'moth') return G.say('Wren', 'The moth circles the lamplight, content. It will light the tower.');
  G.say('Wren', `The ${ITEMS[item].name} does nothing for the ${hotspot.label}. The story suggests otherwise.`);
}
function hint() {
  const s = G.state, f = s.flags;
  const line = s.won ? 'Enjoy the dawn, Wren. You earned it.'
    : !f.drawerOpen ? 'The tool drawer in the workshop. Start there.'
    : !f.kiteTaken ? 'Something in the plum tree could give a magnet a line.'
    : !s.inventory.includes('magnetString') && !f.gearTaken ? 'Tie the magnet to the kite string (click one, then the other).'
    : !f.gearTaken ? 'Fish the fountain with the magnet on its string.'
    : !s.pettedMiso ? 'Miso guards the mat. Pet the guardian first.'
    : !f.keyTaken ? 'Lift the doormat now that Miso approves.'
    : !f.greenOpen ? 'Unlock the greenhouse door with the key.'
    : !f.oilTaken ? 'The oil can waits in the greenhouse.'
    : !f.crankTaken ? 'Bram hid the crank where tomatoes keep secrets.'
    : !f.gearIn ? 'Install the gear in the tower clock face.'
    : !f.oiled ? 'Oil the rusty lever in the tower.'
    : 'Wind the clock with the crank. Dawn is counting on you.';
  G.say('Wren', line);
}
function onClick(mx, my) {
  unlockAudio();
  if (!G.started) { G.started = true; return; }
  if (G.journalOpen) { G.journalOpen = false; return; }
  if (G.dialogue) {
    if (G.dialogue.choices) {
      const y = VIEW.stripY - 196 - 14;
      G.dialogue.choices.forEach((choice, i) => {
        const cy = y + 108 + i * 40;
        if (mx >= 156 && mx <= 856 && my >= cy - 26 && my <= cy + 8) {
          G.dialogue = null; choice.run(); pumpDialogue();
        }
      });
    } else { G.dialogue = null; pumpDialogue(); }
    return;
  }
  const slot = inventorySlotAt(mx, my, G.state.inventory.length);
  if (slot >= 0) {
    const id = G.state.inventory[slot];
    if (G.state.selected && G.state.selected !== id) combine(G.state.selected, id);
    else G.state.selected = G.state.selected === id ? null : id;
    playSound('tick'); return;
  }
  if (my >= VIEW.stripY) return;
  const hotspot = hotspotAt(mx, my);
  if (hotspot) {
    walkTo(hotspot.walkX, () => {
      G.wren.facing = hotspot.x + hotspot.w / 2 >= G.wren.x ? 1 : -1;
      if (G.state.selected) useItemOnHotspot(G.state.selected, hotspot);
      else hotspot.use();
    });
  } else {
    walkTo(mx, null);
  }
}
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  G.mouse.x = (e.clientX - r.left) * VIEW.w / r.width;
  G.mouse.y = (e.clientY - r.top) * VIEW.h / r.height;
});
canvas.addEventListener('click', e => {
  const r = canvas.getBoundingClientRect();
  onClick((e.clientX - r.left) * VIEW.w / r.width, (e.clientY - r.top) * VIEW.h / r.height);
});
window.addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if (key === 'h') { unlockAudio(); G.started = true; hint(); }
  if (key === 'j') G.journalOpen = !G.journalOpen;
  if (key === 'n') { unlockAudio(); toggleMute(); }
  if (key === 'r' && G.state.won) location.reload();
  if (G.dialogue?.choices && ['1', '2', '3', '4'].includes(key)) {
    const choice = G.dialogue.choices[Number(key) - 1];
    if (choice) { G.dialogue = null; choice.run(); pumpDialogue(); }
  } else if (key === ' ' || key === 'enter') {
    if (G.dialogue && !G.dialogue.choices) { G.dialogue = null; pumpDialogue(); }
    G.started = true;
  }
  const step = { arrowleft: -90, a: -90, arrowright: 90, d: 90 }[key];
  if (step && !G.dialogue) { G.started = true; walkTo(G.wren.x + step, null); }
});
function update(dt) {
  G.time += dt;
  const w = G.wren;
  if (w.targetX !== null) {
    const dx = w.targetX - w.x;
    if (Math.abs(dx) <= WALK.arrive) {
      w.x = w.targetX; w.targetX = null; w.moving = false;
      const pending = w.pending; w.pending = null;
      if (pending) pending();
    } else {
      w.moving = true; w.facing = dx > 0 ? 1 : -1;
      w.x += Math.sign(dx) * Math.min(Math.abs(dx), WALK.speed * dt);
      w.phase += dt * WALK.bobRate;
      if (Math.sin(w.phase) > .96) playSound('step');
    }
  } else { w.moving = false; w.phase += dt * 2; }
  if (G.dialogue?.choices) {
    const y = VIEW.stripY - 196 - 14;
    G.dialogue.hoverChoice = G.dialogue.choices.findIndex((_, i) => {
      const cy = y + 108 + i * 40;
      return G.mouse.x >= 156 && G.mouse.x <= 856 && G.mouse.y >= cy - 26 && G.mouse.y <= cy + 8;
    });
  }
}
function render() {
  const s = G.state, t = G.time;
  paintRoom(ctx, s.room, s, t);
  drawSparkles(ctx, currentHotspots(), t);
  drawWren(ctx, G.wren.x, VIEW.floorY + 26, G.wren.facing, G.wren.phase, G.wren.moving);
  if (s.inventory.includes('moth'))
    drawMoth(ctx, G.wren.x - G.wren.facing * 58, VIEW.floorY - 238 + Math.sin(t * 3.2) * 10, t, .9);
  drawGoalRibbon(ctx, rooms[s.room].name, s.won);
  if (s.won && s.room === 'tower') drawWinBanner(ctx, t);
  drawDialogue(ctx, G.dialogue, t);
  const hoverItem = inventorySlotAt(G.mouse.x, G.mouse.y, s.inventory.length);
  drawInventoryStrip(ctx, s, hoverItem);
  const hot = G.started && !G.dialogue ? hotspotAt(G.mouse.x, G.mouse.y) : null;
  if (hot) drawHotspotLabel(ctx, hot, G.mouse.x, G.mouse.y);
  if (!G.started) drawTitleCard(ctx, t);
  if (G.journalOpen) drawJournal(ctx, s.journal);
  drawCursor(ctx, G.mouse.x, G.mouse.y, hot ? (hot.exit ? 'exit' : 'hot') : 'walk', t);
}
let last = performance.now();
function frame(now) {
  update(Math.min(.05, (now - last) / 1000)); last = now; render();
  requestAnimationFrame(frame);
}
if (params.has('shot')) stageShot(G, params.get('shot'));
else G.say('Wren', 'Midnight, and the Grand Clock has stopped. The dawn festival needs it ticking.');
requestAnimationFrame(frame);
window.__garden = G; // for headless verification only
