// script.js - 簡易俄羅斯方塊實作
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next');
const nctx = nextCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const startBtn = document.getElementById('start');

const COLS = 10; const ROWS = 20; const BLOCK = 30;
canvas.width = COLS * BLOCK; canvas.height = ROWS * BLOCK;

const COLORS = ['#000000', '#00f0f0', '#0000f0', '#f0a000', '#f0f000', '#00f000', '#a000f0', '#f00000'];

const SHAPES = [
  [], // empty
  // I
  [[1,1,1,1]],
  // J
  [[2,0,0],[2,2,2]],
  // L
  [[0,0,3],[3,3,3]],
  // O
  [[4,4],[4,4]],
  // S
  [[0,5,5],[5,5,0]],
  // T
  [[0,6,0],[6,6,6]],
  // Z
  [[7,7,0],[0,7,7]]
];

function rotate(matrix){
  const m = matrix; const h = m.length, w = m[0].length;
  const res = Array.from({length:w}, () => Array(h).fill(0));
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) res[x][h-1-y]=m[y][x];
  return res;
}

function randomPiece(){
  const id = Math.floor(Math.random()*(SHAPES.length-1))+1;
  let shape = SHAPES[id];
  // create deep copy
  shape = shape.map(r=>r.slice());
  return {id, shape, x:Math.floor((COLS - shape[0].length)/2), y:0};
}

let arena = createMatrix(COLS, ROWS);
function createMatrix(w,h){
  const m = Array.from({length:h}, ()=>Array(w).fill(0));
  return m;
}

function collide(arena, piece){
  const m = piece.shape; for(let y=0;y<m.length;y++) for(let x=0;x<m[y].length;x++){
    if(m[y][x] && (arena[piece.y+y] && arena[piece.y+y][piece.x+x]) !== 0) return true;
    if(m[y][x] && (piece.y+y)>=ROWS) return true;
  }
  return false;
}

function merge(arena,piece){
  const m = piece.shape; for(let y=0;y<m.length;y++) for(let x=0;x<m[y].length;x++){
    if(m[y][x]) arena[piece.y+y][piece.x+x]=m[y][x];
  }
}

function sweep(){
  let lines = 0;
  outer: for(let y=ROWS-1;y>=0;y--){
    for(let x=0;x<COLS;x++) if(arena[y][x]===0) continue outer;
    // full
    const row = arena.splice(y,1)[0].fill(0);
    arena.unshift(row);
    y++; lines++;
  }
  if(lines>0) score += (lines*100);
}

function drawBlock(x,y,color){
  ctx.fillStyle = color; ctx.fillRect(x*BLOCK+1, y*BLOCK+1, BLOCK-2, BLOCK-2);
}

function draw(){
  ctx.fillStyle = '#071020'; ctx.fillRect(0,0,canvas.width,canvas.height);
  // arena
  for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++){
    const v = arena[y][x]; if(v) drawBlock(x,y,COLORS[v]);
  }
  // piece
  const m = player.shape; for(let y=0;y<m.length;y++) for(let x=0;x<m[y].length;x++){
    if(m[y][x]) drawBlock(player.x+x, player.y+y, COLORS[m[y][x]]);
  }
}

function drawNext(){
  nctx.fillStyle='#071020'; nctx.fillRect(0,0,nextCanvas.width,nextCanvas.height);
  const m = next.shape; const size = 20; const offsetX = 30; const offsetY = 30;
  for(let y=0;y<m.length;y++) for(let x=0;x<m[y].length;x++){
    if(m[y][x]){ nctx.fillStyle = COLORS[m[y][x]]; nctx.fillRect(offsetX + x*size, offsetY + y*size, size-2, size-2); }
  }
}

let dropCounter = 0; let dropInterval = 800; let lastTime = 0; let gameOver = false; let score = 0;

const player = {shape: null, x:0, y:0};
let next = null;

function reset(){
  arena = createMatrix(COLS, ROWS); player.shape = null; gameOver=false; score=0; dropInterval=800; next = randomPiece(); spawn(); updateScore(); drawNext();
}

function spawn(){
  player.shape = next.shape.map(r=>r.slice()); player.x = Math.floor((COLS - player.shape[0].length)/2); player.y = 0; next = randomPiece();
  if(colliderCheck()){ gameOver=true; }
}

function colliderCheck(){
  return collide(arena, player);
}

function playerDrop(){
  player.y++;
  if(colliderCheck()){
    player.y--;
    merge(arena, player);
    sweep();
    spawn();
    updateScore();
  }
  dropCounter = 0;
}

function playerMove(dir){
  player.x += dir; if(colliderCheck()) player.x -= dir;
}

function playerRotate(){
  const old = player.shape; player.shape = rotate(player.shape);
  // adjust if out of bounds
  let offset = 0; while(colliderCheck()){
    player.x += (offset%2===0?1:-1); offset++; if(offset>player.shape[0].length) { player.shape = old; return; }
  }
}

function hardDrop(){
  while(!colliderCheck()){ player.y++; }
  player.y--; merge(arena,player); sweep(); spawn(); updateScore(); draw();
}

function updateScore(){ scoreEl.textContent = score; }

function update(time=0){
  const dt = time - lastTime; lastTime = time; dropCounter += dt;
  if(dropCounter > dropInterval){ playerDrop(); }
  draw(); drawNext();
  if(!gameOver) requestAnimationFrame(update);
  else { ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(0,canvas.height/2-30,canvas.width,60); ctx.fillStyle='#fff'; ctx.font='24px sans-serif'; ctx.textAlign='center'; ctx.fillText('遊戲結束', canvas.width/2, canvas.height/2+8); }
}

// controls
document.addEventListener('keydown', e=>{
  if(e.key==='ArrowLeft') playerMove(-1);
  else if(e.key==='ArrowRight') playerMove(1);
  else if(e.key==='ArrowDown') playerDrop();
  else if(e.key==='ArrowUp') playerRotate();
  else if(e.code==='Space') { e.preventDefault(); hardDrop(); }
});

startBtn.addEventListener('click', ()=>{ reset(); requestAnimationFrame(update); });

// initialize
next = randomPiece(); reset();
