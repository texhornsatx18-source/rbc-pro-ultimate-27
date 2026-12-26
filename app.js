const teams = [
  { name:"TEXAS", abbr:"TX", defense:4, offense:5, colors:["#bf5700","#fff"] },
  { name:"OREGON", abbr:"OR", defense:5, offense:5, colors:["#154733","#fee123"] }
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
  [9,0,15,4,"outline"], [6,3,23,6,"outline"], [7,11,21,14,"outline"],
  [4,16,8,10,"outline"], [22,12,7,7,"outline"], [24,17,7,8,"outline"],
  [8,24,18,12,"outline"], [4,32,8,4,"outline"], [23,31,8,5,"outline"],
  [10,0,13,3,"helmet"], [7,3,21,4,"helmet"], [9,7,12,2,"helmet"],
  [13,2,5,2,"accent"],
  [18,7,8,5,"skin"], [17,9,1,4,"skinShade"], [23,8,1,1,"skinShade"],
  [25,10,2,1,"skinShade"], [24,10,4,1,"facemask"], [26,11,4,1,"facemask"], [18,11,5,2,"skin"],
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
    facemask: "#c9d0d7",
    outline: "#14202a",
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
      helmet: "#bf5700",
      accent: "#fff",
      jersey: "#fff",
      jerseyShade: "#bf5700",
      facemask: "#a7abad",
      pants: "#bf5700",
      pantsShade: "#a84900",
      sock: "#f6f3eb",
      stripe: "#fff"
    });
  } else if (team.abbr === "OR") {
    Object.assign(palette, {
      helmet: "#154733",
      accent: "#fee123",
      jersey: "#154733",
      jerseyShade: "#103a29",
      facemask: "#101414",
      pants: "#fee123",
      pantsShade: "#d5b90e",
      sock: "#fff",
      stripe: "#154733"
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
  "Air Force": ["#003087", "#8a8d8f"], "Akron": ["#041e42", "#a89968"],
  "Alabama": ["#9e1b32", "#fff"], "Arizona": ["#cc0033", "#003366"],
  "Arizona State": ["#8c1d40", "#ffc627"], "Arkansas": ["#9d2235", "#fff"],
  "Arkansas State": ["#cc092f", "#111"], "Army": ["#111", "#d4b46a"],
  "Auburn": ["#0c2340", "#dd550c"], "Baylor": ["#154734", "#ffb81c"],
  "Boise State": ["#0033a0", "#ef7c00"], "Boston College": ["#8a001b", "#b39a5b"],
  "Bowling Green": ["#fe5000", "#4f2c1d"], "BYU": ["#002e5d", "#fff"],
  "California": ["#003262", "#fdb515"], "Central Michigan": ["#6a0032", "#ffc82e"],
  "Charlotte": ["#046a38", "#fff"], "Cincinnati": ["#e00122", "#111"],
  "Clemson": ["#f56600", "#522d80"], "Coastal Carolina": ["#006f71", "#a27752"],
  "Colorado": ["#000", "#cfb87c"], "Colorado State": ["#1e4d2b", "#c8c372"],
  "Duke": ["#003087", "#fff"], "Florida": ["#0021a5", "#fa4616"],
  "Florida Atlantic": ["#003366", "#cc0000"], "Florida State": ["#782f40", "#ceb888"],
  "Fresno State": ["#db0032", "#13284c"], "Georgia": ["#ba0c2f", "#000"],
  "Georgia Southern": ["#041e42", "#fff"], "Georgia State": ["#0039a6", "#cc0000"],
  "Georgia Tech": ["#b3a369", "#003057"], "Hawaii": ["#024731", "#fff"],
  "Houston": ["#c8102e", "#fff"], "Illinois": ["#e84a27", "#13294b"],
  "Indiana": ["#990000", "#eee"], "Iowa": ["#ffcd00", "#111"],
  "Iowa State": ["#c8102e", "#f1be48"], "Kansas": ["#0051ba", "#e8000d"],
  "Kansas State": ["#512888", "#fff"], "Kentucky": ["#0033a0", "#fff"],
  "Liberty": ["#002d62", "#c41230"], "Louisiana": ["#ce181e", "#111"],
  "Louisiana Tech": ["#003087", "#e31b34"], "LSU": ["#461d7c", "#fdd023"],
  "Marshall": ["#007a33", "#fff"], "Maryland": ["#e03a3e", "#ffd520"],
  "Memphis": ["#003087", "#898d8d"], "Miami": ["#005030", "#f47321"],
  "Miami (Ohio)": ["#c41230", "#fff"], "Michigan": ["#00274c", "#ffcb05"],
  "Michigan State": ["#18453b", "#fff"], "Middle Tennessee": ["#0066cc", "#fff"],
  "Minnesota": ["#7a0019", "#ffcc33"], "Mississippi State": ["#660000", "#fff"],
  "Missouri": ["#f1b82d", "#111"], "Navy": ["#00205b", "#c5b783"],
  "Nebraska": ["#e41c38", "#fff"], "Nevada": ["#003366", "#8a8d8f"],
  "New Mexico": ["#ba0c2f", "#8a8d8f"], "North Carolina": ["#4b9cd3", "#fff"],
  "North Texas": ["#00853e", "#fff"], "Northwestern": ["#4e2a84", "#fff"],
  "Notre Dame": ["#0c2340", "#c99700"], "Ohio": ["#00694e", "#fff"],
  "Ohio State": ["#bb0000", "#666"], "Oklahoma": ["#841617", "#fdf9d8"],
  "Oklahoma State": ["#ff7300", "#111"], "Old Dominion": ["#003057", "#8a8d8f"],
  "Ole Miss": ["#ce1126", "#14213d"], "Oregon": ["#154733", "#fee123"],
  "Oregon State": ["#dc4405", "#000"], "Penn State": ["#041e42", "#fff"],
  "Pittsburgh": ["#003594", "#ffb81c"], "Purdue": ["#000", "#cfb991"],
  "Rice": ["#00205b", "#c1c6c8"], "Rutgers": ["#cc0033", "#fff"],
  "San Diego State": ["#c41230", "#111"], "San Jose State": ["#0055a2", "#e5a823"],
  "SMU": ["#c8102e", "#0033a0"], "South Alabama": ["#c8102e", "#003e7e"],
  "South Carolina": ["#73000a", "#111"], "South Florida": ["#006747", "#cfc493"],
  "Southern Miss": ["#ffb81c", "#111"], "Stanford": ["#8c1515", "#fff"],
  "Syracuse": ["#f76900", "#003366"], "TCU": ["#4d1979", "#fff"],
  "Temple": ["#9d2235", "#fff"], "Tennessee": ["#ff8200", "#fff"],
  "Texas": ["#bf5700", "#fff"], "Texas A&M": ["#500000", "#fff"],
  "Texas State": ["#501214", "#d6b46b"], "Texas Tech": ["#cc0000", "#111"],
  "Toledo": ["#003e7e", "#ffdf00"], "Tulane": ["#006747", "#418fde"],
  "Tulsa": ["#002d72", "#c41230"], "UAB": ["#006341", "#d2ab67"],
  "UCF": ["#000", "#b7a369"], "UCLA": ["#2d68c4", "#f2a900"],
  "UConn": ["#000e2f", "#fff"], "UNLV": ["#cf0a2c", "#8a8d8f"],
  "USC": ["#990000", "#ffc72c"], "Utah": ["#cc0000", "#fff"],
  "Utah State": ["#0f2439", "#fff"], "UTEP": ["#ff8200", "#041e42"],
  "UTSA": ["#0c2340", "#f15a22"], "Vanderbilt": ["#866d4b", "#111"],
  "Virginia": ["#e57200", "#232d4b"], "Virginia Tech": ["#630031", "#cf4420"],
  "Wake Forest": ["#111", "#9e7e38"], "Washington": ["#4b2e83", "#b7a57a"],
  "Washington State": ["#981e32", "#5e6a71"], "West Virginia": ["#002855", "#eaaa00"],
  "Western Kentucky": ["#c8102e", "#fff"], "Western Michigan": ["#6c4023", "#b5965a"],
  "Wisconsin": ["#c5050c", "#fff"], "Wyoming": ["#492f24", "#ffc425"]
};

const fallbackColors = [
  ["#153e75", "#e5bd54"], ["#8a1e34", "#d6dce1"], ["#08746c", "#e9cf64"],
  ["#5b2a83", "#f1d35b"], ["#bf5700", "#f5eee1"], ["#23513c", "#d2ab67"],
  ["#a32b22", "#d8d5c8"], ["#243a64", "#e6a94c"]
];

function generatedColors(name) {
  const hash = [...name].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 7);
  return fallbackColors[hash % fallbackColors.length];
}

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
    colors: schoolColors[name] || generatedColors(name),
    conference
  };
}

function teamEmblem(team) {
  const letters = team.abbr.replace(/[^A-Z0-9]/gi, "").slice(0, 3);
  const [primary, secondary] = team.colors;
  return `<svg viewBox="0 0 64 64" role="img" aria-label="${team.name} team emblem" shape-rendering="crispEdges"><path d="M32 3 57 13v18c0 14-9 23-25 30C16 54 7 45 7 31V13z" fill="${primary}" stroke="${secondary}" stroke-width="4"/><path d="M14 18 32 11l18 7v12c0 10-7 18-18 23-11-5-18-13-18-23z" fill="none" stroke="${secondary}" stroke-width="2"/><text x="32" y="37" text-anchor="middle" dominant-baseline="middle" fill="${secondary}" font-family="monospace" font-size="${letters.length > 2 ? 18 : 24}" font-weight="900">${letters}</text></svg>`;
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
    button.style.setProperty("--team-color", team.colors[0]);
    button.style.setProperty("--team-secondary", team.colors[1]);
    button.innerHTML = `<span class="picker-team-mark">${teamEmblem(team)}</span><span class="picker-name">${name}</span>`;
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
    updateScoreboard();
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
document.querySelector("#exit-btn").addEventListener("click", () => returnToOpening());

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
let gameStarted = false;
let quarter = 1;
let down = 1;
let yardsToGo = 10;
let selectedReceiver = 0;
let passFlight = null;
let playStartX = 0;
let playResolved = false;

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
  const scaleX = Math.min(1, w / 960);
  const offsetX = value => value * scaleX;
  const lineX = possession === 0 ? w * .4 : w * .6;
  const centerY = h * .5;
  const lineGap = Math.max(24, h * .045);
  const addPlayer = (team, x, y, role, number) => {
    players.push({ x, y, vx:0, vy:0, team, role, number, ai:role !== "qb" });
  };
  players = [];

  for (let i = 0; i < 5; i++) {
    addPlayer(possession, lineX - direction * offsetX(14), centerY + (i - 2) * lineGap, "line", 50 + i);
  }
  addPlayer(possession, lineX - direction * offsetX(142), centerY, "qb", 12);
  addPlayer(possession, lineX - direction * offsetX(102), centerY + lineGap * 1.7, "back", 22);
  addPlayer(possession, lineX - direction * offsetX(90), h * .24, "receiver", 80);
  addPlayer(possession, lineX - direction * offsetX(110), h * .4, "receiver", 81);
  addPlayer(possession, lineX - direction * offsetX(90), h * .76, "receiver", 84);
  addPlayer(possession, lineX - direction * offsetX(42), centerY - lineGap * 2, "tight-end", 88);

  const defense = 1 - possession;
  for (let i = 0; i < 4; i++) {
    addPlayer(defense, lineX + direction * offsetX(40), centerY + (i - 1.5) * lineGap, "rush", 90 + i);
  }
  for (let i = 0; i < 3; i++) {
    addPlayer(defense, lineX + direction * offsetX(118), centerY + (i - 1) * lineGap * 2, "linebacker", 40 + i);
  }
  [0.25, 0.4, 0.6, 0.75].forEach((y, i) => {
    addPlayer(defense, lineX + direction * offsetX(260), h * y, "backfield", 20 + i);
  });

  ball.carrier = players.findIndex(player => player.team === possession && player.role === "qb");
  ball.x = players[ball.carrier].x;
  ball.y = players[ball.carrier].y;
  selectedReceiver = 0;
  passFlight = null;
  playStartX = ball.x;
}

function passTargets() {
  return players
    .map((player, index) => ({ player, index }))
    .filter(({ player }) => player.team === possession &&
      ["receiver", "tight-end", "back"].includes(player.role));
}

function ordinal(value) {
  if (value === 1) return "1ST";
  if (value === 2) return "2ND";
  if (value === 3) return "3RD";
  return `${value}TH`;
}

function updateScoreboard() {
  const [left, right] = selectedTeams;
  document.querySelector("#hud-left-team-name").textContent = left.name;
  document.querySelector("#hud-right-team-name").textContent = right.name;
  document.querySelector("#hud-left-logo").innerHTML = teamEmblem(left);
  document.querySelector("#hud-right-logo").innerHTML = teamEmblem(right);
  document.querySelector(".team-left").style.setProperty("--team-primary", left.colors[0]);
  document.querySelector(".team-right").style.setProperty("--team-primary", right.colors[0]);
  document.querySelector("#left-score").textContent = leftScore;
  document.querySelector("#right-score").textContent = rightScore;
  document.querySelector("#down-distance").textContent = `${ordinal(down)} & ${yardsToGo}`;
  document.querySelector("#quarter").textContent = ordinal(quarter);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  document.querySelector("#game-clock").textContent =
    `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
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

function drawPassTarget() {
  if (passFlight || ball.carrier < 0) return;
  const quarterback = players.find(player => player.team === possession && player.role === "qb");
  const target = passTargets()[selectedReceiver]?.player;
  if (!quarterback || !target) return;

  const height = canvas.getBoundingClientRect().height;
  const controlX = (quarterback.x + target.x) / 2;
  const controlY = Math.min(quarterback.y, target.y) - Math.max(34, height * .18);
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,.94)";
  ctx.lineWidth = Math.max(2, height * .004);
  ctx.lineCap = "round";
  ctx.setLineDash([2, Math.max(7, height * .018)]);
  ctx.beginPath();
  ctx.moveTo(quarterback.x, quarterback.y);
  ctx.quadraticCurveTo(controlX, controlY, target.x, target.y);
  ctx.stroke();
  ctx.setLineDash([]);

  const angle = Math.atan2(target.y - controlY, target.x - controlX);
  const arrowSize = Math.max(10, height * .025);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(target.x, target.y);
  ctx.lineTo(target.x - arrowSize * Math.cos(angle - .55), target.y - arrowSize * Math.sin(angle - .55));
  ctx.lineTo(target.x - arrowSize * Math.cos(angle + .55), target.y - arrowSize * Math.sin(angle + .55));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPlayer(p) {
  const palette = playerPalette(selectedTeams[p.team]);
  const cell = Math.max(1, Math.min(1.6, canvas.getBoundingClientRect().height / 675));
  const spriteWidth = 32 * cell;
  const spriteHeight = 37 * cell;
  ctx.save();
  if (passTargets()[selectedReceiver]?.player === p) {
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = Math.max(2, cell);
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + spriteHeight * .16, spriteWidth * .72, spriteHeight * .46, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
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

function cyclePassTarget(step) {
  const count = passTargets().length;
  if (!count) return;
  selectedReceiver = (selectedReceiver + step + count) % count;
}

function snapBall() {
  if (!gameStarted || snapped || passFlight) return;
  const carrier = players[ball.carrier];
  if (!carrier || carrier.role !== "qb") return;
  snapped = true;
  playResolved = false;
  playStartX = carrier.x;
  showMessage("BALL SNAPPED", 500);
}

function throwPass() {
  if (!gameStarted || !snapped || passFlight) return;
  const quarterback = players[ball.carrier];
  const selected = passTargets()[selectedReceiver];
  if (!quarterback || quarterback.role !== "qb" || !selected) return;

  const receiver = selected.player;
  passFlight = {
    fromX: quarterback.x,
    fromY: quarterback.y,
    toX: receiver.x,
    toY: receiver.y,
    targetIndex: selected.index,
    progress: 0,
    startX: playStartX
  };
  ball.carrier = -1;
}

function finishPlayAt(player) {
  if (playResolved || !player) return;
  playResolved = true;
  const width = canvas.getBoundingClientRect().width;
  const direction = possession === 0 ? 1 : -1;
  const touchdown = direction > 0 ? player.x >= width * .96 : player.x <= width * .04;
  if (touchdown) {
    scorePlay("TOUCHDOWN!");
    return;
  }

  const gained = Math.round((player.x - playStartX) * direction / Math.max(1, width * .01));
  yardsToGo -= gained;
  let message = gained >= 0 ? `COMPLETE +${gained}` : `LOSS ${gained}`;
  if (yardsToGo <= 0) {
    down = 1;
    yardsToGo = 10;
    message = "FIRST DOWN!";
  } else {
    down += 1;
    if (down > 4) {
      possession = 1 - possession;
      down = 1;
      yardsToGo = 10;
      message = "TURNOVER ON DOWNS";
    }
  }
  snapped = false;
  passFlight = null;
  updateScoreboard();
  showMessage(message, 900);
  setTimeout(() => resetPlay(false), 1100);
}

function updatePassFlight() {
  if (!passFlight) return;
  passFlight.progress = Math.min(1, passFlight.progress + .025);
  const t = passFlight.progress;
  const controlX = (passFlight.fromX + passFlight.toX) / 2;
  const controlY = Math.min(passFlight.fromY, passFlight.toY) -
    Math.max(40, canvas.getBoundingClientRect().height * .24);
  const inverse = 1 - t;
  ball.x = inverse * inverse * passFlight.fromX +
    2 * inverse * t * controlX + t * t * passFlight.toX;
  ball.y = inverse * inverse * passFlight.fromY +
    2 * inverse * t * controlY + t * t * passFlight.toY;

  if (t === 1) {
    const target = players[passFlight.targetIndex];
    if (!target) {
      passFlight = null;
      snapped = false;
      return;
    }
    ball.carrier = passFlight.targetIndex;
    snapped = false;
    finishPlayAt(target);
  }
}

function updateGame() {
  if (game.classList.contains("hidden")) {
    requestAnimationFrame(updateGame);
    return;
  }

  const w = canvas.getBoundingClientRect().width;
  const h = canvas.getBoundingClientRect().height;
  if (snapped && !passFlight && ball.carrier >= 0) {
    const carrier = players[ball.carrier];
    if (carrier) {
      let dx = 0, dy = 0;
      if (keys.ArrowLeft || keys.a) dx -= 1;
      if (keys.ArrowRight || keys.d) dx += 1;
      if (keys.ArrowUp || keys.w) dy -= 1;
      if (keys.ArrowDown || keys.s) dy += 1;
      if (dx || dy) {
        carrier.x += dx * 3.5;
        carrier.y += dy * 3.5;
      }
      carrier.x = Math.max(30, Math.min(w - 30, carrier.x));
      carrier.y = Math.max(40, Math.min(h - 30, carrier.y));
      ball.x = carrier.x;
      ball.y = carrier.y;

      players.forEach(player => {
        if (player.team === possession && player !== carrier &&
            ["receiver", "tight-end", "back"].includes(player.role)) {
          player.x += (possession === 0 ? 1 : -1) * .55;
        } else if (player.team !== possession && player !== carrier) {
          const dxToCarrier = carrier.x - player.x;
          const dyToCarrier = carrier.y - player.y;
          const distance = Math.hypot(dxToCarrier, dyToCarrier) || 1;
          player.x += dxToCarrier / distance * .8;
          player.y += dyToCarrier / distance * .8;
          if (distance < 20) finishPlayAt(carrier);
        }
      });
    }
  }

  updatePassFlight();
  drawField();
  drawPassTarget();
  players.forEach(drawPlayer);
  drawBall();
  requestAnimationFrame(updateGame);
}

function scorePlay(text) {
  snapped = false;
  playResolved = true;
  passFlight = null;
  if (text === "TOUCHDOWN!") {
    if (possession === 0) leftScore += 6;
    else rightScore += 6;
    possession = 1 - possession;
    down = 1;
    yardsToGo = 10;
  }
  updateScoreboard();
  showMessage(text, 1100);
  setTimeout(() => resetPlay(false), 1300);
}

function showMessage(text, duration = 900) {
  const msg = document.querySelector("#play-message");
  msg.textContent = text;
  msg.classList.remove("hidden");
  setTimeout(() => msg.classList.add("hidden"), duration);
}

function resetPlay(changePossession = false) {
  snapped = false;
  passFlight = null;
  playResolved = false;
  if (changePossession) {
    possession = 1 - possession;
    down = 1;
    yardsToGo = 10;
  }
  initPlayers();
  updateScoreboard();
}

function startGame() {
  setup.classList.add("hidden");
  game.classList.remove("hidden");
  gameStarted = true;
  snapped = false;
  playResolved = false;
  leftScore = 0;
  rightScore = 0;
  seconds = quarterLength;
  quarter = 1;
  down = 1;
  yardsToGo = 10;
  possession = 0;
  resizeCanvas();
  initPlayers();
  updateScoreboard();
  document.querySelector(".opening-controls").classList.add("hidden");
  document.querySelector("#live-controls").classList.remove("hidden");

  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    if (seconds === 0) {
      if (quarter === 4) {
        gameStarted = false;
        clearInterval(timer);
        timer = null;
        showMessage("FINAL", 2500);
        return;
      }
      quarter += 1;
      seconds = quarterLength;
    } else {
      seconds -= 1;
    }
    updateScoreboard();
  }, 1000);
  showMessage("KICKOFF!", 1200);
}

function openTeamSelection() {
  if (timer) clearInterval(timer);
  timer = null;
  gameStarted = false;
  snapped = false;
  playResolved = false;
  passFlight = null;
  document.querySelector("#live-controls").classList.add("hidden");
  setup.classList.remove("hidden");
  game.classList.add("hidden");
}

function returnToOpening() {
  if (timer) clearInterval(timer);
  timer = null;
  gameStarted = false;
  snapped = false;
  playResolved = false;
  passFlight = null;
  leftScore = 0;
  rightScore = 0;
  seconds = quarterLength;
  quarter = 1;
  down = 1;
  yardsToGo = 10;
  possession = 0;
  setup.classList.add("hidden");
  game.classList.remove("hidden");
  document.querySelector(".opening-controls").classList.remove("hidden");
  document.querySelector("#live-controls").classList.add("hidden");
  resizeCanvas();
  initPlayers();
  updateScoreboard();
}

document.querySelector("#team-select-btn").addEventListener("click", openTeamSelection);
document.querySelector("#kickoff-btn").addEventListener("click", startGame);
document.querySelector("#start-btn").addEventListener("click", startGame);
document.querySelector("#snap-btn").addEventListener("click", snapBall);
document.querySelector("#pass-btn").addEventListener("click", throwPass);
document.querySelector("#target-prev").addEventListener("click", () => cyclePassTarget(-1));
document.querySelector("#target-next").addEventListener("click", () => cyclePassTarget(1));
document.querySelector("#punt-btn").addEventListener("click", () => resetPlay(true));
document.querySelector("#huddle-btn").addEventListener("click", () => showMessage("HUDDLE", 600));

window.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    if (!snapped || players[ball.carrier]?.role === "qb") {
      cyclePassTarget(event.key === "ArrowRight" ? 1 : -1);
      event.preventDefault();
      return;
    }
  }
  if (event.code === "Space" && gameStarted) {
    event.preventDefault();
    if (snapped) throwPass();
    else snapBall();
    return;
  }
  keys[event.key] = true;
});
window.addEventListener("keyup", event => { keys[event.key] = false; });
window.addEventListener("resize", resizeCanvas);

canvas.addEventListener("click", event => {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const candidates = passTargets();
  const target = candidates.find(({ player }) => Math.hypot(player.x - x, player.y - y) < 46);
  if (target) selectedReceiver = candidates.indexOf(target);
});

let touchStart = null;
canvas.addEventListener("touchstart", event => {
  const touch = event.touches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
});
canvas.addEventListener("touchmove", event => {
  if (!touchStart || !snapped || passFlight || ball.carrier < 0) return;
  const touch = event.touches[0];
  const carrier = players[ball.carrier];
  if (!carrier) return;
  carrier.x += (touch.clientX - touchStart.x) * .8;
  carrier.y += (touch.clientY - touchStart.y) * .8;
  touchStart = { x: touch.clientX, y: touch.clientY };
  event.preventDefault();
}, { passive: false });

resizeCanvas();
initPlayers();
updateScoreboard();
updateGame();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js"));
}
