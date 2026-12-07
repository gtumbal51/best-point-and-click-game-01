// The tale itself: rooms, hotspots, puzzles and every spoken line.
// Puzzles follow the story: Bram tells you what the clock lacks, Miso
// guards the key, the fountain keeps the gear, the greenhouse keeps the oil.
export function freshState() {
  return {
    room: 'workshop', inventory: [], selected: null,
    flags: {}, journal: ['The Grand Clock stopped at midnight.'],
    metBram: false, pettedMiso: false, bramThanks: 0, won: false,
  };
}
const has = (s, id) => s.inventory.includes(id);

export function buildRooms(G) {
  const S = () => G.state;
  return {
    workshop: {
      name: "Wren's Workshop", walkBand: [150, 1130],
      hotspots: [
        { id: 'drawer', label: 'tool drawer', x: 180, y: 470, w: 210, h: 130, walkX: 300,
          use() {
            if (S().flags.drawerOpen) return G.say('Wren', 'Empty now, except for one brave screw.');
            S().flags.drawerOpen = true; G.give('magnet'); G.sound('pickup');
            G.say('Wren', 'A horseshoe magnet. It is already tugging at my belt buckle.');
          } },
        { id: 'blueprint', label: 'clock blueprint', x: 520, y: 190, w: 240, h: 190, walkX: 640,
          use() { G.say('Wren', 'Grand Clock, three lacks: a brass gear, oil for the lever, and its winding crank.');
                  G.journal('Clock lacks: brass gear, oil, winding crank.'); } },
        { id: 'stove', label: 'kettle stove', x: 880, y: 430, w: 170, h: 180, walkX: 950,
          use() { G.say('Wren', 'Tea can wait. Dawn will not.'); G.sound('clink'); } },
        { id: 'doorGarden', label: 'door to the garden', x: 1120, y: 300, w: 130, h: 340, walkX: 1130, exit: 'garden',
          use() { G.goto('garden', 220); } },
      ],
    },
    garden: {
      name: 'The Clockmaker\u2019s Garden', walkBand: [120, 1160],
      hotspots: [
        { id: 'bram', label: 'Bram the owl', x: 560, y: 250, w: 150, h: 170, walkX: 600,
          use() { G.talkBram(); } },
        { id: 'fountain', label: 'fountain (something glints)', x: 430, y: 500, w: 420, h: 150, walkX: 640,
          use() {
            if (S().flags.gearTaken) return G.say('Wren', 'Only koi now. They look relieved.');
            if (has(S(), 'magnetString')) {
              S().flags.gearTaken = true; G.give('gear'); G.sound('splash');
              G.say('Bram', 'Ha! Fished it clean. I taught you that, in a manner of speaking.');
              G.journal('Fished the brass gear from the fountain.');
            } else if (has(S(), 'magnet')) {
              G.say('Wren', 'The gear is too deep to reach. The magnet needs a line to fish with.');
            } else {
              G.say('Wren', 'A brass gear glints under the koi. Too deep, and too wet, for fingers.');
            }
          } },
        { id: 'kite', label: 'kite in the plum tree', x: 120, y: 150, w: 200, h: 220, walkX: 240,
          use() {
            if (S().flags.kiteTaken) return G.say('Wren', 'The plum tree keeps the kite. Fair trade for the string.');
            S().flags.kiteTaken = true; G.give('string'); G.sound('pickup');
            G.say('Wren', 'Kite string, still strong. Sorry, kite. The clock comes first.');
          } },
        { id: 'miso', label: 'Miso the cat', x: 950, y: 540, w: 150, h: 110, walkX: 980,
          use() { G.talkMiso(); } },
        { id: 'mat', label: 'doormat', x: 1030, y: 620, w: 170, h: 46, walkX: 1080,
          use() {
            if (S().flags.keyTaken) return G.say('Wren', 'Nothing under the mat but Miso-shaped warmth.');
            if (!S().pettedMiso) return G.say('Miso', 'Mrrp. (She is sitting on the mat. Pointedly.)');
            S().flags.keyTaken = true; G.give('key'); G.sound('pickup');
            G.say('Wren', 'The greenhouse key, warm from Miso. Thank you, guardian.');
            G.journal('Miso let me take the greenhouse key.');
          } },
        { id: 'doorWorkshop', label: 'workshop door', x: 30, y: 330, w: 110, h: 310, walkX: 150, exit: 'workshop',
          use() { G.goto('workshop', 1080); } },
        { id: 'doorGreen', label: 'greenhouse door', x: 1130, y: 300, w: 120, h: 340, walkX: 1120, exit: 'greenhouse',
          use() {
            if (S().flags.greenOpen) return G.goto('greenhouse', 240);
            if (has(S(), 'key')) {
              S().flags.greenOpen = true; G.sound('unlock');
              G.say('Wren', 'The key turns like it remembers me.');
              setTimeout(() => G.goto('greenhouse', 240), 650);
            } else G.say('Wren', 'Locked. The key is usually under the mat, under a cat.');
          } },
      ],
    },
    greenhouse: {
      name: 'The Glass Greenhouse', walkBand: [150, 1130],
      hotspots: [
        { id: 'oilcan', label: 'oil can', x: 300, y: 480, w: 130, h: 130, walkX: 360,
          use() {
            if (S().flags.oilTaken) return G.say('Wren', 'A ring of oil where the can stood. A small halo.');
            S().flags.oilTaken = true; G.give('oil'); G.sound('pickup');
            G.say('Wren', 'Oil for the rusty lever. One lack down.');
          } },
        { id: 'vines', label: 'tomato vines', x: 560, y: 260, w: 260, h: 360, walkX: 680,
          use() {
            if (S().flags.crankTaken) return G.say('Wren', 'The tomatoes forgive me. Probably.');
            S().flags.crankTaken = true; G.give('crank'); G.sound('pickup');
            G.say('Wren', 'The winding crank, hiding in the tomatoes again. Bram hides it every year.');
            G.journal('Found the winding crank in the tomato vines.');
          } },
        { id: 'jar', label: 'jar with a paper moth', x: 900, y: 430, w: 140, h: 170, walkX: 960,
          use() {
            if (S().flags.mothFree) return G.say('Wren', 'The jar is empty. The moth prefers my shoulder.');
            S().flags.mothFree = true; G.give('moth'); G.sound('flutter');
            G.say('Wren', 'Out you come, little lantern. You can light the tower stairs.');
          } },
        { id: 'doorGarden2', label: 'door to the garden', x: 40, y: 320, w: 120, h: 320, walkX: 180, exit: 'garden',
          use() { G.goto('garden', 1060); } },
        { id: 'stairs', label: 'stairs to the clock tower', x: 1120, y: 280, w: 130, h: 360, walkX: 1120, exit: 'tower',
          use() { G.goto('tower', 260); } },
      ],
    },
    tower: {
      name: 'Top of the Grand Clock', walkBand: [180, 1100],
      hotspots: [
        { id: 'gearslot', label: 'empty gear slot', x: 520, y: 300, w: 240, h: 240, walkX: 640,
          use() {
            if (S().flags.gearIn) return G.say('Wren', 'The gear sits true. Twelve teeth, ready to count.');
            if (!has(S(), 'gear')) return G.say('Wren', 'An empty slot, gear-shaped. The fountain gear would fit.');
            S().flags.gearIn = true; G.take('gear'); G.sound('clunk');
            G.say('Wren', 'In it goes. The clock sighs through its teeth.');
            G.journal('Installed the brass gear.');
          } },
        { id: 'lever', label: 'rusty lever', x: 880, y: 420, w: 150, h: 200, walkX: 930,
          use() {
            if (S().flags.oiled) return G.say('Wren', 'The lever gleams. It moves like a secret told kindly.');
            if (!has(S(), 'oil')) return G.say('Wren', 'Rust has welded the lever. It wants oil, and patience.');
            S().flags.oiled = true; G.take('oil'); G.sound('squeak');
            G.say('Wren', 'Oil, patience, and a wiggle. There — free.');
            G.journal('Oiled the rusty lever.');
          } },
        { id: 'crankhole', label: 'crank socket', x: 300, y: 440, w: 150, h: 170, walkX: 380,
          use() {
            const f = S().flags;
            if (f.won) return G.say('Wren', 'Tick. Tock. Dawn, on schedule.');
            if (!has(S(), 'crank') && !f.crankIn) return G.say('Wren', 'A square socket, crank-shaped. Bram hides the crank yearly.');
            if (!f.gearIn) return G.say('Bram', 'Gear first, Wren. Winding an empty clock just tires the bell.');
            if (!f.oiled) return G.say('Wren', 'The lever would snap. Oil first, then wind.');
            f.crankIn = true; f.won = true; S().won = true; G.take('crank'); G.sound('chime');
            G.say('Wren', 'Turn… turn… There! The Grand Clock remembers the time!');
            G.journal('The Grand Clock ticks again. Dawn festival saved.');
          } },
        { id: 'bell', label: 'festival bell', x: 1020, y: 180, w: 180, h: 220, walkX: 1060,
          use() { G.say('Wren', S().won ? 'It rings itself now, politely, on the hour.' : 'Silent until the clock wakes. The festival waits on it.');
                  if (S().won) G.sound('chime'); } },
        { id: 'stairsDown', label: 'stairs down', x: 60, y: 330, w: 130, h: 310, walkX: 200, exit: 'greenhouse',
          use() { G.goto('greenhouse', 1060); } },
      ],
    },
  };
}

export const BRAM_LINES = {
  first: [
    ['Bram', 'Wren. The clock stopped, the festival dawns, and I am too old for stairs.'],
    ['Bram', 'Three lacks, as the blueprint says: gear, oil, crank. The gear went swimming, years ago.'],
  ],
  hintGear: ['Bram', 'Fountain gear, deep water. A magnet wants a line, like any good fisherman.'],
  hintKey: ['Bram', 'Greenhouse key? Under the mat. Under Miso. Pet the guardian first, Wren.'],
  hintCrank: ['Bram', 'Crank? I hid it where tomatoes keep secrets. You know my ways by now.'],
  afterGear: ['Bram', 'You fished my gear out. I shall tell the koi you were gentle.'],
  won: ['Bram', 'Tick, tock, dawn. You did it, apprentice. Kettle is on me.'],
};
export const MISO_LINES = {
  before: ['Miso', 'Mrrp. (The mat is hers. The key is hers. Negotiate.)'],
  petted: ['Miso', 'Purrrr. (Terms accepted. The mat is yours to lift.)'],
  after: ['Miso', 'Mrrp. (She remembers the petting. It is recorded in the ledger of cats.)'],
};
