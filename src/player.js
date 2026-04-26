import { COLORS, TILE_SIZE } from "./config.js";
import { isBlockedPixel } from "./map.js";

const PLAYER_SIZE = 12;
const PLAYER_SPEED = 90;

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.direction = "down";
    this.palette = {
      hat: COLORS.playerHat,
      shirt: COLORS.playerShirt,
    };
  }

  update(input, delta) {
    let moveX = 0;
    let moveY = 0;
    let moved = false;

    if (input.left) {
      moveX = -1;
      this.direction = "left";
    } else if (input.right) {
      moveX = 1;
      this.direction = "right";
    } else if (input.up) {
      moveY = -1;
      this.direction = "up";
    } else if (input.down) {
      moveY = 1;
      this.direction = "down";
    }

    if (moveX !== 0) {
      moved = this.tryMove(moveX * PLAYER_SPEED * delta, 0) || moved;
    }

    if (moveY !== 0) {
      moved = this.tryMove(0, moveY * PLAYER_SPEED * delta) || moved;
    }

    return moved;
  }

  tryMove(dx, dy) {
    const nextX = this.x + dx;
    const nextY = this.y + dy;

    const corners = [
      [nextX, nextY],
      [nextX + PLAYER_SIZE, nextY],
      [nextX, nextY + PLAYER_SIZE],
      [nextX + PLAYER_SIZE, nextY + PLAYER_SIZE],
    ];

    const canMove = corners.every(([cornerX, cornerY]) => !isBlockedPixel(cornerX, cornerY));

    if (canMove) {
      this.x = nextX;
      this.y = nextY;
      return true;
    }

    return false;
  }

  setPalette(palette) {
    this.palette = {
      ...this.palette,
      ...palette,
    };
  }

  draw(ctx) {
    const px = Math.round(this.x);
    const py = Math.round(this.y);

    ctx.fillStyle = this.palette.hat;
    ctx.fillRect(px + 2, py, 8, 3);

    ctx.fillStyle = "#f5d6ae";
    ctx.fillRect(px + 3, py + 3, 6, 3);

    ctx.fillStyle = this.palette.shirt;
    ctx.fillRect(px + 2, py + 6, 8, 4);

    ctx.fillStyle = COLORS.playerBoots;
    ctx.fillRect(px + 2, py + 10, 3, 2);
    ctx.fillRect(px + 7, py + 10, 3, 2);

    drawDirectionMarker(ctx, px, py, this.direction);
  }
}

function drawDirectionMarker(ctx, x, y, direction) {
  ctx.fillStyle = "#1f1f1f";

  if (direction === "up") {
    ctx.fillRect(x + 5, y + 2, 2, 1);
  } else if (direction === "down") {
    ctx.fillRect(x + 5, y + 4, 2, 1);
  } else if (direction === "left") {
    ctx.fillRect(x + 3, y + 4, 2, 1);
  } else {
    ctx.fillRect(x + 7, y + 4, 2, 1);
  }
}

export function getPlayerSpawn() {
  return {
    x: 11 * TILE_SIZE + 2,
    y: 15 * TILE_SIZE + 2,
  };
}
