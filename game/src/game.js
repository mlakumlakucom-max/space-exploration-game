// Starlight Drift — game state: title, flying, survey complete, mission
// failed and debrief. Owns scanning, collisions, pickups, the discovery
// log, scoring and the mission clock.
import { CONFIG, RESOURCE_INFO } from './config.js';
import { buildWorld } from './world.js';
import { createShip, updateShip } from './ship.js';
import { createSound } from './audio.js';
import { consumePresses } from './input.js';

export function createGame(seed) {
  const world = buildWorld(seed);
  const ship = createShip(world.station.x + 150, world.station.y + 40);
  return {
    seed,
    world,
    ship,
    state: 'title', // title | playing | won | lost | debrief
    timeLeft: CONFIG.missionSeconds,
    elapsed: 0,
    score: 0,
    surveyed: 0,
    resources: { water: 0, ferrite: 0, biomass: 0, helium: 0, crystal: 0 },
    log: [],
    particles: [],
    camera: { x: ship.x, y: ship.y },
    flash: null,
    scanTarget: null,
    scanBeepAt: 0,
    endReason: '',
    sound: createSound(),
    toast: '',
    toastAt: 0,
  };
}

export function addLog(game, text) {
  game.log.unshift({ text, at: game.elapsed });
  if (game.log.length > 6) game.log.length = 6;
}

function burst(game, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (0.3 + Math.random() * 0.7) * (speed || 120);
    game.particles.push({
      x, y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.5 + Math.random() * 0.6, max: 1.1,
      size: 1.5 + Math.random() * 2.5,
      color,
    });
  }
}

function startMission(game) {
  game.state = 'playing';
  addLog(game, 'Mission start — survey all 6 worlds of the Veridian Reach.');
  addLog(game, 'Thrust with W / Up. Hold E near a planet to scan it.');
}

export function resetGame(game) {
  const fresh = createGame(game.seed);
  fresh.sound = game.sound;
  Object.assign(game, fresh);
}

export function updateGame(game, input, dt) {
  const pressed = consumePresses(input);
  if (pressed.mute) {
    const muted = game.sound.toggleMute();
    game.toast = muted ? 'Sound muted (M)' : 'Sound on (M)';
    game.toastAt = game.elapsed;
  }

  if (game.state === 'title') {
    if (pressed.enter || input.click) {
      input.click = null;
      startMission(game);
    }
    return;
  }
  if (game.state === 'won' || game.state === 'lost' || game.state === 'debrief') {
    if (pressed.restart || pressed.enter) resetGame(game);
    return;
  }

  // --- playing ---
  game.elapsed += dt;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.state = 'debrief';
    game.endReason = 'Mission clock expired';
    game.sound.lose();
    return;
  }

  // Mouse click: target a planet, or set an autopilot waypoint.
  if (input.click) {
    const wx = game.camera.x - 640 + input.click.x;
    const wy = game.camera.y - 400 + input.click.y;
    input.click = null;
    let hit = null;
    for (const p of game.world.planets) {
      if (Math.hypot(p.x - wx, p.y - wy) < p.radius + 26) { hit = p; break; }
    }
    if (hit) {
      input.targetPlanet = hit;
      input.waypoint = { x: hit.x, y: hit.y - hit.radius - 90 };
      input.autopilot = true;
      game.toast = `Autopilot: ${hit.name} — ${hit.kind}`;
      game.toastAt = game.elapsed;
    } else {
      input.targetPlanet = null;
      input.waypoint = { x: wx, y: wy };
      input.autopilot = true;
    }
  }
  if (input.up || input.left || input.right) {
    input.autopilot = false;
    input.waypoint = null;
  }

  const speed = updateShip(game.ship, input, dt);
  game.sound.setThrust(game.ship.thrusting && game.state === 'playing');

  // Camera follows the ship, clamped to the world.
  const cam = game.camera;
  cam.x += (game.ship.x - cam.x) * Math.min(1, dt * 4);
  cam.y += (game.ship.y - cam.y) * Math.min(1, dt * 4);
  cam.x = Math.max(640, Math.min(CONFIG.worldWidth - 640, cam.x));
  cam.y = Math.max(400, Math.min(CONFIG.worldHeight - 400, cam.y));

  // Engine exhaust particles.
  if (game.ship.thrusting) {
    const bx = game.ship.x - Math.cos(game.ship.angle) * 18;
    const by = game.ship.y - Math.sin(game.ship.angle) * 18;
    game.particles.push({
      x: bx + (Math.random() - 0.5) * 6,
      y: by + (Math.random() - 0.5) * 6,
      vx: -Math.cos(game.ship.angle) * 90 + (Math.random() - 0.5) * 30,
      vy: -Math.sin(game.ship.angle) * 90 + (Math.random() - 0.5) * 30,
      life: 0.35, max: 0.35,
      size: 2 + Math.random() * 2,
      color: Math.random() < 0.5 ? '#ffb347' : '#ff7b2f',
    });
  }

  // --- scanning ---
  let nearest = null;
  let nearestDist = Infinity;
  for (const p of game.world.planets) {
    if (p.scanned) continue;
    const d = Math.hypot(p.x - game.ship.x, p.y - game.ship.y) - p.radius;
    if (d < nearestDist) { nearestDist = d; nearest = p; }
  }
  game.scanTarget = nearest && nearestDist < CONFIG.scanRange ? nearest : null;
  for (const p of game.world.planets) {
    if (p !== game.scanTarget) p.scanProgress = Math.max(0, p.scanProgress - dt * 0.6);
  }
  if (game.scanTarget && input.scan) {
    const p = game.scanTarget;
    p.scanProgress += dt / CONFIG.scanSeconds;
    if (game.elapsed - game.scanBeepAt > 0.35) {
      game.scanBeepAt = game.elapsed;
      game.sound.scanTick();
    }
    if (p.scanProgress >= 1) {
      p.scanned = true;
      p.scanProgress = 0;
      game.surveyed++;
      game.resources[p.resource] += p.amount;
      game.score += CONFIG.scanScore + p.amount * RESOURCE_INFO[p.resource].score;
      burst(game, p.x, p.y, p.accent, 42, 200);
      game.flash = { color: p.accent, ttl: 0.5 };
      game.sound.scanDone();
      addLog(game, `Surveyed ${p.name} (${p.kind}) — +${p.amount} ${p.resourceName}.`);
      addLog(game, p.blurb);
      if (game.surveyed >= game.world.planets.length) {
        const bonus = Math.round(game.timeLeft) * CONFIG.winBonusPerSecondLeft;
        game.score += bonus;
        game.state = 'won';
        game.endReason = `All 6 worlds surveyed with ${Math.round(game.timeLeft)}s to spare (+${bonus} time bonus)`;
        game.sound.win();
        game.sound.setThrust(false);
      }
    }
  }

  // --- asteroid collisions ---
  for (const a of game.world.asteroids) {
    a.rot += a.spin * dt;
    const d = Math.hypot(a.x - game.ship.x, a.y - game.ship.y);
    if (d < a.radius + CONFIG.shipRadius && game.ship.invulnerable <= 0) {
      game.ship.hull -= CONFIG.asteroidDamage;
      game.ship.invulnerable = 1.2;
      const push = 160;
      const nx = (game.ship.x - a.x) / (d || 1);
      const ny = (game.ship.y - a.y) / (d || 1);
      game.ship.vx += nx * push;
      game.ship.vy += ny * push;
      burst(game, game.ship.x, game.ship.y, '#ff5a4e', 24, 180);
      game.flash = { color: '#ff5a4e', ttl: 0.5 };
      game.sound.damage();
      addLog(game, `Hull hit! Asteroid impact — hull ${Math.max(0, game.ship.hull)}%.`);
      if (game.ship.hull <= 0) {
        game.ship.hull = 0;
        game.state = 'lost';
        game.endReason = 'Hull destroyed by an asteroid field';
        game.sound.lose();
        game.sound.setThrust(false);
      }
    }
  }

  // --- resource nodes and fuel pods ---
  for (const n of game.world.nodes) {
    if (n.taken) continue;
    n.bob += dt;
    const d = Math.hypot(n.x - game.ship.x, n.y - game.ship.y);
    if (d < CONFIG.nodeCollectRange) {
      n.taken = true;
      game.resources[n.type] += n.amount;
      game.score += n.amount * RESOURCE_INFO[n.type].score;
      burst(game, n.x, n.y, RESOURCE_INFO[n.type].color, 16, 120);
      game.sound.pickup();
      addLog(game, `Collected +${n.amount} ${RESOURCE_INFO[n.type].label}.`);
    }
  }
  for (const f of game.world.fuelPods) {
    if (f.taken) continue;
    f.bob += dt;
    const d = Math.hypot(f.x - game.ship.x, f.y - game.ship.y);
    if (d < CONFIG.nodeCollectRange) {
      f.taken = true;
      game.ship.fuel = Math.min(CONFIG.fuelMax, game.ship.fuel + CONFIG.fuelPodAmount);
      burst(game, f.x, f.y, '#ffd94d', 16, 120);
      game.sound.refuel();
      addLog(game, `Fuel pod collected (+${CONFIG.fuelPodAmount} fuel).`);
    }
  }

  // --- Waystation refuel ---
  const st = game.world.station;
  const sd = Math.hypot(st.x - game.ship.x, st.y - game.ship.y);
  if (sd < CONFIG.dockRange) {
    const before = game.ship.fuel;
    game.ship.fuel = Math.min(CONFIG.fuelMax, game.ship.fuel + CONFIG.refuelPerSecond * dt);
    if (game.ship.fuel > before + 0.5) game.sound.refuel();
    if (game.ship.fuel >= CONFIG.fuelMax && before < CONFIG.fuelMax) {
      addLog(game, 'Tanks full — Waystation refuel complete.');
    }
  }

  // --- stranded check ---
  if (game.ship.fuel <= 0 && speed < 4 && game.surveyed < game.world.planets.length) {
    game.state = 'lost';
    game.endReason = 'Out of fuel, adrift in the Reach';
    game.sound.lose();
    game.sound.setThrust(false);
  }

  // Particles age; the discovery/damage flash fades.
  if (game.flash) {
    game.flash.ttl -= dt;
    if (game.flash.ttl <= 0) game.flash = null;
  }
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const p = game.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0) game.particles.splice(i, 1);
  }
}
