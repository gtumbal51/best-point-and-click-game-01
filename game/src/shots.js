// Deterministic staged scenes for the four screenshots: each proves the
// brief — painted scene, character, usable hotspots, dialogue, inventory.
export function stageShot(G, name) {
  G.started = true;
  const s = G.state;
  if (name === 'cover') {
    s.room = 'garden'; G.wren.x = 470; G.wren.facing = 1;
    s.inventory = ['magnet', 'string']; s.metBram = true;
    G.mouse = { x: 640, y: 560 };
    G.dialogue = { speaker: 'Bram',
      text: 'Three lacks, Wren: gear, oil, crank. The gear went swimming, years ago.' };
  } else if (name === 'workshop') {
    s.room = 'workshop'; G.wren.x = 560; G.wren.facing = -1;
    s.inventory = ['magnet', 'key']; s.flags.drawerOpen = true;
    G.mouse = { x: 640, y: 280 };
    G.dialogue = { speaker: 'Wren',
      text: 'Blueprint says: brass gear, oil for the lever, winding crank. Before dawn.' };
  } else if (name === 'greenhouse') {
    s.room = 'greenhouse'; G.wren.x = 760; G.wren.facing = 1;
    s.inventory = ['gear', 'oil', 'moth']; s.flags.greenOpen = true; s.flags.mothFree = true;
    G.mouse = { x: 690, y: 430 };
    G.dialogue = { speaker: 'Wren',
      text: 'The crank hides in the tomatoes again. Bram, you old romantic.' };
  } else if (name === 'tower') {
    s.room = 'tower'; G.wren.x = 470; G.wren.facing = 1;
    s.inventory = ['moth', 'key'];
    s.flags.gearIn = true; s.flags.oiled = true; s.flags.crankIn = true;
    s.won = true; s.flags.won = true;
    G.mouse = { x: 640, y: 420 };
    G.dialogue = { speaker: 'Wren',
      text: 'Turn… turn… There! The Grand Clock remembers the time!' };
  }
}
