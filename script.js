// Word pools per difficulty
const words = {
  easy: ["cat","dog","sun","car","book","pen","cup","hat","map","bed"],
  medium: ["apple","banana","orange","school","friend","happy","market","travel","music","summer"],
  hard: ["javascript","challenge","developer","keyboard","performance","frontend","accuracy","application","container","university"]
};

// Elements
const loginSection = document.getElementById("loginSection");
const gameSection = document.getElementById("gameSection");
const usernameInput = document.getElementById("username");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const welcomeEl = document.getElementById("welcome");

const wordEl = document.getElementById("word");
const inputEl = document.getElementById("input");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");
const resultEl = document.getElementById("result");
const scoresEl = document.getElementById("scores");
const recentEl = document.getElementById("recentGames");
const startBtn = document.getElementById("startBtn");

let currentWord = "", timer, timeLeft, score, totalTyped, correctTyped;
let currentUser = "";

// ---------- LOGIN ----------
loginBtn.addEventListener("click", () => {
  const name = usernameInput.value.trim();
  if(!name) return alert("Enter your name!");
  currentUser = name;
  loginSection.style.display = "none";
  gameSection.style.display = "block";
  welcomeEl.textContent = `Welcome, ${currentUser}!`;
  showScores();
  showPerformance();
});

// Logout
logoutBtn.addEventListener("click", () => {
  currentUser = "";
  loginSection.style.display = "block";
  gameSection.style.display = "none";
  usernameInput.value = "";
});

// ---------- GAME LOGIC ----------
function newWord(difficulty) {
  const pool = words[difficulty];
  currentWord = pool[Math.floor(Math.random() * pool.length)];
  wordEl.textContent = currentWord;
  inputEl.value = "";
}

function startGame() {
  const difficulty = document.getElementById("difficulty").value;
  timeLeft = parseInt(document.getElementById("timeSelect").value);
  score = 0; totalTyped = 0; correctTyped = 0;

  inputEl.disabled = false;
  inputEl.focus();
  scoreEl.textContent = "Score: 0";
  timerEl.textContent = "Time: " + timeLeft;
  resultEl.textContent = "";

  newWord(difficulty);

  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = "Time: " + timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timer);
      endGame();
    }
  }, 1000);
}

inputEl.addEventListener("input", () => {
  totalTyped++;
  if (inputEl.value.trim() === currentWord) {
    score++;
    correctTyped += currentWord.length;
    scoreEl.textContent = "Score: " + score;
    const difficulty = document.getElementById("difficulty").value;
    newWord(difficulty);
  }
});

// ---------- END GAME ----------
function endGame() {
  inputEl.disabled = true;
  const minutes = parseInt(document.getElementById("timeSelect").value) / 60;
  const wpm = Math.round((correctTyped/5) / (minutes || 1));
  const accuracy = totalTyped ? ((correctTyped/totalTyped)*100).toFixed(2) : 0;

  resultEl.textContent = `Game Over! WPM: ${wpm}, Accuracy: ${accuracy}%`;

  saveScore(wpm, accuracy);
  savePerformance(wpm, accuracy, score);
}

// ---------- LOCAL STORAGE FUNCTIONS ----------
function saveScore(wpm, accuracy) {
  let leaderboard = JSON.parse(localStorage.getItem(`${currentUser}_leaderboard`)) || [];
  leaderboard.push({ wpm, accuracy, date: new Date().toLocaleString() });
  leaderboard.sort((a,b) => b.wpm - a.wpm);
  leaderboard = leaderboard.slice(0,5);
  localStorage.setItem(`${currentUser}_leaderboard`, JSON.stringify(leaderboard));
  showScores();
}

function showScores() {
  const leaderboard = JSON.parse(localStorage.getItem(`${currentUser}_leaderboard`)) || [];
  scoresEl.innerHTML = "";
  leaderboard.forEach(s => {
    const div = document.createElement("div");
    div.className = "score-entry";
    div.textContent = `${s.wpm} WPM | ${s.accuracy}% | ${s.date}`;
    scoresEl.appendChild(div);
  });
}

function savePerformance(wpm, accuracy, score) {
  let performance = JSON.parse(localStorage.getItem(`${currentUser}_performance`)) || [];
  performance.unshift({ wpm, accuracy, score, date: new Date().toLocaleString() });
  performance = performance.slice(0,5);
  localStorage.setItem(`${currentUser}_performance`, JSON.stringify(performance));
  showPerformance();
}

function showPerformance() {
  const performance = JSON.parse(localStorage.getItem(`${currentUser}_performance`)) || [];
  recentEl.innerHTML = "";
  performance.forEach(p => {
    const div = document.createElement("div");
    div.className = "score-entry";
    div.textContent = `Score: ${p.score} | WPM: ${p.wpm} | Accuracy: ${p.accuracy}% | ${p.date}`;
    recentEl.appendChild(div);
  });
}

// ---------- EVENT LISTENERS ----------
startBtn.addEventListener("click", startGame);
