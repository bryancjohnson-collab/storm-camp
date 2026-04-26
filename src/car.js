import { COLORS, TILE_SIZE } from "./config.js";

const CAR_SPEED = 3.8;

export class Car {
  constructor(path) {
    this.path = path;
    this.x = path[0].x;
    this.y = path[0].y;
    this.currentTargetIndex = 1;
    this.isFinished = false;
  }

  update(delta) {
    if (this.isFinished) {
      return;
    }

    const target = this.path[this.currentTargetIndex];
    if (!target) {
      this.isFinished = true;
      return;
    }

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 0.05) {
      this.x = target.x;
      this.y = target.y;
      this.currentTargetIndex += 1;
      if (this.currentTargetIndex >= this.path.length) {
        this.isFinished = true;
      }
      return;
    }

    this.x += (dx / distance) * CAR_SPEED * delta;
    this.y += (dy / distance) * CAR_SPEED * delta;
  }

  draw(ctx) {
    const px = Math.round(this.x * TILE_SIZE);
    const py = Math.round(this.y * TILE_SIZE);

    ctx.fillStyle = COLORS.carBody;
    ctx.fillRect(px - 10, py - 6, 20, 12);
    ctx.fillStyle = COLORS.carWindow;
    ctx.fillRect(px - 5, py - 4, 10, 4);
    ctx.fillStyle = "#1b1b1b";
    ctx.fillRect(px - 9, py - 7, 4, 2);
    ctx.fillRect(px + 5, py - 7, 4, 2);
    ctx.fillRect(px - 9, py + 5, 4, 2);
    ctx.fillRect(px + 5, py + 5, 4, 2);
  }
}
