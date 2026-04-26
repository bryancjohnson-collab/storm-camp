import { COLORS, MAP_HEIGHT, MAP_WIDTH, TILE_SIZE, TILE_TYPES } from "./config.js";

const G = TILE_TYPES.GRASS;
const T = TILE_TYPES.TREE;
const W = TILE_TYPES.WATER;
const C = TILE_TYPES.CABIN;
const R = TILE_TYPES.ROAD;
const D = TILE_TYPES.DOCK;
const F = TILE_TYPES.FIRE;
const S = TILE_TYPES.SAND;

export const activitySpots = [
  {
    id: "a-cabin",
    title: "Cabin Snacks",
    x: 10.4,
    y: 17.2,
    points: 10,
    message: "You grabbed a snack and a cold drink from the cabin.",
    labelDx: -52,
    labelDy: -6,
  },
  {
    id: "c-quads",
    title: "Ride Quads",
    x: 9.2,
    y: 12.8,
    points: 15,
    message: "You took the quads for a quick lap around camp.",
    labelDx: -18,
    labelDy: -22,
  },
  {
    id: "d-fire",
    title: "Start Campfire",
    x: 8,
    y: 8.5,
    points: 10,
    message: "You got the fire pit going. Camp officially started.",
    labelDx: -34,
    labelDy: -18,
  },
  {
    id: "e-shed",
    title: "Cut The Grass",
    x: 13.2,
    y: 5.1,
    points: 10,
    message: "You fired up the mower and cleaned up the camp paths.",
    labelDx: -6,
    labelDy: -20,
  },
  {
    id: "f-camper",
    title: "Grill By Camper",
    x: 12.5,
    y: 13.8,
    points: 10,
    message: "You grilled up camp food by the camper.",
    labelDx: -8,
    labelDy: -18,
  },
  {
    id: "g-dock",
    title: "Fish Off Dock",
    x: 19.3,
    y: 12.2,
    points: 15,
    message: "You fished off the dock and told a few tall stories.",
    labelDx: -10,
    labelDy: -18,
  },
  {
    id: "h-hammock",
    title: "Hammock Nap",
    x: 18.5,
    y: 17.5,
    points: 10,
    message: "You took a power nap in the hammock.",
    labelDx: -16,
    labelDy: -18,
  },
  {
    id: "i-cornhole",
    title: "Play Cornhole",
    x: 15.2,
    y: 18.1,
    points: 10,
    message: "You played a heated round of camp cornhole.",
    labelDx: -28,
    labelDy: -18,
  },
  {
    id: "j-range",
    title: "Shoot Skeet",
    x: 23.5,
    y: 20.5,
    points: 20,
    message: "You headed to the range and blasted some skeet.",
    labelDx: -18,
    labelDy: -18,
  },
  {
    id: "m-beach",
    title: "Row The Canoe",
    x: 24.3,
    y: 15.5,
    points: 15,
    message: "You pushed off from the beach and rowed the canoe.",
    labelDx: -20,
    labelDy: -18,
  },
  {
    id: "o-outhouse",
    title: "Use Outhouse",
    x: 2.2,
    y: 14.3,
    points: 5,
    message: "A true camp classic. You survived the outhouse visit.",
    labelDx: -2,
    labelDy: -18,
  },
];

export const carIntroPath = [
  { x: 7.5, y: -1.5 },
  { x: 7.5, y: 5.1 },
  { x: 4.5, y: 5.1 },
  { x: 4.5, y: 13.2 },
  { x: 6.6, y: 13.2 },
];

export const parkedCarPosition = { x: 6.6, y: 13.2 };
export const playerExitPosition = { x: 7.6, y: 13.8 };

export const enemySpawns = [
  { type: "bear", x: 7, y: 3 },
  { type: "bear", x: 17, y: 3 },
  { type: "coyote", x: 20, y: 17 },
  { type: "coyote", x: 24, y: 17 },
];

export const donPath = [
  { x: 5.2, y: 1.5 },
  { x: 6.5, y: 3.8 },
  { x: 8.8, y: 5.2 },
  { x: 11.2, y: 7.2 },
  { x: 13.2, y: 10.5 },
  { x: 15.2, y: 13.5 },
  { x: 17.5, y: 16.2 },
];

const treeTiles = [
  rect(0, 0, 6, 24),
  rect(24, 0, 4, 18),
  rect(0, 0, 28, 2),
  rect(0, 22, 28, 2),
  rect(20, 2, 4, 4),
  rect(2, 2, 4, 4),
];

const roadTiles = [
  rect(7, 0, 3, 13),
  rect(2, 14, 4, 3),
  rect(3, 4, 11, 2),
  rect(3, 5, 2, 11),
  rect(4, 10, 8, 2),
  rect(9, 6, 4, 2),
  rect(9, 6, 3, 9),
];

const waterTiles = [
  rect(20, 6, 6, 9),
  rect(19, 7, 1, 7),
  rect(26, 8, 1, 5),
  rect(21, 5, 4, 1),
];

const sandTiles = [
  rect(23, 14, 3, 2),
];

const dockTiles = [
  rect(19, 11, 1, 2),
  rect(20, 12, 1, 1),
];

const buildingTiles = [
  rect(4, 15, 6, 5),
  rect(13, 4, 3, 2),
  rect(13, 13, 4, 2),
  rect(20, 19, 1, 2),
  rect(20, 22, 1, 1),
  rect(0, 13, 2, 2),
];

export const mapData = buildMapData();

const blockedTiles = new Set([TILE_TYPES.TREE, TILE_TYPES.WATER, TILE_TYPES.CABIN]);

export function isBlockedPixel(x, y) {
  const tileX = Math.floor(x / TILE_SIZE);
  const tileY = Math.floor(y / TILE_SIZE);

  if (tileX < 0 || tileY < 0 || tileX >= MAP_WIDTH || tileY >= MAP_HEIGHT) {
    return true;
  }

  return blockedTiles.has(mapData[tileY][tileX]);
}

export function drawMap(ctx) {
  ctx.fillStyle = "#183a1d";
  ctx.fillRect(0, 0, MAP_WIDTH * TILE_SIZE, MAP_HEIGHT * TILE_SIZE);

  for (let y = 0; y < MAP_HEIGHT; y += 1) {
    for (let x = 0; x < MAP_WIDTH; x += 1) {
      drawTile(ctx, mapData[y][x], x * TILE_SIZE, y * TILE_SIZE);
    }
  }

  drawRoadBorders(ctx);
  drawWaterEdge(ctx);
  drawParkingLot(ctx);
  drawRangeArea(ctx);
  drawCampObjects(ctx);
  drawActivityMarkers(ctx);
}

function buildMapData() {
  const data = Array.from({ length: MAP_HEIGHT }, () => Array(MAP_WIDTH).fill(G));

  for (const area of treeTiles) {
    paintRect(data, area, T);
  }

  for (const area of roadTiles) {
    paintRect(data, area, R);
  }

  // The firepit sits in a grassy island and the road loops around it.
  paintRect(data, rect(6, 8, 5, 5), G);

  // Small hand-tuned corrections to match the current camp layout reference.
  // Left side: open two tree tiles into the road path near the outhouse.
  data[12][2] = R;
  data[13][2] = R;

  // Top middle: widen the grassy campfire island.
  data[7][7] = G;
  data[7][8] = G;
  data[7][9] = G;
  data[7][10] = G;
  data[7][11] = G;
  data[8][11] = G;
  data[9][11] = G;
  data[10][11] = G;
  data[11][11] = G;

  // Right middle: carry the road strip down beside the camper.
  data[8][12] = R;
  data[9][12] = R;
  data[10][12] = R;
  data[11][12] = R;
  data[12][12] = R;
  data[13][12] = R;
  data[14][12] = R;

  // Move the two-tree patch left of parking upward by two tiles.
  data[10][5] = T;
  data[11][5] = T;
  data[12][5] = R;
  data[13][5] = R;

  for (const area of waterTiles) {
    paintRect(data, area, W);
  }

  for (const area of sandTiles) {
    paintRect(data, area, S);
  }

  for (const area of dockTiles) {
    paintRect(data, area, D);
  }

  for (const area of buildingTiles) {
    paintRect(data, area, C);
  }

  data[8][8] = F;

  return data;
}

function drawTile(ctx, tile, x, y) {
  switch (tile) {
    case TILE_TYPES.GRASS:
      drawGrass(ctx, x, y);
      break;
    case TILE_TYPES.TREE:
      drawTree(ctx, x, y);
      break;
    case TILE_TYPES.WATER:
      drawWater(ctx, x, y);
      break;
    case TILE_TYPES.CABIN:
      drawCabin(ctx, x, y);
      break;
    case TILE_TYPES.ROAD:
      drawRoad(ctx, x, y);
      break;
    case TILE_TYPES.DOCK:
      drawDock(ctx, x, y);
      break;
    case TILE_TYPES.FIRE:
      drawFire(ctx, x, y);
      break;
    case TILE_TYPES.SAND:
      drawSand(ctx, x, y);
      break;
    default:
      drawGrass(ctx, x, y);
  }
}

function drawGrass(ctx, x, y) {
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = "#79a84a";
  ctx.fillRect(x, y, TILE_SIZE, 2);
  ctx.fillStyle = COLORS.tallGrass;
  ctx.fillRect(x + 2, y + 4, 2, 4);
  ctx.fillRect(x + 8, y + 8, 2, 4);
  ctx.fillRect(x + 12, y + 3, 2, 5);
  ctx.fillStyle = "#2f5016";
  ctx.fillRect(x + 1, y + 13, 4, 1);
  ctx.fillRect(x + 9, y + 12, 5, 1);
}

function drawTree(ctx, x, y) {
  drawGrass(ctx, x, y);
  ctx.fillStyle = "#274c1f";
  ctx.fillRect(x + 4, y + 2, 8, 8);
  ctx.fillStyle = "#4f772d";
  ctx.fillRect(x + 2, y + 5, 12, 7);
  ctx.fillStyle = "#7baa46";
  ctx.fillRect(x + 4, y + 4, 5, 2);
  ctx.fillStyle = "#6b3e26";
  ctx.fillRect(x + 7, y + 11, 2, 4);
}

function drawWater(ctx, x, y) {
  ctx.fillStyle = COLORS.water;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = "#16324f";
  ctx.fillRect(x, y + 12, TILE_SIZE, 4);
  ctx.fillStyle = "#5dade2";
  ctx.fillRect(x + 2, y + 4, 5, 1);
  ctx.fillRect(x + 6, y + 2, 6, 1);
  ctx.fillRect(x + 9, y + 10, 4, 1);
}

function drawCabin(ctx, x, y) {
  ctx.fillStyle = COLORS.roof;
  ctx.fillRect(x, y, TILE_SIZE, 5);
  ctx.fillStyle = "#c25137";
  ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, 1);
  ctx.fillStyle = COLORS.cabinWall;
  ctx.fillRect(x, y + 5, TILE_SIZE, 11);
  ctx.fillStyle = "#9c6644";
  ctx.fillRect(x + 1, y + 6, TILE_SIZE - 2, 1);
  ctx.fillStyle = "#d9a441";
  ctx.fillRect(x + 6, y + 9, 4, 7);
  ctx.fillStyle = "#f6bd60";
  ctx.fillRect(x + 2, y + 8, 3, 3);
}

function drawRoad(ctx, x, y) {
  ctx.fillStyle = COLORS.road;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = "#b08968";
  ctx.fillRect(x, y, TILE_SIZE, 2);
  ctx.fillStyle = "#7f5d3b";
  ctx.fillRect(x + 3, y + 6, 3, 2);
  ctx.fillRect(x + 10, y + 10, 3, 2);
  ctx.fillRect(x + 6, y + 3, 2, 1);
}

function drawDock(ctx, x, y) {
  ctx.fillStyle = COLORS.water;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = COLORS.dock;
  ctx.fillRect(x + 2, y + 2, 12, 12);
  ctx.fillStyle = "#72543a";
  ctx.fillRect(x + 4, y + 2, 1, 12);
  ctx.fillRect(x + 10, y + 2, 1, 12);
}

function drawFire(ctx, x, y) {
  drawGrass(ctx, x, y);
  ctx.fillStyle = "#6c584c";
  ctx.fillRect(x + 3, y + 10, 10, 3);
  ctx.fillRect(x + 4, y + 4, 2, 6);
  ctx.fillRect(x + 10, y + 4, 2, 6);
  ctx.fillStyle = COLORS.fire;
  ctx.fillRect(x + 6, y + 5, 4, 5);
  ctx.fillStyle = "#ffba08";
  ctx.fillRect(x + 7, y + 6, 2, 3);
}

function drawSand(ctx, x, y) {
  ctx.fillStyle = COLORS.sand;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = "#c2a560";
  ctx.fillRect(x + 4, y + 4, 2, 2);
  ctx.fillRect(x + 10, y + 9, 2, 2);
}

function drawParkingLot(ctx) {
  const x = 6 * TILE_SIZE;
  const y = 12 * TILE_SIZE;
  const width = 4 * TILE_SIZE;
  const height = 3 * TILE_SIZE;

  ctx.fillStyle = "#8b6b47";
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = "#a07d54";
  ctx.fillRect(x, y, width, 4);
  ctx.fillStyle = "#6f5438";
  ctx.fillRect(x + 6, y + 10, 4, 3);
  ctx.fillRect(x + 28, y + 20, 5, 3);
  ctx.fillRect(x + 48, y + 8, 4, 3);
  ctx.strokeStyle = "#d7c3a3";
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 4, y + 4, 16, 38);
  ctx.strokeRect(x + 22, y + 4, 16, 38);
  ctx.strokeRect(x + 40, y + 4, 16, 38);
}

function drawRangeArea(ctx) {
  ctx.fillStyle = "#7a6a58";
  ctx.fillRect(20 * TILE_SIZE, 18 * TILE_SIZE, 8 * TILE_SIZE, 6 * TILE_SIZE);
  ctx.fillStyle = "#8d7b68";
  ctx.fillRect(20 * TILE_SIZE, 18 * TILE_SIZE, 8 * TILE_SIZE, 4);
  ctx.strokeStyle = "#4a3f35";
  ctx.lineWidth = 2;
  ctx.strokeRect(20 * TILE_SIZE, 18 * TILE_SIZE, 8 * TILE_SIZE, 6 * TILE_SIZE);
  ctx.strokeStyle = "#3f372f";
  ctx.strokeRect(21 * TILE_SIZE, 19 * TILE_SIZE, 6 * TILE_SIZE, 4 * TILE_SIZE);
}

function drawCampObjects(ctx) {
  drawCamper(ctx, 13 * TILE_SIZE + 4, 13 * TILE_SIZE + 2);
  drawQuads(ctx, 8 * TILE_SIZE + 4, 12 * TILE_SIZE + 6);
  drawHammock(ctx, 17 * TILE_SIZE + 8, 16 * TILE_SIZE + 10);
  drawCornhole(ctx, 14 * TILE_SIZE + 6, 17 * TILE_SIZE + 10);
  drawBeachProps(ctx, 24 * TILE_SIZE - 2, 15 * TILE_SIZE + 5);

  ctx.fillStyle = "#735d4b";
  ctx.fillRect(0 * TILE_SIZE + 6, 13 * TILE_SIZE + 4, 16, 20);
  ctx.fillStyle = "#5b4636";
  ctx.fillRect(0 * TILE_SIZE + 8, 13 * TILE_SIZE + 6, 12, 3);
  ctx.fillStyle = "#d9a441";
  ctx.fillRect(0 * TILE_SIZE + 11, 13 * TILE_SIZE + 14, 4, 8);
}

function drawActivityMarkers(ctx) {
  ctx.font = "6px 'Press Start 2P'";

  for (const spot of activitySpots) {
    const x = Math.round(spot.x * TILE_SIZE);
    const y = Math.round(spot.y * TILE_SIZE);
    const labelX = x + (spot.labelDx ?? 0);
    const labelY = y + (spot.labelDy ?? -18);
    const labelWidth = Math.max(spot.title.length * 4.2 + 12, 42);

    ctx.fillStyle = "rgba(244, 211, 94, 0.14)";
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#f4d35e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#fefae0";
    ctx.fillRect(x - 2, y - 2, 4, 4);

    ctx.strokeStyle = "rgba(244, 211, 94, 0.6)";
    ctx.beginPath();
    ctx.moveTo(labelX + 8, labelY + 4);
    ctx.lineTo(x, y - 6);
    ctx.stroke();

    drawZoneText(ctx, spot.title, labelX, labelY);
  }
}

function drawZoneText(ctx, text, x, y) {
  ctx.font = "6px 'Press Start 2P'";
  ctx.fillStyle = COLORS.textShadow;
  ctx.fillText(text, x + 1, y + 1);
  ctx.fillStyle = COLORS.ui;
  ctx.fillText(text, x, y);
}

function drawRoadBorders(ctx) {
  for (let y = 0; y < MAP_HEIGHT; y += 1) {
    for (let x = 0; x < MAP_WIDTH; x += 1) {
      if (mapData[y][x] !== TILE_TYPES.ROAD) {
        continue;
      }

      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      ctx.fillStyle = "#5c4328";

      if (getTile(x, y - 1) !== TILE_TYPES.ROAD) {
        ctx.fillRect(px, py, TILE_SIZE, 1);
      }
      if (getTile(x, y + 1) !== TILE_TYPES.ROAD) {
        ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
      }
      if (getTile(x - 1, y) !== TILE_TYPES.ROAD) {
        ctx.fillRect(px, py, 1, TILE_SIZE);
      }
      if (getTile(x + 1, y) !== TILE_TYPES.ROAD) {
        ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
      }
    }
  }
}

function drawWaterEdge(ctx) {
  for (let y = 0; y < MAP_HEIGHT; y += 1) {
    for (let x = 0; x < MAP_WIDTH; x += 1) {
      if (mapData[y][x] !== TILE_TYPES.WATER) {
        continue;
      }

      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      ctx.fillStyle = "#9ad1d4";

      if (getTile(x, y - 1) !== TILE_TYPES.WATER) {
        ctx.fillRect(px, py, TILE_SIZE, 2);
      }
      if (getTile(x - 1, y) !== TILE_TYPES.WATER) {
        ctx.fillRect(px, py, 2, TILE_SIZE);
      }
    }
  }
}

function drawCamper(ctx, x, y) {
  ctx.fillStyle = "#d8d3c5";
  ctx.fillRect(x, y, 54, 24);
  ctx.fillStyle = "#bcb8aa";
  ctx.fillRect(x, y + 18, 54, 6);
  ctx.fillStyle = "#a5b4c7";
  ctx.fillRect(x + 8, y + 5, 14, 6);
  ctx.fillRect(x + 28, y + 5, 12, 6);
  ctx.fillStyle = "#4a4e69";
  ctx.fillRect(x + 4, y + 20, 8, 3);
  ctx.fillRect(x + 42, y + 20, 8, 3);
  ctx.fillStyle = "#e76f51";
  ctx.fillRect(x + 46, y + 9, 5, 6);
}

function drawQuads(ctx, x, y) {
  ctx.fillStyle = "#d62828";
  ctx.fillRect(x, y, 9, 5);
  ctx.fillStyle = "#1b1b1b";
  ctx.fillRect(x - 1, y + 4, 3, 3);
  ctx.fillRect(x + 7, y + 4, 3, 3);
  ctx.fillStyle = "#ffb703";
  ctx.fillRect(x + 12, y + 2, 9, 5);
  ctx.fillStyle = "#1b1b1b";
  ctx.fillRect(x + 11, y + 6, 3, 3);
  ctx.fillRect(x + 19, y + 6, 3, 3);
}

function drawHammock(ctx, x, y) {
  ctx.strokeStyle = "#6b705c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 14);
  ctx.moveTo(x + 20, y);
  ctx.lineTo(x + 20, y + 14);
  ctx.stroke();
  ctx.fillStyle = "#f4a261";
  ctx.fillRect(x + 3, y + 6, 14, 4);
}

function drawCornhole(ctx, x, y) {
  ctx.fillStyle = "#ddb892";
  ctx.fillRect(x, y, 11, 16);
  ctx.fillRect(x + 14, y + 12, 11, 16);
  ctx.fillStyle = "#6d597a";
  ctx.fillRect(x + 4, y + 3, 3, 3);
  ctx.fillRect(x + 18, y + 15, 3, 3);
}

function drawBeachProps(ctx, x, y) {
  ctx.fillStyle = "#c97b63";
  ctx.fillRect(x, y, 10, 18);
  ctx.fillStyle = "#2a9d8f";
  ctx.fillRect(x + 12, y + 2, 12, 5);
  ctx.fillStyle = "#8d5524";
  ctx.fillRect(x + 15, y + 7, 2, 10);
}

function getTile(x, y) {
  if (x < 0 || y < 0 || x >= MAP_WIDTH || y >= MAP_HEIGHT) {
    return null;
  }

  return mapData[y][x];
}

function rect(x, y, width, height) {
  return { x, y, width, height };
}

function paintRect(data, area, tile) {
  for (let y = area.y; y < area.y + area.height; y += 1) {
    for (let x = area.x; x < area.x + area.width; x += 1) {
      if (x >= 0 && y >= 0 && x < MAP_WIDTH && y < MAP_HEIGHT) {
        data[y][x] = tile;
      }
    }
  }
}
