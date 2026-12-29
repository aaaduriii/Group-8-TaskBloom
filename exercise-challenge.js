
document.addEventListener("DOMContentLoaded", function () {
    const exerciseDayLabel = document.getElementById("exerciseDayLabel");
    const exerciseCalendar = document.getElementById("exerciseCalendar");
    const targetInput = document.getElementById("exerciseTargetDays");
    const minutesInput = document.getElementById("exerciseDailyMinutes");
    const exerciseDateRange = document.getElementById("exerciseDateRange");
    const goalButton = document.getElementById("startExerciseGoal");
    const goalMessage = document.getElementById("exerciseGoalMessage");

    const completedDisplay = document.getElementById("exerciseCompletedDays");
    const remainingDisplay = document.getElementById("exerciseRemainingDays");
    const progressFill = document.getElementById("exerciseProgressFill");
    const progressText = document.getElementById("exerciseProgressText");

    const timerDisplay = document.getElementById("exerciseTimer");
    const timerMessage = document.getElementById("exerciseTimerMessage");

    const startButton = document.getElementById("startExerciseTimer");
    const pauseButton = document.getElementById("pauseExerciseTimer");
    const resetButton = document.getElementById("resetExerciseTimer");

    const storageKey = "exerciseChallenge_user_" + exerciseUserId;

    let challenge = JSON.parse(localStorage.getItem(storageKey)) || null;

    let remainingSeconds = 0;
    let timerInterval = null;
    let endTime = null;
    let running = false;

    function saveChallenge() {
        localStorage.setItem(storageKey, JSON.stringify(challenge));
    }

function renderCalendar() {

    if (!challenge || !exerciseCalendar) return;

    exerciseCalendar.innerHTML = "";

    const start = new Date(challenge.startDate + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedDates = challenge.completedDates || [];

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    let currentMonth = "";

    for (let i = 0; i < challenge.targetDays; i++) {

        const date = new Date(start);
        date.setDate(start.getDate() + i);

        const monthName = date.toLocaleDateString("en-GB", {
            month: "long",
            year: "numeric"
        });

        if (monthName !== currentMonth) {

            currentMonth = monthName;

            const heading = document.createElement("h3");
            heading.className = "calendar-month-title";
            heading.textContent = monthName;

            exerciseCalendar.appendChild(heading);

            const grid = document.createElement("div");
            grid.className = "calendar-grid";
            grid.id = "calendarGrid" + i;

            dayNames.forEach(day => {
                const label = document.createElement("div");
                label.className = "calendar-day-name";
                label.textContent = day;
                grid.appendChild(label);
            });

            exerciseCalendar.appendChild(grid);

            const emptyDays = date.getDay();

            for (let j = 0; j < emptyDays; j++) {
                const empty = document.createElement("div");
                grid.appendChild(empty);
            }
        }

        const grid = exerciseCalendar.lastElementChild;

        const dateKey = date.toLocaleDateString("en-CA");

        const dayBox = document.createElement("div");
        dayBox.className = "calendar-date";
        dayBox.textContent = date.getDate();

        if (completedDates.includes(dateKey)) {
            dayBox.classList.add("completed");
            dayBox.textContent += " ✓";
        } else if (date < today) {
            dayBox.classList.add("missed");
            dayBox.textContent += " ×";
        } else if (date.getTime() === today.getTime()) {
            dayBox.classList.add("today");
        }

        grid.appendChild(dayBox);
    }
}


function updateProgress() {

    if (!challenge) return;

    const completed = challenge.completedDates.length;
    const remaining = Math.max(0, challenge.targetDays - completed);

    const percentage = Math.min(
        100,
        Math.round((completed / challenge.targetDays) * 100)
    );

    const today = new Date().toLocaleDateString("en-CA");

    const startDate = challenge.startDate || today;

    const start = new Date(startDate + "T00:00:00");

    const end = new Date(start);
    end.setDate(end.getDate() + challenge.targetDays - 1);

    const formatDate = (date) => {
        return date.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    exerciseDateRange.textContent =
        "📅 " + formatDate(start) + " — " + formatDate(end);

    const startOfToday = new Date(today + "T00:00:00");

    const elapsedDays = Math.floor(
        (startOfToday - start) / (1000 * 60 * 60 * 24)
    ) + 1;

    const currentDay = Math.min(
        challenge.targetDays,
        Math.max(1, elapsedDays)
    );

    exerciseDayLabel.textContent =
        "🌷 DAY " + currentDay + " OF " + challenge.targetDays;

    completedDisplay.textContent = completed;
    remainingDisplay.textContent = remaining;

    progressFill.style.width = percentage + "%";
    progressText.textContent = percentage + "% completed";

    if (completed >= challenge.targetDays) {
        timerMessage.textContent =
            "🎉 Challenge completed! Amazing work!";
    }
    renderCalendar();
}


    function formatTime(seconds) {

        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(secs).padStart(2, "0")
        );
    }

    function showTimer() {
        timerDisplay.textContent = formatTime(remainingSeconds);
    }

    function stopTimer() {

        clearInterval(timerInterval);
        timerInterval = null;
        running = false;
        endTime = null;
    }

    function updateTimer() {

        if (!running) return;

        remainingSeconds = Math.max(
            0,
            Math.ceil((endTime - Date.now()) / 1000)
        );

        showTimer();

        if (remainingSeconds <= 0) {
            stopTimer();
            completeExercise();
        }
    }

    function completeExercise() {

        const completedDate = new Date().toLocaleDateString("en-CA");

        if (!challenge.completedDates.includes(completedDate)) {
            challenge.completedDates.push(completedDate);
        }

        challenge.timerRunning = false;
        challenge.endTime = null;
        challenge.remainingSeconds = 0;

        saveChallenge();

        remainingSeconds = 0;
        showTimer();
        updateProgress();

        timerMessage.textContent =
            "🌸 Daily exercise completed! Your day has been counted.";

        startButton.disabled = true;
    }

    
function startTimer() {

    if (!challenge) {
        timerMessage.textContent = "Set your challenge first.";
        return;
    }

    const today = new Date().toLocaleDateString("en-CA");

    if (challenge.completedDates.includes(today)) {
        timerMessage.textContent =
            "You have already completed today's exercise!";
        return;
    }

    if (challenge.completedDates.length >= challenge.targetDays) {
        timerMessage.textContent = "Your challenge is already completed!";
        return;
    }

    if (running) return;

    if (remainingSeconds <= 0) {
        remainingSeconds =
            challenge.remainingSeconds > 0
                ? challenge.remainingSeconds
                : challenge.dailyMinutes * 60;
    }

    running = true;
    endTime = Date.now() + remainingSeconds * 1000;

    challenge.timerRunning = true;
    challenge.endTime = endTime;
    challenge.remainingSeconds = remainingSeconds;

    saveChallenge();

    timerMessage.textContent =
        "Keep going! You've got this 🌷";

    clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 250);
}


    
function pauseTimer() {

    if (!running) return;

    remainingSeconds = Math.max(
        0,
        Math.ceil((endTime - Date.now()) / 1000)
    );

    clearInterval(timerInterval);
    timerInterval = null;

    running = false;
    endTime = null;

    challenge.timerRunning = false;
    challenge.endTime = null;
    challenge.remainingSeconds = remainingSeconds;

    saveChallenge();

    showTimer();

    timerMessage.textContent =
        "⏸ Timer paused. Press Start to resume!";

}


    function resetTimer() {

        stopTimer();

        if (!challenge) return;

        remainingSeconds = challenge.dailyMinutes * 60;

        challenge.timerRunning = false;
        challenge.endTime = null;
        challenge.remainingSeconds = remainingSeconds;

        saveChallenge();

        showTimer();

        const today = new Date().toLocaleDateString("en-CA");

        if (challenge.completedDates.includes(today)) {
            timerMessage.textContent = "Today's exercise is already completed.";
            startButton.disabled = true;
        } else {
            timerMessage.textContent = "Timer reset. Ready when you are!";
            startButton.disabled = false;
        }
    }

    function loadChallenge() {

        if (!challenge) {
            completedDisplay.textContent = "0";
            remainingDisplay.textContent = "0";
            progressFill.style.width = "0%";
            progressText.textContent = "0% completed";
            timerDisplay.textContent = "00:00";
            return;
        }

        targetInput.value = challenge.targetDays;
        minutesInput.value = challenge.dailyMinutes;

        updateProgress();

        const today = new Date().toLocaleDateString("en-CA");

        if (challenge.completedDates.includes(today)) {

            remainingSeconds = 0;
            showTimer();

            timerMessage.textContent = "🌸 Today's exercise is already completed!";
            startButton.disabled = true;

        } else {

            startButton.disabled = false;

            if (challenge.timerRunning && challenge.endTime) {

                remainingSeconds = Math.max(
                    0,
                    Math.ceil((challenge.endTime - Date.now()) / 1000)
                );

                if (remainingSeconds > 0) {
                    startTimer();
                } else {
                    completeExercise();
                }

            } else {

                remainingSeconds =
                    challenge.remainingSeconds ??
                    challenge.dailyMinutes * 60;

                showTimer();
            }
        }

        if (challenge.completedDates.length >= challenge.targetDays) {
            startButton.disabled = true;
            timerMessage.textContent = "🎉 Challenge completed!";
        }
    }

    goalButton.addEventListener("click", function () {

        const days = Number(targetInput.value);
        const minutes = Number(minutesInput.value);

        if (
            !Number.isInteger(days) ||
            !Number.isInteger(minutes) ||
            days < 1 ||
            minutes < 1
        ) {
            goalMessage.textContent =
                "Please enter valid positive whole numbers.";
            return;
        }

        if (challenge) {
            const confirmReset = confirm(
                "Starting a new challenge will erase your current progress. Continue?"
            );

            if (!confirmReset) return;
        }

        stopTimer();

        
challenge = {
    targetDays: days,
    dailyMinutes: minutes,
    startDate: new Date().toLocaleDateString("en-CA"),
    completedDates: [],
    timerRunning: false,
    endTime: null,
    remainingSeconds: minutes * 60
};


        saveChallenge();

        remainingSeconds = minutes * 60;

        goalMessage.textContent =
            "🌸 Your " + days + "-day challenge has started!";

        timerMessage.textContent = "Your daily timer is ready.";
        startButton.disabled = false;

        showTimer();
        updateProgress();
    });

    startButton.addEventListener("click", startTimer);
    pauseButton.addEventListener("click", pauseTimer);
    resetButton.addEventListener("click", resetTimer);

    loadChallenge();

});
