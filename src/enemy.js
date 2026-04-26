import { TILE_SIZE } from "./config.js";
import { isBlockedPixel } from "./map.js";

const ENEMY_SIZE = 12;
const DIRECTION_CHANGE_INTERVAL = 1.4;

const TYPES = {
  bear: {
    speed: 32,
    body: "#6b4f3a",
    accent: "#3d2b1f",
  },
  coyote: {
    speed: 42,
    body: "#b08968",
    accent: "#5e503f",
  },
};

export class Enemy {
  constructor(type, tileX, tileY) {
    this.type = type;
    this.style = TYPES[type];
    this.x = tileX * TILE_SIZE + 2;
    this.y = tileY * TILE_SIZE + 2;
    this.directionTimer = Math.random() * DIRECTION_CHANGE_INTERVAL;
    this.direction = randomDirection();
  }

  update(delta) {
    this.directionTimer -= delta;
    if (this.directionTimer <= 0) {
      this.direction = randomDirection();
      this.directionTimer = DIRECTION_CHANGE_INTERVAL + Math.random() * 0.8;
    }

    const dx = this.direction.x * this.style.speed * delta;
    const dy = this.direction.y * this.style.speed * delta;

    if (!tryMove(this, dx, 0)) {
      this.direction = randomDirection();
    }

    if (!tryMove(this, 0, dy)) {
      this.direction = randomDirection();
    }
  }

  draw(ctx) {
    const px = Math.round(this.x);
    const py = Math.round(this.y);

    ctx.fillStyle = this.style.body;
    ctx.fillRect(px + 1, py + 3, 10, 7);
    ctx.fillStyle = this.style.accent;
    ctx.fillRect(px, py + 5, 2, 4);
    ctx.fillRect(px + 10, py + 5, 2, 4);
    ctx.fillRect(px + 2, py + 1, 8, 3);

    if (this.type === "bear") {
      ctx.fillRect(px + 2, py, 2, 2);
      ctx.fillRect(px + 8, py, 2, 2);
    } else {
      ctx.fillRect(px + 10, py + 2, 3, 1);
    }
  }

  collidesWith(player) {
    return (
      this.x < player.x + 12 &&
      this.x + ENEMY_SIZE > player.x &&
      this.y < player.y + 12 &&
      this.y + ENEMY_SIZE > player.y
    );
  }
}

function tryMove(enemy, dx, dy) {
  const nextX = enemy.x + dx;
  const nextY = enemy.y + dy;
  const corners = [
    [nextX, nextY],
    [nextX + ENEMY_SIZE, nextY],
    [nextX, nextY + ENEMY_SIZE],
    [nextX + ENEMY_SIZE, nextY + ENEMY_SIZE],
  ];

  const canMove = corners.every(([x, y]) => !isBlockedPixel(x, y));
  if (canMove) {
    enemy.x = nextX;
    enemy.y = nextY;
  }

  return canMove;
}

function randomDirection() {
  const directions = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];

  return directions[Math.floor(Math.random() * directions.length)];
}
