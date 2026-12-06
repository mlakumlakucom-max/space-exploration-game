// buildWorld — generates the Veridian Reach: six survey planets, the
// Waystation, asteroid belts, drifting resource nodes and fuel pods,
// plus the background starfield and nebulae. Deterministic per seed.
import { CONFIG, PLANETS, ASTEROID_COUNT, RESOURCE_NODE_COUNT, FUEL_POD_COUNT, STAR_COUNT, NEBULA_COUNT, RESOURCE_INFO } from './config.js';
import { makeRng, range, pick } from './random.js';

function farEnough(x, y, placed, minDist) {
  for (const p of placed) {
    const dx = p.x - x;
    const dy = p.y - y;
    if (dx * dx + dy * dy < minDist * minDist) return false;
  }
  return true;
}

export function buildWorld(seed) {
  const rng = makeRng(seed);
  const placed = [];
  const margin = 260;

  const planets = PLANETS.map((def) => {
    let x = 0;
    let y = 0;
    let tries = 0;
    do {
      x = range(rng, margin, CONFIG.worldWidth - margin);
      y = range(rng, margin, CONFIG.worldHeight - margin);
      tries++;
    } while (!farEnough(x, y, placed, 520) && tries < 80);
    placed.push({ x, y });
    return {
      ...def,
      x,
      y,
      scanned: false,
      scanProgress: 0,
      ring: rng() > 0.6,
      moons: Math.floor(rng() * 3),
      seed: Math.floor(rng() * 100000),
    };
  });

  // The Waystation sits near the map centre: the only place to refuel.
  let station = { x: CONFIG.worldWidth / 2, y: CONFIG.worldHeight / 2 };
  let tries = 0;
  while (!farEnough(station.x, station.y, placed, 420) && tries < 40) {
    station = { x: range(rng, 900, CONFIG.worldWidth - 900), y: range(rng, 700, CONFIG.worldHeight - 700) };
    tries++;
  }
  placed.push(station);

  const asteroids = [];
  for (let i = 0; i < ASTEROID_COUNT; i++) {
    let x = 0;
    let y = 0;
    let ok = false;
    let guard = 0;
    while (!ok && guard < 40) {
      x = range(rng, 120, CONFIG.worldWidth - 120);
      y = range(rng, 120, CONFIG.worldHeight - 120);
      ok = farEnough(x, y, placed, 220);
      guard++;
    }
    const verts = [];
    const n = 7 + Math.floor(rng() * 4);
    for (let v = 0; v < n; v++) verts.push(range(rng, 0.7, 1.3));
    asteroids.push({
      x, y,
      radius: range(rng, 16, 42),
      rot: range(rng, 0, Math.PI * 2),
      spin: range(rng, -0.4, 0.4),
      verts,
      shade: range(rng, 0.45, 0.8),
    });
  }

  const resourceTypes = Object.keys(RESOURCE_INFO);
  const nodes = [];
  for (let i = 0; i < RESOURCE_NODE_COUNT; i++) {
    const type = pick(rng, resourceTypes);
    nodes.push({
      x: range(rng, 140, CONFIG.worldWidth - 140),
      y: range(rng, 140, CONFIG.worldHeight - 140),
      type,
      amount: 3 + Math.floor(rng() * 4),
      taken: false,
      bob: range(rng, 0, Math.PI * 2),
    });
  }

  const fuelPods = [];
  for (let i = 0; i < FUEL_POD_COUNT; i++) {
    fuelPods.push({
      x: range(rng, 140, CONFIG.worldWidth - 140),
      y: range(rng, 140, CONFIG.worldHeight - 140),
      taken: false,
      bob: range(rng, 0, Math.PI * 2),
    });
  }

  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: range(rng, 0, CONFIG.worldWidth),
      y: range(rng, 0, CONFIG.worldHeight),
      size: range(rng, 0.8, 2.8),
      twinkle: range(rng, 0, Math.PI * 2),
      layer: rng() < 0.5 ? 0.25 : 0.55,
    });
  }

  const nebulae = [];
  const nebulaColors = ['#1d3a6e', '#4a2a6e', '#0e4a4a', '#5e2a3a', '#2a4a1e'];
  for (let i = 0; i < NEBULA_COUNT; i++) {
    nebulae.push({
      x: range(rng, 0, CONFIG.worldWidth),
      y: range(rng, 0, CONFIG.worldHeight),
      radius: range(rng, 320, 640),
      color: pick(rng, nebulaColors),
    });
  }

  return { seed, planets, station, asteroids, nodes, fuelPods, stars, nebulae };
}
