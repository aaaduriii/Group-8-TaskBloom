
// =====================================
// 1. INITIALIZE STUDY TIMER
// =====================================

function initializeStudyTimer() {

    const currentUser = JSON.parse(
        localStorage.getItem("currentUser")
    );


    // Check login

    if (!currentUser) {

        window.location.replace("login.html");

        return;

    }


    // Only students can access this page

    if (currentUser.category !== "student") {

        const pages = {

            personal: "personal.html",

            worker: "worker.html"

        };

        window.location.replace(
            pages[currentUser.category] || "login.html"
        );

        return;

    }


    // =================================
    // 2. LOCAL STORAGE KEYS
    // =================================

    const planKey =
        "studyPlans_" + currentUser.id;

    const sessionKey =
        "studySessions_" + currentUser.id;


    function readPlans() {

        return JSON.parse(
            localStorage.getItem(planKey)
        ) || [];

    }


    function readSessions() {

        return JSON.parse(
            localStorage.getItem(sessionKey)
        ) || [];

    }


    let studyPlans = readPlans();

    let studySessions = readSessions();


    // =================================
    // 3. SELECT HTML ELEMENTS
    // =================================

    const taskSelect =
        document.getElementById("selectStudyTask");

    const timerDisplay =
        document.getElementById("studyTimerDisplay");

    const timerRing =
        document.getElementById("timerRing");

    const percentageDisplay =
        document.getElementById("timerPercentage");

    const startButton =
        document.getElementById("startStudyBtn");

    const pauseButton =
        document.getElementById("pauseStudyBtn");

    const resetButton =
        document.getElementById("resetStudyBtn");

    const completeButton =
        document.getElementById("completeStudyBtn");

    const message =
        document.getElementById("timerMessage");


    document.getElementById("timerStudentName")
        .textContent = currentUser.fullName;


    // =================================
    // 4. TIMER VARIABLES
    // =================================

    let selectedPlan = null;

    let totalSeconds = 0;

    let remainingSeconds = 0;

    let previouslyStudied = 0;

    let sessionStartRemaining = 0;

    let timerInterval = null;

    let endTime = 0;

    let sessionActive = false;


    const circumference = 2 * Math.PI * 110;


    timerRing.style.strokeDasharray =
        circumference;


    // =================================
    // 5. GET LOCAL DATE
    // =================================

    function getDate(date = new Date()) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return year + "-" + month + "-" + day;

    }


    // =================================
    // 6. MESSAGE FUNCTION
    // =================================

    function showMessage(text, type = "") {

        message.textContent = text;

        message.className =
            "dashboard-message " + type;

    }


    // =================================
    // 7. FORMAT STUDY TIME
    // =================================

    function formatStudyTime(seconds) {

        seconds = Math.floor(seconds);

        const hours = Math.floor(seconds / 3600);

        const minutes = Math.floor(
            (seconds % 3600) / 60
        );

        const remaining = seconds % 60;


        if (hours > 0) {

            return hours + "h " +
                   minutes + "m " +
                   remaining + "s";

        }

        return minutes + "m " +
               remaining + "s";

    }


    // =================================
    // 8. GET PREVIOUS STUDY TIME
    // =================================

    function getPreviousStudyTime(taskId) {

        studySessions = readSessions();


        return studySessions

            .filter(function (session) {

                return session.taskId === taskId;

            })

            .reduce(function (total, session) {

                return total +
                    Number(session.actualSeconds || 0);

            }, 0);

    }


    // =================================
    // 9. LOAD AVAILABLE STUDY TASKS
    // =================================

    function loadStudyTasks() {

        studyPlans = readPlans();

        taskSelect.innerHTML =
            '<option value="">Choose a study task</option>';


        studyPlans.filter(function (plan) {

            return !plan.completed;

        }).forEach(function (plan) {

            const option =
                document.createElement("option");

            option.value = plan.id;

            option.textContent =
                plan.subject + " — " + plan.topic;

            taskSelect.appendChild(option);

        });


        taskSelect.disabled = false;

    }


    // =================================
    // 10. UPDATE TIMER DISPLAY
    // =================================

    function updateTimerDisplay() {

        const minutes = Math.floor(
            remainingSeconds / 60
        );

        const seconds = remainingSeconds % 60;


        timerDisplay.textContent =

            String(minutes).padStart(2, "0") +

            ":" +

            String(seconds).padStart(2, "0");


        let percentage = 0;


        if (totalSeconds > 0) {

            percentage = Math.min(

                100,

                Math.floor(

                    ((totalSeconds - remainingSeconds)
                    / totalSeconds) * 100

                )

            );

        }


        percentageDisplay.textContent =

            percentage + "% completed";


        const offset = totalSeconds > 0

            ? circumference *
              (1 - remainingSeconds / totalSeconds)

            : circumference;


        timerRing.style.strokeDashoffset = offset;

    }


    // =================================
    // 11. UPDATE BUTTON STATES
    // =================================

    function updateButtons() {

        const hasTask = selectedPlan !== null;


        startButton.disabled =

            !hasTask ||

            remainingSeconds <= 0 ||

            timerInterval !== null;


        pauseButton.disabled =
            timerInterval === null;


        resetButton.disabled =
            !sessionActive;


        completeButton.disabled =
            !hasTask;


        taskSelect.disabled =
            sessionActive;


        startButton.textContent = sessionActive

            ? "▶ Resume"

            : "▶ Start";

    }


    // =================================
    // 12. SELECT A STUDY TASK
    // =================================

    function selectTask(taskId) {

        studyPlans = readPlans();


        selectedPlan = studyPlans.find(
            function (plan) {

                return plan.id === taskId &&
                       !plan.completed;

            }
        ) || null;


        if (!selectedPlan) {

            totalSeconds = 0;

            remainingSeconds = 0;

            previouslyStudied = 0;


            document.getElementById("selectedSubject")
                .textContent = "Select a Subject 📚";

            document.getElementById("selectedTopic")
                .textContent = "Choose a study task.";

            document.getElementById("selectedDuration")
                .textContent = "Target: 0 minutes";

            document.getElementById("previousStudyTime")
                .textContent = "Previously studied: 0 minutes";


            showMessage("Select a study task to begin.");

            updateTimerDisplay();

            updateButtons();

            return;

        }


        // Get total target time

        totalSeconds =
            Number(selectedPlan.targetMinutes) * 60;


        // Get previously saved study time

        previouslyStudied =
            getPreviousStudyTime(selectedPlan.id);


        // Calculate remaining study time

        remainingSeconds = Math.max(

            0,

            totalSeconds - previouslyStudied

        );


        // Display selected task information

        document.getElementById("selectedSubject")
            .textContent = "📚 " + selectedPlan.subject;

        document.getElementById("selectedTopic")
            .textContent = selectedPlan.topic;

        document.getElementById("selectedDuration")
            .textContent =

                "Target: " +
                selectedPlan.targetMinutes +
                " minutes";

        document.getElementById("previousStudyTime")
            .textContent =

                "Previously studied: " +
                formatStudyTime(previouslyStudied);


        if (remainingSeconds === 0) {

            showMessage(

                "Study time target achieved! Finish the task if your learning is complete.",

                "success"

            );

        } else {

            showMessage(

                "Ready to study? Let's begin! 🌷"

            );

        }


        updateTimerDisplay();

        updateButtons();

    }


    taskSelect.addEventListener("change", function () {

        selectTask(taskSelect.value);

    });


    // =================================
    // 13. STOP TIMER INTERVAL
    // =================================

    function stopTimer() {

        clearInterval(timerInterval);

        timerInterval = null;

    }


    // =================================
    // 14. SYNCHRONIZE COUNTDOWN
    // =================================

    function syncRemainingTime() {

        if (timerInterval !== null) {

            remainingSeconds = Math.max(

                0,

                Math.ceil(

                    (endTime - performance.now()) / 1000

                )

            );

        }

    }


    // =================================
    // 15. SAVE STUDY SESSION
    // =================================

    function finishSession(status) {

        if (!sessionActive || !selectedPlan) {

            return true;

        }


        syncRemainingTime();

        stopTimer();


        // Calculate actual elapsed study time

        const actualSeconds = Math.max(

            0,

            sessionStartRemaining - remainingSeconds

        );


        // If timer reached zero, target is achieved

        if (remainingSeconds === 0) {

            status = "completed";

        }


        try {

            if (actualSeconds > 0) {

                const newSession = {

                    id: crypto.randomUUID(),

                    userId: currentUser.id,

                    taskId: selectedPlan.id,

                    subject: selectedPlan.subject,

                    topic: selectedPlan.topic,

                    targetMinutes:
                        selectedPlan.targetMinutes,

                    actualSeconds: actualSeconds,

                    status: status,

                    taskCompleted: false,

                    date: getDate(),

                    createdAt:
                        new Date().toISOString()

                };


                // Read latest saved sessions

                const latestSessions = readSessions();


                latestSessions.push(newSession);


                // Save session data

                localStorage.setItem(

                    sessionKey,

                    JSON.stringify(latestSessions)

                );


                studySessions = latestSessions;

            }

        } catch (error) {

            console.error(error);

            showMessage(

                "Unable to save this session. Try again before leaving.",

                "error"

            );

            updateButtons();

            return false;

        }


        sessionActive = false;


        // Refresh information after saving

        selectTask(selectedPlan.id);

        renderHistory();

        updateStatistics();


        if (status === "completed") {

            showMessage(

                "Study target achieved! Great job! 🎉",

                "success"

            );

        } else if (status === "interrupted") {

            showMessage(

                "Session interrupted. Your elapsed study time has been saved.",

                "error"

            );

        } else {

            showMessage(

                "Study session saved successfully! 🌷",

                "success"

            );

        }


        updateButtons();

        return true;

    }


    // =================================
    // 16. START OR RESUME TIMER
    // =================================

    startButton.addEventListener("click", function () {

        if (!selectedPlan ||
            timerInterval !== null ||
            remainingSeconds <= 0) {

            return;

        }


        // Start a new session

        if (!sessionActive) {

            sessionActive = true;

            sessionStartRemaining =
                remainingSeconds;

        }


        // Calculate timer ending time

        endTime =
            performance.now() + remainingSeconds * 1000;


        timerInterval = setInterval(function () {

            syncRemainingTime();

            updateTimerDisplay();


            // Timer finished

            if (remainingSeconds === 0) {

                finishSession("completed");

            }

        }, 200);


        showMessage(

            "Focus on your studies. Every minute counts! 💜"

        );


        updateButtons();

    });


    // =================================
    // 17. PAUSE TIMER
    // =================================

    pauseButton.addEventListener("click", function () {

        if (timerInterval === null) {

            return;

        }


        syncRemainingTime();


        if (remainingSeconds === 0) {

            finishSession("completed");

            return;

        }


        stopTimer();

        updateTimerDisplay();

        updateButtons();


        showMessage(

            "Timer paused. Resume whenever you are ready."

        );

    });


    // =================================
    // 18. RESET TIMER
    // =================================

    resetButton.addEventListener("click", function () {

        if (!sessionActive) {

            return;

        }


        const confirmed = confirm(

            "End this session? Your completed study time will be saved."

        );


        if (!confirmed) {

            return;

        }


        finishSession("interrupted");

    });


    // =================================
    // 19. COMPLETE STUDY TASK
    // =================================

    completeButton.addEventListener("click", function () {

        if (!selectedPlan) {

            return;

        }


        const confirmed = confirm(

            "Have you finished studying this topic?"

        );


        if (!confirmed) {

            return;

        }


        const completedTaskId = selectedPlan.id;


        // Save any active session first

        if (sessionActive) {

            if (!finishSession("finished")) {

                return;

            }

        }


        try {

            const latestPlans = readPlans();


            const task = latestPlans.find(
                function (plan) {

                    return plan.id === completedTaskId;

                }
            );


            if (!task) {

                showMessage("Study task not found.", "error");

                return;

            }


            task.completed = true;

            task.completedDate = getDate();


            localStorage.setItem(

                planKey,

                JSON.stringify(latestPlans)

            );


            studyPlans = latestPlans;


            // Reload available study tasks

            loadStudyTasks();

            taskSelect.value = "";

            selectTask("");


            showMessage(

                "Congratulations! Study task completed! 🎉🌷",

                "success"

            );

        } catch (error) {

            console.error(error);

            showMessage(

                "Unable to update task status.",

                "error"

            );

        }

    });


    // =================================
    // 20. DETECT TAB SWITCHING
    // =================================

    document.addEventListener(

        "visibilitychange",

        function () {

            if (document.hidden &&
                timerInterval !== null) {

                finishSession("interrupted");

            }

        }

    );


    // Save active session when leaving the page

    window.addEventListener("pagehide", function () {

        if (sessionActive) {

            finishSession("interrupted");

        }

    });


    // =================================
    // 21. UPDATE STUDY STATISTICS
    // =================================

    function updateStatistics() {

        studySessions = readSessions();


        const todaysSessions = studySessions.filter(
            function (session) {

                return session.date === getDate();

            }
        );


        const totalStudySeconds = todaysSessions.reduce(

            function (total, session) {

                return total +
                    Number(session.actualSeconds || 0);

            },

            0

        );


        const successful = todaysSessions.filter(
            function (session) {

                return session.status === "completed";

            }
        ).length;


        document.getElementById("todayTotalStudy")
            .textContent =

                formatStudyTime(totalStudySeconds);


        document.getElementById("successfulSessions")
            .textContent = successful;

    }


    // =================================
    // 22. DISPLAY STUDY HISTORY
    // =================================

    function renderHistory() {

        const historyList =
            document.getElementById("studyHistoryList");


        historyList.innerHTML = "";


        studySessions = readSessions();


        const recentSessions =
            studySessions.slice().reverse().slice(0, 10);


        if (recentSessions.length === 0) {

            const row = historyList.insertRow();

            const cell = row.insertCell();

            cell.colSpan = 5;

            cell.className = "empty-message";

            cell.textContent =
                "No study sessions recorded yet. 🌱";

            return;

        }


        recentSessions.forEach(function (session) {

            const row = historyList.insertRow();


            row.insertCell().textContent =
                session.subject;


            row.insertCell().textContent =
                session.topic;


            row.insertCell().textContent =
                formatStudyTime(session.actualSeconds);


            const statusCell = row.insertCell();


            if (session.status === "completed") {

                statusCell.textContent =
                    "✓ Target achieved";

                statusCell.className =
                    "session-completed";

            } else if (session.status === "interrupted") {

                statusCell.textContent =
                    "Interrupted";

                statusCell.className =
                    "session-interrupted";

            } else {

                statusCell.textContent =
                    "Finished early";

                statusCell.className =
                    "session-finished";

            }


            row.insertCell().textContent =
                session.date;

        });

    }


    // =================================
    // 23. GET TASK ID FROM URL
    // =================================

    const params = new URLSearchParams(

        window.location.search

    );


    const taskId = params.get("taskId");


    // =================================
    // 24. LOAD TIMER PAGE
    // =================================

    loadStudyTasks();


    if (taskId) {

        taskSelect.value = taskId;

        selectTask(taskSelect.value);

    } else {

        selectTask("");

    }


    updateStatistics();

    renderHistory();

}


// =====================================
// START STUDY TIMER
// =====================================

try {

    initializeStudyTimer();

} catch (error) {

    console.error(error);

    alert(

        "Unable to load Study Timer. Check your browser storage."

    );

}


// Refresh when returning from browser history

window.addEventListener("pageshow", function (event) {

    if (event.persisted) {

        window.location.reload();

    }

});
