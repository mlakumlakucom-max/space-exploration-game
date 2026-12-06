// The survey ship: thrust, drift and autopilot. Physics is Newtonian
// with a touch of drag so the ship feels weighty but stays controllable.
import { CONFIG } from './config.js';

export function createShip(x, y) {
  return {
    x, y,
    vx: 0, vy: 0,
    angle: -Math.PI / 2,
    fuel: CONFIG.fuelMax,
    hull: CONFIG.hullMax,
    thrusting: false,
    turning: 0,
    flame: 0,
    invulnerable: 0,
  };
}

export function steerToward(ship, targetX, targetY, dt) {
  const dx = targetX - ship.x;
  const dy = targetY - ship.y;
  const want = Math.atan2(dy, dx);
  let diff = want - ship.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const turn = Math.max(-1, Math.min(1, diff * 2.4));
  ship.angle += turn * CONFIG.turnRate * dt;
  return Math.abs(diff) < 0.45;
}

export function updateShip(ship, input, dt) {
  ship.thrusting = false;
  ship.turning = 0;
  if (ship.invulnerable > 0) ship.invulnerable -= dt;

  if (input.left) { ship.angle -= CONFIG.turnRate * dt; ship.turning = -1; }
  if (input.right) { ship.angle += CONFIG.turnRate * dt; ship.turning = 1; }

  let wantThrust = input.up;
  if (input.autopilot && input.waypoint) {
    const dist = Math.hypot(input.waypoint.x - ship.x, input.waypoint.y - ship.y);
    if (dist > CONFIG.waypointArrive) {
      const aligned = steerToward(ship, input.waypoint.x, input.waypoint.y, dt);
      wantThrust = aligned;
    } else {
      input.waypoint = null;
      input.autopilot = false;
    }
  }

  if (wantThrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * CONFIG.thrustAccel * dt;
    ship.vy += Math.sin(ship.angle) * CONFIG.thrustAccel * dt;
    ship.fuel = Math.max(0, ship.fuel - CONFIG.fuelBurnPerSecond * dt);
    ship.thrusting = true;
    ship.flame = Math.min(1, ship.flame + dt * 8);
  } else {
    ship.flame = Math.max(0, ship.flame - dt * 6);
  }

  if (input.down) {
    ship.vx *= Math.pow(0.12, dt);
    ship.vy *= Math.pow(0.12, dt);
  }

  const dragFactor = Math.pow(1 - CONFIG.drag, dt * 60);
  ship.vx *= dragFactor;
  ship.vy *= dragFactor;

  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > CONFIG.maxSpeed) {
    ship.vx = (ship.vx / speed) * CONFIG.maxSpeed;
    ship.vy = (ship.vy / speed) * CONFIG.maxSpeed;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // Soft world edge: bounce back instead of a hard wall.
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > CONFIG.worldWidth - 40) { ship.x = CONFIG.worldWidth - 40; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > CONFIG.worldHeight - 40) { ship.y = CONFIG.worldHeight - 40; ship.vy = -Math.abs(ship.vy) * 0.5; }

  return speed;
}
