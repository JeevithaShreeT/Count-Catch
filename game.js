// ---------- 1. LEVEL DATA ----------
const levels = [
    { text: "Catch 🍎", target: "🍎", count: 3, pool: ["🍎", "🍌", "🍇"], speed: 2 },
    { text: "Catch 🐶", target: "🐶", count: 5, pool: ["🐶", "🐱", "🐰", "🐼"], speed: 2.5 },
    { text: "Tap the letter B", target: "B", count: 4, pool: ["A", "B", "C", "D"], speed: 3 }
];

// ---------- 2. GRAB PAGE ELEMENTS ----------
const playArea = document.getElementById("play-area");
const levelEl = document.getElementById("level");
const missionEl = document.getElementById("mission");
const scoreEl = document.getElementById("score");
const messageEl = document.getElementById("message");

// ---------- 3. GAME STATE ----------
let currentLevel = 0;
let score = 0;
let caught = 0;
let fallingItems = [];
let spawnTimer = null;
let running = false;
let finished = false;

// ---------- 4. LEVEL FLOW ----------
function startLevel() {
    clearInterval(spawnTimer);
    clearItems();
    caught = 0;
    levelEl.textContent = "Level " + (currentLevel + 1);
    updateMission();
    messageEl.classList.add("hidden");
    running = true;
    spawnTimer = setInterval(spawnItem, 900);
}

function endLevel() {
    running = false;
    clearInterval(spawnTimer);
    clearItems();
    currentLevel++;

    if (currentLevel >= levels.length) {
        showMessage("🏆 You won everything!<br>Score: " + score, "🔄 Play Again", restartGame);
    } else {
        showMessage("🎉 Level complete!", "➡️ Next Level", startLevel);
    }
}

function updateMission() {
    const level = levels[currentLevel];
    const remaining = level.count - caught;
    missionEl.textContent = level.text + " (" + remaining + " to go)";
}

// ---------- 5. FALLING ITEMS ----------
function spawnItem() {
    const level = levels[currentLevel];

    // 40% of the time drop the target, otherwise a random item
    const isTarget = Math.random() < 0.4;
    const value = isTarget
        ? level.target
        : level.pool[Math.floor(Math.random() * level.pool.length)];

    const el = document.createElement("div");
    el.className = "item";
    el.textContent = value;
    el.dataset.value = value;
    el.style.left = Math.random() * (playArea.clientWidth - 80) + "px";
    el.style.top = "-80px";
    el.addEventListener("pointerdown", () => handleTap(el));

    playArea.appendChild(el);
    fallingItems.push({ el: el, y: -80, speed: level.speed + Math.random() * 0.5 });
}

function gameLoop() {
    if (running) {
        for (const item of fallingItems) {
            item.y += item.speed;
            item.el.style.top = item.y + "px";
        }

        // remove items that fell off the bottom
        fallingItems = fallingItems.filter(item => {
            if (item.y > playArea.clientHeight) {
                item.el.remove();
                return false;
            }
            return true;
        });
    }
    requestAnimationFrame(gameLoop);
}

function removeItem(el) {
    el.remove();
    fallingItems = fallingItems.filter(item => item.el !== el);
}

function clearItems() {
    for (const item of fallingItems) item.el.remove();
    fallingItems = [];
}

// ---------- 6. TAP HANDLING ----------
function handleTap(el) {
    if (!running) return;
    const level = levels[currentLevel];

    if (el.dataset.value === level.target) {
        caught++;
        score += 10;
        scoreEl.textContent = "⭐ " + score;
        removeItem(el);
        updateMission();
        if (caught >= level.count) endLevel();
    } else {
        el.classList.add("shake");
        setTimeout(() => el.classList.remove("shake"), 400);
    }
}

// ---------- 7. MESSAGE SCREEN ----------
function showMessage(html, buttonText, action) {
    messageEl.innerHTML = "<div>" + html + "</div><button id='msg-btn'>" + buttonText + "</button>";
    messageEl.classList.remove("hidden");
    document.getElementById("msg-btn").addEventListener("click", action);
}

function restartGame() {
    currentLevel = 0;
    score = 0;
    scoreEl.textContent = "⭐ 0";
    startLevel();
}

/*messageEl.addEventListener("click", () => {
    if (finished) {
        //finished = false;
        currentLevel = 0;
        score = 0;
        scoreEl.textContent = "⭐ 0";
    }
    startLevel();
});*/

// ---------- 8. START ----------
requestAnimationFrame(gameLoop);
//showMessage("🍎 Count & Catch 🍎<br><small>Tap to start!</small>");
showMessage("🍎 Count & Catch 🍎", "▶️ Start", startLevel);