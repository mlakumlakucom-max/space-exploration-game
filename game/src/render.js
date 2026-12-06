// renderGame — draws the whole scene on one canvas: parallax starfield
// and nebulae, planets with bands and rings, the Waystation, asteroids,
// resource nodes, the ship with its engine flame, particles, and the full
// HUD (resources, fuel, hull, timer, minimap, discovery log, objective).
import { CONFIG, RESOURCE_INFO } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPlanet(ctx, p, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.ring) {
    ctx.save();
    ctx.rotate(-0.5);
    ctx.strokeStyle = p.accent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.radius * 1.7, p.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const g = ctx.createRadialGradient(-p.radius * 0.35, -p.radius * 0.35, p.radius * 0.1, 0, 0, p.radius);
  g.addColorStop(0, p.accent);
  g.addColorStop(0.45, p.color);
  g.addColorStop(1, '#0a0a18');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
  ctx.fill();
  // Surface bands, seeded by the planet so they never flicker.
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#ffffff';
  const bands = 3 + (p.seed % 3);
  for (let i = 0; i < bands; i++) {
    const by = -p.radius + ((p.seed + i * 37) % 100) / 100 * p.radius * 2;
    ctx.fillRect(-p.radius, by, p.radius * 2, p.radius * 0.16);
  }
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#000000';
  for (let i = 0; i < p.moons + 1; i++) {
    const cx = ((p.seed + i * 61) % 100) / 100 * p.radius * 1.4 - p.radius * 0.7;
    const cy = ((p.seed + i * 83) % 100) / 100 * p.radius * 1.4 - p.radius * 0.7;
    ctx.beginPath();
    ctx.arc(cx, cy, p.radius * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Moons.
  for (let i = 0; i < p.moons; i++) {
    const a = time * 0.12 + (i * Math.PI * 2) / 3 + p.seed;
    ctx.fillStyle = '#cdd6e4';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * (p.radius + 26), Math.sin(a) * (p.radius + 26), 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Scanned marker or scan ring.
  if (p.scanned) {
    ctx.strokeStyle = '#7dff9a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7dff9a';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('✓ SURVEYED', 0, -p.radius - 18);
  } else if (p.scanProgress > 0) {
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 10, -Math.PI / 2, -Math.PI / 2 + p.scanProgress * Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(p.name.toUpperCase(), 0, p.radius + 30);
  ctx.font = '12px monospace';
  ctx.fillStyle = p.accent;
  ctx.fillText(p.kind, 0, p.radius + 47);
  ctx.restore();
}

function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.invulnerable > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  // Engine flame.
  if (ship.flame > 0.05) {
    const len = 20 + ship.flame * 26 + Math.random() * 6;
    const fg = ctx.createLinearGradient(-14, 0, -14 - len, 0);
    fg.addColorStop(0, '#ffe08a');
    fg.addColorStop(0.5, '#ff7b2f');
    fg.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-13, -6);
    ctx.lineTo(-14 - len, 0);
    ctx.lineTo(-13, 6);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a swept survey-ship silhouette, white with a teal stripe.
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-8, -11);
  ctx.lineTo(-16, -6);
  ctx.lineTo(-16, 6);
  ctx.lineTo(-8, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#19b5a6';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-6, -5);
  ctx.lineTo(-6, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#12233d';
  ctx.beginPath();
  ctx.arc(6, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fd4f0';
  ctx.beginPath();
  ctx.arc(7, -1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, game) {
  const ship = game.ship;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Top-left panel: mission, score, fuel, hull.
  ctx.fillStyle = 'rgba(6, 12, 26, 0.9)';
  roundRect(ctx, 14, 14, 300, 132, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127, 212, 240, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#7fd4f0';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('STARLIGHT DRIFT', 28, 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = '13px monospace';
  ctx.fillText(`SCORE  ${game.score}`, 28, 60);
  ctx.fillText(`SURVEYED  ${game.surveyed} / 6`, 28, 79);
  const mm = Math.floor(game.timeLeft / 60);
  const ss = String(Math.floor(game.timeLeft % 60)).padStart(2, '0');
  ctx.fillStyle = game.timeLeft < 60 ? '#ff6b5e' : '#ffffff';
  ctx.fillText(`TIME  ${mm}:${ss}`, 28, 98);
  // Fuel bar.
  ctx.fillStyle = '#22314d';
  roundRect(ctx, 28, 108, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = ship.fuel < 25 ? '#ff6b5e' : '#ffd94d';
  roundRect(ctx, 28, 108, 150 * (ship.fuel / CONFIG.fuelMax), 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '11px monospace';
  ctx.fillText(`FUEL ${Math.round(ship.fuel)}%`, 186, 117);
  // Hull bar.
  ctx.fillStyle = '#22314d';
  roundRect(ctx, 28, 124, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = ship.hull < 30 ? '#ff6b5e' : '#7dff9a';
  roundRect(ctx, 28, 124, 150 * (ship.hull / CONFIG.hullMax), 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`HULL ${Math.round(ship.hull)}%`, 186, 133);

  // Top-centre objective.
  const next = game.world.planets.find((p) => !p.scanned);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.9)';
  const objText = game.state === 'playing'
    ? (next ? `OBJECTIVE: survey ${next.name} (${next.kind})` : 'OBJECTIVE: all worlds surveyed')
    : 'STARLIGHT DRIFT — survey of the Veridian Reach';
  ctx.font = 'bold 14px monospace';
  const ow = ctx.measureText(objText).width + 32;
  roundRect(ctx, 640 - ow / 2, 14, ow, 34, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127, 212, 240, 0.5)';
  ctx.stroke();
  ctx.fillStyle = '#ffe08a';
  ctx.textAlign = 'center';
  ctx.fillText(objText, 640, 37);

  // Top-right: resources.
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(6, 12, 26, 0.9)';
  roundRect(ctx, 1280 - 314, 14, 300, 132, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127, 212, 240, 0.5)';
  ctx.stroke();
  ctx.fillStyle = '#7fd4f0';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CARGO HOLD', 1280 - 300, 38);
  let ry = 58;
  for (const key of Object.keys(RESOURCE_INFO)) {
    const info = RESOURCE_INFO[key];
    ctx.fillStyle = info.color;
    ctx.beginPath();
    ctx.arc(1280 - 294, ry - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.fillText(`${info.label}: ${game.resources[key]}`, 1280 - 282, ry);
    ry += 17;
  }

  // Minimap, bottom-right.
  const mw = 220;
  const mh = 160;
  const mx = 1280 - mw - 14;
  const my = 800 - mh - 14;
  ctx.fillStyle = 'rgba(6, 12, 26, 0.9)';
  roundRect(ctx, mx, my, mw, mh, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127, 212, 240, 0.5)';
  ctx.stroke();
  const sx = mw / CONFIG.worldWidth;
  const sy = mh / CONFIG.worldHeight;
  for (const p of game.world.planets) {
    ctx.fillStyle = p.scanned ? '#7dff9a' : p.color;
    ctx.beginPath();
    ctx.arc(mx + p.x * sx, my + p.y * sy, p.scanned ? 5 : 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(mx + game.world.station.x * sx - 3, my + game.world.station.y * sy - 3, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mx + ship.x * sx, my + ship.y * sy, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(mx + ship.x * sx, my + ship.y * sy, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '10px monospace';
  ctx.fillText('VERIDIAN REACH — MAP', mx + 8, my + 14);

  // Discovery log, bottom-left.
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(6, 12, 26, 0.9)';
  const logH = 24 + game.log.length * 18;
  roundRect(ctx, 14, 800 - 14 - logH, 560, logH, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127, 212, 240, 0.35)';
  ctx.stroke();
  ctx.fillStyle = '#7fd4f0';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('DISCOVERY LOG', 28, 800 - 14 - logH + 17);
  ctx.font = '12px monospace';
  game.log.forEach((entry, i) => {
    ctx.fillStyle = i === 0 ? '#ffffff' : '#9fb4d8';
    ctx.fillText(entry.text, 28, 800 - 14 - logH + 37 + i * 18);
  });

  // Scan prompt.
  if (game.scanTarget && game.state === 'playing') {
    const p = game.scanTarget;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(6, 12, 26, 0.8)';
    const msg = p.scanProgress > 0
      ? `SCANNING ${p.name}… ${Math.round(p.scanProgress * 100)}% — hold E`
      : `Hold E to scan ${p.name} (${p.kind})`;
    ctx.font = 'bold 15px monospace';
    const tw = ctx.measureText(msg).width + 28;
    roundRect(ctx, 640 - tw / 2, 700, tw, 32, 10);
    ctx.fill();
    ctx.strokeStyle = p.accent;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(msg, 640, 721);
  }

  // Toast.
  if (game.toast && game.elapsed - game.toastAt < 3) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe08a';
    ctx.font = '13px monospace';
    ctx.fillText(game.toast, 640, 660);
  }

  // Controls hint: a pill under the top bars, never over the log.
  const hint = 'WASD / arrows fly · SPACE brake · E scan · click: autopilot / target planet · M mute · R restart';
  ctx.textAlign = 'center';
  ctx.font = '11px monospace';
  const hw = ctx.measureText(hint).width + 28;
  ctx.fillStyle = 'rgba(6, 12, 26, 0.9)';
  roundRect(ctx, 640 - hw / 2, 152, hw, 26, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127, 212, 240, 0.3)';
  ctx.stroke();
  ctx.fillStyle = 'rgba(159, 180, 216, 0.9)';
  ctx.fillText(hint, 640, 169);
}

function drawOverlay(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 20, 0.82)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  if (game.state === 'title') {
    ctx.fillStyle = '#7fd4f0';
    ctx.font = 'bold 58px monospace';
    ctx.fillText('STARLIGHT DRIFT', 640, 240);
    ctx.fillStyle = '#ffe08a';
    ctx.font = '20px monospace';
    ctx.fillText('A survey of the Veridian Reach', 640, 282);
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px monospace';
    ctx.fillText('Pilot the survey ship SV Kestrel across a living star map.', 640, 350);
    ctx.fillText('Scan all 6 worlds, gather their resources, and get home', 640, 376);
    ctx.fillText('before the mission clock runs out. Mind the asteroids —', 640, 402);
    ctx.fillText('and refuel at the Waystation when your tanks run low.', 640, 428);
    ctx.fillStyle = '#7dff9a';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('PRESS ENTER OR CLICK TO LAUNCH', 640, 500);
    ctx.fillStyle = '#9fb4d8';
    ctx.font = '14px monospace';
    ctx.fillText('WASD / arrows — thrust & steer      SPACE — brake      E — scan planet', 640, 548);
    ctx.fillText('Click a planet — autopilot there      Click empty space — set waypoint', 640, 572);
    ctx.fillText('M — mute      R — restart', 640, 596);
  } else {
    const won = game.state === 'won';
    const debrief = game.state === 'debrief';
    ctx.fillStyle = won ? '#7dff9a' : (debrief ? '#ffe08a' : '#ff6b5e');
    ctx.font = 'bold 46px monospace';
    ctx.fillText(
      won ? 'SURVEY COMPLETE' : debrief ? 'MISSION DEBRIEF' : 'MISSION FAILED',
      640, 220,
    );
    ctx.fillStyle = '#ffffff';
    ctx.font = '17px monospace';
    ctx.fillText(game.endReason, 640, 268);
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`FINAL SCORE  ${game.score}`, 640, 330);
    ctx.font = '15px monospace';
    ctx.fillText(`Worlds surveyed: ${game.surveyed} / 6`, 640, 372);
    let ry = 404;
    for (const key of Object.keys(RESOURCE_INFO)) {
      const info = RESOURCE_INFO[key];
      ctx.fillStyle = info.color;
      ctx.fillText(`${info.label}: ${game.resources[key]}`, 640, ry);
      ry += 24;
    }
    ctx.fillStyle = '#7dff9a';
    ctx.font = 'bold 17px monospace';
    ctx.fillText('PRESS ENTER OR R TO FLY AGAIN', 640, ry + 30);
  }
  ctx.restore();
}

export function renderGame(ctx, game, time) {
  const cam = game.camera;
  const viewX = cam.x - 640;
  const viewY = cam.y - 400;

  // Deep space background.
  ctx.fillStyle = '#04061a';
  ctx.fillRect(0, 0, 1280, 800);

  // Nebulae (screen-space, parallax 0.15).
  for (const n of game.world.nebulae) {
    const nx = n.x - viewX * 0.15 - 640 * 0.85;
    const ny = n.y - viewY * 0.15 - 400 * 0.85;
    const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, n.radius);
    g.addColorStop(0, n.color + '88');
    g.addColorStop(1, n.color + '00');
    ctx.fillStyle = g;
    ctx.fillRect(nx - n.radius, ny - n.radius, n.radius * 2, n.radius * 2);
  }

  // Stars (two parallax layers, wrapped across the screen).
  for (const s of game.world.stars) {
    const wrappedX = (((s.x - viewX * s.layer) % CONFIG.worldWidth) + CONFIG.worldWidth) % CONFIG.worldWidth;
    const wrappedY = (((s.y - viewY * s.layer) % CONFIG.worldHeight) + CONFIG.worldHeight) % CONFIG.worldHeight;
    const screenX = (wrappedX / CONFIG.worldWidth) * 1280;
    const screenY = (wrappedY / CONFIG.worldHeight) * 800;
    const alpha = 0.65 + 0.35 * Math.sin(time * 1.4 + s.twinkle);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#dfe9ff';
    ctx.fillRect(screenX, screenY, s.size, s.size);
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(-viewX, -viewY);

  // Waystation.
  const st = game.world.station;
  ctx.save();
  ctx.translate(st.x, st.y);
  ctx.rotate(time * 0.15);
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2a3c5e';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(-26, -4, 52, 8);
  ctx.fillRect(-4, -26, 8, 52);
  ctx.restore();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WAYSTATION — REFUEL', st.x, st.y + 58);

  // Resource nodes.
  for (const n of game.world.nodes) {
    if (n.taken) continue;
    const info = RESOURCE_INFO[n.type];
    const bobY = Math.sin(n.bob * 2) * 4;
    ctx.fillStyle = info.color;
    ctx.save();
    ctx.translate(n.x, n.y + bobY);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
    ctx.globalAlpha = 0.25 + 0.15 * Math.sin(time * 3 + n.bob);
    ctx.strokeStyle = info.color;
    ctx.beginPath();
    ctx.arc(n.x, n.y + bobY, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Fuel pods.
  for (const f of game.world.fuelPods) {
    if (f.taken) continue;
    const bobY = Math.sin(f.bob * 2) * 4;
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(f.x, f.y + bobY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a2e';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('F', f.x, f.y + bobY + 4);
  }

  // Asteroids.
  for (const a of game.world.asteroids) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);
    ctx.fillStyle = `rgb(${Math.round(120 * a.shade)},${Math.round(118 * a.shade)},${Math.round(128 * a.shade)})`;
    ctx.beginPath();
    for (let i = 0; i < a.verts.length; i++) {
      const ang = (i / a.verts.length) * Math.PI * 2;
      const r = a.radius * a.verts[i];
      if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,200,220,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // Planets.
  for (const p of game.world.planets) drawPlanet(ctx, p, time);

  // Autopilot waypoint marker.
  if (game.state === 'playing' && game.__waypoint) {
    const w = game.__waypoint;
    ctx.strokeStyle = 'rgba(127, 212, 240, 0.6)';
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(game.ship.x, game.ship.y);
    ctx.lineTo(w.x, w.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#7fd4f0';
    ctx.beginPath();
    ctx.arc(w.x, w.y, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w.x - 18, w.y);
    ctx.lineTo(w.x + 18, w.y);
    ctx.moveTo(w.x, w.y - 18);
    ctx.lineTo(w.x, w.y + 18);
    ctx.stroke();
  }

  // Particles.
  for (const p of game.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The ship.
  drawShip(ctx, game.ship, time);

  ctx.restore();

  // Scan flash.
  if (game.flash) {
    ctx.globalAlpha = Math.max(0, game.flash.ttl) * 0.5;
    ctx.fillStyle = game.flash.color;
    ctx.fillRect(0, 0, 1280, 800);
    ctx.globalAlpha = 1;
  }

  drawHud(ctx, game);
  if (game.state !== 'playing') drawOverlay(ctx, game);
}
