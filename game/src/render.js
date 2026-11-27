// Gobble Dash renderer: every pixel is drawn with canvas shapes, no images and
// no emoji, so the game looks the same in any browser. The view is a fixed
// 960x640 logical area scaled to the window.

import { VIEW, PALETTE, STAGES, ESCAPE_DISTANCE, TURKEY, FONT } from './config.js';

const STAGE_SKY = ['skyFarm', 'skyBarn', 'skyKitchen', 'skyForest'];
const STAGE_GROUND = ['groundFarm', 'groundBarn', 'groundKitchen', 'groundForest'];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size, y + size * 0.1, x - size * 0.55, y - size * 0.7, x, y - size * 0.15);
  ctx.bezierCurveTo(x + size * 0.55, y - size * 0.7, x + size, y + size * 0.1, x, y + size * 0.9);
  ctx.closePath();
  ctx.fillStyle = filled ? PALETTE.turkeyWattle : 'rgba(255,255,255,0.25)';
  ctx.fill();
}

function drawTurkey(ctx, x, feetY, time, sliding, grace, running) {
  const bob = running ? Math.sin(time * 14) * 2 : 0;
  const bodyY = feetY - 26 + bob;
  ctx.save();
  if (grace > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;

  // Tail fan.
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    const tx = x + 23 + Math.cos(angle) * 26;
    const ty = bodyY - 6 + Math.sin(angle) * 26;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 9, 20, angle + Math.PI / 2, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.turkeyTail[i % PALETTE.turkeyTail.length];
    ctx.fill();
  }

  // Body.
  ctx.beginPath();
  ctx.ellipse(x + 23, bodyY, 26, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.fill();

  // Wing.
  ctx.beginPath();
  ctx.ellipse(x + 18, bodyY + 2, 14, 10, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.fill();

  // Head and neck.
  ctx.beginPath();
  ctx.arc(x + 40, bodyY - 26, 12, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.fill();
  // Beak.
  ctx.beginPath();
  ctx.moveTo(x + 50, bodyY - 28);
  ctx.lineTo(x + 62, bodyY - 24);
  ctx.lineTo(x + 50, bodyY - 20);
  ctx.closePath();
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.fill();
  // Wattle.
  ctx.beginPath();
  ctx.ellipse(x + 48, bodyY - 16, 4, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.fill();
  // Eye.
  ctx.beginPath();
  ctx.arc(x + 43, bodyY - 29, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = '#222';
  ctx.fill();

  // Legs.
  const legSwing = running ? Math.sin(time * 14) * 8 : 0;
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 14, bodyY + 18);
  ctx.lineTo(x + 14 + legSwing, feetY);
  ctx.moveTo(x + 30, bodyY + 18);
  ctx.lineTo(x + 30 - legSwing, feetY);
  ctx.stroke();

  ctx.restore();
}

function drawFarmer(ctx, x, feetY, time) {
  const bob = Math.sin(time * 12) * 2;
  const bodyY = feetY - 40 + bob;
  ctx.save();
  // Legs.
  const swing = Math.sin(time * 12) * 10;
  ctx.strokeStyle = PALETTE.farmerPants;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 18, bodyY + 22);
  ctx.lineTo(x + 18 + swing, feetY);
  ctx.moveTo(x + 32, bodyY + 22);
  ctx.lineTo(x + 32 - swing, feetY);
  ctx.stroke();
  // Body (overalls).
  ctx.beginPath();
  ctx.ellipse(x + 25, bodyY, 20, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerPants;
  ctx.fillRect(x + 8, bodyY + 4, 34, 18);
  // Arms reaching forward.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 38, bodyY - 4);
  ctx.lineTo(x + 56, bodyY + 2);
  ctx.stroke();
  // Head.
  ctx.beginPath();
  ctx.arc(x + 25, bodyY - 30, 13, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.fill();
  // Straw hat.
  ctx.beginPath();
  ctx.ellipse(x + 25, bodyY - 38, 22, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 25, bodyY - 42, 12, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.fill();
  // Pitchfork in hand.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 56, bodyY + 2);
  ctx.lineTo(x + 66, bodyY - 34);
  ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 66, bodyY - 34);
  ctx.lineTo(x + 60, bodyY - 48);
  ctx.moveTo(x + 66, bodyY - 34);
  ctx.lineTo(x + 66, bodyY - 50);
  ctx.moveTo(x + 66, bodyY - 34);
  ctx.lineTo(x + 72, bodyY - 48);
  ctx.stroke();
  ctx.restore();
}

function drawObstacle(ctx, ob) {
  const groundY = VIEW.groundY;
  if (ob.type === 'fence') {
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(ob.x, groundY - 64, 6, 64);
    ctx.fillRect(ob.x + 20, groundY - 64, 6, 64);
    ctx.fillRect(ob.x - 4, groundY - 58, 34, 7);
    ctx.fillRect(ob.x - 4, groundY - 34, 34, 7);
  } else if (ob.type === 'bale') {
    ctx.beginPath();
    ctx.arc(ob.x + 27, groundY - 34, 34, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.hay;
    ctx.fill();
    ctx.strokeStyle = '#c9a53a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ob.x + 27, groundY - 34, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ob.x + 27, groundY - 34, 12, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ob.type === 'knife') {
    ctx.save();
    ctx.translate(ob.x + 32, groundY - 13);
    ctx.rotate(-0.12);
    ctx.beginPath();
    ctx.moveTo(-32, -8);
    ctx.lineTo(18, -8);
    ctx.lineTo(32, 0);
    ctx.lineTo(18, 8);
    ctx.lineTo(-32, 8);
    ctx.closePath();
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-34, -8, 14, 16);
    ctx.restore();
  } else if (ob.type === 'oven') {
    roundRect(ctx, ob.x, groundY - 112, 92, 112, 8);
    ctx.fillStyle = PALETTE.oven;
    ctx.fill();
    roundRect(ctx, ob.x + 12, groundY - 92, 68, 56, 6);
    ctx.fillStyle = PALETTE.ovenDoor;
    ctx.fill();
    ctx.fillStyle = '#e8912d';
    ctx.beginPath();
    ctx.arc(ob.x + 46, groundY - 64, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(ob.x + 46, groundY - 64, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e5534b';
    ctx.font = 'bold 15px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', ob.x + 46, groundY - 100);
  } else if (ob.type === 'branch') {
    ctx.fillStyle = PALETTE.branch;
    ctx.fillRect(ob.x - 10, groundY - 100, 104, 12);
    ctx.beginPath();
    ctx.ellipse(ob.x + 42, groundY - 88, 34, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#4e7a3a';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ob.x + 20, groundY - 94, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPickup(ctx, pk) {
  const y = VIEW.groundY - pk.y;
  if (pk.kind === 'corn') {
    ctx.save();
    ctx.translate(pk.x, y);
    ctx.rotate(0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.corn;
    ctx.fill();
    ctx.strokeStyle = '#d9a521';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 5, -12);
      ctx.lineTo(i * 5, 12);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.moveTo(pk.x - 14, y + 8);
    ctx.lineTo(pk.x + 14, y + 8);
    ctx.lineTo(pk.x + 8, y - 8);
    ctx.closePath();
    ctx.fillStyle = PALETTE.pie;
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(pk.x, y - 8, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBackground(ctx, state, time) {
  const stage = state.stage;
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.groundY);
  sky.addColorStop(0, PALETTE[STAGE_SKY[stage]]);
  sky.addColorStop(1, '#fbe8c8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.groundY);

  // Sun, low on the left so it never sits behind the HUD bar.
  ctx.beginPath();
  ctx.arc(120, 165, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3c4';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(120, 165, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe27a';
  ctx.fill();

  // Drifting clouds.
  const scroll = state.distance * 4;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 280 - scroll * 0.3) % 1100 + 1100) % 1100 - 60;
    const cy = 60 + i * 36;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant hills and trees, parallax.
  const hills = state.distance * 8;
  ctx.fillStyle = stage === 3 ? '#3e6b2e' : '#a86b2f';
  for (let i = 0; i < 6; i++) {
    const hx = ((i * 220 - hills * 0.5) % 1200 + 1200) % 1200 - 100;
    ctx.beginPath();
    ctx.arc(hx, VIEW.groundY, 130, Math.PI, 0);
    ctx.fill();
  }

  // Stage dressing.
  if (stage === 0 || stage === 1) {
    // Barn silhouette on the horizon.
    const bx = ((420 - state.distance * 10) % 1400 + 1400) % 1400 - 200;
    ctx.fillStyle = '#8a3b2e';
    ctx.fillRect(bx, VIEW.groundY - 110, 150, 110);
    ctx.beginPath();
    ctx.moveTo(bx - 10, VIEW.groundY - 110);
    ctx.lineTo(bx + 75, VIEW.groundY - 160);
    ctx.lineTo(bx + 160, VIEW.groundY - 110);
    ctx.closePath();
    ctx.fillStyle = '#6e2e22';
    ctx.fill();
    ctx.fillStyle = '#fbe8c8';
    ctx.fillRect(bx + 55, VIEW.groundY - 70, 40, 70);
  }
  if (stage === 2) {
    // Kitchen window and hanging pots.
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(60, 90, 150, 120);
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 6;
    ctx.strokeRect(60, 90, 150, 120);
    ctx.beginPath();
    ctx.moveTo(135, 90);
    ctx.lineTo(135, 210);
    ctx.moveTo(60, 150);
    ctx.lineTo(210, 150);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const px = 300 + i * 90;
      ctx.beginPath();
      ctx.arc(px, 70, 22, 0, Math.PI);
      ctx.fillStyle = '#3a3a42';
      ctx.fill();
    }
  }
  if (stage === 3) {
    // Forest trunks.
    ctx.fillStyle = '#3a5a28';
    for (let i = 0; i < 5; i++) {
      const tx = ((i * 240 - state.distance * 12) % 1200 + 1200) % 1200 - 80;
      ctx.fillRect(tx, VIEW.groundY - 220, 26, 220);
      ctx.beginPath();
      ctx.arc(tx + 13, VIEW.groundY - 240, 60, 0, Math.PI * 2);
      ctx.fillStyle = '#2e4d22';
      ctx.fill();
      ctx.fillStyle = '#3a5a28';
    }
  }

  // Ground.
  ctx.fillStyle = PALETTE[STAGE_GROUND[stage]];
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  const dash = state.distance * 18;
  for (let i = 0; i < 12; i++) {
    const gx = ((i * 100 - dash) % 1100 + 1100) % 1100 - 60;
    ctx.fillRect(gx, VIEW.groundY + 26, 46, 5);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 4);
}

function drawHud(ctx, state) {
  // Top bar.
  ctx.fillStyle = 'rgba(43,33,24,0.82)';
  roundRect(ctx, 12, 12, 936, 64, 12);
  ctx.fill();

  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 26px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillText('SCORE ' + state.score, 28, 52);

  ctx.font = 'bold 22px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(Math.floor(state.distance) + ' m', 480, 50);
  ctx.font = '16px ' + FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(STAGES[state.stage].name + '  ·  ' + Math.floor(state.distance) + ' / ' + ESCAPE_DISTANCE + ' m', 480, 68);

  // Hearts.
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, 880 + i * 28, 34, 11, i < state.lives);
  }

  // Escape progress bar.
  const progress = Math.min(1, state.distance / ESCAPE_DISTANCE);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, 12, 84, 936, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, 12, 84, 936 * progress, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 13px ' + FONT;
  ctx.textAlign = 'right';
  ctx.fillText('FOREST FREEDOM', 948, 80);

  // Combo.
  if (state.combo > 1) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 20px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText('COMBO x' + state.combo, 28, 116);
  }
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawPopups(ctx, state) {
  ctx.textAlign = 'center';
  for (const p of state.popups) {
    ctx.globalAlpha = 1 - p.age / 1.1;
    ctx.fillStyle = p.color;
    ctx.font = 'bold 22px ' + FONT;
    ctx.fillText(p.text, p.x, p.y - p.age * 40);
  }
  ctx.globalAlpha = 1;
}

function overlay(ctx, alpha, title, lines, accent) {
  ctx.fillStyle = 'rgba(20,14,8,' + alpha + ')';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent || PALETTE.text;
  ctx.font = 'bold 64px ' + FONT;
  ctx.fillText(title, VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '24px ' + FONT;
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW.width / 2, 310 + i * 38);
  });
}

export function draw(ctx, state, time) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawBackground(ctx, state, time);

  const running = state.phase === 'playing' || state.phase === 'title';
  const feetY = VIEW.groundY - state.turkeyY;

  for (const pk of state.pickups) drawPickup(ctx, pk);
  for (const ob of state.obstacles) drawObstacle(ctx, ob);

  // The farmer chases from behind.
  if (state.phase === 'playing' || state.phase === 'title' || state.phase === 'caught') {
    const farmerX = TURKEY.x - state.farmerGap - 40;
    if (farmerX > -90) drawFarmer(ctx, farmerX, VIEW.groundY, time);
  }

  drawTurkey(ctx, TURKEY.x, feetY, time, state.sliding > 0, state.grace, running);
  drawParticles(ctx, state);
  drawPopups(ctx, state);

  if (state.phase === 'playing' || state.phase === 'paused') {
    drawHud(ctx, state);
  }

  if (state.phase === 'title') {
    overlay(ctx, 0.45, 'GOBBLE DASH', [
      'A turkey escapes Thanksgiving dinner.',
      'Jump the fences, dodge the knives, outrun the farmer.',
      'SPACE or CLICK to run  ·  DOWN to slide  ·  P to pause',
    ]);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 22px ' + FONT;
    ctx.fillText('Best score: ' + state.best, VIEW.width / 2, 440);
  } else if (state.phase === 'paused') {
    overlay(ctx, 0.55, 'PAUSED', ['Press P to keep running.']);
  } else if (state.phase === 'caught') {
    overlay(ctx, 0.6, 'CAUGHT!', [
      'The farmer got the turkey at ' + Math.floor(state.distance) + ' m.',
      'Score ' + state.score + '  ·  Best ' + state.best,
      'Press R or ENTER to run again.',
    ], PALETTE.danger);
  } else if (state.phase === 'escaped') {
    overlay(ctx, 0.55, 'ESCAPED!', [
      'The turkey reached the forest at ' + Math.floor(state.distance) + ' m.',
      'Score ' + state.score + '  ·  Best ' + state.best,
      'Press R or ENTER to run again.',
    ], PALETTE.gold);
  }
}
