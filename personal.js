
document.addEventListener("DOMContentLoaded", function () {
    // Brainstorming Studio
const saveBrainstormButton =
    document.getElementById("saveBrainstorm");

if (saveBrainstormButton) {

    saveBrainstormButton.addEventListener("click", async function () {

        const title = document.getElementById("brainstormTitle").value.trim();
        const mainIdea = document.getElementById("mainIdea").value.trim();
        const ideas = document.getElementById("brainstormIdeas").value.trim();
        const message = document.getElementById("brainstormMessage");

        if (!title || !mainIdea) {
            message.textContent = "Please enter a session title and main idea.";
            return;
        }

        saveBrainstormButton.disabled = true;
        saveBrainstormButton.textContent = "Saving...";

        try {
            const response = await fetch("save-brainstorm.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    session_title: title,
                    main_idea: mainIdea,
                    ideas_text: ideas
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to save session.");
            }

            message.textContent = result.message;

            document.getElementById("brainstormTitle").value = "";
            document.getElementById("mainIdea").value = "";
            document.getElementById("brainstormIdeas").value = "";

        } catch (error) {
            console.error("Brainstorm Error:", error);
            message.textContent = error.message;

        } finally {
            saveBrainstormButton.disabled = false;
            saveBrainstormButton.textContent = "💾 Save Brainstorming Session";
        }
    });
}
        const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
    );

    const professionStorageKey = currentUser && currentUser.email
        ? "personalProfessions_" + currentUser.email.toLowerCase()
        : "personalProfessions_guest";
    const checkboxes = document.querySelectorAll(
        ".profession-option input[type='checkbox']"
    );

    const otherCheckbox = document.getElementById("otherProfession");
    const otherBox = document.getElementById("otherProfessionBox");
    const customInput = document.getElementById("customProfession");
    const saveButton = document.getElementById("saveProfession");
    const message = document.getElementById("professionMessage");

    const professionSection = document.getElementById("professionSection");
    const selectedProfession = document.getElementById("selectedProfession");

    if (otherCheckbox && otherBox) {
    otherCheckbox.addEventListener("change", function () {
        otherBox.hidden = !this.checked;
    });
}

   
    function displayProfessions(professions) {
        selectedProfession.textContent =
            "My Profession: " + professions.join(", ");
    }

    
    // Save selected professions
if (saveButton) {
    saveButton.addEventListener("click", function () {

        const selected = [];

        checkboxes.forEach(function (checkbox) {
            if (checkbox.checked && checkbox.value !== "Others") {
                selected.push(checkbox.value);
            }
        });

        if (otherCheckbox && otherCheckbox.checked) {
            const customProfession = customInput.value.trim();

            if (!customProfession) {
                message.textContent = "Please enter your profession.";
                return;
            }

            selected.push(customProfession);
        }

        if (selected.length === 0) {
            message.textContent = "Please select at least one profession.";
            return;
        }

        localStorage.setItem(
            professionStorageKey,
            JSON.stringify(selected)
        );

        displayProfessions(selected);
        professionSection.hidden = true;

        message.textContent =
            "Your professions have been saved successfully! 🌸";
    });
}

    
    
const savedProfessions = JSON.parse(
    localStorage.getItem(professionStorageKey) || "[]"
);

    checkboxes.forEach(function (checkbox) {
        if (savedProfessions.includes(checkbox.value)) {
            checkbox.checked = true;
        }
    });

    const customProfession = savedProfessions.find(function (profession) {
        return !Array.from(checkboxes).some(function (checkbox) {
            return checkbox.value === profession;
        });
    });

    if (customProfession) {
        otherCheckbox.checked = true;
        otherBox.hidden = false;
        customInput.value = customProfession;
    }

    if (savedProfessions.length > 0) {
        displayProfessions(savedProfessions);
        professionSection.hidden = true;
    }
});


const routineList = document.getElementById("routineList");
const routineDate = document.getElementById("routineDate");
const routineProgressText = document.getElementById("routineProgressText");
const routineProgressFill = document.getElementById("routineProgressFill");

if (routineList) {

    const routineCheckboxes = routineList.querySelectorAll(
        "input[type='checkbox']"
    );

    const today = new Date().toISOString().split("T")[0];

    const storageKey = "dailyRoutine_" + today;

    routineDate.textContent = new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    
    const savedRoutine = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
    );

    routineCheckboxes.forEach(function (checkbox) {
        checkbox.checked = savedRoutine.includes(checkbox.value);
    });

    
    function updateRoutineProgress() {

        const completed = Array.from(routineCheckboxes).filter(
            function (checkbox) {
                return checkbox.checked;
            }
        ).length;

        const total = routineCheckboxes.length;

        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        routineProgressText.textContent =
            percentage + "% Completed";

        routineProgressFill.style.width =
            percentage + "%";

        
        const completedTasks = Array.from(routineCheckboxes)
            .filter(function (checkbox) {
                return checkbox.checked;
            })
            .map(function (checkbox) {
                return checkbox.value;
            });

        localStorage.setItem(
            storageKey,
            JSON.stringify(completedTasks)
        );
    }

    
    routineCheckboxes.forEach(function (checkbox) {
        checkbox.addEventListener("change", updateRoutineProgress);
    });

    updateRoutineProgress();
}


 // ===============================
 // Weather Feature - Open-Meteo API
 // ===============================

(async function loadWeatherFeature() {

    const weatherTemperature = document.getElementById("weatherTemperature");
    const weatherDescription = document.getElementById("weatherDescription");
    const weatherHumidity = document.getElementById("weatherHumidity");
    const weatherWind = document.getElementById("weatherWind");
    const weatherIcon = document.getElementById("weatherIcon");
    const weatherUpdated = document.getElementById("weatherUpdated");

    if (
        !weatherTemperature ||
        !weatherDescription ||
        !weatherHumidity ||
        !weatherWind ||
        !weatherIcon ||
        !weatherUpdated
    ) {
        console.error("Weather HTML elements not found.");
        return;
    }

    function getWeatherInfo(code) {

        if (code === 0) return { description: "Clear Sky", icon: "☀️" };
        if (code === 1) return { description: "Mainly Clear", icon: "🌤️" };
        if (code === 2) return { description: "Partly Cloudy", icon: "⛅" };
        if (code === 3) return { description: "Overcast", icon: "☁️" };
        if ([45, 48].includes(code)) return { description: "Foggy", icon: "🌫️" };
        if ([51, 53, 55, 56, 57].includes(code)) return { description: "Drizzle", icon: "🌦️" };
        if ([61, 63, 65, 66, 67].includes(code)) return { description: "Rainy", icon: "🌧️" };
        if ([71, 73, 75, 77, 85, 86].includes(code)) return { description: "Snowy", icon: "❄️" };
        if ([80, 81, 82].includes(code)) return { description: "Rain Showers", icon: "🌧️" };
        if ([95, 96, 99].includes(code)) return { description: "Thunderstorm", icon: "⛈️" };

        return { description: "Unknown Weather", icon: "🌤️" };
    }

    const weatherAPI =
        "https://api.open-meteo.com/v1/forecast?latitude=23.8103&longitude=90.4125&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FDhaka";

    try {

        weatherUpdated.textContent = "Getting latest weather information...";

        const response = await fetch(weatherAPI);

        if (!response.ok) {
            throw new Error("Weather API request failed.");
        }

        const data = await response.json();

        if (!data.current) {
            throw new Error("Weather information unavailable.");
        }

        const current = data.current;
        const info = getWeatherInfo(current.weather_code);

        weatherTemperature.textContent =
            Math.round(current.temperature_2m) + "°C";

        weatherDescription.textContent = info.description;

        weatherHumidity.textContent =
            current.relative_humidity_2m + "%";

        weatherWind.textContent =
            current.wind_speed_10m + " km/h";

        weatherIcon.textContent = info.icon;

        weatherUpdated.textContent =
            "Updated: " + new Date().toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit"
            });

    } catch (error) {

        console.error("Weather Error:", error);

        weatherDescription.textContent = "Weather unavailable";
        weatherUpdated.textContent = "Could not load weather. Please refresh.";

    }

})();


// ======================================
// MY WELLBEING - EXERCISE GOAL & TIMER
// ======================================

document.addEventListener("DOMContentLoaded", function () {

    const targetDaysInput = document.getElementById("exerciseTargetDays");
    const dailyMinutesInput = document.getElementById("exerciseDailyMinutes");
    const goalButton = document.getElementById("startExerciseGoal");

    const goalMessage = document.getElementById("exerciseGoalMessage");
    const completedDaysText = document.getElementById("exerciseCompletedDays");
    const remainingDaysText = document.getElementById("exerciseRemainingDays");
    const progressFill = document.getElementById("exerciseProgressFill");
    const progressText = document.getElementById("exerciseProgressText");

    const timerDisplay = document.getElementById("exerciseTimer");
    const timerMessage = document.getElementById("exerciseTimerMessage");

    const startButton = document.getElementById("startExerciseTimer");
    const pauseButton = document.getElementById("pauseExerciseTimer");
    const resetButton = document.getElementById("resetExerciseTimer");

    if (
        !targetDaysInput || !dailyMinutesInput || !goalButton ||
        !timerDisplay || !startButton || !pauseButton || !resetButton
    ) {
        return;
    }

    const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
    );

    const userKey = currentUser && currentUser.email
        ? currentUser.email.toLowerCase()
        : "guest";

    const goalStorageKey = "exerciseGoal_" + userKey;
    const timerStorageKey = "exerciseTimer_" + userKey;

    let goal = null;
    let timerInterval = null;
    let remainingSeconds = 0;
    let endTime = null;

    function getToday() {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function saveGoal() {
        localStorage.setItem(goalStorageKey, JSON.stringify(goal));
    }

    function saveTimer() {
        localStorage.setItem(timerStorageKey, JSON.stringify({
            remainingSeconds: remainingSeconds,
            endTime: endTime
        }));
    }

    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secondsLeft = seconds % 60;

        return String(minutes).padStart(2, "0") +
            ":" + String(secondsLeft).padStart(2, "0");
    }

    function updateTimerDisplay() {
        timerDisplay.textContent = formatTime(remainingSeconds);
    }

    function updateGoalDisplay() {

        if (!goal) {
            completedDaysText.textContent = "0";
            remainingDaysText.textContent = "0";
            progressFill.style.width = "0%";
            progressText.textContent = "Set your challenge to begin!";
            return;
        }

        const completed = goal.completedDates.length;
        const remaining = Math.max(0, goal.targetDays - completed);

        const percentage = Math.min(
            100,
            Math.round((completed / goal.targetDays) * 100)
        );

        completedDaysText.textContent = completed;
        remainingDaysText.textContent = remaining;

        progressFill.style.width = percentage + "%";

        progressText.textContent =
            percentage + "% of your challenge completed";

        if (remaining === 0) {
            progressText.textContent =
                "🎉 Congratulations! You completed your challenge!";
        }
    }

    function completeExercise() {

        const today = getToday();

        if (!goal.completedDates.includes(today)) {

            goal.completedDates.push(today);
            saveGoal();

            updateGoalDisplay();

            timerMessage.textContent =
                "🎉 Amazing! Today's exercise is completed!";

        } else {

            timerMessage.textContent =
                "Today's exercise has already been counted.";
        }

        remainingSeconds = 0;
        endTime = null;

        localStorage.removeItem(timerStorageKey);

        updateTimerDisplay();

        clearInterval(timerInterval);
        timerInterval = null;
    }

    function updateCountdown() {

        if (endTime !== null) {

            remainingSeconds = Math.max(
                0,
                Math.ceil((endTime - Date.now()) / 1000)
            );

            updateTimerDisplay();

            if (remainingSeconds <= 0) {
                completeExercise();
            } else {
                saveTimer();
            }
        }
    }

    function startTimer() {

        if (!goal) {
            timerMessage.textContent =
                "Please set your exercise challenge first.";
            return;
        }

        if (goal.completedDates.length >= goal.targetDays) {
            timerMessage.textContent =
                "Your challenge is already completed!";
            return;
        }

        if (goal.completedDates.includes(getToday())) {
            timerMessage.textContent =
                "You have already completed today's exercise.";
            return;
        }

        if (timerInterval !== null) return;

        if (remainingSeconds <= 0) {
            remainingSeconds = goal.dailyMinutes * 60;
        }

        endTime = Date.now() + remainingSeconds * 1000;

        saveTimer();

        timerMessage.textContent = "Keep going! You've got this! 💗";

        updateCountdown();

        if (remainingSeconds > 0) {
            timerInterval = setInterval(updateCountdown, 250);
        }
    }

    function pauseTimer() {

        if (endTime !== null) {
            updateCountdown();
        }

        if (timerInterval !== null) {
            clearInterval(timerInterval);
            timerInterval = null;
        }

        if (endTime !== null) {
            endTime = null;
            saveTimer();
        }

        timerMessage.textContent = "Timer paused. Take your time.";
    }

    function resetTimer() {

        clearInterval(timerInterval);
        timerInterval = null;

        if (!goal) return;

        remainingSeconds = goal.dailyMinutes * 60;
        endTime = null;

        localStorage.removeItem(timerStorageKey);

        updateTimerDisplay();

        timerMessage.textContent =
            "Timer reset. Ready when you are! 🌷";
    }

    // SET NEW CHALLENGE
    goalButton.addEventListener("click", function () {

        const targetDays = Number(targetDaysInput.value);
        const dailyMinutes = Number(dailyMinutesInput.value);

        if (
            !Number.isInteger(targetDays) ||
            targetDays < 1 || targetDays > 365 ||
            !Number.isInteger(dailyMinutes) ||
            dailyMinutes < 1 || dailyMinutes > 300
        ) {
            goalMessage.textContent =
                "Please enter valid days (1–365) and minutes (1–300).";
            return;
        }

        if (goal && !confirm(
            "Starting a new challenge will reset your previous progress. Continue?"
        )) {
            return;
        }

        clearInterval(timerInterval);
        timerInterval = null;

        goal = {
            targetDays: targetDays,
            dailyMinutes: dailyMinutes,
            completedDates: []
        };

        saveGoal();

        remainingSeconds = dailyMinutes * 60;
        endTime = null;

        localStorage.removeItem(timerStorageKey);

        updateGoalDisplay();
        updateTimerDisplay();

        goalMessage.textContent =
            "Your " + targetDays + "-day challenge has started! 🌸";

        timerMessage.textContent =
            "Your daily exercise session is waiting.";
    });

    // TIMER BUTTONS
    startButton.addEventListener("click", startTimer);
    pauseButton.addEventListener("click", pauseTimer);
    resetButton.addEventListener("click", resetTimer);

    // LOAD SAVED GOAL
    try {
        goal = JSON.parse(
            localStorage.getItem(goalStorageKey) || "null"
        );

        if (
            !goal ||
            !Number.isInteger(goal.targetDays) ||
            !Number.isInteger(goal.dailyMinutes) ||
            !Array.isArray(goal.completedDates)
        ) {
            goal = null;
        }
    } catch (error) {
        goal = null;
    }

    if (goal) {

        targetDaysInput.value = goal.targetDays;
        dailyMinutesInput.value = goal.dailyMinutes;

        updateGoalDisplay();

        remainingSeconds = goal.dailyMinutes * 60;

        try {
            const savedTimer = JSON.parse(
                localStorage.getItem(timerStorageKey) || "null"
            );

            if (savedTimer) {

                remainingSeconds = savedTimer.remainingSeconds;

                if (savedTimer.endTime !== null) {
                    endTime = savedTimer.endTime;
                    startTimer();
                }
            }

        } catch (error) {
            localStorage.removeItem(timerStorageKey);
        }

        if (goal.completedDates.includes(getToday())) {
            remainingSeconds = 0;
            timerMessage.textContent =
                "Today's exercise is already completed! 🌸";
        }

        updateTimerDisplay();

    } else {

        remainingSeconds = 25 * 60;
        updateGoalDisplay();
        updateTimerDisplay();
    }

});




 
