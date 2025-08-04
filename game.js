const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const TILE_SIZE = 20;
const GRID_SIZE = 40;
let score = 1000;
let antikor = 0;

const COLORS = {
  black: "#000000",
  red: "#ff0000",
  green: "#00cc00",
  blue: "#0066ff",
  gray: "#999999",
  white: "#ffffff"
};

let grid = [];
let currentBlock = null;
let currentOrientation = "horizontal";
let isDrawingPath = false;
let pathTiles = [];

function initGrid() {
  grid = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    let row = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      row.push({
        color: COLORS.white,
        obstacle: null,
        path: false
      });
    }
    grid.push(row);
  }

  grid[20][0].color = COLORS.blue;
  grid[20][0].path = true;
  grid[20][39].color = COLORS.red;
}

function drawGrid() {
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      ctx.fillStyle = grid[y][x].color;
      ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = "#cccccc";
      ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }
}

function startGame() {
  score = 1000;
  antikor = 0;
  initGrid();
  placeRandomObstacles();
  drawGrid();
  updateScore(0);
  document.getElementById("block-info").innerText = "Yok";
}

function updateScore(change) {
  score += change;
  document.getElementById("score").innerText = score;
}

function createBlock() {
  const length = Math.floor(Math.random() * 6) + 1;
  const block = [];

  for (let i = 0; i < length; i++) {
    block.push({ x: i, y: 0, color: COLORS.gray });
  }

  currentBlock = block;
  currentOrientation = "horizontal";
  document.getElementById("block-info").innerText = \`\${length} kare (yatay)\`;
}

function drawBlock() {
  if (!currentBlock) return;

  for (let tile of currentBlock) {
    grid[tile.y][tile.x].color = tile.color;
    applyTileEffect(tile.x, tile.y);
  }

  drawGrid();
}

function placeRandomObstacles(count = 200) {
  const obstacleColors = [COLORS.black, COLORS.red, COLORS.green, COLORS.blue, COLORS.gray];

  for (let i = 0; i < count; i++) {
    const x = Math.floor(Math.random() * GRID_SIZE);
    const y = Math.floor(Math.random() * GRID_SIZE);

    if ((x === 0 && y === 20) || (x === 39 && y === 20)) continue;

    const color = obstacleColors[Math.floor(Math.random() * obstacleColors.length)];
    grid[y][x].color = color;
    grid[y][x].obstacle = color;
  }
}

function applyTileEffect(x, y) {
  const tile = grid[y][x];

  if (tile.obstacle === COLORS.red) {
    updateScore(-2);
  } else if (tile.obstacle === COLORS.black) {
    tile.color = COLORS.white;
    tile.obstacle = null;
  } else if (tile.obstacle === COLORS.gray) {
    updateScore(100);
    tile.obstacle = null;
    tile.color = COLORS.white;
  }
}

function flowWater() {
  const visited = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(false));
  const queue = [];
  queue.push({ x: 0, y: 20 });

  const directions = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 }
  ];

  const path = [];

  while (queue.length > 0) {
    const { x, y } = queue.shift();
    if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) continue;
    if (visited[y][x]) continue;
    visited[y][x] = true;

    path.push({ x, y });
    if (x === 39 && y === 20) break;

    for (let d of directions) {
      const nx = x + d.dx;
      const ny = y + d.dy;

      if (
        nx >= 0 && nx < GRID_SIZE &&
        ny >= 0 && ny < GRID_SIZE &&
        grid[ny][nx].color === COLORS.blue &&
        !visited[ny][nx]
      ) {
        queue.push({ x: nx, y: ny });
      }
    }
  }

  if (path.some(p => p.x === 39 && p.y === 20)) {
    let i = 0;
    const flowInterval = setInterval(() => {
      if (i >= path.length) {
        clearInterval(flowInterval);
        return;
      }
      const { x, y } = path[i];
      ctx.fillStyle = "#00ccff";
      ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      updateScore(10);
      i++;
    }, 100);
  }
}

function buyAntikor() {
  if (score >= 100) {
    antikor++;
    updateScore(-100);
    alert("Antikor satın alındı. Toplam: " + antikor);
  } else {
    alert("Yetersiz puan!");
  }
}

function useAntikor(x, y) {
  if (antikor > 0 && grid[y][x].obstacle) {
    grid[y][x].obstacle = null;
    grid[y][x].color = COLORS.white;
    antikor--;
    drawGrid();
  }
}

function togglePathDrawing() {
  isDrawingPath = !isDrawingPath;
  if (!isDrawingPath) {
    pathTiles = [];
  }
}

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  const x = Math.floor(mouseX / TILE_SIZE);
  const y = Math.floor(mouseY / TILE_SIZE);

  if (isDrawingPath && !currentBlock) {
    if (pathTiles.length === 0) {
      if (x !== 0 || y !== 20) {
        alert("Yol başlangıcı sol borudan olmalı!");
        return;
      }
    } else {
      const last = pathTiles[pathTiles.length - 1];
      const dx = Math.abs(last.x - x);
      const dy = Math.abs(last.y - y);
      if (dx + dy !== 1) {
        alert("Sadece komşu karelere yol çizebilirsin!");
        return;
      }
    }

    grid[y][x].color = COLORS.blue;
    pathTiles.push({ x, y });
    updateScore(-1);
    applyTileEffect(x, y);
    drawGrid();

    if (x === 39 && y === 20) {
      isDrawingPath = false;
      flowWater();
    }

    return;
  }

  if (!currentBlock) return;

  if (currentOrientation === "horizontal" && x + currentBlock.length > GRID_SIZE) return;
  if (currentOrientation === "vertical" && y + currentBlock.length > GRID_SIZE) return;

  for (let i = 0; i < currentBlock.length; i++) {
    const px = currentOrientation === "horizontal" ? x + i : x;
    const py = currentOrientation === "horizontal" ? y : y + i;

    grid[py][px].color = currentBlock[i].color;
    applyTileEffect(px, py);
    updateScore(-1);
  }

  currentBlock = null;
  document.getElementById("block-info").innerText = "Yok";
  drawGrid();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "r" || e.key === "R") {
    if (!currentBlock) return;

    currentOrientation = currentOrientation === "horizontal" ? "vertical" : "horizontal";
    document.getElementById("block-info").innerText =
      \`\${currentBlock.length} kare (\${currentOrientation === "horizontal" ? "yatay" : "dikey"})\`;
  }
});

setInterval(() => {
  createBlock();
}, 4000);
