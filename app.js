const teams = [
  { name:"SAN FRANCISCO", abbr:"SF", defense:3, offense:3, colors:["#a72626","#ece5d4"] },
  { name:"GREEN BAY", abbr:"GB", defense:4, offense:4, colors:["#dca627","#202327"] },
  { name:"PHILADELPHIA", abbr:"PHI", defense:4, offense:4, colors:["#176b74","#111"] },
  { name:"DALLAS", abbr:"DAL", defense:3, offense:2, colors:["#aeb7bd","#fff"] },
  { name:"BOSTON C.", abbr:"BOS", defense:4, offense:2, colors:["#1d5bc8","#f4cf4b"] },
  { name:"TEXAS", abbr:"TX", defense:4, offense:5, colors:["#e35a28","#fff"] },
  { name:"OREGON", abbr:"OR", defense:5, offense:5, colors:["#6aa84f","#111"] }
];

let leftIndex = 0;
let rightIndex = 1;
let leftMode = "HUMAN";
let rightMode = "CPU";
let uniform = "away";
let quarterLength = 300;

const leftTeam = document.querySelector("#left-team");
const rightTeam = document.querySelector("#right-team");
const leftDefense = document.querySelector("#left-defense");
const leftOffense = document.querySelector("#left-offense");
const rightDefense = document.querySelector("#right-defense");
const rightOffense = document.querySelector("#right-offense");
const leftArt = document.querySelector("#left-art");
const rightArt = document.querySelector("#right-art");

const playerPixels = [
  [8,0,7,2,"helmet"], [6,2,10,2,"helmet"], [5,4,2,2,"helmet"],
  [7,4,2,1,"accent"], [7,5,8,1,"helmet"], [15,4,3,2,"helmet"],
  [9,6,6,1,"skin"], [9,7,7,2,"skin"], [16,8,2,1,"skin"],
  [9,7,1,2,"skinShade"], [10,9,6,1,"skinShade"], [9,10,2,2,"skin"],
  [7,11,3,2,"jerseyShade"], [10,10,6,2,"jersey"], [8,12,8,5,"jersey"],
  [6,12,2,4,"jersey"], [15,12,2,2,"jerseyShade"], [5,14,3,3,"jersey"],
  [16,13,3,1,"skin"], [17,14,4,2,"skin"], [20,14,1,1,"skinShade"],
  [5,16,2,3,"jersey"], [9,15,2,2,"number"], [10,17,6,1,"belt"],
  [7,18,8,3,"pants"], [7,20,5,2,"pantsShade"], [13,20,4,2,"pants"],
  [7,22,4,3,"pants"], [14,22,3,3,"pants"], [6,24,2,2,"sock"],
  [14,25,3,1,"sock"], [4,26,4,2,"shoe"], [7,27,1,2,"shoe"],
  [14,26,5,2,"shoe"], [18,27,2,1,"shoe"]
];

function playerPalette(team) {
  return {
    helmet: "#17191d",
    accent: team.colors[0],
    skin: "#c58a63",
    skinShade: "#9c684a",
    jersey: team.colors[0],
    jerseyShade: team.colors[0],
    number: "#fff",
    belt: "#e7e0ce",
    pants: team.colors[1],
    pantsShade: team.colors[1],
    sock: "#eee9da",
    shoe: "#101114"
  };
}

function setupSprite(team, facingRight) {
  const palette = playerPalette(team);
  const cells = playerPixels.map(([x, y, width, height, color]) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${palette[color]}"/>`
  ).join("");
  return `<svg viewBox="0 0 24 30" role="img" aria-label="${team.name} pixel football player" preserveAspectRatio="none" style="${facingRight ? "transform:scaleX(-1)" : ""}">${cells}</svg>`;
}

function stars(count) { return "★".repeat(count); }
function refreshTeams() {
  const left = teams[leftIndex];
  const right = teams[rightIndex];
  leftTeam.textContent = left.name;
  rightTeam.textContent = right.name;
  leftDefense.textContent = stars(left.defense);
  leftOffense.textContent = stars(left.offense);
  rightDefense.textContent = stars(right.defense);
  rightOffense.textContent = stars(right.offense);
  leftArt.innerHTML = setupSprite(left, false);
  rightArt.innerHTML = setupSprite(right, true);
}

document.querySelector("#change-team").addEventListener("click", () => {
  leftIndex = (leftIndex + 1) % teams.length;
  if (leftIndex === rightIndex) leftIndex = (leftIndex + 1) % teams.length;
  refreshTeams();
});
document.querySelector("#change-team-right").addEventListener("click", () => {
  rightIndex = (rightIndex + 1) % teams.length;
  if (rightIndex === leftIndex) rightIndex = (rightIndex + 1) % teams.length;
  refreshTeams();
});
document.querySelector("#p1-mode").addEventListener("click", e => {
  leftMode = leftMode === "HUMAN" ? "CPU" : "HUMAN";
  e.currentTarget.textContent = leftMode;
});
document.querySelector("#p2-mode").addEventListener("click", e => {
  rightMode = rightMode === "CPU" ? "HUMAN" : "CPU";
  e.currentTarget.textContent = rightMode;
});
document.querySelectorAll(".uniform-option").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".uniform-option").forEach(item => item.classList.remove("selected"));
  button.classList.add("selected");
  uniform = button.dataset.uniform;
}));

const rosterDialog = document.querySelector("#roster-dialog");
const rosterContent = document.querySelector("#roster-content");
function openRoster(teamIndex) {
  const team = teams[teamIndex];
  const names = ["QB","RB","WR","WR","TE","LT","LG","C","RG","RT"];
  rosterContent.innerHTML = names.map((pos, i) => `<div><b>${pos}</b><br>${team.abbr}${10+i}</div>`).join("");
  rosterDialog.showModal();
}
document.querySelector("#roster-left").addEventListener("click", () => openRoster(leftIndex));
document.querySelector("#roster-right").addEventListener("click", () => openRoster(rightIndex));
document.querySelector("#close-roster").addEventListener("click", () => rosterDialog.close());

const settingsDialog = document.querySelector("#settings-dialog");
document.querySelector("#settings-btn").addEventListener("click", () => settingsDialog.showModal());
document.querySelector("#close-settings").addEventListener("click", () => {
  quarterLength = Number(document.querySelector("#quarter-length").value);
  settingsDialog.close();
});
document.querySelector("#exit-btn").addEventListener("click", () => {
  if (confirm("Exit to the start screen?")) location.reload();
});

refreshTeams();

// Match mode
const setup = document.querySelector("#setup");
const game = document.querySelector("#game");
const canvas = document.querySelector("#field");
const ctx = canvas.getContext("2d");
let ball = { x: 170, y: 270, vx: 0, vy: 0, carrier: 0 };
let players = [];
let keys = {};
let leftScore = 0, rightScore = 0, seconds = quarterLength, timer = null, snapped = false;
let possession = 0;

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function initPlayers() {
  const w = canvas.getBoundingClientRect().width;
  const h = canvas.getBoundingClientRect().height;
  players = [
    { x:w*.22, y:h*.52, vx:0, vy:0, team:0, ai:true, number:10 },
    { x:w*.31, y:h*.62, vx:0, vy:0, team:0, ai:false, number:22 },
    { x:w*.31, y:h*.42, vx:0, vy:0, team:0, ai:false, number:81 },
    { x:w*.78, y:h*.52, vx:0, vy:0, team:1, ai:true, number:12 },
    { x:w*.69, y:h*.62, vx:0, vy:0, team:1, ai:true, number:44 },
    { x:w*.69, y:h*.42, vx:0, vy:0, team:1, ai:true, number:88 }
  ];
  ball.x = players[1].x;
  ball.y = players[1].y;
  ball.carrier = 1;
}

function drawField() {
  const w = canvas.getBoundingClientRect().width;
  const h = canvas.getBoundingClientRect().height;
  ctx.fillStyle = "#176a32"; ctx.fillRect(0,0,w,h);
  ctx.fillStyle = "rgba(255,255,255,.09)";
  for (let x=0;x<w;x+=w/10) ctx.fillRect(x,0,w/20,h);
  ctx.strokeStyle="rgba(255,255,255,.8)"; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(w*.08,0); ctx.lineTo(w*.08,h); ctx.moveTo(w*.92,0); ctx.lineTo(w*.92,h); ctx.stroke();
  ctx.fillStyle="rgba(255,255,255,.7)";
  ctx.font="24px monospace";
  ctx.fillText("10",w*.09,h*.92); ctx.fillText("20",w*.18,h*.92); ctx.fillText("30",w*.29,h*.92);
  ctx.fillText("30",w*.68,h*.92); ctx.fillText("20",w*.78,h*.92); ctx.fillText("10",w*.87,h*.92);
}

function drawPlayer(p) {
  const palette = playerPalette(p.team === 0 ? teams[leftIndex] : teams[rightIndex]);
  const cell = 2.5;
  const spriteWidth = 24 * cell;
  const spriteHeight = 30 * cell;
  ctx.save();
  if (p.team === 1) {
    ctx.translate(p.x + spriteWidth / 2, 0);
    ctx.scale(-1, 1);
    ctx.translate(-p.x - spriteWidth / 2, 0);
  }
  playerPixels.forEach(([x, y, width, height, color]) => {
    ctx.fillStyle = palette[color];
    ctx.fillRect(p.x - spriteWidth / 2 + x * cell, p.y - spriteHeight / 2 + y * cell, width * cell, height * cell);
  });
  ctx.restore();
}

function drawBall() {
  ctx.save(); ctx.translate(ball.x, ball.y); ctx.rotate(-.2);
  ctx.fillStyle="#7a1b16"; ctx.fillRect(-10,-6,20,12);
  ctx.fillStyle="#eee"; ctx.fillRect(-2,-5,4,10);
  ctx.restore();
}

function updateGame() {
  const w = canvas.getBoundingClientRect().width;
  const h = canvas.getBoundingClientRect().height;
  if (snapped) {
    const carrier = players[ball.carrier];
    let dx=0, dy=0;
    if (keys.ArrowLeft || keys.a) dx-=1;
    if (keys.ArrowRight || keys.d) dx+=1;
    if (keys.ArrowUp || keys.w) dy-=1;
    if (keys.ArrowDown || keys.s) dy+=1;
    if (dx || dy) { carrier.x += dx*4; carrier.y += dy*4; }
    carrier.x=Math.max(30,Math.min(w-30,carrier.x)); carrier.y=Math.max(40,Math.min(h-30,carrier.y));
    ball.x=carrier.x; ball.y=carrier.y;

    players.forEach(p => {
      if (p.team !== possession && p !== carrier) {
        const tx = carrier.x-p.x, ty=carrier.y-p.y, length=Math.hypot(tx,ty)||1;
        p.x += tx/length*1.7; p.y += ty/length*1.7;
        if (Math.hypot(tx,ty)<18) scorePlay(possession===0?"TOUCHDOWN!":"FUMBLE!");
      }
    });
  }
  drawField();
  players.forEach(drawPlayer);
  drawBall();
  requestAnimationFrame(updateGame);
}

function scorePlay(text) {
  snapped=false;
  if (text==="TOUCHDOWN!") {
    if (possession===0) leftScore+=7; else rightScore+=7;
  }
  document.querySelector("#left-score").textContent=leftScore;
  document.querySelector("#right-score").textContent=rightScore;
  showMessage(text,1100);
  setTimeout(resetPlay,1300);
}

function showMessage(text,duration=900) {
  const msg=document.querySelector("#play-message");
  msg.textContent=text; msg.classList.remove("hidden");
  setTimeout(()=>msg.classList.add("hidden"),duration);
}

function resetPlay() {
  snapped=false;
  possession=1-possession;
  initPlayers();
  if (possession===1) ball.carrier=4;
  ball.x=players[ball.carrier].x; ball.y=players[ball.carrier].y;
  showMessage(possession===0?"YOUR BALL":"CPU BALL",800);
}

document.querySelector("#start-btn").addEventListener("click", () => {
  setup.classList.add("hidden"); game.classList.remove("hidden");
  seconds=quarterLength;
  resizeCanvas();
  initPlayers();
  document.querySelector("#hud-left-team").textContent=teams[leftIndex].abbr;
  document.querySelector("#hud-right-team").textContent=teams[rightIndex].abbr;
  if (timer) clearInterval(timer);
  timer=setInterval(() => {
    seconds=Math.max(0,seconds-1);
    const m=Math.floor(seconds/60), s=seconds%60;
    document.querySelector("#game-clock").textContent=`${m}:${String(s).padStart(2,"0")}`;
  },1000);
  showMessage("KICKOFF!",1200);
  updateGame();
});

document.querySelector("#snap-btn").addEventListener("click", () => {
  if (!snapped) { snapped=true; showMessage("BALL SNAPPED",700); }
});
document.querySelector("#punt-btn").addEventListener("click", () => resetPlay());
document.querySelector("#huddle-btn").addEventListener("click", () => showMessage("Huddle",600));

window.addEventListener("keydown", e => { keys[e.key]=true; });
window.addEventListener("keyup", e => { keys[e.key]=false; });
window.addEventListener("resize", resizeCanvas);

let touchStart=null;
canvas.addEventListener("touchstart", e => {
  const t=e.touches[0]; touchStart={x:t.clientX,y:t.clientY};
});
canvas.addEventListener("touchmove", e => {
  if (!touchStart || !snapped) return;
  const t=e.touches[0];
  const carrier=players[ball.carrier];
  carrier.x += (t.clientX-touchStart.x)*.8;
  carrier.y += (t.clientY-touchStart.y)*.8;
  touchStart={x:t.clientX,y:t.clientY};
  e.preventDefault();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js"));
}
