const MODES = {
  focus: {
    label: "Focus",
    duration: 25 * 60,
    badge: "Deep focus",
    overline: "TIME TO FOCUS",
    reminder: "Choose one task. Give it your full attention. You've got this."
  },
  short: {
    label: "Short Break",
    duration: 5 * 60,
    badge: "Quick reset",
    overline: "TAKE A BREATHER",
    reminder: "Step away from your screen. Stretch, sip some water, and reset."
  },
  long: {
    label: "Long Break",
    duration: 15 * 60,
    badge: "Recharge",
    overline: "TIME TO RECHARGE",
    reminder: "You've earned a longer pause. Let your mind recharge."
  }
};

const STORAGE_KEY = "focuslyCompletedSessions";
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 126;

const elements = {
  time: document.getElementById("timeDisplay"),
  progress: document.getElementById("progressCircle"),
  startButton: document.getElementById("startBtn"),
  startText: document.getElementById("startText"),
  startIcon: document.getElementById("startIcon"),
  resetButton: document.getElementById("resetBtn"),
  skipButton: document.getElementById("skipBtn"),
  modeButtons: document.querySelectorAll(".mode-btn"),
  sessionLabel: document.getElementById("sessionLabel"),
  timerOverline: document.getElementById("timerOverline"),
  timerStatus: document.getElementById("timerStatus"),
  reminder: document.getElementById("reminderText"),
  sessionCount: document.getElementById("sessionCount"),
  resetCountButton: document.getElementById("resetCountBtn"),
  completionMessage: document.getElementById("completionMessage")
};

let currentMode = "focus";
let remainingSeconds = MODES[currentMode].duration;
let totalSeconds = remainingSeconds;
let deadline = null;
let intervalId = null;
let isRunning = false;
let completedSessions = readSavedCount();

function readSavedCount() {
  try {
    const savedValue = localStorage.getItem(STORAGE_KEY);
    if (savedValue === null) return 0;
    const parsedValue = Number(savedValue);
    return Number.isSafeInteger(parsedValue) && parsedValue >= 0 ? parsedValue : 0;
  } catch (error) {
    return 0;
  }
}

function saveCompletedCount() {
  try {
    localStorage.setItem(STORAGE_KEY, String(completedSessions));
  } catch (error) {
    // The timer remains usable when browser storage is unavailable.
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secondsPart = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(secondsPart).padStart(2, "0")}`;
}

function updateProgress() {
  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const offset = CIRCLE_CIRCUMFERENCE * (1 - progress);
  elements.progress.style.strokeDasharray = String(CIRCLE_CIRCUMFERENCE);
  elements.progress.style.strokeDashoffset = String(offset);
}

function updateDisplay() {
  const formattedTime = formatTime(remainingSeconds);
  elements.time.textContent = formattedTime;
  elements.time.setAttribute("datetime", `PT${Math.floor(remainingSeconds / 60)}M${remainingSeconds % 60}S`);
  document.title = `${formattedTime} — ${MODES[currentMode].label} | Focusly`;
  updateProgress();
}

function updateButton() {
  if (isRunning) {
    elements.startText.textContent = "Pause";
    elements.startIcon.innerHTML = '<path d="M7 5h4v14H7zM14 5h4v14h-4z"/>';
    elements.timerStatus.textContent = "You're doing great. Keep going.";
    document.body.classList.add("is-running");
  } else {
    elements.startText.textContent = remainingSeconds === totalSeconds ? "Start focusing" : "Resume session";
    elements.startIcon.innerHTML = '<path d="m8 5 11 7-11 7V5Z"/>';
    elements.timerStatus.textContent = remainingSeconds === totalSeconds ? "Ready when you are" : "Paused — take your time";
    document.body.classList.remove("is-running");
  }
}

function updateSessionCount() {
  elements.sessionCount.textContent = String(completedSessions);
}

function updateModeDetails() {
  const mode = MODES[currentMode];
  elements.sessionLabel.textContent = mode.badge;
  elements.timerOverline.textContent = mode.overline;
  elements.reminder.textContent = mode.reminder;

  elements.modeButtons.forEach((button) => {
    const selected = button.dataset.mode === currentMode;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function clearTimerInterval() {
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

function render() {
  updateDisplay();
  updateButton();
  updateSessionCount();
}

function startTimer() {
  if (isRunning || remainingSeconds <= 0) return;

  isRunning = true;
  deadline = Date.now() + remainingSeconds * 1000;
  elements.completionMessage.hidden = true;
  clearTimerInterval();
  intervalId = window.setInterval(tick, 200);
  render();
}

function pauseTimer() {
  if (!isRunning) return;

  remainingSeconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  isRunning = false;
  deadline = null;
  clearTimerInterval();
  render();
}

function tick() {
  if (!isRunning || deadline === null) return;

  remainingSeconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  updateDisplay();

  if (remainingSeconds === 0) {
    completeTimer();
  }
}

function completeTimer() {
  clearTimerInterval();
  isRunning = false;
  deadline = null;
  remainingSeconds = 0;

  if (currentMode === "focus") {
    completedSessions += 1;
    saveCompletedCount();
    elements.completionMessage.textContent = "Focus session complete — excellent work! Your session count has been updated.";
  } else {
    elements.completionMessage.textContent = `${MODES[currentMode].label} complete. You're ready for your next session.`;
  }

  elements.completionMessage.hidden = false;
  elements.timerStatus.textContent = "Session complete";
  render();
  elements.startText.textContent = "Start again";
}

function selectMode(modeName) {
  if (!Object.prototype.hasOwnProperty.call(MODES, modeName)) return;

  clearTimerInterval();
  isRunning = false;
  deadline = null;
  currentMode = modeName;
  totalSeconds = MODES[currentMode].duration;
  remainingSeconds = totalSeconds;
  elements.completionMessage.hidden = true;

  updateModeDetails();
  render();
}

function resetTimer() {
  clearTimerInterval();
  isRunning = false;
  deadline = null;
  remainingSeconds = totalSeconds;
  elements.completionMessage.hidden = true;
  render();
}

function skipMode() {
  const nextMode = {
    focus: "short",
    short: "long",
    long: "focus"
  }[currentMode];

  selectMode(nextMode);
}

function resetSessionCount() {
  completedSessions = 0;
  saveCompletedCount();
  updateSessionCount();
}

elements.startButton.addEventListener("click", () => {
  if (isRunning) {
    pauseTimer();
  } else if (remainingSeconds === 0) {
    resetTimer();
    startTimer();
  } else {
    startTimer();
  }
});

elements.resetButton.addEventListener("click", resetTimer);
elements.skipButton.addEventListener("click", skipMode);
elements.resetCountButton.addEventListener("click", resetSessionCount);

elements.modeButtons.forEach((button) => {
  button.addEventListener("click", () => selectMode(button.dataset.mode));
});

document.addEventListener("keydown", (event) => {
  const target = event.target;
  const isTyping = target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

  if (isTyping || event.altKey || event.ctrlKey || event.metaKey) return;

  if (event.code === "Space") {
    event.preventDefault();
    if (isRunning) pauseTimer();
    else if (remainingSeconds === 0) {
      resetTimer();
      startTimer();
    } else startTimer();
  }

  if (event.key.toLowerCase() === "r") {
    event.preventDefault();
    resetTimer();
  }
});

updateModeDetails();
render();
