import { COLORS, MAP_HEIGHT, MAP_WIDTH, TILE_SIZE } from "./config.js";
import { Car } from "./car.js";
import { campers } from "./characters.js";
import { Don } from "./don.js";
import { Enemy } from "./enemy.js";
import { SoundManager } from "./sound.js";
import {
  activitySpots,
  carIntroPath,
  donPath,
  drawMap,
  enemySpawns,
  parkedCarPosition,
  playerExitPosition,
} from "./map.js";
import { Player } from "./player.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const input = {
  left: false,
  right: false,
  up: false,
  down: false,
};

const menuInput = {
  left: false,
  right: false,
  up: false,
  down: false,
};

const interactionState = {
  pressed: false,
  justPressed: false,
};

const keyMap = {
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
};

const actionKeys = new Set([" "]);
const muteKeys = new Set(["m", "M"]);

const car = new Car(carIntroPath);
const player = new Player(playerExitPosition.x * TILE_SIZE, playerExitPosition.y * TILE_SIZE);
let enemies = enemySpawns.map((spawn) => new Enemy(spawn.type, spawn.x, spawn.y));
let don = new Don(donPath);
const sound = new SoundManager();

const WIN_TARGET = 6;
const NPC_SIZE = 12;
const CAMP_NPC_SPEED = 24;
const campNpcPaths = [
  [
    { x: 4.8, y: 5.2 },
    { x: 7.5, y: 5.2 },
    { x: 10.5, y: 5.2 },
    { x: 12.4, y: 8.4 },
    { x: 12.4, y: 13.2 },
    { x: 18.2, y: 13.2 },
  ],
  [
    { x: 3.6, y: 14.2 },
    { x: 5.5, y: 14.2 },
    { x: 5.5, y: 10.6 },
    { x: 8.6, y: 10.6 },
    { x: 11.2, y: 10.6 },
    { x: 11.2, y: 6.8 },
  ],
  [
    { x: 18.6, y: 17.4 },
    { x: 18.6, y: 13.2 },
    { x: 12.4, y: 13.2 },
    { x: 12.4, y: 10.6 },
    { x: 9.2, y: 10.6 },
    { x: 5.2, y: 10.6 },
  ],
  [
    { x: 22.8, y: 15.4 },
    { x: 18.6, y: 15.4 },
    { x: 18.6, y: 13.2 },
    { x: 12.4, y: 13.2 },
    { x: 12.4, y: 8.2 },
    { x: 10.2, y: 5.2 },
  ],
];
const camperNpcQuotes = {
  "tom-s": "Don't forget your coffee Mugs, boys!",
  "tom-w": "I'll be up on Saturday Afternoon",
  "chris-occ": "My Guitar is in the cabin if you want to play!",
  "bryan-j": "Breakfast is ready!",
  "brian-r": "Remember when I skied the pond?",
  "perry-s": "Can you help me set up my tent?",
  "johnny-d": "I'm the cornhole champ. Prove me wrong!",
  razoo: "There's a log of IPA on ice!",
  spitty: "Bologna Yogurt anyone?",
};

let selectedCamperIndex = 0;
let selectedCamper = campers[selectedCamperIndex];
player.setPalette(selectedCamper);

let gameState = "select";
let introPauseTimer = 0.6;
let previousTime = performance.now();
let score = 0;
let currentMessage = "Choose your camper and head to camp.";
let messageTimer = 0;
let dangerFlashTimer = 0;
const completedActivities = new Set();
let endingMessage = "";
let activeMiniGame = null;
let playerMovedThisFrame = false;
let npcBubble = null;
let activeCampNpc = null;
let npcCycle = [];
let npcCycleIndex = 0;
let npcCycleTimer = 8;

window.addEventListener("keydown", (event) => {
  sound.unlock();

  const direction = keyMap[event.key];
  if (direction) {
    event.preventDefault();
    if (!input[direction]) {
      menuInput[direction] = true;
    }
    input[direction] = true;
  }

  if (actionKeys.has(event.key) && !interactionState.pressed) {
    event.preventDefault();
    interactionState.pressed = true;
    interactionState.justPressed = true;
  }

  if (muteKeys.has(event.key)) {
    event.preventDefault();
    const enabled = sound.toggleMute();
    sound.playMuteToggle(enabled);
    currentMessage = enabled ? "Sound on." : "Sound off.";
    messageTimer = 1.2;
  }
});

window.addEventListener("keyup", (event) => {
  const direction = keyMap[event.key];
  if (direction) {
    event.preventDefault();
    input[direction] = false;
  }

  if (actionKeys.has(event.key)) {
    event.preventDefault();
    interactionState.pressed = false;
  }
});

function gameLoop(currentTime) {
  const delta = Math.min((currentTime - previousTime) / 1000, 0.05);
  previousTime = currentTime;

  update(delta);
  render();

  interactionState.justPressed = false;
  resetMenuInput();
  requestAnimationFrame(gameLoop);
}

function update(delta) {
  if (gameState === "select") {
    playerMovedThisFrame = false;
    sound.updateWalking(false, delta);
    sound.updateCarDriving(false, delta);
    updateCharacterSelect();
    return;
  }

  if (gameState === "intro") {
    playerMovedThisFrame = false;
    sound.updateWalking(false, delta);
    car.update(delta);
    sound.updateCarDriving(!car.isFinished, delta);

    if (car.isFinished) {
      introPauseTimer -= delta;
      if (introPauseTimer <= 0) {
        gameState = "play";
        currentMessage = `${selectedCamper.name} made it to camp. Walk around and press Space near camp spots.`;
      }
    }
    return;
  }

  if (gameState === "win") {
    playerMovedThisFrame = false;
    sound.updateWalking(false, delta);
    sound.updateCarDriving(false, delta);
    if (interactionState.justPressed) {
      restartGame();
    }
    return;
  }

  if (gameState === "miniGame") {
    playerMovedThisFrame = false;
    updateMiniGame(delta);
    sound.updateWalking(false, delta);
    sound.updateCarDriving(false, delta);
    return;
  }

  playerMovedThisFrame = player.update(input, delta);
  sound.updateWalking(playerMovedThisFrame, delta);
  sound.updateCarDriving(false, delta);
  enemies.forEach((enemy) => enemy.update(delta));
  handleEnemyHits();
  updateNpcCycle(delta);
  updateNpcBubble(delta);
  if (messageTimer > 0) {
    messageTimer = Math.max(0, messageTimer - delta);
  }
  if (dangerFlashTimer > 0) {
    dangerFlashTimer = Math.max(0, dangerFlashTimer - delta);
  }
  handleActivityInteraction();
}

function updateCharacterSelect() {
  if (menuInput.left || menuInput.up) {
    selectedCamperIndex = (selectedCamperIndex - 1 + campers.length) % campers.length;
    applySelectedCamper();
    sound.playSelect();
    return;
  }

  if (menuInput.right || menuInput.down) {
    selectedCamperIndex = (selectedCamperIndex + 1) % campers.length;
    applySelectedCamper();
    sound.playSelect();
    return;
  }

  if (!interactionState.justPressed) {
    return;
  }

  startIntro();
}

function applySelectedCamper() {
  selectedCamper = campers[selectedCamperIndex];
  player.setPalette(selectedCamper);
  currentMessage = `${selectedCamper.name} is ready for Storm Camp.`;
}

function startIntro() {
  selectedCamper = campers[selectedCamperIndex];
  player.setPalette(selectedCamper);
  npcCycle = buildNpcCycle(selectedCamper.id);
  npcCycleIndex = 0;
  npcCycleTimer = 8;
  activeCampNpc = null;
  don = new Don(donPath);
  gameState = "intro";
  currentMessage = `${selectedCamper.name} is rolling into camp...`;
  sound.playStart();
}

function handleActivityInteraction() {
  const nearbySpot = getNearbyActivity();

  if (messageTimer <= 0) {
    if (nearbySpot && !completedActivities.has(nearbySpot.id)) {
      currentMessage = `Press Space: ${nearbySpot.title} (+${nearbySpot.points})`;
    } else if (nearbySpot && completedActivities.has(nearbySpot.id)) {
      currentMessage = `${nearbySpot.title} is already checked off.`;
    } else {
      currentMessage = `Walk around camp as ${selectedCamper.name} and press Space near the marked spots.`;
    }
  }

  if (!nearbySpot || !interactionState.justPressed) {
    return;
  }

  if (completedActivities.has(nearbySpot.id)) {
    currentMessage = `${nearbySpot.title} was already done this trip.`;
    return;
  }

  if (startMiniGameIfNeeded(nearbySpot)) {
    return;
  }

  completedActivities.add(nearbySpot.id);
  score += nearbySpot.points;
  currentMessage = nearbySpot.message;
  messageTimer = 2.2;
  sound.playActivity();

  if (completedActivities.size >= WIN_TARGET) {
    gameState = "win";
    endingMessage = buildEndingMessage();
    sound.playWin();
  }
}

function getNearbyActivity() {
  const playerCenterX = (player.x + 6) / TILE_SIZE;
  const playerCenterY = (player.y + 6) / TILE_SIZE;

  return activitySpots.find((spot) => {
    const dx = spot.x - playerCenterX;
    const dy = spot.y - playerCenterY;
    return Math.hypot(dx, dy) < 1.2;
  });
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState === "select") {
    drawCharacterSelect();
    return;
  }

  drawMap(ctx);
  drawParkedCar(ctx);

  if (gameState === "intro") {
    car.draw(ctx);
  } else {
    enemies.forEach((enemy) => enemy.draw(ctx));
    don.draw(ctx);
    drawCampNpc();
    player.draw(ctx);
  }

  drawNpcBubble();

  drawDangerFlash();
  drawHud();
  drawLegend();

  if (gameState === "miniGame") {
    drawMiniGameOverlay();
  }

  if (gameState === "win") {
    drawWinScreen();
  }
}

function drawCharacterSelect() {
  ctx.fillStyle = "#102a43";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "rgba(244, 211, 94, 0.08)";
  for (let i = 0; i < canvas.width; i += 24) {
    ctx.fillRect(i, 0, 2, canvas.height);
  }

  ctx.fillStyle = COLORS.ui;
  ctx.font = "10px 'Press Start 2P'";
  ctx.fillText("CHOOSE YOUR CAMPER", 54, 40);

  ctx.font = "6px 'Press Start 2P'";
  ctx.fillText("LEFT / RIGHT OR UP / DOWN TO PICK", 52, 64);
  ctx.fillText("PRESS SPACE TO START", 82, 80);

  const startX = 36;
  const startY = 118;
  const columns = 2;
  const cardWidth = 170;
  const cardHeight = 42;

  campers.forEach((camper, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const x = startX + col * cardWidth;
    const y = startY + row * cardHeight;
    const selected = index === selectedCamperIndex;

    ctx.fillStyle = selected ? "rgba(244, 211, 94, 0.22)" : "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(x, y, 146, 30);
    ctx.strokeStyle = selected ? COLORS.selector : "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 146, 30);

    drawCamperPreview(x + 8, y + 8, camper);

    ctx.fillStyle = COLORS.ui;
    ctx.fillText(camper.name, x + 30, y + 18);
    if (selected) {
      ctx.fillText("READY", x + 92, y + 18);
    }
  });

  ctx.fillStyle = COLORS.ui;
  ctx.fillText(`CURRENT: ${selectedCamper.name}`, 110, canvas.height - 20);
}

function drawCamperPreview(x, y, camper) {
  ctx.fillStyle = camper.hat;
  ctx.fillRect(x + 2, y, 8, 3);
  ctx.fillStyle = "#f5d6ae";
  ctx.fillRect(x + 3, y + 3, 6, 3);
  ctx.fillStyle = camper.shirt;
  ctx.fillRect(x + 2, y + 6, 8, 4);
  ctx.fillStyle = "#3a2d1f";
  ctx.fillRect(x + 2, y + 10, 3, 2);
  ctx.fillRect(x + 7, y + 10, 3, 2);
}

function handleEnemyHits() {
  const enemy = enemies.find((candidate) => candidate.collidesWith(player));
  if (!enemy) {
    return;
  }

  score = Math.max(0, score - 5);
  player.x = playerExitPosition.x * TILE_SIZE;
  player.y = playerExitPosition.y * TILE_SIZE;
  currentMessage = enemy.type === "bear"
    ? `A bear chased ${selectedCamper.name} off. You lost 5 points and ran back to the cabin.`
    : `A coyote spooked ${selectedCamper.name}. You lost 5 points and ran back to the cabin.`;
  messageTimer = 2.6;
  dangerFlashTimer = 0.35;
  sound.playDanger();
}

function updateNpcCycle(delta) {
  if (don.active) {
    const finished = don.update(delta);
    handleDonInteraction();
    if (finished) {
      currentMessage = "Don M wandered off into the woods again.";
      messageTimer = 2.8;
      npcCycleTimer = 9;
    }
    return;
  }

  if (activeCampNpc) {
    const finished = updateCampNpcMovement(activeCampNpc, delta);
    if (finished) {
      currentMessage = `${activeCampNpc.camper.name} wandered on through camp.`;
      messageTimer = 2.4;
      activeCampNpc = null;
      npcCycleTimer = 8;
      return;
    }

    handleCampNpcInteraction();
    return;
  }

  if (gameState !== "play" || npcCycle.length === 0) {
    return;
  }

  npcCycleTimer -= delta;
  if (npcCycleTimer > 0) {
    return;
  }

  spawnNextNpcInCycle();
}

function handleDonInteraction() {
  if (!don.visible || don.hasSpokenThisVisit || !don.collidesWith(player)) {
    return;
  }

  don.hasSpokenThisVisit = true;
  showNpcBubble({
    speaker: "Don M",
    text: "I brought a Heineken Mini Keg! Ice cold!",
    x: don.x + 6,
    y: don.y + 2,
    duration: 3.8,
  });
  currentMessage = "Don M had something very important to announce.";
  messageTimer = 2.4;
  sound.playSelect();
}

function handleCampNpcInteraction() {
  if (!activeCampNpc || gameState !== "play") {
    return;
  }

  if (activeCampNpc.hasSpoken || !campNpcCollidesWithPlayer(activeCampNpc)) {
    return;
  }

  activeCampNpc.hasSpoken = true;
  showNpcBubble({
    speaker: activeCampNpc.camper.name,
    text: activeCampNpc.quote,
    x: activeCampNpc.x + 6,
    y: activeCampNpc.y + 2,
    duration: 4.2,
  });
  currentMessage = `${activeCampNpc.camper.name} had something to say.`;
  messageTimer = 2.4;
  sound.playSelect();
}

function buildNpcCycle(selectedCamperId) {
  const cycle = campers
    .filter((camper) => camper.id !== selectedCamperId && camperNpcQuotes[camper.id])
    .map((camper) => ({ type: "camper", camper }));

  cycle.push({ type: "don" });
  return cycle;
}

function spawnNextNpcInCycle() {
  if (npcCycle.length === 0) {
    return;
  }

  const entry = npcCycle[npcCycleIndex];
  npcCycleIndex = (npcCycleIndex + 1) % npcCycle.length;
  npcCycleTimer = 0;

  if (entry.type === "don") {
    don.start();
    currentMessage = "Don M actually showed up and wandered out of the woods.";
    messageTimer = 3.2;
    sound.playDon();
    return;
  }

  activeCampNpc = createCampNpc(entry.camper);
  currentMessage = `${entry.camper.name} wandered into camp.`;
  messageTimer = 2.4;
}

function createCampNpc(camper) {
  const path = campNpcPaths[Math.floor(Math.random() * campNpcPaths.length)];

  return {
    camper,
    quote: camperNpcQuotes[camper.id],
    path,
    segmentIndex: 0,
    x: path[0].x * TILE_SIZE,
    y: path[0].y * TILE_SIZE,
    hasSpoken: false,
  };
}

function updateCampNpcMovement(npc, delta) {
  const next = npc.path[npc.segmentIndex + 1];
  if (!next) {
    return true;
  }

  const targetX = next.x * TILE_SIZE;
  const targetY = next.y * TILE_SIZE;
  const dx = targetX - npc.x;
  const dy = targetY - npc.y;
  const distance = Math.hypot(dx, dy);

  if (distance < 1.5) {
    npc.x = targetX;
    npc.y = targetY;
    npc.segmentIndex += 1;
    return false;
  }

  npc.x += (dx / distance) * CAMP_NPC_SPEED * delta;
  npc.y += (dy / distance) * CAMP_NPC_SPEED * delta;
  return false;
}

function campNpcCollidesWithPlayer(npc) {
  return !(
    npc.x + NPC_SIZE < player.x ||
    npc.x > player.x + NPC_SIZE ||
    npc.y + NPC_SIZE < player.y ||
    npc.y > player.y + NPC_SIZE
  );
}

function drawCampNpc() {
  if (!activeCampNpc) {
    return;
  }

  const px = Math.round(activeCampNpc.x);
  const py = Math.round(activeCampNpc.y);

  ctx.fillStyle = activeCampNpc.camper.hat;
  ctx.fillRect(px + 2, py, 8, 3);
  ctx.fillStyle = "#f5d6ae";
  ctx.fillRect(px + 3, py + 3, 6, 3);
  ctx.fillStyle = activeCampNpc.camper.shirt;
  ctx.fillRect(px + 2, py + 6, 8, 4);
  ctx.fillStyle = "#3a2d1f";
  ctx.fillRect(px + 2, py + 10, 3, 2);
  ctx.fillRect(px + 7, py + 10, 3, 2);
}

function showNpcBubble({ speaker, text, x, y, duration = 3 }) {
  npcBubble = {
    speaker,
    text,
    x,
    y,
    timer: duration,
  };
}

function updateNpcBubble(delta) {
  if (!npcBubble) {
    return;
  }

  npcBubble.timer -= delta;
  if (npcBubble.timer <= 0) {
    npcBubble = null;
  }
}

function drawNpcBubble() {
  if (!npcBubble || gameState === "select") {
    return;
  }

  const textLines = wrapBubbleText(npcBubble.text, 24);
  const lines = [npcBubble.speaker, ...textLines];
  const width = 188;
  const height = 16 + (lines.length * 12);
  const x = Math.max(8, Math.min(canvas.width - width - 8, Math.round(npcBubble.x - width / 2)));
  const y = Math.max(16, Math.round(npcBubble.y - height - 14));

  ctx.fillStyle = "#fefae0";
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = "#1f1f1f";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);

  const tailBaseX = Math.max(x + 20, Math.min(x + width - 20, Math.round(npcBubble.x)));
  ctx.fillStyle = "#fefae0";
  ctx.beginPath();
  ctx.moveTo(tailBaseX - 7, y + height);
  ctx.lineTo(tailBaseX + 7, y + height);
  ctx.lineTo(Math.round(npcBubble.x), Math.round(npcBubble.y));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1f1f1f";
  ctx.stroke();

  ctx.font = "6px 'Press Start 2P'";
  lines.forEach((line, index) => {
    const lineY = y + 10 + (index * 11);
    ctx.fillStyle = COLORS.textShadow;
    ctx.fillText(line, x + 9, lineY + 1);
    ctx.fillStyle = "#1f1f1f";
    ctx.fillText(line, x + 8, lineY);
  });
}

function wrapBubbleText(text, maxChars) {
  const words = text.split(" ");
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (candidate.length <= maxChars) {
      currentLine = candidate;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      currentLine = word;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

function drawParkedCar(ctx) {
  if (gameState === "intro" && !car.isFinished) {
    return;
  }

  const parked = new Car([parkedCarPosition, parkedCarPosition]);
  parked.draw(ctx);
}

function drawHud() {
  ctx.fillStyle = "rgba(10, 10, 10, 0.8)";
  ctx.fillRect(4, canvas.height - 40, canvas.width - 8, 36);

  ctx.fillStyle = "#fefae0";
  ctx.font = "6px 'Press Start 2P'";
  ctx.fillText(`CAMPER ${selectedCamper.name}`, 8, canvas.height - 26);
  ctx.fillText(`SCORE ${score}`, 132, canvas.height - 26);
  ctx.fillText(`${completedActivities.size}/${activitySpots.length} SPOTS`, 204, canvas.height - 26);
  ctx.fillText("HAZARDS -5", 340, canvas.height - 26);
  ctx.fillText(sound.enabled ? "MUSIC ON" : "MUSIC OFF", 392, canvas.height - 26);

  const message = gameState === "intro"
    ? `${selectedCamper.name} is parking by the cabin...`
    : currentMessage;

  ctx.fillText(trimMessage(message, 70), 8, canvas.height - 11);
}

function drawLegend() {
  if (gameState !== "play" && gameState !== "miniGame") {
    return;
  }

  ctx.fillStyle = "rgba(10, 10, 10, 0.7)";
  ctx.fillRect(canvas.width - 156, 4, 152, 20);
  ctx.fillStyle = "#fefae0";
  ctx.font = "6px 'Press Start 2P'";
  ctx.fillText(gameState === "miniGame" ? "PLAY THE MINI-GAME" : "MOVE WASD  SPACE = DO  M = SOUND", canvas.width - 150, 17);
}

function drawDangerFlash() {
  if (dangerFlashTimer <= 0) {
    return;
  }

  ctx.fillStyle = "rgba(255, 0, 0, 0.18)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawWinScreen() {
  ctx.fillStyle = "rgba(6, 12, 10, 0.82)";
  ctx.fillRect(28, 56, canvas.width - 56, canvas.height - 112);

  ctx.strokeStyle = COLORS.selector;
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 56, canvas.width - 56, canvas.height - 112);

  ctx.fillStyle = COLORS.ui;
  ctx.font = "10px 'Press Start 2P'";
  ctx.fillText("BEST CAMP WEEKEND", 72, 90);

  ctx.font = "6px 'Press Start 2P'";
  ctx.fillText(`${selectedCamper.name} HAD A GREAT RUN`, 92, 118);
  ctx.fillText(`FINAL SCORE ${score}`, 150, 144);
  ctx.fillText(`ACTIVITIES ${completedActivities.size}/${activitySpots.length}`, 92, 166);
  ctx.fillText(trimMessage(endingMessage, 42), 54, 196);
  ctx.fillText("PRESS SPACE TO PLAY AGAIN", 82, 236);
}

function startMiniGameIfNeeded(spot) {
  activeMiniGame = createMiniGameForSpot(spot);
  if (!activeMiniGame) {
    return false;
  }

  gameState = "miniGame";
  currentMessage = activeMiniGame.instructions;
  return true;
}

function updateMiniGame(delta) {
  if (!activeMiniGame) {
    gameState = "play";
    return;
  }

  if (activeMiniGame.type === "fishing") {
    updateFishingMiniGame(delta);
  } else if (activeMiniGame.type === "cornhole" || activeMiniGame.type === "timing") {
    updateTimingMiniGame(delta);
  } else if (activeMiniGame.type === "sequence") {
    updateSequenceMiniGame();
  } else if (activeMiniGame.type === "mash") {
    updateMashMiniGame(delta);
  } else if (activeMiniGame.type === "alternate") {
    updateAlternateMiniGame(delta);
  } else if (activeMiniGame.type === "stillness") {
    updateStillnessMiniGame(delta);
  }
}

function updateFishingMiniGame(delta) {
  activeMiniGame.timer += delta;

  if (activeMiniGame.timer >= activeMiniGame.timeout) {
    failMiniGame("No fish this time. Try the dock again.");
    return;
  }

  if (interactionState.justPressed) {
    const successWindowStart = activeMiniGame.fishWindow;
    const successWindowEnd = activeMiniGame.fishWindow + 0.35;
    if (activeMiniGame.timer >= successWindowStart && activeMiniGame.timer <= successWindowEnd) {
      activeMiniGame.progress += 1;
      sound.playActivity();
      if (activeMiniGame.progress >= activeMiniGame.target) {
        completeMiniGame();
        return;
      }

      activeMiniGame.timer = 0;
      activeMiniGame.fishWindow = 0.9 + Math.random() * 0.9;
      currentMessage = `Nice catch. ${activeMiniGame.target - activeMiniGame.progress} more bite(s).`;
      messageTimer = 1.4;
      return;
    }

    failMiniGame("You jerked the line too early. The fish got away.");
  }
}

function updateTimingMiniGame(delta) {
  activeMiniGame.cursor += activeMiniGame.cursorDir * delta * 1.8;

  if (activeMiniGame.cursor >= 1) {
    activeMiniGame.cursor = 1;
    activeMiniGame.cursorDir = -1;
  } else if (activeMiniGame.cursor <= 0) {
    activeMiniGame.cursor = 0;
    activeMiniGame.cursorDir = 1;
  }

  if (!interactionState.justPressed) {
    return;
  }

  if (activeMiniGame.cursor >= activeMiniGame.goodMin && activeMiniGame.cursor <= activeMiniGame.goodMax) {
    activeMiniGame.roundsWon += 1;
    activeMiniGame.round += 1;
    sound.playActivity();

    if (activeMiniGame.roundsWon >= activeMiniGame.targetRounds) {
      completeMiniGame();
      return;
    }

    activeMiniGame.cursor = 0;
    activeMiniGame.cursorDir = 1;
    const tighter = 0.03 * activeMiniGame.roundsWon;
    activeMiniGame.goodMin = 0.42 + tighter;
    activeMiniGame.goodMax = 0.58 - tighter;
    currentMessage = `Bag in. Land ${activeMiniGame.targetRounds - activeMiniGame.roundsWon} more toss(es).`;
    messageTimer = 1.2;
    return;
  }

  failMiniGame(activeMiniGame.failMessage);
}

function updateSequenceMiniGame() {
  const pressed = getMiniGameInput();
  if (!pressed) {
    return;
  }

  const expected = activeMiniGame.sequence[activeMiniGame.progress];
  if (pressed === expected) {
    activeMiniGame.progress += 1;
    sound.playSelect();
    if (activeMiniGame.progress >= activeMiniGame.sequence.length) {
      completeMiniGame();
      return;
    }

    currentMessage = `${activeMiniGame.title}: ${activeMiniGame.sequence.length - activeMiniGame.progress} input(s) left.`;
    messageTimer = 1;
    return;
  }

  failMiniGame(activeMiniGame.failMessage);
}

function updateMashMiniGame(delta) {
  activeMiniGame.timer += delta;
  if (activeMiniGame.timer >= activeMiniGame.timeout) {
    failMiniGame(activeMiniGame.failMessage);
    return;
  }

  if (!interactionState.justPressed) {
    return;
  }

  activeMiniGame.progress += 1;
  sound.playSelect();
  if (activeMiniGame.progress >= activeMiniGame.target) {
    completeMiniGame();
  }
}

function updateAlternateMiniGame(delta) {
  activeMiniGame.timer += delta;
  if (activeMiniGame.timer >= activeMiniGame.timeout) {
    failMiniGame(activeMiniGame.failMessage);
    return;
  }

  const direction = getDirectionPress();
  if (!direction) {
    return;
  }

  if (direction !== activeMiniGame.expected) {
    failMiniGame(activeMiniGame.failMessage);
    return;
  }

  activeMiniGame.progress += 1;
  sound.playSelect();
  activeMiniGame.expected = activeMiniGame.expected === "left" ? "right" : "left";
  if (activeMiniGame.progress >= activeMiniGame.target) {
    completeMiniGame();
  }
}

function updateStillnessMiniGame(delta) {
  const pressed = getMiniGameInput();
  if (pressed) {
    failMiniGame(activeMiniGame.failMessage);
    return;
  }

  activeMiniGame.timer += delta;
  if (activeMiniGame.timer >= activeMiniGame.targetTime) {
    completeMiniGame();
  }
}

function completeMiniGame() {
  const spot = activeMiniGame.spot;
  activeMiniGame = null;
  gameState = "play";
  completedActivities.add(spot.id);
  score += spot.points;
  currentMessage = spot.message;
  messageTimer = 2.4;
  sound.playActivity();

  if (completedActivities.size >= WIN_TARGET) {
    gameState = "win";
    endingMessage = buildEndingMessage();
    sound.playWin();
  }
}

function failMiniGame(message) {
  activeMiniGame = null;
  gameState = "play";
  currentMessage = message;
  messageTimer = 2;
  sound.playDanger();
}

function drawMiniGameOverlay() {
  if (!activeMiniGame) {
    return;
  }

  ctx.fillStyle = "rgba(6, 12, 10, 0.84)";
  ctx.fillRect(56, 52, canvas.width - 112, 124);
  ctx.strokeStyle = COLORS.selector;
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 52, canvas.width - 112, 124);

  ctx.fillStyle = COLORS.ui;
  ctx.font = "10px 'Press Start 2P'";
  ctx.fillText(activeMiniGame.title, 108, 78);
  ctx.font = "6px 'Press Start 2P'";

  if (activeMiniGame.type === "fishing") {
    drawFishingMiniGame();
  } else if (activeMiniGame.type === "cornhole" || activeMiniGame.type === "timing") {
    drawTimingMiniGame();
  } else if (activeMiniGame.type === "sequence") {
    drawSequenceMiniGame();
  } else if (activeMiniGame.type === "mash") {
    drawMashMiniGame();
  } else if (activeMiniGame.type === "alternate") {
    drawAlternateMiniGame();
  } else if (activeMiniGame.type === "stillness") {
    drawStillnessMiniGame();
  }
}

function drawFishingMiniGame() {
  ctx.fillText("WAIT FOR THE BITE, THEN PRESS SPACE", 74, 100);
  ctx.fillText(`CATCHES ${activeMiniGame.progress}/${activeMiniGame.target}`, 144, 116);

  const barX = 92;
  const barY = 132;
  const barWidth = 264;
  const progress = Math.min(activeMiniGame.timer / activeMiniGame.timeout, 1);

  ctx.fillStyle = "#1d3557";
  ctx.fillRect(barX, barY, barWidth, 16);
  ctx.fillStyle = "#457b9d";
  ctx.fillRect(barX + 2, barY + 2, (barWidth - 4) * progress, 12);

  const biteX = barX + ((activeMiniGame.fishWindow / activeMiniGame.timeout) * barWidth);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(biteX, barY - 4, 12, 24);
  ctx.fillText("BITE", biteX - 4, barY - 8);
}

function drawTimingMiniGame() {
  ctx.fillText(activeMiniGame.instructions.toUpperCase(), 76, 100);
  ctx.fillText(`${activeMiniGame.progressLabel} ${activeMiniGame.roundsWon}/${activeMiniGame.targetRounds}`, 136, 116);

  const barX = 92;
  const barY = 132;
  const barWidth = 264;
  const markerX = barX + activeMiniGame.cursor * barWidth;
  const goodX = barX + activeMiniGame.goodMin * barWidth;
  const goodWidth = (activeMiniGame.goodMax - activeMiniGame.goodMin) * barWidth;

  ctx.fillStyle = "#5a3d2b";
  ctx.fillRect(barX, barY, barWidth, 16);
  ctx.fillStyle = "#9c6644";
  ctx.fillRect(goodX, barY, goodWidth, 16);
  ctx.fillStyle = "#fefae0";
  ctx.fillRect(markerX - 2, barY - 4, 4, 24);
}

function drawSequenceMiniGame() {
  ctx.fillText(activeMiniGame.instructions.toUpperCase(), 78, 100);
  ctx.fillText(`STEP ${activeMiniGame.progress + 1}/${activeMiniGame.sequence.length}`, 144, 116);

  const startX = 106;
  const y = 134;
  activeMiniGame.sequence.forEach((step, index) => {
    const x = startX + index * 34;
    const done = index < activeMiniGame.progress;
    const current = index === activeMiniGame.progress;

    ctx.fillStyle = done ? "#5cb85c" : current ? "#f4d35e" : "#3d405b";
    ctx.fillRect(x, y, 24, 20);
    ctx.fillStyle = "#fefae0";
    ctx.fillText(step.toUpperCase(), x + 3, y + 13);
  });
}

function drawMashMiniGame() {
  ctx.fillText(activeMiniGame.instructions.toUpperCase(), 88, 100);
  ctx.fillText(`${activeMiniGame.progressLabel} ${activeMiniGame.progress}/${activeMiniGame.target}`, 132, 116);

  const barX = 92;
  const barY = 132;
  const barWidth = 264;
  const progress = activeMiniGame.progress / activeMiniGame.target;
  const timeLeft = Math.max(0, 1 - (activeMiniGame.timer / activeMiniGame.timeout));

  ctx.fillStyle = "#3d405b";
  ctx.fillRect(barX, barY, barWidth, 12);
  ctx.fillStyle = "#5cb85c";
  ctx.fillRect(barX, barY, barWidth * progress, 12);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(barX, barY + 18, barWidth * timeLeft, 8);
}

function drawAlternateMiniGame() {
  ctx.fillText(activeMiniGame.instructions.toUpperCase(), 80, 100);
  ctx.fillText(`${activeMiniGame.progressLabel} ${activeMiniGame.progress}/${activeMiniGame.target}`, 132, 116);
  ctx.fillText(`NEXT ${activeMiniGame.expected.toUpperCase()}`, 156, 132);
}

function drawStillnessMiniGame() {
  ctx.fillText(activeMiniGame.instructions.toUpperCase(), 88, 100);
  ctx.fillText("DON'T PRESS ANYTHING", 132, 116);

  const barX = 92;
  const barY = 132;
  const barWidth = 264;
  const progress = Math.min(activeMiniGame.timer / activeMiniGame.targetTime, 1);
  ctx.fillStyle = "#3d405b";
  ctx.fillRect(barX, barY, barWidth, 14);
  ctx.fillStyle = "#7bd389";
  ctx.fillRect(barX, barY, barWidth * progress, 14);
}

function createMiniGameForSpot(spot) {
  if (spot.id === "a-cabin") {
    return {
      type: "sequence",
      title: "CABIN SNACK RUN",
      instructions: "Tap LEFT, RIGHT, then SPACE",
      sequence: ["left", "right", "e"],
      progress: 0,
      failMessage: "You fumbled the snack run. Try the cabin again.",
      spot,
    };
  }

  if (spot.id === "c-quads") {
    return {
      type: "mash",
      title: "QUAD START",
      instructions: "Mash SPACE to fire it up",
      progressLabel: "REVS",
      progress: 0,
      target: 10,
      timer: 0,
      timeout: 3.8,
      failMessage: "The quad wouldn't turn over. Give it another shot.",
      spot,
    };
  }

  if (spot.id === "d-fire") {
    return {
      type: "sequence",
      title: "BUILD THE FIRE",
      instructions: "Tap LEFT, RIGHT, LEFT, then SPACE",
      sequence: ["left", "right", "left", "e"],
      progress: 0,
      failMessage: "The fire never really caught. Try again.",
      spot,
    };
  }

  if (spot.id === "e-shed") {
    return {
      type: "sequence",
      title: "MOWER SHED",
      instructions: "Tap UP, DOWN, LEFT, RIGHT",
      sequence: ["up", "down", "left", "right"],
      progress: 0,
      failMessage: "You couldn't find the right gear in the shed.",
      spot,
    };
  }

  if (spot.id === "f-camper") {
    return {
      type: "timing",
      title: "GRILL FLIP",
      instructions: "Press SPACE in the hot zone",
      progressLabel: "FLIPS",
      cursor: 0,
      cursorDir: 1,
      roundsWon: 0,
      round: 1,
      targetRounds: 3,
      goodMin: 0.4,
      goodMax: 0.6,
      failMessage: "You overcooked it. Fire up the grill again.",
      spot,
    };
  }

  if (spot.id === "g-dock") {
    return {
      type: "fishing",
      title: "FISHING",
      instructions: "Wait for the bite, then press SPACE",
      progress: 0,
      target: 3,
      fishWindow: 0.95 + Math.random() * 0.8,
      timer: 0,
      timeout: 7,
      failMessage: "No fish this time. Try the dock again.",
      spot,
    };
  }

  if (spot.id === "h-hammock") {
    return {
      type: "stillness",
      title: "HAMMOCK NAP",
      instructions: "Stay still and relax",
      timer: 0,
      targetTime: 2.8,
      failMessage: "You twitched awake. Try the hammock again.",
      spot,
    };
  }

  if (spot.id === "i-cornhole") {
    return {
      type: "cornhole",
      title: "CORNHOLE",
      instructions: "Press SPACE when the marker is centered",
      progressLabel: "BAGS",
      cursor: 0,
      cursorDir: 1,
      roundsWon: 0,
      round: 1,
      targetRounds: 3,
      goodMin: 0.42,
      goodMax: 0.58,
      failMessage: "Missed the board. Reset and try cornhole again.",
      spot,
    };
  }

  if (spot.id === "j-range") {
    return {
      type: "timing",
      title: "SKEET SHOOT",
      instructions: "Press SPACE in the hot zone",
      progressLabel: "HITS",
      cursor: 0,
      cursorDir: 1,
      roundsWon: 0,
      round: 1,
      targetRounds: 3,
      goodMin: 0.46,
      goodMax: 0.54,
      failMessage: "You missed the clay. Reset and try again.",
      spot,
    };
  }

  if (spot.id === "m-beach") {
    return {
      type: "alternate",
      title: "CANOE PADDLE",
      instructions: "Alternate LEFT and RIGHT",
      progressLabel: "STROKES",
      progress: 0,
      target: 8,
      expected: "left",
      timer: 0,
      timeout: 4.5,
      failMessage: "The canoe drifted off line. Try another paddle run.",
      spot,
    };
  }

  if (spot.id === "o-outhouse") {
    return {
      type: "mash",
      title: "OUTHOUSE DASH",
      instructions: "Mash SPACE to survive it",
      progressLabel: "RELIEF",
      progress: 0,
      target: 8,
      timer: 0,
      timeout: 3,
      failMessage: "Too much hesitation. Try the outhouse again.",
      spot,
    };
  }

  return null;
}

function getMiniGameInput() {
  if (interactionState.justPressed) {
    return "e";
  }
  if (menuInput.left) {
    return "left";
  }
  if (menuInput.right) {
    return "right";
  }
  if (menuInput.up) {
    return "up";
  }
  if (menuInput.down) {
    return "down";
  }
  return null;
}

function getDirectionPress() {
  if (menuInput.left) {
    return "left";
  }
  if (menuInput.right) {
    return "right";
  }
  if (menuInput.up) {
    return "up";
  }
  if (menuInput.down) {
    return "down";
  }
  return null;
}

function trimMessage(message, maxLength) {
  if (message.length <= maxLength) {
    return message;
  }

  return `${message.slice(0, maxLength - 3)}...`;
}

function buildEndingMessage() {
  const priorityOrder = [
    "j-range",
    "g-dock",
    "d-fire",
    "c-quads",
    "m-beach",
    "h-hammock",
    "i-cornhole",
    "f-camper",
    "a-cabin",
    "e-shed",
    "o-outhouse",
  ];

  const highlights = priorityOrder
    .filter((id) => completedActivities.has(id))
    .slice(0, 3)
    .map((id) => activitySpots.find((spot) => spot.id === id)?.title)
    .filter(Boolean);

  if (highlights.length === 0) {
    return `${selectedCamper.name} somehow survived camp anyway.`;
  }

  return `${selectedCamper.name} nailed ${highlights.join(", ")}.`;
}

function restartGame() {
  gameState = "select";
  score = 0;
  currentMessage = "Choose your camper and head to camp.";
  messageTimer = 0;
  dangerFlashTimer = 0;
  donTimer = 12 + Math.random() * 10;
  endingMessage = "";
  activeMiniGame = null;
  activeCampNpc = null;
  npcBubble = null;
  introPauseTimer = 0.6;
  completedActivities.clear();
  player.x = playerExitPosition.x * TILE_SIZE;
  player.y = playerExitPosition.y * TILE_SIZE;
  enemies = enemySpawns.map((spawn) => new Enemy(spawn.type, spawn.x, spawn.y));
  don = new Don(donPath);
}

function resetMenuInput() {
  menuInput.left = false;
  menuInput.right = false;
  menuInput.up = false;
  menuInput.down = false;
}

canvas.width = MAP_WIDTH * TILE_SIZE;
canvas.height = MAP_HEIGHT * TILE_SIZE;

render();
requestAnimationFrame(gameLoop);
