
// =====================================
// 1. INITIALIZE STUDY PLANNER
// =====================================

function initializeStudyPlanner() {

    const currentUser = JSON.parse(
        localStorage.getItem("currentUser")
    );


    // Check whether user is logged in

    if (!currentUser) {

        window.location.replace("login.html");

        return;

    }


    // Only students can access this page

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


    // =================================
    // 2. SELECT HTML ELEMENTS
    // =================================

    const form =
        document.getElementById("studyPlanForm");

    const subjectInput =
        document.getElementById("subject");

    const topicInput =
        document.getElementById("topic");

    const dateInput =
        document.getElementById("studyDate");

    const durationInput =
        document.getElementById("targetMinutes");

    const descriptionInput =
        document.getElementById("studyDescription");

    const planList =
        document.getElementById("studyPlanList");

    const filterPlans =
        document.getElementById("filterPlans");

    const message =
        document.getElementById("plannerMessage");

    const saveButton =
        document.getElementById("savePlanBtn");

    const cancelEditButton =
        document.getElementById("cancelEditBtn");

    const formTitle =
        document.getElementById("plannerFormTitle");


    // Display student name

    document.getElementById("plannerStudentName")
        .textContent = currentUser.fullName;


    // =================================
    // 3. LOCAL STORAGE KEYS
    // =================================

    const planKey =
        "studyPlans_" + currentUser.id;

    const sessionKey =
        "studySessions_" + currentUser.id;


    // Load existing study plans

    let studyPlans = JSON.parse(

        localStorage.getItem(planKey)

    ) || [];


    // Track which task is being edited

    let editingId = null;


    // =================================
    // 4. GET CURRENT DATE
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


    // Set default values

    dateInput.value = getDate();

    durationInput.value = 30;

    saveButton.disabled = false;


    // =================================
    // 5. SAVE DATA FUNCTION
    // =================================

    function savePlans() {

        try {

            localStorage.setItem(

                planKey,

                JSON.stringify(studyPlans)

            );

            return true;

        } catch (error) {

            showMessage(
                "Unable to save study plans.",
                "error"
            );

            console.error(error);

            return false;

        }

    }


    // =================================
    // 6. DISPLAY MESSAGE
    // =================================

    function showMessage(text, type) {

        message.textContent = text;

        message.className =
            "dashboard-message " + type;

    }


    // =================================
    // 7. ADD OR UPDATE STUDY TASK
    // =================================

    form.addEventListener("submit", function (event) {

        event.preventDefault();


        // Collect form information

        const subject = subjectInput.value.trim();

        const topic = topicInput.value.trim();

        const date = dateInput.value;

        const targetMinutes =
            Number(durationInput.value);

        const description =
            descriptionInput.value.trim();


        // Validate information

        if (subject === "" || topic === "" || date === "") {

            showMessage(
                "Please fill in all required fields.",
                "error"
            );

            return;

        }


        // Validate study duration

        if (!Number.isInteger(targetMinutes) ||
            targetMinutes < 1 ||
            targetMinutes > 480) {

            showMessage(
                "Enter a duration between 1 and 480 minutes.",
                "error"
            );

            return;

        }


        // Keep previous data in case saving fails

        const previousPlans = JSON.parse(
            JSON.stringify(studyPlans)
        );


        // Check whether editing or adding

        if (editingId !== null) {

            const plan = studyPlans.find(function (item) {

                return item.id === editingId;

            });


            if (!plan) {

                showMessage("Task not found.", "error");

                return;

            }


            // Update existing task

            plan.subject = subject;

            plan.topic = topic;

            plan.date = date;

            plan.targetMinutes = targetMinutes;

            plan.description = description;


        } else {

            // Create new study task

            const newPlan = {

                id: crypto.randomUUID(),

                subject: subject,

                topic: topic,

                date: date,

                targetMinutes: targetMinutes,

                description: description,

                completed: false,

                completedDate: null,

                createdAt: new Date().toISOString()

            };


            // Add new task

            studyPlans.push(newPlan);

        }


        // Save study plans

        if (!savePlans()) {

            studyPlans = previousPlans;

            return;

        }


        if (editingId !== null) {

            showMessage(
                "Study task updated successfully! 🌸",
                "success"
            );

        } else {

            showMessage(
                "Study task added successfully! 🌷",
                "success"
            );

        }


        resetForm();

        renderPlans();

    });


    // =================================
    // 8. RESET FORM
    // =================================

    function resetForm() {

        form.reset();

        editingId = null;

        dateInput.value = getDate();

        durationInput.value = 30;

        formTitle.textContent =
            "Add a Study Task 🌸";

        saveButton.textContent =
            "+ Add Study Task";

        cancelEditButton.hidden = true;

    }


    cancelEditButton.addEventListener(
        "click",
        function () {

            resetForm();

            showMessage("", "");

        }
    );


    // =================================
    // 9. CALCULATE STUDY TIME
    // =================================

    function getStudiedSeconds(planId) {

        const sessions = JSON.parse(

            localStorage.getItem(sessionKey)

        ) || [];


        // Find sessions belonging to this task

        const taskSessions = sessions.filter(
            function (session) {

                return session.taskId === planId;

            }
        );


        // Calculate actual study seconds

        return taskSessions.reduce(

            function (total, session) {

                return total +
                    Number(session.actualSeconds || 0);

            },

            0

        );

    }


    // Format seconds into minutes and seconds

    function formatStudyTime(seconds) {

        const minutes = Math.floor(seconds / 60);

        const remaining = seconds % 60;

        return minutes + "m " + remaining + "s";

    }


    // =================================
    // 10. CREATE HTML ELEMENT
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
    // 11. CREATE ACTION BUTTON
    // =================================

    function createButton(text, className, action) {

        const button = createElement(

            "button",

            text,

            "action-btn " + className

        );

        button.type = "button";

        button.addEventListener("click", action);

        return button;

    }


    // =================================
    // 12. DISPLAY STUDY PLANS
    // =================================

    function renderPlans() {

        planList.innerHTML = "";


        // Filter study plans

        let filteredPlans = studyPlans.filter(
            function (plan) {

                if (filterPlans.value === "today") {

                    return plan.date === getDate();

                }

                if (filterPlans.value === "pending") {

                    return !plan.completed;

                }

                if (filterPlans.value === "completed") {

                    return plan.completed;

                }

                return true;

            }
        );


        // Sort by study date

        filteredPlans.sort(function (a, b) {

            return a.date.localeCompare(b.date);

        });


        // Empty message

        if (filteredPlans.length === 0) {

            const emptyMessage = createElement(

                "p",

                "No study tasks found. Add a little plan! 🌱",

                "overview-empty"

            );

            planList.appendChild(emptyMessage);

        }


        // Display individual study cards

        filteredPlans.forEach(function (plan) {

            const card = document.createElement("article");

            card.className = "study-plan-card";


            // Card heading

            const top = document.createElement("div");

            top.className = "study-plan-top";


            const subject = createElement(

                "h3",

                "📚 " + plan.subject

            );


            const status = createElement(

                "span",

                plan.completed ? "Completed" : "Pending",

                plan.completed
                    ? "status-completed"
                    : "status-pending"

            );


            top.append(subject, status);


            // Topic

            const topic = createElement(

                "p",

                plan.topic,

                "study-topic"

            );


            // Study details

            const details = document.createElement("div");

            details.className = "study-plan-details";


            const date = createElement(

                "p",

                "📅 Study Date: " + plan.date

            );


            const target = createElement(

                "p",

                "⏳ Target: " + plan.targetMinutes + " minutes"

            );


            const actualSeconds =
                getStudiedSeconds(plan.id);


            const actualTime = createElement(

                "p",

                "📖 Studied: " + formatStudyTime(actualSeconds)

            );


            details.append(date, target, actualTime);


            // Description

            const description = createElement(

                "p",

                plan.description || "No additional description.",

                "study-plan-description"

            );


            // Calculate time-based progress

            const percentage = Math.round(

                (actualSeconds / (plan.targetMinutes * 60)) * 100

            );


            // Progress label

            const progressLabel =
                document.createElement("div");

            progressLabel.className =
                "plan-progress-label";


            const progressText = createElement(

                "span",

                "Study Time Progress"

            );


            const progressValue = createElement(

                "span",

                percentage + "%"

            );


            progressLabel.append(

                progressText,

                progressValue

            );


            // Progress bar

            const progressBar =
                document.createElement("progress");

            progressBar.className =
                "plan-progress-bar";

            progressBar.max = 100;

            progressBar.value =
                Math.min(percentage, 100);


            // Action buttons

            const actions =
                document.createElement("div");

            actions.className =
                "study-card-actions";


            // Start Study button

            if (!plan.completed) {

                const startLink = createElement(

                    "a",

                    "▶ Start Study",

                    "btn btn-primary"

                );


                startLink.href =

                    "study-timer.html?taskId=" +

                    encodeURIComponent(plan.id);


                actions.appendChild(startLink);

            }


            // Edit button

            const editButton = createButton(

                "Edit",

                "study-edit-btn",

                function () {

                    editPlan(plan.id);

                }

            );


            // Complete or undo button

            const completeButton = createButton(

                plan.completed ? "Undo" : "Complete",

                "study-complete-btn",

                function () {

                    toggleCompleted(plan.id);

                }

            );


            // Delete button

            const deleteButton = createButton(

                "Delete",

                "study-delete-btn",

                function () {

                    deletePlan(plan.id);

                }

            );


            actions.append(

                editButton,

                completeButton,

                deleteButton

            );


            // Add all elements to the card

            card.append(

                top,

                topic,

                details,

                description,

                progressLabel,

                progressBar,

                actions

            );


            planList.appendChild(card);

        });


        updateStatistics();

    }


    // =================================
    // 13. EDIT STUDY TASK
    // =================================

    function editPlan(id) {

        const plan = studyPlans.find(function (item) {

            return item.id === id;

        });


        if (!plan) {

            return;

        }


        editingId = id;


        // Fill form with existing information

        subjectInput.value = plan.subject;

        topicInput.value = plan.topic;

        dateInput.value = plan.date;

        durationInput.value = plan.targetMinutes;

        descriptionInput.value = plan.description;


        formTitle.textContent =
            "Edit Study Task ✏️";

        saveButton.textContent =
            "Save Changes";

        cancelEditButton.hidden = false;


        form.scrollIntoView({

            behavior: "smooth",

            block: "center"

        });


        subjectInput.focus({

            preventScroll: true

        });

    }


    // =================================
    // 14. COMPLETE OR UNDO TASK
    // =================================

    function toggleCompleted(id) {

        const plan = studyPlans.find(function (item) {

            return item.id === id;

        });


        if (!plan) {

            return;

        }


        const previousStatus = plan.completed;

        const previousDate = plan.completedDate;


        plan.completed = !plan.completed;


        plan.completedDate = plan.completed
            ? getDate()
            : null;


        if (!savePlans()) {

            plan.completed = previousStatus;

            plan.completedDate = previousDate;

            return;

        }


        if (plan.completed) {

            showMessage(

                "Great job! Study task completed! 🎉",

                "success"

            );

        } else {

            showMessage(

                "Study task marked as pending.",

                "success"

            );

        }


        renderPlans();

    }


    // =================================
    // 15. DELETE STUDY TASK
    // =================================

    function deletePlan(id) {

        const confirmed = confirm(

            "Are you sure you want to delete this study task?"

        );


        if (!confirmed) {

            return;

        }


        const previousPlans = studyPlans;


        studyPlans = studyPlans.filter(
            function (plan) {

                return plan.id !== id;

            }
        );


        if (!savePlans()) {

            studyPlans = previousPlans;

            return;

        }


        if (editingId === id) {

            resetForm();

        }


        showMessage(

            "Study task deleted successfully.",

            "success"

        );


        renderPlans();

    }


    // =================================
    // 16. UPDATE STUDY STATISTICS
    // =================================

    function updateStatistics() {

        const total = studyPlans.length;


        const completed = studyPlans.filter(
            function (plan) {

                return plan.completed === true;

            }
        ).length;


        const pending = total - completed;


        document.getElementById("totalPlans")
            .textContent = total;


        document.getElementById("completedPlans")
            .textContent = completed;


        document.getElementById("pendingPlans")
            .textContent = pending;

    }


    // =================================
    // 17. FILTER STUDY TASKS
    // =================================

    filterPlans.addEventListener(

        "change",

        renderPlans

    );


    // =================================
    // 18. LOAD ALL SAVED STUDY TASKS
    // =================================

    renderPlans();

}


// Start Study Planner

try {

    initializeStudyPlanner();

} catch (error) {

    console.error(error);

    alert("Unable to load Study Planner. Check browser storage.");

}


// Refresh data when returning from Study Timer

window.addEventListener("pageshow", function (event) {

    if (event.persisted) {

        window.location.reload();

    }

});
