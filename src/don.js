import { TILE_SIZE } from "./config.js";

const WALK_SPEED = 26;
const NPC_SIZE = 12;

export class Don {
  constructor(path) {
    this.path = path;
    this.active = false;
    this.visible = false;
    this.segmentIndex = 0;
    this.x = path[0].x * TILE_SIZE;
    this.y = path[0].y * TILE_SIZE;
  }

  start() {
    this.active = true;
    this.visible = true;
    this.segmentIndex = 0;
    this.x = this.path[0].x * TILE_SIZE;
    this.y = this.path[0].y * TILE_SIZE;
    this.hasSpokenThisVisit = false;
  }

  update(delta) {
    if (!this.active) {
      return false;
    }

    const next = this.path[this.segmentIndex + 1];
    if (!next) {
      this.active = false;
      this.visible = false;
      return true;
    }

    const targetX = next.x * TILE_SIZE;
    const targetY = next.y * TILE_SIZE;
    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 1.5) {
      this.x = targetX;
      this.y = targetY;
      this.segmentIndex += 1;
      return false;
    }

    this.x += (dx / distance) * WALK_SPEED * delta;
    this.y += (dy / distance) * WALK_SPEED * delta;
    return false;
  }

  draw(ctx) {
    if (!this.visible) {
      return;
    }

    const px = Math.round(this.x);
    const py = Math.round(this.y);

    ctx.fillStyle = "#2d6a4f";
    ctx.fillRect(px + 2, py + 6, 8, 5);
    ctx.fillStyle = "#f1c27d";
    ctx.fillRect(px + 3, py + 2, 6, 4);
    ctx.fillStyle = "#343a40";
    ctx.fillRect(px + 2, py, 8, 2);
    ctx.fillStyle = "#1b1b1b";
    ctx.fillRect(px + 3, py + 11, 2, 2);
    ctx.fillRect(px + 7, py + 11, 2, 2);
  }

  collidesWith(player) {
    if (!this.visible) {
      return false;
    }

    return !(
      this.x + NPC_SIZE < player.x ||
      this.x > player.x + NPC_SIZE ||
      this.y + NPC_SIZE < player.y ||
      this.y > player.y + NPC_SIZE
    );
  }
}
