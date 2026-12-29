
// =====================================
// 1. INITIALIZE STUDY PROGRESS
// =====================================

function initializeStudyProgress() {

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
    // 2. DISPLAY STUDENT NAME
    // =================================

    document.getElementById("progressStudentName")
        .textContent = currentUser.fullName;


    // =================================
    // 3. LOCAL STORAGE KEYS
    // =================================

    const userId = currentUser.id;

    const planKey = "studyPlans_" + userId;

    const sessionKey = "studySessions_" + userId;

    const targetKey = "studyTarget_" + userId;


    // Load saved data

    let studyPlans = JSON.parse(

        localStorage.getItem(planKey)

    ) || [];


    let studySessions = JSON.parse(

        localStorage.getItem(sessionKey)

    ) || [];


    // Load daily study target

    let dailyTarget = Number(

        localStorage.getItem(targetKey)

    );


    // Default target: 120 minutes

    if (!Number.isFinite(dailyTarget) ||
        dailyTarget <= 0) {

        dailyTarget = 120;

    }


    // =================================
    // 4. SELECT HTML ELEMENTS
    // =================================

    const targetForm =
        document.getElementById("studyTargetForm");

    const targetInput =
        document.getElementById("dailyTarget");

    const targetMessage =
        document.getElementById("targetMessage");

    const historyFilter =
        document.getElementById("historyFilter");


    targetInput.value = dailyTarget;

    document.getElementById("saveTargetBtn")
        .disabled = false;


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


    const today = getDate();

    const currentMonth = today.substring(0, 7);


    // Find first day of the last seven days

    const weekStartDate = new Date();

    weekStartDate.setDate(

        weekStartDate.getDate() - 6

    );


    const weekStart = getDate(weekStartDate);


    // =================================
    // 6. FORMAT STUDY TIME
    // =================================

    function formatStudyTime(seconds) {

        seconds = Math.floor(
            Math.max(0, seconds)
        );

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

        if (minutes > 0) {

            return minutes + "m " +
                   remaining + "s";

        }

        return remaining + "s";

    }


    // =================================
    // 7. CALCULATE TOTAL STUDY SECONDS
    // =================================

    function getTotalSeconds(sessions) {

        return sessions.reduce(

            function (total, session) {

                return total +
                    Number(session.actualSeconds || 0);

            },

            0

        );

    }


    // =================================
    // 8. FILTER STUDY SESSIONS
    // =================================

    function getTodaySessions() {

        return studySessions.filter(
            function (session) {

                return session.date === today;

            }
        );

    }


    function getWeeklySessions() {

        return studySessions.filter(
            function (session) {

                return session.date >= weekStart &&
                       session.date <= today;

            }
        );

    }


    function getMonthlySessions() {

        return studySessions.filter(
            function (session) {

                return session.date.startsWith(currentMonth) &&
                       session.date <= today;

            }
        );

    }


    // =================================
    // 9. SAVE DAILY STUDY TARGET
    // =================================

    targetForm.addEventListener("submit", function (event) {

        event.preventDefault();


        const newTarget = Number(targetInput.value);


        if (!Number.isInteger(newTarget) ||
            newTarget < 1 ||
            newTarget > 1440) {

            targetMessage.textContent =
                "Enter a target between 1 and 1440 minutes.";

            targetMessage.className =
                "dashboard-message error";

            return;

        }


        try {

            localStorage.setItem(

                targetKey,

                String(newTarget)

            );


            dailyTarget = newTarget;


            targetMessage.textContent =
                "Daily study target saved! 🌷";

            targetMessage.className =
                "dashboard-message success";


            renderDailyProgress();

        } catch (error) {

            targetMessage.textContent =
                "Unable to save daily target.";

            targetMessage.className =
                "dashboard-message error";

            console.error(error);

        }

    });


    // =================================
    // 10. OVERVIEW STATISTICS
    // =================================

    function renderOverview() {

        const todaySeconds =
            getTotalSeconds(getTodaySessions());

        const weeklySeconds =
            getTotalSeconds(getWeeklySessions());

        const monthlySeconds =
            getTotalSeconds(getMonthlySessions());


        const completed = studyPlans.filter(
            function (plan) {

                return plan.completed === true;

            }
        ).length;


        document.getElementById("progressTodayTime")
            .textContent = formatStudyTime(todaySeconds);


        document.getElementById("progressWeeklyTime")
            .textContent = formatStudyTime(weeklySeconds);


        document.getElementById("progressMonthlyTime")
            .textContent = formatStudyTime(monthlySeconds);


        document.getElementById("progressCompletedTasks")
            .textContent = completed + " / " +
                           studyPlans.length;

    }


    // =================================
    // 11. DAILY STUDY PROGRESS
    // =================================

    function renderDailyProgress() {

        const actualSeconds =
            getTotalSeconds(getTodaySessions());


        const targetSeconds =
            dailyTarget * 60;


        const percentage = Math.round(

            (actualSeconds / targetSeconds) * 100

        );


        const remainingSeconds = Math.max(

            0,

            targetSeconds - actualSeconds

        );


        // Display progress percentage

        document.getElementById("dailyStudyPercentage")
            .textContent = percentage + "%";


        // Display study target

        document.getElementById("studyTargetSummary")
            .textContent =

                formatStudyTime(actualSeconds) +

                " / " +

                dailyTarget + " min";


        document.getElementById("remainingStudyTime")
            .textContent =

                formatStudyTime(remainingSeconds) +

                " remaining";


        // Update circular progress ring

        const ring =
            document.getElementById("dailyProgressRing");


        const circumference = 2 * Math.PI * 110;


        const visualPercentage = Math.min(

            100,

            (actualSeconds / targetSeconds) * 100

        );


        ring.style.strokeDasharray = circumference;


        ring.style.strokeDashoffset =

            circumference *
            (1 - visualPercentage / 100);


        // Display motivational message

        const motivation =
            document.getElementById("studyMotivation");


        if (actualSeconds >= targetSeconds) {

            motivation.textContent =
                "Congratulations! Daily target achieved! 🎉";

        } else if (percentage >= 75) {

            motivation.textContent =
                "Almost there! Keep going. 🌸";

        } else if (percentage >= 50) {

            motivation.textContent =
                "You're halfway to your goal! 💜";

        } else if (actualSeconds > 0) {

            motivation.textContent =
                "Every focused minute counts. 🌷";

        } else {

            motivation.textContent =
                "Start a study session to begin your progress. 🌱";

        }

    }


    // =================================
    // 12. CREATE HTML ELEMENT
    // =================================

    function createElement(tag, text, className) {

        const element = document.createElement(tag);

        element.textContent = text;

        if (className) {

            element.className = className;

        }

        return element;

    }


    // =================================
    // 13. WEEKLY STUDY CHART
    // =================================

    function renderWeeklyChart() {

        const chart =
            document.getElementById("weeklyStudyChart");


        chart.innerHTML = "";


        const weeklyData = [];


        // Create data for the last seven days

        for (let i = 6; i >= 0; i--) {

            const date = new Date();

            date.setDate(date.getDate() - i);


            const dateString = getDate(date);


            const sessions = studySessions.filter(
                function (session) {

                    return session.date === dateString;

                }
            );


            const seconds = getTotalSeconds(sessions);


            weeklyData.push({

                date: dateString,

                day: date.toLocaleDateString(

                    "en-GB",

                    { weekday: "short" }

                ),

                seconds: seconds

            });

        }


        // Get maximum study time

        const maxSeconds = Math.max(

            1,

            ...weeklyData.map(item => item.seconds)

        );


        let totalSeconds = 0;


        // Create chart columns

        weeklyData.forEach(function (item) {

            totalSeconds += item.seconds;


            const column =
                document.createElement("div");

            column.className = "study-chart-column";

            column.title = item.date;


            const value = createElement(

                "span",

                formatStudyTime(item.seconds),

                "study-chart-value"

            );


            const bar = document.createElement("div");

            bar.className = "study-chart-bar";


            bar.style.height =

                ((item.seconds / maxSeconds) * 150) +

                "px";


            const label = createElement(

                "span",

                item.day,

                "study-chart-day"

            );


            column.append(value, bar, label);

            chart.appendChild(column);

        });


        // Weekly total

        document.getElementById("weeklyTotal")
            .textContent = formatStudyTime(totalSeconds);


        // Daily average

        document.getElementById("weeklyAverage")
            .textContent =

                formatStudyTime(totalSeconds / 7);


        // Find most productive day

        const bestDay = weeklyData.reduce(

            function (best, current) {

                return current.seconds > best.seconds

                    ? current

                    : best;

            }

        );


        document.getElementById("bestStudyDay")
            .textContent = bestDay.seconds > 0

                ? bestDay.day + " (" +
                  formatStudyTime(bestDay.seconds) + ")"

                : "None";

    }


    // =================================
    // 14. MONTHLY STUDY REPORT
    // =================================

    function renderMonthlyReport() {

        const sessions = getMonthlySessions();


        const totalSeconds = getTotalSeconds(sessions);


        // Count unique active study days

        const activeDays = new Set(

            sessions

                .filter(session => session.actualSeconds > 0)

                .map(session => session.date)

        ).size;


        // Days elapsed this month

        const elapsedDays = new Date().getDate();


        const dailyAverage =
            totalSeconds / elapsedDays;


        document.getElementById("currentStudyMonth")
            .textContent = new Date().toLocaleDateString(

                "en-GB",

                {

                    month: "long",

                    year: "numeric"

                }

            );


        document.getElementById("monthlyTotal")
            .textContent = formatStudyTime(totalSeconds);


        document.getElementById("monthlyActiveDays")
            .textContent = activeDays;


        document.getElementById("monthlyAverage")
            .textContent = formatStudyTime(dailyAverage);

    }


    // =================================
    // 15. SUBJECT-WISE STUDY PROGRESS
    // =================================

    function renderSubjectProgress() {

        const list =
            document.getElementById("subjectProgressList");


        list.innerHTML = "";


        // Group data by subject

        const subjects = new Map();


        // Collect study targets from existing plans

        studyPlans.forEach(function (plan) {

            const name = plan.subject.trim().toLowerCase();


            if (!subjects.has(name)) {

                subjects.set(name, {

                    subject: plan.subject,

                    targetSeconds: 0,

                    actualSeconds: 0,

                    totalTasks: 0,

                    completedTasks: 0

                });

            }


            const subject = subjects.get(name);


            subject.targetSeconds +=
                Number(plan.targetMinutes) * 60;


            subject.totalTasks++;


            if (plan.completed) {

                subject.completedTasks++;

            }


            // Get study sessions for this specific task

            const sessions = studySessions.filter(
                function (session) {

                    return session.taskId === plan.id;

                }
            );


            subject.actualSeconds +=
                getTotalSeconds(sessions);

        });


        // Empty state

        if (subjects.size === 0) {

            const empty = createElement(

                "p",

                "No subjects added yet. Create a study plan! 📚",

                "overview-empty"

            );

            list.appendChild(empty);

            return;

        }


        // Display each subject

        subjects.forEach(function (subject) {

            const card = document.createElement("article");

            card.className = "subject-progress-card";


            const title = createElement(

                "h3",

                "📚 " + subject.subject

            );


            // Calculate subject time progress

            const percentage = subject.targetSeconds > 0

                ? Math.round(

                    (subject.actualSeconds /
                    subject.targetSeconds) * 100

                  )

                : 0;


            const details =
                document.createElement("div");

            details.className =
                "subject-progress-details";


            const target = createElement(

                "p",

                "Target: " +
                formatStudyTime(subject.targetSeconds)

            );


            const actual = createElement(

                "p",

                "Studied: " +
                formatStudyTime(subject.actualSeconds)

            );


            details.append(target, actual);


            // Progress bar

            const progressBar =
                document.createElement("progress");


            progressBar.max = 100;

            progressBar.value =
                Math.min(percentage, 100);


            const percentageText = createElement(

                "p",

                "Time Progress: " + percentage + "%",

                "subject-percentage"

            );


            const taskStatus = createElement(

                "p",

                "Completed Tasks: " +

                subject.completedTasks +

                " / " +

                subject.totalTasks

            );


            card.append(

                title,

                details,

                progressBar,

                percentageText,

                taskStatus

            );


            list.appendChild(card);

        });

    }


    // =================================
    // 16. TASK COMPLETION REPORT
    // =================================

    function renderTaskCompletion() {

        const total = studyPlans.length;


        const completed = studyPlans.filter(
            function (plan) {

                return plan.completed === true;

            }
        ).length;


        const pending = total - completed;


        const percentage = total > 0

            ? Math.round((completed / total) * 100)

            : 0;


        document.getElementById("reportTotalTasks")
            .textContent = total;


        document.getElementById("reportCompletedTasks")
            .textContent = completed;


        document.getElementById("reportPendingTasks")
            .textContent = pending;


        document.getElementById("taskCompletionPercentage")
            .textContent = percentage + "%";


        document.getElementById("taskCompletionBar")
            .value = percentage;

    }


    // =================================
    // 17. SESSION STATISTICS
    // =================================

    function renderSessionStatistics() {

        const successful = studySessions.filter(
            function (session) {

                return session.status === "completed";

            }
        ).length;


        const interrupted = studySessions.filter(
            function (session) {

                return session.status === "interrupted";

            }
        ).length;


        const finished = studySessions.filter(
            function (session) {

                return session.status === "finished";

            }
        ).length;


        document.getElementById("reportSuccessful")
            .textContent = successful;


        document.getElementById("reportInterrupted")
            .textContent = interrupted;


        document.getElementById("reportFinished")
            .textContent = finished;

    }


    // =================================
    // 18. STUDY HISTORY
    // =================================

    function renderStudyHistory() {

        const list =
            document.getElementById("progressHistoryList");


        list.innerHTML = "";


        let filteredSessions;


        // Filter study history

        if (historyFilter.value === "today") {

            filteredSessions = getTodaySessions();

        } else if (historyFilter.value === "week") {

            filteredSessions = getWeeklySessions();

        } else if (historyFilter.value === "month") {

            filteredSessions = getMonthlySessions();

        } else {

            filteredSessions = studySessions.slice();

        }


        // Sort newest sessions first

        filteredSessions.sort(function (a, b) {

            return (b.createdAt || b.date)
                .localeCompare(a.createdAt || a.date);

        });


        // Display history summary

        document.getElementById("filteredHistorySummary")
            .textContent =

                "Sessions: " +

                filteredSessions.length +

                " | Total Study Time: " +

                formatStudyTime(

                    getTotalSeconds(filteredSessions)

                );


        // Empty state

        if (filteredSessions.length === 0) {

            const row = list.insertRow();

            const cell = row.insertCell();

            cell.colSpan = 6;

            cell.className = "empty-message";

            cell.textContent =
                "No study sessions recorded. 🌱";

            return;

        }


        // Display session information

        filteredSessions.forEach(function (session) {

            const row = list.insertRow();


            row.insertCell().textContent =
                session.date;


            row.insertCell().textContent =
                session.subject;


            row.insertCell().textContent =
                session.topic;


            row.insertCell().textContent =
                session.targetMinutes + " min";


            row.insertCell().textContent =
                formatStudyTime(session.actualSeconds);


            const status = row.insertCell();


            if (session.status === "completed") {

                status.textContent =
                    "✓ Target Achieved";

                status.className =
                    "session-completed";

            } else if (session.status === "interrupted") {

                status.textContent =
                    "Interrupted";

                status.className =
                    "session-interrupted";

            } else {

                status.textContent =
                    "Finished Early";

                status.className =
                    "session-finished";

            }

        });

    }


    // =================================
    // 19. HISTORY FILTER EVENT
    // =================================

    historyFilter.addEventListener(

        "change",

        renderStudyHistory

    );


    // =================================
    // 20. LOAD ALL REPORTS
    // =================================

    renderOverview();

    renderDailyProgress();

    renderWeeklyChart();

    renderMonthlyReport();

    renderSubjectProgress();

    renderTaskCompletion();

    renderSessionStatistics();

    renderStudyHistory();

}


// =====================================
// START STUDY PROGRESS PAGE
// =====================================

try {

    initializeStudyProgress();

} catch (error) {

    console.error(error);

    alert(

        "Unable to load Study Progress. Check browser storage."

    );

}


// Refresh when returning from another page

window.addEventListener("pageshow", function (event) {

    if (event.persisted) {

        window.location.reload();

    }

});
