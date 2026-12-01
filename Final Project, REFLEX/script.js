// ==========================================
// 1. STATE & DATA STRUCTURES (Arrays & JSON)
// ==========================================
let gameState = "idle"; // Possible states: "idle", "waiting", "ready", "early"
let startTime = 0;
let timeoutId = null;

// Array of JSON objects to store attempt history
let attemptHistory = [];

// ==========================================
// 2. DOM ELEMENT SELECTIONS
// ==========================================
const playerNameInput = document.getElementById("player-name");
const difficultySelect = document.getElementById("difficulty-select");
const reflexBox = document.getElementById("reflex-box");
const boxTitle = document.getElementById("box-title");
const boxSubtitle = document.getElementById("box-subtitle");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const bestTimeDisplay = document.getElementById("best-time");
const avgTimeDisplay = document.getElementById("avg-time");
const historyList = document.getElementById("history-list");

// ==========================================
// 3. FUNCTIONS WITH RETURN VALUES
// ==========================================

/**
 * Calculates a random delay in milliseconds based on selected difficulty.
 * @param {string} difficulty - "easy", "medium", or "hard"
 * @returns {number} Delay in milliseconds
 */
function calculateRandomDelay(difficulty) {
    let minDelay = 1000;
    let maxDelay = 4000;

    if (difficulty === "easy") {
        minDelay = 1500;
        maxDelay = 3000;
    } else if (difficulty === "hard") {
        minDelay = 500;
        maxDelay = 5500;
    }

    return Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;
}

/**
 * Evaluates reaction time and returns a descriptive performance rating.
 * @param {number} ms - Reaction time in milliseconds
 * @returns {string} Performance tier label
 */
function getPerformanceRating(ms) {
    if (ms < 200) {
        return "⚡ Pro Reflexes";
    } else if (ms < 280) {
        return "🔥 Fast";
    } else if (ms < 380) {
        return "👍 Average";
    } else {
        return "🐢 Slow";
    }
}

// ==========================================
// 4. FUNCTIONS WITHOUT RETURN VALUES (VOID)
// ==========================================

/**
 * Updates the visual appearance and text of the main clickable reflex box.
 * @param {string} stateClass - CSS class for background color
 * @param {string} title - Main heading text
 * @param {string} subtitle - Secondary instruction text
 */
function updateBoxUI(stateClass, title, subtitle) {
    reflexBox.className = stateClass;
    boxTitle.textContent = title;
    boxSubtitle.textContent = subtitle;
}

/**
 * Initiates a new reflex test round.
 */
function startTest() {
    // Clear any existing timer to prevent overlapping rounds
    clearTimeout(timeoutId);

    gameState = "waiting";
    updateBoxUI("state-waiting", "Wait for Green...", "Do not click yet!");

    const selectedDifficulty = difficultySelect.value;
    const delay = calculateRandomDelay(selectedDifficulty);

    timeoutId = setTimeout(() => {
        gameState = "ready";
        startTime = performance.now(); // High-precision timestamp
        updateBoxUI("state-ready", "CLICK NOW!", "Hit the box as fast as you can!");
    }, delay);
}

/**
 * Handles clicks inside the reflex test box based on current game state.
 */
function handleBoxClick() {
    if (gameState === "idle") {
        startTest();
    } else if (gameState === "waiting") {
        // User clicked too early
        clearTimeout(timeoutId);
        gameState = "early";
        updateBoxUI("state-early", "Too Soon!", "You clicked before it turned green. Click 'Start Test' to try again.");
    } else if (gameState === "ready") {
        // Valid reaction recorded
        const endTime = performance.now();
        const reactionTime = Math.round(endTime - startTime);
        const rating = getPerformanceRating(reactionTime);

        gameState = "idle";
        updateBoxUI("state-idle", `${reactionTime} ms (${rating})`, "Click here or press 'Start Test' to play again.");

        recordAttempt(reactionTime, rating);
        renderDashboard();
    } else if (gameState === "early") {
        startTest();
    }
}

/**
 * Saves a completed attempt as a JSON object into the history array.
 * @param {number} reactionTime - Reaction time in ms
 * @param {string} rating - Performance rating string
 */
function recordAttempt(reactionTime, rating) {
    const playerName = playerNameInput.value.trim() || "Guest";
    const difficulty = difficultySelect.value;

    const attemptRecord = {
        player: playerName,
        time: reactionTime,
        difficulty: difficulty.toUpperCase(),
        rating: rating
    };

    attemptHistory.unshift(attemptRecord); // Add newest attempt to the front
}

/**
 * Updates the Best Time, Average Time, and Attempt History list in the DOM.
 */
function renderDashboard() {
    if (attemptHistory.length === 0) {
        bestTimeDisplay.textContent = "-- ms";
        avgTimeDisplay.textContent = "-- ms";
        historyList.innerHTML = '<li class="empty-msg">No attempts recorded yet.</li>';
        return;
    }

    // Extract just the times using .map()
    const times = attemptHistory.map(item => item.time);

    // Calculate best and average using Math.min and .reduce()
    const bestTime = Math.min(...times);
    const totalTime = times.reduce((sum, current) => sum + current, 0);
    const avgTime = Math.round(totalTime / times.length);

    bestTimeDisplay.textContent = `${bestTime} ms`;
    avgTimeDisplay.textContent = `${avgTime} ms`;

    // Rebuild the list items dynamically
    historyList.innerHTML = "";
    for (let i = 0; i < attemptHistory.length; i++) {
        const entry = attemptHistory[i];
        const li = document.createElement("li");
        li.innerHTML = `
            <span><strong>${entry.player}</strong> (${entry.difficulty})</span>
            <span>${entry.time} ms - ${entry.rating}</span>
        `;
        historyList.appendChild(li);
    }
}

/**
 * Resets all stored history and returns the UI to its initial state.
 */
function resetHistory() {
    clearTimeout(timeoutId);
    attemptHistory = [];
    gameState = "idle";
    updateBoxUI("state-idle", 'Click "Start Test" Below', "Wait for green, then click as fast as you can.");
    renderDashboard();
}

// ==========================================
// 5. EVENT LISTENERS (Interactivity)
// ==========================================
startBtn.addEventListener("click", startTest);
resetBtn.addEventListener("click", resetHistory);
reflexBox.addEventListener("click", handleBoxClick);