import { courses } from "./courses.js";
import { distanceInYards } from "./distance.js";
import {
  calculateTotals,
  createScorecard,
  isValidHoleNumber,
  isValidStrokeCount,
  parseScorecard
} from "./scorecard.js";

const courseSelect = document.querySelector("#course-select");
const courseDetails = document.querySelector("#course-details");
const holeSelect = document.querySelector("#hole-select");
const playerCountSelect = document.querySelector("#player-count");
const playerNamesContainer = document.querySelector("#player-names");
const scoreTableHead = document.querySelector("#score-table-head");
const scoreRows = document.querySelector("#score-rows");
const scoreTotalsRow = document.querySelector("#score-totals-row");
const scorecardError = document.querySelector("#scorecard-error");
const gpsState = document.querySelector("#gps-state");
const gpsLocationMessage = document.querySelector("#gps-location-message");
const gpsMeta = document.querySelector("#gps-meta");
const distanceValue = document.querySelector("#distance-value");
const distanceMeta = document.querySelector("#distance-meta");
const gpsError = document.querySelector("#gps-error");
const gpsToggle = document.querySelector("#gps-toggle");

let watchId = null;
let currentCoordinates = null;
let scorecard;
let scoreTotalCells = [];

try {
  scorecard = parseScorecard(localStorage.getItem("fairway-scorecard"));
} catch (error) {
  console.error("The saved scorecard could not be loaded.", error);
  scorecard = createScorecard();
  scorecardError.textContent = "Saved scores could not be loaded. A new scorecard is in use.";
  scorecardError.hidden = false;
}

function getSelectedCourse() {
  const course = courses.find((item) => item.id === courseSelect.value);
  if (!course) {
    throw new Error(`Unknown course selected: ${courseSelect.value}`);
  }
  return course;
}

function updateDistance() {
  const course = getSelectedCourse();
  updateCurrentScoreHole();

  if (!isValidHoleNumber(holeSelect.value)) {
    holeSelect.setAttribute("aria-invalid", "true");
    distanceValue.textContent = "— yd";
    distanceMeta.textContent = "Enter a hole number from 1 to 18.";
    return;
  }

  holeSelect.removeAttribute("aria-invalid");
  const hole = course.holes.find((item) => item.number === Number(holeSelect.value));

  if (!hole) {
    distanceValue.textContent = "— yd";
    distanceMeta.textContent = "No green-center estimate is available for this hole.";
    return;
  }

  if (!currentCoordinates) {
    distanceValue.textContent = "— yd";
    distanceMeta.textContent = `Hole ${hole.number} · Start GPS to measure to the green center.`;
    return;
  }

  distanceValue.textContent = `${Math.round(distanceInYards(currentCoordinates, hole))} yd`;
  distanceMeta.textContent = `To the estimated center of hole ${hole.number} green · straight-line distance`;
}

function saveScorecard() {
  try {
    localStorage.setItem("fairway-scorecard", JSON.stringify(scorecard));
    scorecardError.hidden = true;
  } catch (error) {
    console.error("The scorecard could not be saved.", error);
    scorecardError.textContent = "Scores could not be saved on this device.";
    scorecardError.hidden = false;
  }
}

function updateScoreTotals() {
  const totals = calculateTotals(scorecard);

  for (const [index, cell] of scoreTotalCells.entries()) {
    const total = totals[index];
    cell.querySelector(".score-total").textContent = total.holesPlayed ? `${total.strokes} strokes` : "—";
    cell.querySelector(".score-holes").textContent = `${total.holesPlayed} holes`;
  }
}

function updateCurrentScoreHole() {
  const currentHole = isValidHoleNumber(holeSelect.value) ? Number(holeSelect.value) : null;
  for (const row of scoreRows.querySelectorAll("[data-hole-number]")) {
    row.classList.toggle("is-current-hole", Number(row.dataset.holeNumber) === currentHole);
  }
}

function renderScorecard() {
  playerCountSelect.value = String(scorecard.playerCount);
  playerNamesContainer.replaceChildren();
  scoreTableHead.replaceChildren();
  scoreRows.replaceChildren();
  scoreTotalsRow.replaceChildren();
  scoreTotalCells = [];

  const headerRow = document.createElement("tr");
  const holeHeader = document.createElement("th");
  holeHeader.scope = "col";
  holeHeader.textContent = "Hole";
  headerRow.append(holeHeader);

  for (let playerIndex = 0; playerIndex < scorecard.playerCount; playerIndex += 1) {
    const label = document.createElement("label");
    label.className = "player-name-field";
    const labelText = document.createElement("span");
    labelText.textContent = `Player ${playerIndex + 1}`;
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.maxLength = 24;
    nameInput.value = scorecard.playerNames[playerIndex];
    nameInput.setAttribute("aria-label", `Player ${playerIndex + 1} name`);
    nameInput.addEventListener("input", () => {
      scorecard.playerNames[playerIndex] = nameInput.value;
      const name = nameInput.value.trim() || `Player ${playerIndex + 1}`;
      headerCell.textContent = name;
      saveScorecard();
    });
    label.append(labelText, nameInput);
    playerNamesContainer.append(label);

    const headerCell = document.createElement("th");
    headerCell.scope = "col";
    headerCell.textContent = nameInput.value.trim() || `Player ${playerIndex + 1}`;
    headerRow.append(headerCell);
  }
  scoreTableHead.append(headerRow);

  for (let holeNumber = 1; holeNumber <= 18; holeNumber += 1) {
    const row = document.createElement("tr");
    row.dataset.holeNumber = String(holeNumber);
    const holeCell = document.createElement("th");
    holeCell.scope = "row";
    holeCell.textContent = String(holeNumber);
    row.append(holeCell);

    for (let playerIndex = 0; playerIndex < scorecard.playerCount; playerIndex += 1) {
      const cell = document.createElement("td");
      const scoreInput = document.createElement("input");
      scoreInput.type = "number";
      scoreInput.min = "1";
      scoreInput.step = "1";
      scoreInput.inputMode = "numeric";
      scoreInput.value = scorecard.scores[holeNumber - 1][playerIndex];
      scoreInput.setAttribute("aria-label", `Player ${playerIndex + 1} strokes on hole ${holeNumber}`);
      scoreInput.addEventListener("input", () => {
        if (!isValidStrokeCount(scoreInput.value)) {
          scoreInput.setAttribute("aria-invalid", "true");
          scorecardError.textContent = "Scores must be whole numbers of at least 1.";
          scorecardError.hidden = false;
          return;
        }

        scoreInput.removeAttribute("aria-invalid");
        scorecard.scores[holeNumber - 1][playerIndex] = scoreInput.value === ""
          ? ""
          : String(Number(scoreInput.value));
        updateScoreTotals();
        saveScorecard();
      });
      cell.append(scoreInput);
      row.append(cell);
    }

    scoreRows.append(row);
  }

  const totalHeader = document.createElement("th");
  totalHeader.scope = "row";
  totalHeader.textContent = "Total";
  scoreTotalsRow.append(totalHeader);

  for (let playerIndex = 0; playerIndex < scorecard.playerCount; playerIndex += 1) {
    const cell = document.createElement("td");
    const total = document.createElement("span");
    total.className = "score-total";
    const holes = document.createElement("small");
    holes.className = "score-holes";
    cell.append(total, holes);
    scoreTotalsRow.append(cell);
    scoreTotalCells.push(cell);
  }

  updateScoreTotals();
  updateCurrentScoreHole();
}

function renderCourse(course) {
  const website = course.website
    ? `<a href="${course.website}" target="_blank" rel="noreferrer">Official website <span aria-hidden="true">↗</span></a>`
    : "";
  const contact = [
    course.address ? `<p class="course-address">${course.address}</p>` : "",
    course.phone ? `<a class="course-phone" href="tel:${course.phone.replace(/[^\d+]/g, "")}">${course.phone}</a>` : ""
  ].filter(Boolean).join("");

  courseDetails.innerHTML = `
    <div>
      <p class="course-name">${course.name}</p>
      <p class="course-location">${course.city}, ${course.state}</p>
      ${contact}
    </div>
    ${website}
  `;
}

for (const course of courses) {
  const option = document.createElement("option");
  option.value = course.id;
  option.textContent = `${course.name} · ${course.city}, ${course.state}`;
  courseSelect.append(option);
}

const savedCourseId = localStorage.getItem("fairway-course");
if (savedCourseId && courses.some((course) => course.id === savedCourseId)) {
  courseSelect.value = savedCourseId;
}

renderCourse(courses.find((course) => course.id === courseSelect.value) ?? courses[0]);

courseSelect.addEventListener("change", () => {
  const course = courses.find((item) => item.id === courseSelect.value);
  if (!course) {
    throw new Error(`Unknown course selected: ${courseSelect.value}`);
  }
  localStorage.setItem("fairway-course", course.id);
  renderCourse(course);
  updateDistance();
});

const savedHoleNumber = Number(localStorage.getItem("fairway-hole"));
if (Number.isInteger(savedHoleNumber) && savedHoleNumber >= 1 && savedHoleNumber <= 18) {
  holeSelect.value = String(savedHoleNumber);
}

holeSelect.addEventListener("input", () => {
  if (isValidHoleNumber(holeSelect.value)) {
    localStorage.setItem("fairway-hole", holeSelect.value);
  }
  updateDistance();
});

playerCountSelect.addEventListener("change", () => {
  scorecard.playerCount = Number(playerCountSelect.value);
  renderScorecard();
  saveScorecard();
});

renderScorecard();
updateDistance();

function showGpsError(message) {
  gpsError.textContent = message;
  gpsError.hidden = false;
  gpsLocationMessage.textContent = "Location unavailable";
  gpsState.textContent = "Unavailable";
  gpsState.classList.add("gps-state-error");
  gpsToggle.disabled = false;
  gpsToggle.textContent = "Try again";
}

function handlePosition(position) {
  const { latitude, longitude, accuracy } = position.coords;
  currentCoordinates = { latitude, longitude };
  gpsLocationMessage.textContent = "Location received";
  gpsMeta.textContent = `Accuracy ±${Math.round(accuracy)} m · Updated ${new Date(position.timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
  gpsState.textContent = "Live";
  gpsState.classList.remove("gps-state-error");
  gpsError.hidden = true;
  updateDistance();
}

function stopGps() {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
  gpsToggle.textContent = "Start GPS";
  gpsState.textContent = currentCoordinates ? "Paused" : "Not started";
  gpsLocationMessage.textContent = currentCoordinates ? "Using last GPS fix" : "GPS paused";
  if (!currentCoordinates) {
    gpsMeta.textContent = "No GPS fix received yet.";
  }
}

function startGps() {
  if (!("geolocation" in navigator)) {
    showGpsError("This browser does not support device location.");
    return;
  }

  gpsError.hidden = true;
  gpsState.classList.remove("gps-state-error");
  gpsLocationMessage.textContent = "Finding your location…";
  gpsMeta.textContent = "Waiting for a GPS fix to measure distance.";
  gpsState.textContent = "Locating…";
  gpsToggle.disabled = true;
  gpsToggle.textContent = "Locating…";

  watchId = navigator.geolocation.watchPosition(
    (position) => {
      handlePosition(position);
      gpsToggle.disabled = false;
      gpsToggle.textContent = "Stop GPS";
    },
    (error) => {
      const messages = {
        1: "Location permission was denied. Allow location access in your browser settings to use GPS.",
        2: "Your device could not determine a location. Check that location services are enabled and try again.",
        3: "GPS took too long to respond. Try again when you have a clearer view of the sky."
      };
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      showGpsError(messages[error.code] ?? "Unable to read your device location.");
    },
    { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 }
  );
}

gpsToggle.addEventListener("click", () => {
  if (watchId === null) {
    startGps();
  } else {
    stopGps();
  }
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("Offline support could not be enabled.", error);
    });
  });
}
