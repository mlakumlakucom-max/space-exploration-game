// Starlight Drift — game tuning and the Veridian Reach star map.
// Every number that shapes how the game feels lives here, so a balance
// change is one edit, never a hunt through the physics or the renderer.
export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 800,
  worldWidth: 4200,
  worldHeight: 3200,
  missionSeconds: 480,
  shipRadius: 16,
  thrustAccel: 260,
  turnRate: 3.4,
  maxSpeed: 340,
  drag: 0.015,
  fuelMax: 100,
  fuelBurnPerSecond: 6,
  fuelPodAmount: 25,
  hullMax: 100,
  asteroidDamage: 14,
  scanRange: 170,
  scanSeconds: 2.6,
  scanScore: 250,
  winBonusPerSecondLeft: 2,
  dockRange: 110,
  refuelPerSecond: 45,
  nodeCollectRange: 34,
  waypointArrive: 40,
};

// The six worlds of the Veridian Reach. Names, palettes and the resource
// each world hides are original to this game.
export const PLANETS = [
  { name: 'Thessaly', kind: 'Ocean World', color: '#3fa7d6', accent: '#7fd4f0', radius: 74, resource: 'water', resourceName: 'Water Ice', amount: 18, blurb: 'A blue marble wrapped in storm seas. Its ice caps hide pure water.' },
  { name: 'Kargath', kind: 'Volcanic World', color: '#d6542f', accent: '#f2a541', radius: 62, resource: 'ferrite', resourceName: 'Ferrite Ore', amount: 22, blurb: 'Rivers of lava, mountains of iron. The crust is rich in ferrite.' },
  { name: 'Virelle', kind: 'Jungle World', color: '#4faf5a', accent: '#a8e063', radius: 82, resource: 'biomass', resourceName: 'Xeno Biomass', amount: 16, blurb: 'A greenhouse world. Its canopy hums with alien biology.' },
  { name: 'Nyxara', kind: 'Frozen World', color: '#b9d6e8', accent: '#eef7ff', radius: 58, resource: 'water', resourceName: 'Water Ice', amount: 14, blurb: 'A snowball world under a dim sun. Glaciers a kilometre deep.' },
  { name: 'Solmar', kind: 'Desert World', color: '#d9a441', accent: '#f2d492', radius: 68, resource: 'helium', resourceName: 'Helium-3', amount: 20, blurb: 'Dune seas under twin moons. Its sands trap helium-3.' },
  { name: 'Auralis', kind: 'Crystal World', color: '#9b6dd6', accent: '#d3aef2', radius: 66, resource: 'crystal', resourceName: 'Xenocrystal', amount: 24, blurb: 'Spires of singing crystal rise from a violet plain.' },
];

export const RESOURCE_INFO = {
  water: { label: 'Water Ice', color: '#7fd4f0', score: 10 },
  ferrite: { label: 'Ferrite Ore', color: '#f2a541', score: 10 },
  biomass: { label: 'Xeno Biomass', color: '#a8e063', score: 15 },
  helium: { label: 'Helium-3', color: '#f2d492', score: 15 },
  crystal: { label: 'Xenocrystal', color: '#d3aef2', score: 20 },
};

export const ASTEROID_COUNT = 46;
export const RESOURCE_NODE_COUNT = 26;
export const FUEL_POD_COUNT = 8;
export const STAR_COUNT = 520;
export const NEBULA_COUNT = 7;
