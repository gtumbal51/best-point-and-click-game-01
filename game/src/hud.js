// The in-fiction HUD: parchment dialogue plate, inventory strip with
// painted item icons, journal, goal ribbon, hover labels and cursor.
import { PALETTE as P, FONT, VIEW, ITEMS, GOAL_TEXT } from './config.js';
import { drawItemIcon } from './paint.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function wrapText(ctx, text, maxW) {
  const words = text.split(' '), lines = []; let line = '';
  for (const word of words) {
    if (ctx.measureText(line + ' ' + word).width > maxW && line) { lines.push(line); line = word; }
    else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  return lines;
}
export function drawGoalRibbon(ctx, roomName, won) {
  ctx.fillStyle = 'rgba(36,26,51,.82)'; roundRect(ctx, 22, 18, 560, 64, 14); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2.5; roundRect(ctx, 22, 18, 560, 64, 14); ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = P.brass; ctx.font = FONT.head;
  ctx.fillText(roomName, 42, 48);
  ctx.fillStyle = P.parchment; ctx.font = FONT.small;
  ctx.fillText(won ? 'The Grand Clock ticks. Dawn festival saved!' : GOAL_TEXT, 42, 72);
}
export function drawDialogue(ctx, dialogue, t) {
  if (!dialogue) return;
  const { speaker, text, choices } = dialogue;
  const h = choices ? 196 : 118, y = VIEW.stripY - h - 14;
  ctx.fillStyle = 'rgba(243,229,195,.97)'; roundRect(ctx, 120, y, 1040, h, 18); ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 4; roundRect(ctx, 120, y, 1040, h, 18); ctx.stroke();
  ctx.fillStyle = speaker === 'Bram' ? P.plum : speaker === 'Miso' ? '#a34a63' : P.tealDark;
  roundRect(ctx, 148, y - 20, ctx.measureText(speaker).width + 92, 40, 12); ctx.fill();
  ctx.fillStyle = P.cream; ctx.font = FONT.head; ctx.textAlign = 'left';
  ctx.fillText(speaker, 172, y + 9);
  ctx.fillStyle = P.ink; ctx.font = FONT.body;
  wrapText(ctx, text, 960).slice(0, 2).forEach((line, i) => ctx.fillText(line, 160, y + 52 + i * 30));
  if (choices) {
    choices.forEach((choice, i) => {
      const cy = y + 108 + i * 40;
      const hot = dialogue.hoverChoice === i;
      ctx.fillStyle = hot ? P.brass : 'rgba(91,58,110,.14)';
      roundRect(ctx, 156, cy - 26, 700, 34, 10); ctx.fill();
      ctx.fillStyle = hot ? P.ink : P.plumDark; ctx.font = '600 19px Georgia,serif';
      ctx.fillText(`${i + 1}.  ${choice.label}`, 176, cy - 2);
    });
  } else {
    ctx.fillStyle = P.brassDark; ctx.font = FONT.small; ctx.textAlign = 'right';
    ctx.fillText('click to continue ▾', 1128, y + h - 16 + Math.sin(t * 4) * 2);
  }
}
export const INV = { x: 330, y: VIEW.stripY + 12, slot: 76, gap: 12 };
export function inventorySlotAt(mx, my, count) {
  for (let i = 0; i < count; i++) {
    const x = INV.x + i * (INV.slot + INV.gap);
    if (mx >= x && mx <= x + INV.slot && my >= INV.y && my <= INV.y + INV.slot) return i;
  }
  return -1;
}
export function drawInventoryStrip(ctx, state, hoverItem) {
  ctx.fillStyle = '#241a33'; ctx.fillRect(0, VIEW.stripY, VIEW.w, VIEW.h - VIEW.stripY);
  ctx.fillStyle = P.brass; ctx.fillRect(0, VIEW.stripY, VIEW.w, 4);
  ctx.textAlign = 'left'; ctx.fillStyle = P.brass; ctx.font = FONT.head;
  ctx.fillText('Satchel', 36, VIEW.stripY + 44);
  ctx.fillStyle = 'rgba(243,229,195,.75)'; ctx.font = FONT.small;
  ctx.fillText(state.selected
    ? `Using: ${ITEMS[state.selected].name} — click a hotspot or item`
    : 'Click a hotspot · H hints · J journal · N mute', 36, VIEW.stripY + 72);
  state.inventory.forEach((id, i) => {
    const x = INV.x + i * (INV.slot + INV.gap);
    const active = state.selected === id || hoverItem === i;
    ctx.fillStyle = active ? '#5b3a6e' : '#37294d';
    roundRect(ctx, x, INV.y, INV.slot, INV.slot, 14); ctx.fill();
    ctx.strokeStyle = state.selected === id ? P.brass : 'rgba(217,164,65,.5)';
    ctx.lineWidth = state.selected === id ? 4 : 2;
    roundRect(ctx, x, INV.y, INV.slot, INV.slot, 14); ctx.stroke();
    drawItemIcon(ctx, id, x + INV.slot / 2, INV.y + INV.slot / 2, 33);
  });
  if (!state.inventory.length) {
    ctx.fillStyle = 'rgba(243,229,195,.55)'; ctx.font = FONT.body;
    ctx.fillText('(empty — the drawer might help)', INV.x + 8, INV.y + 48);
  }
  const shown = hoverItem >= 0 ? state.inventory[hoverItem] : state.selected;
  if (shown && ITEMS[shown]) {
    ctx.textAlign = 'right'; ctx.fillStyle = P.parchment; ctx.font = '600 19px Georgia,serif';
    ctx.fillText(ITEMS[shown].name, 1244, VIEW.stripY + 40);
    ctx.fillStyle = 'rgba(243,229,195,.7)'; ctx.font = FONT.small;
    ctx.fillText(ITEMS[shown].blurb, 1244, VIEW.stripY + 66);
  }
}
export function drawHotspotLabel(ctx, hotspot, mx, my) {
  ctx.font = FONT.label;
  const w = ctx.measureText(hotspot.label).width + 34;
  const x = Math.min(Math.max(mx - w / 2, 10), VIEW.w - w - 10), y = my - 58;
  ctx.fillStyle = 'rgba(36,26,51,.92)'; roundRect(ctx, x, y, w, 38, 12); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2; roundRect(ctx, x, y, w, 38, 12); ctx.stroke();
  ctx.fillStyle = P.parchment; ctx.textAlign = 'center';
  ctx.fillText(hotspot.label, x + w / 2, y + 25);
}
export function drawSparkles(ctx, hotspots, t) {
  for (const h of hotspots) {
    const x = h.x + h.w / 2, y = h.y + 26 + Math.sin(t * 2.6 + h.x) * 5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.8 + h.x);
    ctx.fillStyle = 'rgba(255,214,120,.9)';
    ctx.beginPath();
    ctx.moveTo(0, -11); ctx.quadraticCurveTo(2.5, -2.5, 11, 0);
    ctx.quadraticCurveTo(2.5, 2.5, 0, 11); ctx.quadraticCurveTo(-2.5, 2.5, -11, 0);
    ctx.quadraticCurveTo(-2.5, -2.5, 0, -11); ctx.fill(); ctx.restore();
  }
}
export function drawJournal(ctx, journal) {
  ctx.fillStyle = 'rgba(20,12,34,.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = P.parchment; roundRect(ctx, 330, 110, 620, 520, 20); ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 5; roundRect(ctx, 330, 110, 620, 520, 20); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = P.plumDark; ctx.font = FONT.title;
  ctx.font = '700 40px Georgia,serif'; ctx.fillText("Wren's Journal", 640, 182);
  ctx.textAlign = 'left'; ctx.fillStyle = P.ink; ctx.font = FONT.body;
  journal.slice(-9).forEach((entry, i) => {
    wrapText(ctx, '· ' + entry, 520).slice(0, 2)
      .forEach((line, j) => ctx.fillText(line, 386, 244 + i * 42 + j * 26));
  });
  ctx.textAlign = 'center'; ctx.fillStyle = P.brassDark; ctx.font = FONT.small;
  ctx.fillText('J or click to close', 640, 600);
}
export function drawTitleCard(ctx, t) {
  ctx.fillStyle = 'rgba(20,12,34,.55)'; ctx.fillRect(0, 0, VIEW.w, VIEW.stripY);
  ctx.textAlign = 'center';
  ctx.fillStyle = P.cream; ctx.font = '700 72px Georgia,serif';
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18;
  ctx.fillText("The Clockmaker's Garden", 640, 300);
  ctx.shadowBlur = 0; ctx.font = 'italic 27px Georgia,serif'; ctx.fillStyle = P.parchment;
  ctx.fillText('a point & click tale of one stopped clock', 640, 348);
  ctx.font = FONT.body; ctx.fillStyle = P.brass;
  ctx.fillText(`— click to begin —`, 640, 430 + Math.sin(t * 3) * 4);
}
export function drawWinBanner(ctx, t) {
  ctx.fillStyle = 'rgba(36,26,51,.86)'; roundRect(ctx, 290, 96, 700, 128, 20); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 4; roundRect(ctx, 290, 96, 700, 128, 20); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = P.brass; ctx.font = '700 44px Georgia,serif';
  ctx.fillText('☀ Dawn Festival Saved ☀', 640, 158);
  ctx.fillStyle = P.parchment; ctx.font = FONT.body;
  ctx.fillText('The Grand Clock ticks, Bram hoots, Miso approves. (R to play again)', 640, 198);
}
export function drawCursor(ctx, mx, my, mode, t) {
  ctx.save(); ctx.translate(mx, my);
  ctx.strokeStyle = P.brass; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, mode === 'hot' ? 17 + Math.sin(t * 6) * 2 : 12, 0, 7); ctx.stroke();
  ctx.fillStyle = P.cream; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, 7); ctx.fill();
  if (mode === 'hot') {
    ctx.fillStyle = P.brass;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + t * 2;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 24, Math.sin(a) * 24, 3, 0, 7); ctx.fill();
    }
  } else if (mode === 'exit') {
    ctx.fillStyle = P.brass; ctx.font = '700 20px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('➜', 0, -20);
  }
  ctx.restore();
}
