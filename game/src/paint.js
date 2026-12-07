// All art is painted in code: four rooms, Wren, Bram, Miso, item icons.
// A seeded speckle pass gives the flat shapes a hand-painted grain.
import { PALETTE as P, VIEW } from './config.js';

function speckle(ctx, seed, n, x0, y0, w, h, alpha) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  ctx.save();
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = rnd() > .5 ? `rgba(255,246,221,${alpha})` : `rgba(24,14,40,${alpha})`;
    ctx.fillRect(x0 + rnd() * w, y0 + rnd() * h, 2.4, 2.4);
  }
  ctx.restore();
}
function grad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}
function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
}
function plankFloor(ctx, y, base, line) {
  grad(ctx, 0, y, VIEW.w, VIEW.stripY - y, [[0, base], [1, line]]);
  ctx.strokeStyle = 'rgba(24,14,40,.28)'; ctx.lineWidth = 2;
  for (let x = -80; x < VIEW.w + 80; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 46, VIEW.stripY); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,246,221,.13)'; ctx.fillRect(0, y, VIEW.w, 5);
}
function archedDoor(ctx, x, y, w, h, fill, knob = true) {
  ctx.fillStyle = P.ink; ctx.beginPath();
  ctx.moveTo(x - 8, y + h); ctx.lineTo(x - 8, y + w / 2);
  ctx.quadraticCurveTo(x + w / 2, y - w / 2, x + w + 8, y + w / 2);
  ctx.lineTo(x + w + 8, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2);
  ctx.quadraticCurveTo(x + w / 2, y - w / 2 + 12, x + w, y + w / 2);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(24,14,40,.35)'; ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y + 30); ctx.lineTo(x + (w / 4) * i, y + h); ctx.stroke();
  }
  if (knob) blob(ctx, x + w - 20, y + h * .55, 8, 8, P.brass);
}
function gearShape(ctx, x, y, r, teeth, color, hole = '#241a33') {
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, a2 = a + Math.PI / teeth;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a + .12) * r * 1.18, y + Math.sin(a + .12) * r * 1.18);
    ctx.lineTo(x + Math.cos(a2 - .12) * r * 1.18, y + Math.sin(a2 - .12) * r * 1.18);
    ctx.lineTo(x + Math.cos(a2) * r, y + Math.sin(a2) * r);
  }
  ctx.closePath(); ctx.fill();
  blob(ctx, x, y, r * .34, r * .34, hole);
  ctx.strokeStyle = 'rgba(24,14,40,.4)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r * .62, 0, 7); ctx.stroke();
}
export { gearShape };

function paintWorkshop(ctx, st, t) {
  grad(ctx, 0, 0, VIEW.w, VIEW.stripY, [[0, '#4a3566'], [.62, '#6b4a7a'], [1, '#7d5a72']]);
  // round window with dawn
  blob(ctx, 640, 150, 118, 118, P.ink); blob(ctx, 640, 150, 106, 106, P.sky);
  blob(ctx, 640, 196, 106, 62, '#e88ca0'); blob(ctx, 600, 128, 34, 34, '#fff3c4');
  ctx.strokeStyle = P.ink; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(534, 150); ctx.lineTo(746, 150); ctx.moveTo(640, 44); ctx.lineTo(640, 256); ctx.stroke();
  // blueprint board
  ctx.fillStyle = '#274b63'; ctx.fillRect(512, 182, 256, 206);
  ctx.strokeStyle = P.brass; ctx.lineWidth = 5; ctx.strokeRect(512, 182, 256, 206);
  ctx.strokeStyle = 'rgba(255,246,221,.85)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(640, 272, 62, 0, 7); ctx.stroke();
  gearShape(ctx, 640, 272, 34, 12, 'rgba(255,246,221,.0)', 'rgba(255,246,221,.0)');
  ctx.beginPath(); ctx.arc(640, 272, 40, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 272); ctx.lineTo(640, 226); ctx.moveTo(640, 272); ctx.lineTo(676, 292); ctx.stroke();
  ctx.fillStyle = P.parchment; ctx.font = '600 17px Georgia,serif'; ctx.textAlign = 'center';
  ctx.fillText('GRAND CLOCK', 640, 212);
  ctx.font = '15px Georgia,serif';
  ctx.fillText('gear · oil · crank', 640, 368);
  // shelves with jars and gears
  for (const sy of [250, 350]) {
    ctx.fillStyle = '#5a3d2b'; ctx.fillRect(70, sy, 330, 14);
    for (let i = 0; i < 5; i++) {
      const jx = 96 + i * 62;
      ctx.fillStyle = ['#2e7d74', '#c65d7b', '#d9a441', '#5b8e7d', '#7a5ba6'][i];
      ctx.fillRect(jx, sy - 44, 34, 44); ctx.fillStyle = P.ink; ctx.fillRect(jx + 4, sy - 52, 26, 9);
    }
  }
  gearShape(ctx, 452, 300, 42, 10, P.brassDark); gearShape(ctx, 830, 320, 30, 9, P.brass);
  // workbench + drawer
  ctx.fillStyle = '#6e4a30'; ctx.fillRect(140, 452, 330, 26);
  ctx.fillStyle = '#59391f'; ctx.fillRect(160, 478, 290, 168);
  ctx.fillStyle = st.flags.drawerOpen ? '#2c1c10' : '#7d5636'; ctx.fillRect(182, 492, 246, 74);
  ctx.strokeStyle = P.brass; ctx.lineWidth = 4; ctx.strokeRect(182, 492, 246, 74);
  blob(ctx, 305, 529, 10, 10, P.brass);
  ctx.fillStyle = '#7d5636'; ctx.fillRect(182, 580, 246, 52); blob(ctx, 305, 606, 10, 10, P.brass);
  if (!st.flags.drawerOpen) drawItemIcon(ctx, 'magnet', 305, 440, 30);
  // stove + kettle
  ctx.fillStyle = '#33304a'; ctx.fillRect(884, 478, 150, 168);
  ctx.fillStyle = '#454166'; ctx.fillRect(868, 452, 182, 30);
  blob(ctx, 959, 560, 44, 48, '#191426'); blob(ctx, 959, 560, 30, 34, '#e2703a');
  blob(ctx, 959, 428, 40, 30, P.teal); ctx.fillStyle = P.tealDark; ctx.fillRect(940, 392, 38, 14);
  ctx.strokeStyle = 'rgba(255,246,221,.75)'; ctx.lineWidth = 4;
  const steam = Math.sin(t * 2.4) * 6;
  ctx.beginPath(); ctx.moveTo(990, 404); ctx.quadraticCurveTo(1006 + steam, 372, 992, 340); ctx.stroke();
  archedDoor(ctx, 1128, 306, 118, 340, P.teal);
  plankFloor(ctx, 646, '#8a6242', '#5f4028');
  blob(ctx, 640, 676, 330, 26, 'rgba(91,58,110,.55)');
  speckle(ctx, 12345, 900, 0, 0, VIEW.w, VIEW.stripY, .05);
}

function paintGarden(ctx, st, t) {
  grad(ctx, 0, 0, VIEW.w, VIEW.stripY, [[0, '#3d2b63'], [.45, '#8a5f8e'], [.78, '#e88ca0'], [1, '#f7c873']]);
  blob(ctx, 1080, 150, 62, 62, '#fff3c4'); blob(ctx, 1080, 150, 92, 92, 'rgba(255,243,196,.25)');
  // distant clock tower silhouette
  ctx.fillStyle = '#2c1e47';
  ctx.fillRect(872, 120, 92, 380); ctx.beginPath();
  ctx.moveTo(856, 124); ctx.lineTo(918, 30); ctx.lineTo(980, 124); ctx.closePath(); ctx.fill();
  blob(ctx, 918, 196, 34, 34, P.parchment);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(918, 196); ctx.lineTo(918, 172); ctx.moveTo(918, 196); ctx.lineTo(938, 206); ctx.stroke();
  // plum tree + kite
  ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(210, 640); ctx.quadraticCurveTo(196, 430, 240, 300); ctx.stroke();
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(232, 360); ctx.quadraticCurveTo(140, 290, 96, 210); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(238, 330); ctx.quadraticCurveTo(330, 270, 392, 200); ctx.stroke();
  for (const [x, y, r] of [[150, 210, 105], [270, 160, 120], [380, 230, 92], [230, 270, 110]])
    blob(ctx, x, y, r, r * .78, '#4c7a4a');
  for (const [x, y, r] of [[170, 190, 74], [300, 150, 80], [240, 250, 76]])
    blob(ctx, x, y, r, r * .75, '#5f9e52');
  let s = 777; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 42; i++) blob(ctx, 80 + rnd() * 400, 90 + rnd() * 240, 7, 7, '#8e4a7a');
  if (!st.flags.kiteTaken) {
    ctx.save(); ctx.translate(196, 196); ctx.rotate(.5 + Math.sin(t * 1.6) * .06);
    ctx.fillStyle = P.rose; ctx.beginPath();
    ctx.moveTo(0, -52); ctx.lineTo(38, 0); ctx.lineTo(0, 62); ctx.lineTo(-38, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.brass; ctx.beginPath();
    ctx.moveTo(0, -52); ctx.lineTo(38, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,246,221,.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(196, 258); ctx.quadraticCurveTo(240, 380, 206, 520); ctx.stroke();
  }
  // hedge + flowers
  blob(ctx, 640, 520, 700, 90, '#3c6e37'); blob(ctx, 300, 500, 340, 76, '#4c8447');
  blob(ctx, 980, 505, 360, 80, '#4c8447');
  for (let i = 0; i < 60; i++) {
    const fx = rnd() * VIEW.w, fy = 470 + rnd() * 90;
    blob(ctx, fx, fy, 5, 5, ['#f3e5c3', '#c65d7b', '#d9a441', '#e88ca0'][i % 4]);
  }
  // fountain
  blob(ctx, 640, 622, 250, 52, '#8d93a8'); blob(ctx, 640, 606, 236, 46, '#5f7fa8');
  blob(ctx, 640, 600, 210, 38, '#7fb2c9');
  const ripple = 1 + Math.sin(t * 2) * .04;
  ctx.strokeStyle = 'rgba(255,246,221,.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 602, 120 * ripple, 20 * ripple, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#a8aec2'; ctx.fillRect(618, 420, 44, 180);
  blob(ctx, 640, 428, 96, 26, '#8d93a8'); blob(ctx, 640, 420, 84, 20, '#7fb2c9');
  ctx.strokeStyle = 'rgba(190,230,245,.85)'; ctx.lineWidth = 5;
  for (const dx of [-70, -34, 34, 70]) {
    ctx.beginPath(); ctx.moveTo(640 + dx * .4, 408);
    ctx.quadraticCurveTo(640 + dx, 470, 640 + dx * 1.5, 596); ctx.stroke();
  }
  if (!st.flags.gearTaken) gearShape(ctx, 716, 606, 26, 12, 'rgba(217,164,65,.92)');
  blob(ctx, 540, 610, 20, 8, '#e2703a'); blob(ctx, 596, 622, 16, 7, '#f3e5c3');
  drawBram(ctx, 640, 372, t);
  // doors
  archedDoor(ctx, 36, 336, 104, 310, '#7d5636');
  archedDoor(ctx, 1136, 306, 112, 340, '#2e7d74');
  blob(ctx, 1186, 420, 30, 44, 'rgba(255,243,196,.5)');
  // mat + Miso
  ctx.fillStyle = '#a34a63'; ctx.fillRect(1036, 626, 164, 34);
  ctx.strokeStyle = P.parchment; ctx.lineWidth = 3; ctx.strokeRect(1046, 633, 144, 20);
  drawMiso(ctx, 1022, 606, t, st.pettedMiso);
  grad(ctx, 0, 646, VIEW.w, 54, [[0, '#4c8447'], [1, '#356030']]);
  speckle(ctx, 54321, 800, 0, 0, VIEW.w, VIEW.stripY, .045);
}

function paintGreenhouse(ctx, st, t) {
  grad(ctx, 0, 0, VIEW.w, VIEW.stripY, [[0, '#9fd4c0'], [.55, '#cfe8c8'], [1, '#f3e5c3']]);
  // glass panes
  ctx.strokeStyle = 'rgba(36,26,51,.4)'; ctx.lineWidth = 5;
  for (let x = 0; x <= VIEW.w; x += 160) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 60, 560); ctx.stroke(); }
  for (const y of [120, 260, 400]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.w, y - 40); ctx.stroke(); }
  blob(ctx, 1120, 110, 70, 70, 'rgba(255,243,196,.85)');
  // hanging plants
  for (const hx of [200, 470, 760, 1030]) {
    ctx.strokeStyle = '#3c6e37'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(hx, 0); ctx.lineTo(hx, 90); ctx.stroke();
    blob(ctx, hx, 126, 58, 44, '#4c8447'); blob(ctx, hx - 30, 150, 36, 30, '#5f9e52');
    blob(ctx, hx + 34, 152, 34, 28, '#5f9e52');
    ctx.fillStyle = '#a85f3d'; ctx.beginPath();
    ctx.moveTo(hx - 30, 104); ctx.lineTo(hx + 30, 104); ctx.lineTo(hx + 20, 142); ctx.lineTo(hx - 20, 142);
    ctx.closePath(); ctx.fill();
  }
  // potting bench + oil can
  ctx.fillStyle = '#6e4a30'; ctx.fillRect(220, 560, 300, 22);
  ctx.fillRect(240, 582, 24, 70); ctx.fillRect(476, 582, 24, 70);
  for (let i = 0; i < 4; i++) {
    const px = 252 + i * 66;
    ctx.fillStyle = '#a85f3d'; ctx.fillRect(px, 516, 44, 46);
    blob(ctx, px + 22, 500, 30, 24, '#5f9e52');
  }
  if (!st.flags.oilTaken) drawItemIcon(ctx, 'oil', 366, 516, 44);
  // tomato vines
  ctx.strokeStyle = '#3c6e37'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const vx = 580 + i * 52;
    ctx.beginPath(); ctx.moveTo(vx, 650);
    ctx.quadraticCurveTo(vx + Math.sin(t + i) * 8 - 26, 470, vx + 14, 280); ctx.stroke();
  }
  let s = 999; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) blob(ctx, 560 + rnd() * 260, 270 + rnd() * 360, 26, 18, i % 2 ? '#4c8447' : '#5f9e52');
  for (let i = 0; i < 16; i++) blob(ctx, 575 + rnd() * 230, 300 + rnd() * 320, 13, 13, '#c6453a');
  if (!st.flags.crankTaken) drawItemIcon(ctx, 'crank', 692, 596, 40);
  // jar table + moth
  ctx.fillStyle = '#6e4a30'; ctx.fillRect(850, 574, 220, 20); ctx.fillRect(874, 594, 22, 58); ctx.fillRect(1024, 594, 22, 58);
  ctx.fillStyle = 'rgba(190,230,245,.45)'; ctx.fillRect(902, 448, 116, 128);
  ctx.strokeStyle = 'rgba(36,26,51,.55)'; ctx.lineWidth = 4; ctx.strokeRect(902, 448, 116, 128);
  ctx.fillStyle = P.brassDark; ctx.fillRect(894, 428, 132, 22);
  if (!st.flags.mothFree) drawMoth(ctx, 960, 512 + Math.sin(t * 3) * 8, t, 1);
  archedDoor(ctx, 46, 326, 110, 320, '#2e7d74');
  // stairs up
  ctx.fillStyle = '#8d93a8';
  for (let i = 0; i < 6; i++) ctx.fillRect(1120 + i * 4, 646 - i * 56, 150 - i * 4, 20);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(1116, 600); ctx.lineTo(1264, 300); ctx.stroke();
  plankFloor(ctx, 646, '#9a7a52', '#6e5638');
  speckle(ctx, 24680, 700, 0, 0, VIEW.w, VIEW.stripY, .04);
}

function paintTower(ctx, st, t) {
  const dawn = st.won;
  grad(ctx, 0, 0, VIEW.w, VIEW.stripY, dawn
    ? [[0, '#7a5ba6'], [.5, '#e88ca0'], [1, '#f7c873']]
    : [[0, '#241a3d'], [.6, '#4a3566'], [1, '#6b4a7a']]);
  let s = 31337; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (!dawn) for (let i = 0; i < 90; i++) blob(ctx, rnd() * VIEW.w, rnd() * 420, 2.2, 2.2, 'rgba(255,246,221,.8)');
  blob(ctx, dawn ? 1120 : 150, dawn ? 150 : 110, dawn ? 66 : 44, dawn ? 66 : 44, dawn ? '#fff3c4' : '#f3e5c3');
  // rooftops below
  ctx.fillStyle = dawn ? '#5b3a6e' : '#2c1e47';
  for (const [x, w, h] of [[0, 300, 150], [280, 260, 110], [760, 300, 130], [1020, 260, 170]]) {
    ctx.fillRect(x, VIEW.stripY - h, w, h);
    ctx.beginPath(); ctx.moveTo(x - 14, VIEW.stripY - h);
    ctx.lineTo(x + w / 2, VIEW.stripY - h - 74); ctx.lineTo(x + w + 14, VIEW.stripY - h);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 26; i++)
    ctx.fillStyle = 'rgba(255,214,120,.9)', ctx.fillRect(30 + rnd() * 1200, 540 + rnd() * 130, 13, 17);
  // great clock face
  blob(ctx, 640, 330, 252, 252, P.ink);
  blob(ctx, 640, 330, 234, 234, P.parchment);
  blob(ctx, 640, 330, 196, 196, '#e8d5a8');
  ctx.fillStyle = P.ink; ctx.font = '700 40px Georgia,serif'; ctx.textAlign = 'center';
  const numerals = ['XII', 'III', 'VI', 'IX'];
  numerals.forEach((n, i) => {
    const a = i * Math.PI / 2 - Math.PI / 2;
    ctx.fillText(n, 640 + Math.cos(a) * 168, 330 + Math.sin(a) * 168 + 14);
  });
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * Math.PI * 2, r1 = i % 5 ? 206 : 196;
    ctx.strokeStyle = P.ink; ctx.lineWidth = i % 5 ? 2 : 5;
    ctx.beginPath();
    ctx.moveTo(640 + Math.cos(a) * r1, 330 + Math.sin(a) * r1);
    ctx.lineTo(640 + Math.cos(a) * 222, 330 + Math.sin(a) * 222); ctx.stroke();
  }
  const mins = dawn ? (t * 6) % 60 : 0, hrs = dawn ? 6 + (t / 60) % 1 : 0;
  ctx.strokeStyle = P.ink; ctx.lineCap = 'round';
  ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(640, 330);
  ctx.lineTo(640 + Math.cos(hrs / 12 * 6.283 - 1.571) * 108, 330 + Math.sin(hrs / 12 * 6.283 - 1.571) * 108); ctx.stroke();
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(640, 330);
  ctx.lineTo(640 + Math.cos(mins / 60 * 6.283 - 1.571) * 168, 330 + Math.sin(mins / 60 * 6.283 - 1.571) * 168); ctx.stroke();
  // gear slot / installed gear, turning when won
  if (st.flags.gearIn) {
    ctx.save(); ctx.translate(640, 420); ctx.rotate(dawn ? t * .5 : 0);
    gearShape(ctx, 0, 0, 62, 12, P.brass); ctx.restore();
  } else {
    ctx.save(); ctx.setLineDash([9, 8]); ctx.strokeStyle = 'rgba(36,26,51,.65)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(640, 420, 66, 0, 7); ctx.stroke(); ctx.restore();
    ctx.fillStyle = 'rgba(36,26,51,.75)'; ctx.font = '600 19px Georgia,serif';
    ctx.fillText('gear missing', 640, 428);
  }
  // lever
  ctx.fillStyle = '#454166'; ctx.fillRect(884, 560, 96, 92);
  ctx.strokeStyle = st.flags.oiled ? P.brass : '#7a6a55'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  const tilt = st.flags.oiled ? -.7 : .25;
  ctx.beginPath(); ctx.moveTo(932, 580);
  ctx.lineTo(932 + Math.sin(tilt) * 150, 580 - Math.cos(tilt) * 150); ctx.stroke();
  blob(ctx, 932 + Math.sin(tilt) * 158, 580 - Math.cos(tilt) * 158, 24, 24, P.rose);
  // crank socket
  blob(ctx, 374, 540, 58, 58, '#454166'); blob(ctx, 374, 540, 34, 34, P.ink);
  ctx.fillStyle = P.parchment; ctx.fillRect(362, 528, 24, 24);
  if (st.flags.crankIn) drawItemIcon(ctx, 'crank', 374, 540, 66);
  // bell
  ctx.fillStyle = '#5a3d2b'; ctx.fillRect(1006, 150, 220, 22);
  ctx.fillStyle = P.brass; ctx.beginPath();
  ctx.moveTo(1072, 172); ctx.quadraticCurveTo(1046, 280, 1026, 330);
  ctx.lineTo(1206, 330); ctx.quadraticCurveTo(1186, 280, 1160, 172); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.brassDark; ctx.fillRect(1020, 330, 192, 18);
  blob(ctx, 1116, 366, 18, 18, P.ink);
  if (dawn) { ctx.strokeStyle = 'rgba(255,243,196,.8)'; ctx.lineWidth = 4;
    for (const r of [120, 160]) { ctx.beginPath(); ctx.arc(1116, 300, r + Math.sin(t * 3) * 6, -.6, 2.2); ctx.stroke(); } }
  archedDoor(ctx, 66, 336, 116, 310, '#5b3a6e');
  plankFloor(ctx, 646, '#7d5636', '#54381f');
  speckle(ctx, 13579, 700, 0, 0, VIEW.w, VIEW.stripY, .04);
}

export function paintRoom(ctx, room, st, t) {
  ({ workshop: paintWorkshop, garden: paintGarden,
     greenhouse: paintGreenhouse, tower: paintTower })[room](ctx, st, t);
}

export function drawBram(ctx, x, y, t) {
  const blink = (t % 3.7) > 3.55;
  blob(ctx, x, y + 52, 52, 58, '#6e5638');           // body
  blob(ctx, x, y + 66, 34, 40, '#e8d5a8');           // belly
  blob(ctx, x, y, 46, 42, '#7d6544');                // head
  ctx.fillStyle = '#7d6544';                          // ear tufts
  for (const d of [-1, 1]) { ctx.beginPath();
    ctx.moveTo(x + d * 30, y - 30); ctx.lineTo(x + d * 52, y - 66); ctx.lineTo(x + d * 12, y - 40);
    ctx.closePath(); ctx.fill(); }
  blob(ctx, x - 18, y - 4, 17, 17, P.parchment); blob(ctx, x + 18, y - 4, 17, 17, P.parchment);
  if (blink) { ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
    for (const d of [-18, 18]) { ctx.beginPath(); ctx.moveTo(x + d - 10, y - 4); ctx.lineTo(x + d + 10, y - 4); ctx.stroke(); } }
  else { blob(ctx, x - 18, y - 4, 7, 7, P.ink); blob(ctx, x + 18, y - 4, 7, 7, P.ink); }
  ctx.fillStyle = P.brass; ctx.beginPath();           // beak
  ctx.moveTo(x - 9, y + 12); ctx.lineTo(x + 9, y + 12); ctx.lineTo(x, y + 28); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 3.5;    // spectacles
  ctx.beginPath(); ctx.arc(x - 18, y - 4, 21, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 18, y - 4, 21, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 39, y - 8); ctx.lineTo(x - 52, y - 18); ctx.stroke();
  // scarf + wing
  ctx.fillStyle = P.rose; ctx.fillRect(x - 34, y + 30, 68, 16);
  ctx.fillRect(x + 18, y + 42, 18, 44 + Math.sin(t * 2) * 3);
  blob(ctx, x - 50, y + 62, 18, 42, '#5f4a2e');
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 5;  // feet on fountain rim
  for (const d of [-18, 18]) { ctx.beginPath(); ctx.moveTo(x + d, y + 104); ctx.lineTo(x + d, y + 118); ctx.stroke(); }
}

export function drawMiso(ctx, x, y, t, happy) {
  const tail = Math.sin(t * (happy ? 5 : 2)) * (happy ? 14 : 6);
  blob(ctx, x, y + 26, 52, 30, '#3a3350');            // loaf body
  blob(ctx, x - 44, y + 6, 27, 24, '#453d5e');       // head
  ctx.fillStyle = '#453d5e';
  for (const d of [-16, 12]) { ctx.beginPath();
    ctx.moveTo(x - 44 + d, y - 12); ctx.lineTo(x - 44 + d + 4, y - 36); ctx.lineTo(x - 44 + d + 16, y - 12);
    ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = '#3a3350'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 48, y + 34);
  ctx.quadraticCurveTo(x + 92, y + 30, x + 88 + tail, y - 22); ctx.stroke();
  if (happy) { ctx.strokeStyle = P.parchment; ctx.lineWidth = 3.5;
    for (const d of [-12, 10]) { ctx.beginPath(); ctx.arc(x - 44 + d, y + 4, 7, 3.4, 6); ctx.stroke(); } }
  else { blob(ctx, x - 56, y + 2, 4.5, 6, '#a8d97a'); blob(ctx, x - 34, y + 2, 4.5, 6, '#a8d97a'); }
  blob(ctx, x - 70, y + 14, 5, 4, P.rose);            // nose
  ctx.strokeStyle = 'rgba(255,246,221,.7)'; ctx.lineWidth = 2;
  for (const d of [-8, 0, 8]) { ctx.beginPath();
    ctx.moveTo(x - 68, y + 14 + d * .5); ctx.lineTo(x - 96, y + 10 + d); ctx.stroke(); }
  if (happy) { ctx.fillStyle = P.rose; ctx.font = '20px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('♥', x - 30, y - 44 + Math.sin(t * 4) * 4); }
}

export function drawMoth(ctx, x, y, t, scale = 1) {
  const flap = Math.sin(t * 14) * .55;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  blob(ctx, 0, 0, 26, 26, 'rgba(255,214,120,.35)');
  for (const d of [-1, 1]) {
    ctx.save(); ctx.rotate(d * (.5 + flap * .4));
    blob(ctx, d * 20, -6, 22, 13, '#f3e5c3'); ctx.restore();
  }
  blob(ctx, 0, 2, 7, 15, P.brassDark);
  ctx.restore();
}

export function drawWren(ctx, x, y, facing, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 6 : Math.sin(walkPhase * .12) * 2;
  const swing = moving ? Math.sin(walkPhase) * 22 : 0;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(facing, 1);
  blob(ctx, 0, bob + 4, 44, 10, P.shadow);
  // legs + boots
  ctx.strokeStyle = '#3c2750'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -78); ctx.lineTo(-6 + swing, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -78); ctx.lineTo(10 - swing, -8); ctx.stroke();
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(-16 + swing, -14, 26, 11); ctx.fillRect(0 - swing, -14, 26, 11);
  // coat (teal, brass buttons) — silhouette reads at a glance
  ctx.fillStyle = P.teal; ctx.beginPath();
  ctx.moveTo(-30, -196); ctx.quadraticCurveTo(34, -206, 36, -150);
  ctx.lineTo(44, -66); ctx.quadraticCurveTo(0, -48, -40, -66);
  ctx.lineTo(-34, -150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.tealDark; ctx.fillRect(-40, -84, 84, 16);
  for (let i = 0; i < 3; i++) blob(ctx, 16, -168 + i * 30, 5, 5, P.brass);
  // satchel
  ctx.fillStyle = '#a85f3d'; ctx.fillRect(-52, -118, 40, 46);
  ctx.fillStyle = '#8a4a2e'; ctx.fillRect(-52, -118, 40, 16);
  blob(ctx, -32, -104, 6, 6, P.brass);
  // arms
  ctx.strokeStyle = P.tealDark; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(24, -182); ctx.lineTo(40 - swing * .7, -104); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-24, -182); ctx.lineTo(-38 + swing * .7, -108); ctx.stroke();
  blob(ctx, 42 - swing * .7, -100, 9, 9, '#e8b08a'); blob(ctx, -40 + swing * .7, -104, 9, 9, '#e8b08a');
  // scarf
  ctx.fillStyle = P.rose; ctx.fillRect(-22, -214, 52, 18);
  ctx.fillRect(-30, -200, 16, 52 + (moving ? Math.sin(walkPhase) * 6 : 0));
  // head + hair bun + goggles
  blob(ctx, 4, -240, 30, 32, '#e8b08a');
  ctx.fillStyle = '#5a3421'; ctx.beginPath(); ctx.arc(0, -252, 31, Math.PI * .95, Math.PI * 2.05); ctx.fill();
  blob(ctx, -26, -272, 15, 15, '#5a3421');
  ctx.fillRect(-30, -262, 12, 58);
  blob(ctx, 20, -238, 4.5, 5.5, P.ink);               // eye
  ctx.strokeStyle = '#b06a4a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(18, -222, 8, .3, 2.2); ctx.stroke(); // smile
  blob(ctx, 26, -226, 7, 5, 'rgba(198,93,123,.55)');  // cheek
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 5;   // goggles on forehead
  ctx.beginPath(); ctx.arc(14, -264, 13, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(-14, -266, 11, 0, 7); ctx.stroke();
  blob(ctx, 14, -264, 9, 9, 'rgba(127,178,201,.75)');
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, size) {
  ctx.save(); ctx.translate(x, y); const u = size / 40; ctx.scale(u, u);
  if (id === 'magnet' || id === 'magnetString') {
    if (id === 'magnetString') { ctx.strokeStyle = P.parchment; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -38); ctx.quadraticCurveTo(10, -20, 0, -8); ctx.stroke(); }
    ctx.lineWidth = 15; ctx.lineCap = 'butt';
    ctx.strokeStyle = '#c6453a'; ctx.beginPath(); ctx.arc(0, 2, 20, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = '#c6453a';
    ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(-20, 24); ctx.moveTo(20, 2); ctx.lineTo(20, 24); ctx.stroke();
    ctx.fillStyle = '#e8e2d4'; ctx.fillRect(-28, 18, 16, 12); ctx.fillRect(12, 18, 16, 12);
  } else if (id === 'string') {
    ctx.strokeStyle = P.parchment; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, 24 - i * 6, i, i + 4.6); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(18, 16); ctx.quadraticCurveTo(38, 30, 30, 42); ctx.stroke();
  } else if (id === 'gear') {
    gearShape(ctx, 0, 0, 30, 12, P.brass);
  } else if (id === 'oil') {
    ctx.fillStyle = P.teal; ctx.beginPath();
    ctx.moveTo(-22, 34); ctx.lineTo(-22, -6); ctx.quadraticCurveTo(0, -26, 22, -6);
    ctx.lineTo(22, 34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(14, -14); ctx.lineTo(38, -38); ctx.stroke();
    blob(ctx, 40, -40, 5, 7, '#f7c873');
    ctx.fillStyle = P.parchment; ctx.font = '700 17px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 18);
  } else if (id === 'key') {
    ctx.strokeStyle = P.brass; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(-18, -14, 15, 0, 7); ctx.stroke();
    ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-7, -3); ctx.lineTo(30, 34); ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(18, 22); ctx.lineTo(32, 12); ctx.moveTo(28, 32); ctx.lineTo(40, 22); ctx.stroke();
  } else if (id === 'crank') {
    ctx.strokeStyle = '#8d93a8'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, 26); ctx.lineTo(2, -6); ctx.lineTo(2, -30); ctx.stroke();
    ctx.strokeStyle = '#a85f3d'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(2, -30); ctx.lineTo(34, -30); ctx.stroke();
    blob(ctx, -30, 26, 11, 11, P.brassDark);
  } else if (id === 'moth') {
    drawMoth(ctx, 0, 0, 1.2, 1.15);
  }
  ctx.restore();
}
