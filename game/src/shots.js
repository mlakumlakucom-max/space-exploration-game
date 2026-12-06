// Screenshot presets: deterministic game states for the three screenshots
// the entry ships with. ?shot=start shows the title screen, ?shot=play a
// busy mid-mission frame, ?shot=end the completed survey. The seed in the
// query keeps the star map identical every time.
import { CONFIG } from './config.js';
import { addLog } from './game.js';

export function applyShot(game, shot, seed) {
  if (shot === 'start') {
    game.state = 'title';
    // Frame the title over the Waystation with the nearest world in view.
    const st = game.world.station;
    let nearest = game.world.planets[0];
    let best = Infinity;
    for (const p of game.world.planets) {
      const d = Math.hypot(p.x - st.x, p.y - st.y);
      if (d < best) { best = d; nearest = p; }
    }
    game.camera.x = (st.x + nearest.x) / 2;
    game.camera.y = (st.y + nearest.y) / 2;
    game.camera.x = Math.max(640, Math.min(CONFIG.worldWidth - 640, game.camera.x));
    game.camera.y = Math.max(400, Math.min(CONFIG.worldHeight - 400, game.camera.y));
    return;
  }
  if (shot === 'play') {
    game.state = 'playing';
    // Put the ship beside Thessaly, mid-scan, with two worlds surveyed.
    const p0 = game.world.planets[0];
    const p1 = game.world.planets[1];
    const p2 = game.world.planets[2];
    p0.scanned = true;
    p1.scanned = true;
    game.surveyed = 2;
    game.resources.water = p0.amount;
    game.resources.ferrite = p1.amount;
    game.resources.crystal = 9;
    game.resources.helium = 6;
    game.score = 2 * CONFIG.scanScore + 320;
    game.timeLeft = 312;
    game.elapsed = 168;
    game.ship.x = p2.x + p2.radius + 60;
    game.ship.y = p2.y - 40;
    game.ship.angle = Math.PI;
    game.ship.vx = -40;
    game.ship.fuel = 62;
    game.ship.hull = 88;
    game.scanTarget = p2;
    p2.scanProgress = 0.62;
    game.camera.x = game.ship.x;
    game.camera.y = game.ship.y;
    game.camera.x = Math.max(640, Math.min(CONFIG.worldWidth - 640, game.camera.x));
    game.camera.y = Math.max(400, Math.min(CONFIG.worldHeight - 400, game.camera.y));
    addLog(game, `Surveyed ${p0.name} (${p0.kind}) — +${p0.amount} Water Ice.`);
    addLog(game, `Surveyed ${p1.name} (${p1.kind}) — +${p1.amount} Ferrite Ore.`);
    addLog(game, 'Collected +4 Xenocrystal.');
    addLog(game, `Approaching ${p2.name} — hold E to scan.`);
    game.toast = `Autopilot: ${p2.name} — ${p2.kind}`;
    game.toastAt = game.elapsed;
    game.__waypoint = { x: p2.x, y: p2.y - p2.radius - 90 };
    return;
  }
  if (shot === 'end') {
    game.state = 'won';
    for (const p of game.world.planets) p.scanned = true;
    game.surveyed = 6;
    game.resources = { water: 32, ferrite: 22, biomass: 16, helium: 20, crystal: 33 };
    game.score = 6 * CONFIG.scanScore + 812;
    game.timeLeft = 96;
    game.elapsed = 384;
    game.endReason = 'All 6 worlds surveyed with 96s to spare (+192 time bonus)';
    game.ship.x = game.world.planets[5].x + 120;
    game.ship.y = game.world.planets[5].y - 60;
    game.camera.x = game.ship.x;
    game.camera.y = game.ship.y;
    game.camera.x = Math.max(640, Math.min(CONFIG.worldWidth - 640, game.camera.x));
    game.camera.y = Math.max(400, Math.min(CONFIG.worldHeight - 400, game.camera.y));
    addLog(game, 'Surveyed Auralis (Crystal World) — +24 Xenocrystal.');
    addLog(game, 'All 6 worlds surveyed. Mission complete!');
    return;
  }
}
