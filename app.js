const teams = [
  { name:"SAN FRANCISCO", abbr:"SF", defense:3, offense:3, colors:["#a72626","#ece5d4"] },
  { name:"GREEN BAY", abbr:"GB", defense:4, offense:4, colors:["#dca627","#202327"] },
  { name:"PHILADELPHIA", abbr:"PHI", defense:4, offense:4, colors:["#176b74","#111"] },
  { name:"DALLAS", abbr:"DAL", defense:3, offense:2, colors:["#aeb7bd","#fff"] },
  { name:"BOSTON C.", abbr:"BOS", defense:4, offense:2, colors:["#1d5bc8","#f4cf4b"] },
  { name:"TEXAS", abbr:"TX", defense:4, offense:5, colors:["#e35a28","#fff"] },
  { name:"OREGON", abbr:"OR", defense:5, offense:5, colors:["#6aa84f","#111"] }
];

let selectedTeams = [teams[0], teams[1]];
let selectionSide = 0;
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
  [10,0,13,3,"helmet"], [7,3,21,4,"helmet"], [9,7,12,2,"helmet"],
  [13,2,5,2,"accent"],
  [18,7,8,5,"skin"], [17,9,1,4,"skinShade"], [23,8,1,1,"skinShade"],
  [25,10,2,1,"skinShade"], [18,11,5,2,"skin"],
  [7,13,6,5,"jersey"], [5,17,5,4,"skin"], [3,20,6,4,"skinShade"],
  [7,22,5,3,"skin"],
  [9,11,17,5,"jersey"], [9,15,16,8,"jersey"], [11,22,13,2,"jerseyShade"],
  [13,13,3,8,"jerseyShade"], [17,16,2,3,"number"],
  [23,13,5,5,"jerseyShade"], [26,17,4,5,"skin"], [24,21,5,3,"skinShade"],
  [10,24,15,2,"belt"],
  [10,26,8,4,"pants"], [7,29,7,4,"pantsShade"], [5,32,6,2,"pants"],
  [18,26,8,4,"pants"], [22,29,7,4,"pantsShade"], [24,32,5,2,"pants"],
  [6,31,1,3,"stripe"], [28,29,1,4,"stripe"],
  [5,33,6,2,"sock"], [24,33,6,2,"sock"],
  [2,35,12,2,"shoe"], [22,35,10,2,"shoe"]
];

function playerPalette(team) {
  const palette = {
    helmet: team.colors[0],
    accent: "#fff",
    skin: "#bd895d",
    skinShade: "#a67550",
    jersey: team.colors[0],
    jerseyShade: team.colors[0],
    facemask: "#a7abad",
    number: "#fff",
    belt: "#e7e0ce",
    pants: team.colors[1],
    pantsShade: team.colors[1],
    sock: "#eee9da",
    stripe: team.colors[0],
    shoe: "#101114"
  };
  if (team.abbr === "SF") {
    Object.assign(palette, {
      helmet: "#8a7756",
      accent: "#ad1d2b",
      jersey: "#fff",
      jerseyShade: "#ad1d2b",
      pants: "#f1eddf",
      pantsShade: "#bca878",
      sock: "#f5f1e6",
      stripe: "#ad1d2b"
    });
  } else if (team.abbr === "GB") {
    Object.assign(palette, {
      helmet: "#ffb81c",
      accent: "#183a2e",
      jersey: "#183a2e",
      jerseyShade: "#183a2e",
      pants: "#ffb81c",
      pantsShade: "#d89c11",
      sock: "#eee9da",
      stripe: "#183a2e"
    });
  } else if (team.abbr === "TX") {
    Object.assign(palette, {
      helmet: "#f6f3eb",
      accent: "#ee5d27",
      jersey: "#f15c24",
      jerseyShade: "#ed5120",
      facemask: "#a7abad",
      pants: "#f6f3eb",
      pantsShade: "#d2d0c9",
      sock: "#f6f3eb",
      stripe: "#ef5b23"
    });
  } else if (team.abbr === "OR") {
    Object.assign(palette, {
      helmet: "#12932f",
      accent: "#d7ddd8",
      jersey: "#090a0b",
      jerseyShade: "#090a0b",
      facemask: "#090a0b",
      pants: "#15912f",
      pantsShade: "#15912f",
      sock: "#090a0b",
      stripe: "#15912f"
    });
  }
  return {
    ...palette
  };
}

function setupSprite(team, facingRight) {
  const palette = playerPalette(team);
  const cells = playerPixels.map(([x, y, width, height, color]) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${palette[color]}"/>`
  ).join("");
  return `<svg viewBox="0 0 32 37" role="img" aria-label="${team.name} pixel football player" preserveAspectRatio="none" style="${facingRight ? "transform:scaleX(-1)" : ""}">${cells}</svg>`;
}

function stars(count) { return "★".repeat(count); }
function refreshTeams() {
  const [left, right] = selectedTeams;
  leftTeam.textContent = left.name;
  rightTeam.textContent = right.name;
  leftDefense.textContent = stars(left.defense);
  leftOffense.textContent = stars(left.offense);
  rightDefense.textContent = stars(right.defense);
  rightOffense.textContent = stars(right.offense);
  leftArt.innerHTML = setupSprite(left, false);
  rightArt.innerHTML = setupSprite(right, true);
}

const teamPicker = document.querySelector("#team-picker");
const pickerTitle = document.querySelector("#picker-title");
const pickerSubtitle = document.querySelector("#picker-subtitle");
const pickerContent = document.querySelector("#picker-content");
let pickerDivision = null;
let pickerConference = null;

const schoolColors = {
  "Alabama": ["#9e1b32", "#fff"], "Auburn": ["#0c2340", "#dd550c"],
  "Florida": ["#0021a5", "#fa4616"], "Georgia": ["#ba0c2f", "#000"],
  "Oregon": ["#090a0b", "#15912f"], "Oregon State": ["#dc4405", "#000"],
  "Texas": ["#f15c24", "#f6f3eb"], "Texas A&M": ["#500000", "#fff"],
  "Texas State": ["#501214", "#d6b46b"], "Texas Tech": ["#cc0000", "#111"],
  "USC": ["#990000", "#ffc72c"], "UCLA": ["#2d68c4", "#f2a900"],
  "Michigan": ["#00274c", "#ffcb05"], "Ohio State": ["#bb0000", "#666"],
  "Notre Dame": ["#0c2340", "#c99700"], "Clemson": ["#f56600", "#522d80"],
  "LSU": ["#461d7c", "#fdd023"], "Penn State": ["#041e42", "#fff"],
  "Oklahoma": ["#841617", "#fdf9d8"], "Oklahoma State": ["#ff7300", "#111"],
  "Washington": ["#4b2e83", "#b7a57a"], "Miami": ["#005030", "#f47321"],
  "Florida State": ["#782f40", "#ceb888"], "Colorado": ["#000", "#cfb87c"],
  "Iowa": ["#ffcd00", "#111"], "Wisconsin": ["#c5050c", "#fff"],
  "Nebraska": ["#e41c38", "#fff"], "Tennessee": ["#ff8200", "#fff"],
  "Kentucky": ["#0033a0", "#fff"], "Arkansas": ["#9d2235", "#fff"],
  "Missouri": ["#f1b82d", "#111"], "Vanderbilt": ["#866d4b", "#111"],
  "Arizona": ["#cc0033", "#003366"], "Arizona State": ["#8c1d40", "#ffc627"],
  "Kansas": ["#0051ba", "#e8000d"], "Kansas State": ["#512888", "#fff"],
  "BYU": ["#002e5d", "#fff"], "Baylor": ["#154734", "#ffb81c"],
  "Boise State": ["#0033a0", "#ef7c00"], "San Diego State": ["#c41230", "#111"],
  "Air Force": ["#003087", "#8a8d8f"], "Appalachian State": ["#ffcc00", "#111"]
};

const teamAbbreviations = {
  "Texas": "TX", "Oregon": "OR", "Texas A&M": "TAMU", "Texas Tech": "TTU",
  "Florida State": "FSU", "Michigan State": "MSU", "Ohio State": "OSU",
  "Penn State": "PSU", "Notre Dame": "ND", "North Carolina": "UNC",
  "NC State": "NCSU", "BYU": "BYU", "UConn": "CONN", "UCF": "UCF",
  "USC": "USC", "UCLA": "UCLA", "SMU": "SMU", "UTEP": "UTEP",
  "UTSA": "UTSA", "UL Monroe": "ULM", "Miami (Ohio)": "M-OH"
};

function initials(name) {
  const words = name.replace(/\([^)]*\)/g, "").split(/[\s&-]+/).filter(Boolean);
  return (words.length === 1 ? words[0].slice(0, 4) : words.map(word => word[0]).join("").slice(0, 4)).toUpperCase();
}

function collegeTeam(name, conference) {
  return {
    name: name.toUpperCase(),
    abbr: teamAbbreviations[name] || initials(name),
    defense: 3,
    offense: 3,
    colors: schoolColors[name] || ["#214f85", "#e8e8e2"],
    conference
  };
}

function renderPicker() {
  pickerContent.replaceChildren();
  if (!pickerDivision) {
    pickerTitle.textContent = "LEAGUE ROSTERS";
    pickerSubtitle.textContent = `P${selectionSide + 1} • CHOOSE A DIVISION`;
    pickerContent.className = "picker-grid division-grid";
    window.CONFERENCE_DATA.forEach((division, index) => {
      const button = document.createElement("button");
      button.className = "picker-card division-card";
      button.dataset.division = index;
      button.innerHTML = `<span class="picker-logo">${division.name}</span>`;
      pickerContent.append(button);
    });
    return;
  }

  if (!pickerConference) {
    pickerTitle.textContent = `${pickerDivision.name} CONFERENCES`;
    pickerSubtitle.textContent = "SELECT A CONFERENCE";
    pickerContent.className = "picker-grid conference-grid";
    pickerDivision.conferences.forEach((conference, index) => {
      const button = document.createElement("button");
      button.className = "picker-card conference-card";
      button.dataset.conference = index;
      button.innerHTML = `<span class="picker-logo">${conference.badge}</span><span class="picker-name">${conference.name}</span>`;
      pickerContent.append(button);
    });
    return;
  }

  pickerTitle.textContent = `${pickerConference.name} ROSTERS`;
  pickerSubtitle.textContent = `SELECT A TEAM FOR P${selectionSide + 1}`;
  pickerContent.className = "picker-grid team-grid";
  pickerConference.teams.split("|").forEach(name => {
    const team = collegeTeam(name, pickerConference.name);
    const button = document.createElement("button");
    button.className = "picker-card team-card";
    button.dataset.team = name;
    button.innerHTML = `<span class="picker-logo" style="--team-color:${team.colors[0]}">${team.abbr}</span><span class="picker-name">${name}</span>`;
    pickerContent.append(button);
  });
}

function openTeamPicker(side) {
  selectionSide = side;
  pickerDivision = null;
  pickerConference = null;
  renderPicker();
  teamPicker.classList.remove("hidden");
}

document.querySelector("#change-team").addEventListener("click", () => openTeamPicker(0));
document.querySelector("#change-team-right").addEventListener("click", () => openTeamPicker(1));
pickerContent.addEventListener("click", event => {
  const divisionButton = event.target.closest("[data-division]");
  const conferenceButton = event.target.closest("[data-conference]");
  const teamButton = event.target.closest("[data-team]");
  if (divisionButton) {
    pickerDivision = window.CONFERENCE_DATA[Number(divisionButton.dataset.division)];
    renderPicker();
  } else if (conferenceButton) {
    pickerConference = pickerDivision.conferences[Number(conferenceButton.dataset.conference)];
    renderPicker();
  } else if (teamButton) {
    selectedTeams[selectionSide] = collegeTeam(teamButton.dataset.team, pickerConference.name);
    refreshTeams();
    teamPicker.classList.add("hidden");
  }
});
document.querySelector("#picker-back").addEventListener("click", () => {
  if (pickerConference) pickerConference = null;
  else if (pickerDivision) pickerDivision = null;
  else {
    teamPicker.classList.add("hidden");
    return;
  }
  renderPicker();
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
function openRoster(team) {
  const names = ["QB","RB","WR","WR","TE","LT","LG","C","RG","RT"];
  rosterContent.innerHTML = names.map((pos, i) => `<div><b>${pos}</b><br>${team.abbr}${10+i}</div>`).join("");
  rosterDialog.showModal();
}
document.querySelector("#roster-left").addEventListener("click", () => openRoster(selectedTeams[0]));
document.querySelector("#roster-right").addEventListener("click", () => openRoster(selectedTeams[1]));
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
const turfTexture = document.createElement("canvas");
turfTexture.width = 32;
turfTexture.height = 32;
const turfTextureContext = turfTexture.getContext("2d");
turfTextureContext.fillStyle = "rgba(226, 239, 188, .17)";
[[3,5],[14,3],[24,11],[8,20],[28,27],[18,16]].forEach(([x,y]) => turfTextureContext.fillRect(x,y,2,2));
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
  const direction = possession === 0 ? 1 : -1;
  const lineX = possession === 0 ? w * .4 : w * .6;
  const centerY = h * .5;
  const lineGap = Math.max(24, h * .045);
  const addPlayer = (team, x, y, role, number) => {
    players.push({ x, y, vx:0, vy:0, team, role, number, ai:role !== "qb" });
  };
  players = [];

  for (let i = 0; i < 5; i++) {
    addPlayer(possession, lineX - direction * 14, centerY + (i - 2) * lineGap, "line", 50 + i);
  }
  addPlayer(possession, lineX - direction * 142, centerY, "qb", 12);
  addPlayer(possession, lineX - direction * 102, centerY + lineGap * 1.7, "back", 22);
  addPlayer(possession, lineX - direction * 180, h * .27, "receiver", 80);
  addPlayer(possession, lineX - direction * 164, h * .39, "receiver", 81);
  addPlayer(possession, lineX - direction * 180, h * .73, "receiver", 84);
  addPlayer(possession, lineX - direction * 60, centerY - lineGap * 2, "tight-end", 88);

  const defense = 1 - possession;
  for (let i = 0; i < 4; i++) {
    addPlayer(defense, lineX + direction * 40, centerY + (i - 1.5) * lineGap, "rush", 90 + i);
  }
  for (let i = 0; i < 3; i++) {
    addPlayer(defense, lineX + direction * 118, centerY + (i - 1) * lineGap * 2, "linebacker", 40 + i);
  }
  [0.25, 0.4, 0.6, 0.75].forEach((y, i) => {
    addPlayer(defense, lineX + direction * 260, h * y, "backfield", 20 + i);
  });

  ball.carrier = players.findIndex(player => player.team === possession && player.role === "qb");
  ball.x = players[ball.carrier].x;
  ball.y = players[ball.carrier].y;
}

function drawField() {
  const w = canvas.getBoundingClientRect().width;
  const h = canvas.getBoundingClientRect().height;
  ctx.fillStyle = "#286c2f";
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 10; i++) {
    if (i % 2 === 0) {
      ctx.fillStyle = "rgba(8, 45, 20, .11)";
      ctx.fillRect(i * w / 10, 0, w / 10, h);
    }
  }

  ctx.fillStyle = ctx.createPattern(turfTexture, "repeat");
  ctx.fillRect(0, 0, w, h);

  const margin = h * .03;
  ctx.strokeStyle = "rgba(238, 246, 224, .9)";
  ctx.lineWidth = Math.max(2, h * .005);
  ctx.beginPath();
  ctx.moveTo(0, margin); ctx.lineTo(w, margin);
  ctx.moveTo(0, h - margin); ctx.lineTo(w, h - margin);
  ctx.stroke();

  for (let i = 0; i <= 10; i++) {
    const x = i * w / 10;
    const major = i % 2 === 1;
    ctx.strokeStyle = major ? "rgba(245, 249, 237, .95)" : "rgba(232, 243, 224, .65)";
    ctx.lineWidth = major ? Math.max(2, h * .005) : Math.max(1, h * .002);
    ctx.beginPath(); ctx.moveTo(x, margin); ctx.lineTo(x, h - margin); ctx.stroke();
  }

  const tickStep = w / 50;
  ctx.strokeStyle = "rgba(239, 247, 224, .8)";
  ctx.lineWidth = Math.max(1, h * .0025);
  for (let x = 0; x <= w; x += tickStep) {
    ctx.beginPath();
    ctx.moveTo(x, h * .36); ctx.lineTo(x, h * .39);
    ctx.moveTo(x, h * .61); ctx.lineTo(x, h * .64);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(239, 247, 224, .95)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold ${Math.max(20, Math.round(h * .105))}px monospace`;
  const yardLabels = [[.1,"30"],[.3,"40"],[.5,"50"],[.7,"40"],[.9,"30"]];
  yardLabels.forEach(([x,label]) => {
    ctx.save(); ctx.translate(w * x, h * .13); ctx.rotate(Math.PI); ctx.fillText(label, 0, 0); ctx.restore();
    ctx.fillText(label, w * x, h * .86);
  });

  const direction = possession === 0 ? 1 : -1;
  const lineX = possession === 0 ? w * .4 : w * .6;
  const firstDownX = lineX + direction * w * .2;
  ctx.strokeStyle = "#e5d330";
  ctx.lineWidth = Math.max(2, h * .004);
  ctx.beginPath(); ctx.moveTo(firstDownX, margin); ctx.lineTo(firstDownX, h - margin); ctx.stroke();
  ctx.strokeStyle = "#398bff";
  ctx.lineWidth = Math.max(2, h * .0045);
  ctx.beginPath(); ctx.moveTo(lineX, margin); ctx.lineTo(lineX, h - margin); ctx.stroke();

  drawRoute([
    [lineX - direction * w * .18, h * .31],
    [lineX + direction * w * .14, h * .31],
    [lineX + direction * w * .28, h * .17],
    [lineX + direction * w * .42, h * .17]
  ], "#55d36a", w, h);
  drawRoute([
    [lineX - direction * w * .18, h * .7],
    [lineX + direction * w * .1, h * .7],
    [lineX + direction * w * .1, h * .53],
    [lineX + direction * w * .23, h * .45]
  ], "#55d36a", w, h);
  drawRoute([
    [lineX - direction * w * .16, h * .39],
    [lineX - direction * w * .06, h * .31],
    [lineX + direction * w * .02, h * .31]
  ], "#438dff", w, h);
}

function drawRoute(points, color, width, height) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(3, height * .006);
  ctx.lineJoin = "miter";
  ctx.lineCap = "square";
  ctx.beginPath();
  points.forEach(([x,y], index) => index ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.stroke();
  const [x2,y2] = points[points.length - 1];
  const [x1,y1] = points[points.length - 2];
  const angle = Math.atan2(y2-y1, x2-x1);
  const size = Math.max(9, height * .022);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - size * Math.cos(angle - .55), y2 - size * Math.sin(angle - .55));
  ctx.lineTo(x2 - size * Math.cos(angle + .55), y2 - size * Math.sin(angle + .55));
  ctx.closePath();
  ctx.fill();
}

function drawPlayer(p) {
  const palette = playerPalette(selectedTeams[p.team]);
  const cell = Math.max(1, Math.min(1.6, canvas.getBoundingClientRect().height / 675));
  const spriteWidth = 32 * cell;
  const spriteHeight = 37 * cell;
  ctx.save();
  if (players[ball.carrier] === p) {
    ctx.strokeStyle = "#62b7ff";
    ctx.lineWidth = Math.max(2, cell);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + spriteHeight * .26, spriteWidth * .68, spriteHeight * .27, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffd63d";
    ctx.font = `${Math.max(12, cell * 10)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText("★", p.x, p.y - spriteHeight * .65);
  }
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
  showMessage(possession===0?"YOUR BALL":"CPU BALL",800);
}

document.querySelector("#start-btn").addEventListener("click", () => {
  setup.classList.add("hidden"); game.classList.remove("hidden");
  seconds=quarterLength;
  resizeCanvas();
  initPlayers();
  document.querySelector("#hud-left-team").textContent=selectedTeams[0].abbr;
  document.querySelector("#hud-right-team").textContent=selectedTeams[1].abbr;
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
