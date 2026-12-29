

function initializeDashboard() {


    

    const currentUser = JSON.parse(
        localStorage.getItem("currentUser")
    );


 

    if (!currentUser) {

        window.location.replace("login.html");

        return;

    }


    // Check student category

    if (currentUser.category !== "student") {

        if (currentUser.category === "personal") {

            window.location.replace("personal.html");

        } else if (currentUser.category === "worker") {

            window.location.replace("worker.html");

        } else {

            window.location.replace("login.html");

        }

        return;

    }


    

    document.getElementById("studentName").textContent =
        currentUser.fullName;

    document.getElementById("sidebarName").textContent =
        currentUser.fullName;


    

    const currentDate = new Date();

    document.getElementById("currentDate").textContent =

        currentDate.toLocaleDateString("en-GB", {

            weekday: "long",

            day: "numeric",

            month: "long",

            year: "numeric"

        });


    
    const userId = currentUser.id;

    const taskKey = "tasks_" + userId;

    const studyPlanKey = "studyPlans_" + userId;

    const studySessionKey = "studySessions_" + userId;

    const studyTargetKey = "studyTarget_" + userId;

    const assignmentKey = "assignments_" + userId;

    const examKey = "exams_" + userId;

    const classKey = "classRoutines_" + userId;


    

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


    

    function getSavedData(key) {

        return JSON.parse(
            localStorage.getItem(key)
        ) || [];

    }


    
    function showDailyTasks() {

        const tasks = getSavedData(taskKey);


        const todaysTasks = tasks.filter(function (task) {

            return task.date === today;

        });


        const completedTasks = todaysTasks.filter(function (task) {

            return task.completed === true;

        });


        document.getElementById("dailyTaskCount").textContent =

            completedTasks.length + " / " + todaysTasks.length;

    }


   

    function formatStudyTime(totalMinutes) {

        const hours = Math.floor(totalMinutes / 60);

        const minutes = totalMinutes % 60;


        if (hours > 0) {

            return hours + "h " + minutes + "m";

        }

        return minutes + " min";

    }


    

    function showStudyProgress() {

        const studySessions = getSavedData(studySessionKey);


        // Filter today's study sessions

        const todaysSessions = studySessions.filter(function (session) {

            return session.date === today;

        });


        // Calculate actual studied seconds

        const totalSeconds = todaysSessions.reduce(

            function (total, session) {

                return total + Number(session.actualSeconds || 0);

            },

            0

        );


        const actualMinutes = Math.floor(
            totalSeconds / 60
        );


        // Default daily study target: 120 minutes

        let targetMinutes = Number(
            localStorage.getItem(studyTargetKey)
        );


        if (!Number.isFinite(targetMinutes) ||
            targetMinutes <= 0) {

            targetMinutes = 120;

        }


        // Calculate progress percentage

        const progress = Math.round(

            (totalSeconds / (targetMinutes * 60)) * 100

        );


        // Display study time

        document.getElementById("todayStudyTime").textContent =

            formatStudyTime(actualMinutes);


        // Display percentage

        document.getElementById("studyPercentage").textContent =

            progress + "%";


        // Update progress bar

        document.getElementById("studyProgressBar").value =

            Math.min(progress, 100);


        // Display progress details

        document.getElementById("studyProgressText").textContent =

            actualMinutes + " of " + targetMinutes +

            " minutes studied";

    }


    
    function showAssignments() {

        const assignments = getSavedData(assignmentKey);


        const pending = assignments.filter(function (assignment) {

            return !assignment.completed;

        });


        document.getElementById("pendingAssignments").textContent =

            pending.length;

    }


   

    function remainingDays(dateString) {

        const todayTime = Date.parse(
            today + "T00:00:00Z"
        );

        const targetTime = Date.parse(
            dateString + "T00:00:00Z"
        );

        const difference = targetTime - todayTime;

        return Math.round(
            difference / 86400000
        );

    }


    

    
function showNextExam() {

    const exams = getSavedData(examKey);


    // Get upcoming exams using date and time

    const upcomingExams = exams.filter(function (exam) {

        const examDateTime = new Date(

            exam.date + "T" +
            (exam.time || "00:00") + ":00"

        ).getTime();


        return examDateTime > Date.now();

    });


    // Sort by nearest exam

    upcomingExams.sort(function (a, b) {

        const dateA = new Date(

            a.date + "T" +
            (a.time || "00:00") + ":00"

        ).getTime();


        const dateB = new Date(

            b.date + "T" +
            (b.time || "00:00") + ":00"

        ).getTime();


        return dateA - dateB;

    });


    const examDays =
        document.getElementById("nextExamDays");

    const examName =
        document.getElementById("nextExamName");


    if (upcomingExams.length === 0) {

        examDays.textContent = "None";

        examName.textContent =
            "No upcoming exam";

        return;

    }


    const nextExam = upcomingExams[0];


    const examDateTime = new Date(

        nextExam.date + "T" +

        (nextExam.time || "00:00") + ":00"

    ).getTime();


    const difference =
        examDateTime - Date.now();


    const days = Math.floor(
        difference / 86400000
    );


    const hours = Math.floor(

        (difference % 86400000) / 3600000

    );


    if (days > 0) {

        examDays.textContent =
            days + "d " + hours + "h";

    } else if (hours > 0) {

        examDays.textContent =
            hours + " hours";

    } else {

        const minutes = Math.ceil(
            difference / 60000
        );

        examDays.textContent =
            minutes + " min";

    }


    examName.textContent =
        nextExam.subject;

}



    


    

    function showStudyPlans() {

        const studyPlans = getSavedData(studyPlanKey);

        const list = document.getElementById("todayStudyList");

        list.innerHTML = "";


        const todaysPlans = studyPlans.filter(function (plan) {

            return plan.date === today;

        });


        // If no study task exists

        if (todaysPlans.length === 0) {

            const message = document.createElement("p");

            message.className = "overview-empty";

            message.textContent =

                "No study tasks planned for today. 🌱";

            list.appendChild(message);

            return;

        }


        // Display each study task

        todaysPlans.forEach(function (plan) {

            const card = document.createElement("div");

            card.className = "overview-item";


            const details = document.createElement("div");


            const subject = document.createElement("h3");

            subject.textContent = plan.subject;


            const topic = document.createElement("p");

            topic.textContent = plan.topic;


            const duration = document.createElement("p");

            duration.textContent =

                "Target: " + plan.targetMinutes + " minutes";


            details.append(subject, topic, duration);

            card.appendChild(details);


            if (plan.completed) {

                const status = document.createElement("span");

                status.className = "status-completed";

                status.textContent = "Completed";

                card.appendChild(status);

            } else {

                const startLink = document.createElement("a");

                startLink.className = "btn btn-primary";

                startLink.textContent = "Start Study";


                // Pass selected task ID to timer page

                startLink.href =

                    "study-timer.html?taskId=" +

                    encodeURIComponent(plan.id);


                card.appendChild(startLink);

            }


            list.appendChild(card);

        });

    }


    

    function showTodayClasses() {

        const classes = getSavedData(classKey);

        const list = document.getElementById("todayClassList");


        const todayName = new Date().toLocaleDateString(

            "en-US",

            { weekday: "long" }

        );


        const todaysClasses = classes.filter(function (item) {

            return item.day === todayName;

        });


        todaysClasses.sort(function (a, b) {

            return a.startTime.localeCompare(b.startTime);

        });


        list.innerHTML = "";


        if (todaysClasses.length === 0) {

            const message = document.createElement("p");

            message.className = "overview-empty";

            message.textContent =

                "No classes scheduled for today. 🌸";

            list.appendChild(message);

            return;

        }


        todaysClasses.forEach(function (item) {

            const card = document.createElement("div");

            card.className = "overview-item";


            const details = document.createElement("div");


            const subject = document.createElement("h3");

            subject.textContent = item.subject;


            const teacher = document.createElement("p");

            teacher.textContent =

                "Teacher: " + item.teacher;


            const room = document.createElement("p");

            room.textContent =

                "Room: " + (item.room || "Not specified");


            const time = document.createElement("p");

            time.textContent =

                item.startTime + " - " + item.endTime;


            details.append(subject, teacher, room);

            card.append(details, time);

            list.appendChild(card);

        });

    }



document.getElementById("logoutBtn")
    .addEventListener("click", function () {

        const logout = confirm(
            "Are you sure you want to logout?"
        );

        if (logout) {

            localStorage.removeItem("currentUser");

            window.location.replace("logout.php");

        }

    });


    

    showDailyTasks();

    showStudyProgress();

    showAssignments();

    showNextExam();

    showStudyPlans();

    showTodayClasses();

}



try {

    initializeDashboard();

} catch (error) {

    console.error(error);

    alert("Unable to load dashboard. Check saved data.");

}


// Reload dashboard when restored from browser history

window.addEventListener("pageshow", function (event) {

    if (event.persisted) {

        window.location.reload();

    }

});
