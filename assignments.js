

function initializeAssignments() {

    const currentUser = JSON.parse(
        localStorage.getItem("currentUser")
    );


    

    if (!currentUser) {

        window.location.replace("login.html");

        return;

    }


    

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


    

    document.getElementById("assignmentStudentName")
        .textContent = currentUser.fullName;


    

    const assignmentKey =
        "assignments_" + currentUser.id;


    let assignments = JSON.parse(

        localStorage.getItem(assignmentKey)

    ) || [];


    
    const form =
        document.getElementById("assignmentForm");

    const nameInput =
        document.getElementById("assignmentName");

    const subjectInput =
        document.getElementById("assignmentSubject");

    const codeInput =
        document.getElementById("assignmentCourseCode");

    const deadlineInput =
        document.getElementById("assignmentDeadline");

    const priorityInput =
        document.getElementById("assignmentPriority");

    const statusInput =
        document.getElementById("assignmentStatus");

    const descriptionInput =
        document.getElementById("assignmentDescription");

    const searchInput =
        document.getElementById("assignmentSearch");

    const filterInput =
        document.getElementById("assignmentFilter");

    const sortInput =
        document.getElementById("assignmentSort");

    const message =
        document.getElementById("assignmentMessage");

    const saveButton =
        document.getElementById("saveAssignmentBtn");

    const cancelButton =
        document.getElementById("cancelAssignmentEdit");

    const formTitle =
        document.getElementById("assignmentFormTitle");

    const assignmentList =
        document.getElementById("assignmentList");




    let editingId = null;


    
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


    // Set default deadline

    deadlineInput.value = getDate();

    saveButton.disabled = false;


    

    function remainingDays(deadline) {

        const todayTime = Date.parse(

            getDate() + "T00:00:00Z"

        );


        const deadlineTime = Date.parse(

            deadline + "T00:00:00Z"

        );


        const difference = deadlineTime - todayTime;


        return Math.round(

            difference / 86400000

        );

    }


    // =================================
    // 6. DISPLAY MESSAGE
    // =================================

    function showMessage(text, type = "") {

        message.textContent = text;

        message.className =
            "dashboard-message " + type;

    }


    // =================================
    // 7. SAVE ASSIGNMENTS
    // =================================

    function saveAssignments(newAssignments) {

        try {

            localStorage.setItem(

                assignmentKey,

                JSON.stringify(newAssignments)

            );


            assignments = newAssignments;

            return true;

        } catch (error) {

            console.error(error);

            showMessage(

                "Unable to save assignment data.",

                "error"

            );

            return false;

        }

    }


    // =================================
    // 8. GET ASSIGNMENT STATUS
    // =================================

    function getAssignmentStatus(assignment) {

        // Completed assignments are never overdue

        if (assignment.completed) {

            return "completed";

        }


        // Check whether deadline has passed

        if (remainingDays(assignment.deadline) < 0) {

            return "overdue";

        }


        // Check whether assignment is in progress

        if (assignment.status === "in-progress") {

            return "in-progress";

        }


        return "pending";

    }


    // =================================
    // 9. ADD OR UPDATE ASSIGNMENT
    // =================================

    form.addEventListener("submit", function (event) {

        event.preventDefault();


        const name = nameInput.value.trim();

        const subject = subjectInput.value.trim();

        const courseCode = codeInput.value.trim();

        const deadline = deadlineInput.value;

        const priority = priorityInput.value;

        const status = statusInput.value;

        const description =
            descriptionInput.value.trim();


        // Validate required fields

        if (!name || !subject || !deadline) {

            showMessage(

                "Please fill in all required fields.",

                "error"

            );

            return;

        }


        // Validate deadline

        if (!Number.isFinite(
            Date.parse(deadline + "T00:00:00Z")
        )) {

            showMessage(

                "Please enter a valid deadline.",

                "error"

            );

            return;

        }


        // Find old assignment if editing

        const oldAssignment = assignments.find(

            item => item.id === editingId

        );


        // Preserve existing completion date

        let completedDate = null;


        if (status === "completed") {

            completedDate =
                oldAssignment?.completedDate || getDate();

        }


        // Create assignment data

        const assignmentData = {

            name: name,

            subject: subject,

            courseCode: courseCode,

            deadline: deadline,

            priority: priority,

            status: status,

            description: description,

            completed: status === "completed",

            completedDate: completedDate

        };


        let updatedAssignments;


        // Update existing assignment

        if (editingId !== null) {

            if (!oldAssignment) {

                showMessage(

                    "Assignment not found.",

                    "error"

                );

                return;

            }


            updatedAssignments = assignments.map(

                function (item) {

                    if (item.id === editingId) {

                        return {

                            ...item,

                            ...assignmentData

                        };

                    }

                    return item;

                }

            );

        } else {

            // Create new assignment

            const newAssignment = {

                id: crypto.randomUUID(),

                ...assignmentData,

                createdAt: new Date().toISOString()

            };


            updatedAssignments = [

                ...assignments,

                newAssignment

            ];

        }


        // Save data

        if (!saveAssignments(updatedAssignments)) {

            return;

        }


        showMessage(

            editingId !== null

                ? "Assignment updated successfully! 🌸"

                : "Assignment added successfully! 🌷",

            "success"

        );


        resetForm();

        renderAll();

    });


    // =================================
    // 10. RESET ASSIGNMENT FORM
    // =================================

    function resetForm() {

        form.reset();

        editingId = null;

        deadlineInput.value = getDate();

        priorityInput.value = "medium";

        statusInput.value = "pending";


        formTitle.textContent =

            "Add a New Assignment 🌸";


        saveButton.textContent =

            "+ Add Assignment";


        cancelButton.hidden = true;

    }


    cancelButton.addEventListener(

        "click",

        function () {

            resetForm();

            showMessage("");

        }

    );


    // =================================
    // 11. CREATE HTML ELEMENT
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
    // 12. CREATE ACTION BUTTON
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
    // 13. FORMAT DEADLINE DATE
    // =================================

    function formatDeadline(dateString) {

        const date = new Date(

            dateString + "T12:00:00"

        );


        return date.toLocaleDateString(

            "en-GB",

            {

                day: "numeric",

                month: "long",

                year: "numeric"

            }

        );

    }


    // =================================
    // 14. DEADLINE COUNTDOWN MESSAGE
    // =================================

    function getCountdown(assignment) {

        if (assignment.completed) {

            return {

                text: "✓ Completed",

                className: "deadline-completed"

            };

        }


        const days = remainingDays(

            assignment.deadline

        );


        if (days < 0) {

            return {

                text:

                    "Overdue by " +

                    Math.abs(days) +

                    (days === -1 ? " day" : " days"),

                className: "deadline-overdue"

            };

        }


        if (days === 0) {

            return {

                text: "⚠️ Due Today!",

                className: "deadline-urgent"

            };

        }


        if (days === 1) {

            return {

                text: "Due Tomorrow!",

                className: "deadline-urgent"

            };

        }


        if (days <= 3) {

            return {

                text: days + " days remaining",

                className: "deadline-urgent"

            };

        }


        return {

            text: days + " days remaining",

            className: ""

        };

    }


    // =================================
    // 15. CREATE ASSIGNMENT CARD
    // =================================

    function createAssignmentCard(assignment) {

        const status = getAssignmentStatus(

            assignment

        );


        const priority = assignment.priority || "medium";


        const card = document.createElement("article");


        card.className =

            "assignment-card assignment-" + status;


        // Card top

        const top = document.createElement("div");

        top.className = "assignment-card-top";


        const subject = createElement(

            "span",

            "📚 " + assignment.subject,

            "assignment-card-subject"

        );


        const priorityText =

            priority.charAt(0).toUpperCase() +

            priority.slice(1) +

            " Priority";


        const priorityLabel = createElement(

            "span",

            priorityText,

            "assignment-priority priority-" + priority

        );


        top.append(subject, priorityLabel);


        // Assignment name

        const title = createElement(

            "h3",

            assignment.name

        );


        // Course code

        const courseCode = createElement(

            "p",

            assignment.courseCode || "No course code",

            "assignment-course-code"

        );


        // Assignment details

        const details = document.createElement("div");

        details.className = "assignment-details";


        const deadline = createElement(

            "p",

            "📅 Deadline: " +

            formatDeadline(assignment.deadline)

        );


        // Countdown

        const countdown = getCountdown(assignment);


        const countdownText = createElement(

            "p",

            countdown.text,

            "assignment-countdown " +

            countdown.className

        );


        details.append(deadline, countdownText);


        // Display completion date

        if (assignment.completed &&
            assignment.completedDate) {

            const completedDate = createElement(

                "p",

                "Completed on: " +

                formatDeadline(assignment.completedDate)

            );


            details.appendChild(completedDate);

        }


        // Assignment description

        const description = createElement(

            "p",

            assignment.description ||

            "No additional description.",

            "assignment-description"

        );


        // Status label

        const statusNames = {

            pending: "Pending",

            "in-progress": "In Progress",

            completed: "Completed",

            overdue: "Overdue"

        };


        const statusLabel = createElement(

            "span",

            statusNames[status],

            "assignment-status-label " +

            "assignment-status-" + status

        );


        // Action buttons

        const actions = document.createElement("div");

        actions.className = "assignment-actions";


        // Start assignment

        if (!assignment.completed &&
            assignment.status !== "in-progress") {

            const startButton = createButton(

                "▶ Start",

                "assignment-start-btn",

                function () {

                    changeStatus(

                        assignment.id,

                        "in-progress"

                    );

                }

            );


            actions.appendChild(startButton);

        }


        // Complete or undo

        const completeButton = createButton(

            assignment.completed

                ? "Undo"

                : "✓ Complete",

            "assignment-complete-btn",

            function () {

                changeStatus(

                    assignment.id,

                    assignment.completed

                        ? "pending"

                        : "completed"

                );

            }

        );


        // Edit button

        const editButton = createButton(

            "✏️ Edit",

            "assignment-edit-btn",

            function () {

                editAssignment(assignment.id);

            }

        );


        // Delete button

        const deleteButton = createButton(

            "Delete",

            "assignment-delete-btn",

            function () {

                deleteAssignment(assignment.id);

            }

        );


        actions.append(

            completeButton,

            editButton,

            deleteButton

        );


        // Add all elements to the card

        card.append(

            top,

            title,

            courseCode,

            details,

            description,

            statusLabel,

            actions

        );


        return card;

    }


    // =================================
    // 16. DISPLAY ALL ASSIGNMENTS
    // =================================

    function renderAssignments() {

        assignmentList.innerHTML = "";


        const search = searchInput.value

            .trim()

            .toLowerCase();


        const selectedFilter = filterInput.value;


        let filteredAssignments = assignments.filter(

            function (assignment) {

                const searchableText = (

                    assignment.name + " " +

                    assignment.subject + " " +

                    (assignment.courseCode || "")

                ).toLowerCase();


                const matchesSearch =

                    searchableText.includes(search);


                const matchesFilter =

                    selectedFilter === "all" ||

                    getAssignmentStatus(assignment)

                        === selectedFilter;


                return matchesSearch && matchesFilter;

            }

        );


        // Priority ranking

        const priorityRank = {

            high: 3,

            medium: 2,

            low: 1

        };


        // Sorting

        filteredAssignments.sort(function (a, b) {

            // Keep unfinished assignments first

            if (a.completed !== b.completed) {

                return Number(!!a.completed) -

                       Number(!!b.completed);

            }


            if (sortInput.value === "priority") {

                return (

                    priorityRank[b.priority || "medium"] -

                    priorityRank[a.priority || "medium"]

                ) ||

                a.deadline.localeCompare(b.deadline);

            }


            if (sortInput.value === "newest") {

                return (b.createdAt || "")

                    .localeCompare(a.createdAt || "");

            }


            return a.deadline.localeCompare(

                b.deadline

            );

        });


        // Empty message

        if (filteredAssignments.length === 0) {

            const empty = createElement(

                "p",

                "No assignments found. 🌱",

                "overview-empty"

            );


            assignmentList.appendChild(empty);

            return;

        }


        filteredAssignments.forEach(

            function (assignment) {

                assignmentList.appendChild(

                    createAssignmentCard(assignment)

                );

            }

        );

    }


    // =================================
    // 17. CHANGE ASSIGNMENT STATUS
    // =================================

    function changeStatus(id, newStatus) {

        const updatedAssignments = assignments.map(

            function (assignment) {

                if (assignment.id === id) {

                    return {

                        ...assignment,

                        status: newStatus,

                        completed:

                            newStatus === "completed",

                        completedDate:

                            newStatus === "completed"

                                ? getDate()

                                : null

                    };

                }


                return assignment;

            }

        );


        if (!saveAssignments(updatedAssignments)) {

            return;

        }


        if (newStatus === "completed") {

            showMessage(

                "Great job! Assignment completed! 🎉",

                "success"

            );

        } else if (newStatus === "in-progress") {

            showMessage(

                "Assignment marked as in progress.",

                "success"

            );

        } else {

            showMessage(

                "Assignment marked as pending.",

                "success"

            );

        }


        // Keep editing form status synchronized

        if (editingId === id) {

            statusInput.value = newStatus;

        }


        renderAll();

    }


    // =================================
    // 18. EDIT ASSIGNMENT
    // =================================

    function editAssignment(id) {

        const assignment = assignments.find(

            item => item.id === id

        );


        if (!assignment) {

            return;

        }


        editingId = id;


        nameInput.value = assignment.name;

        subjectInput.value = assignment.subject;

        codeInput.value = assignment.courseCode || "";

        deadlineInput.value = assignment.deadline;

        priorityInput.value =

            assignment.priority || "medium";

        descriptionInput.value =

            assignment.description || "";


        statusInput.value = assignment.completed

            ? "completed"

            : assignment.status === "in-progress"

                ? "in-progress"

                : "pending";


        formTitle.textContent =

            "Edit Assignment ✏️";


        saveButton.textContent =

            "Save Changes";


        cancelButton.hidden = false;


        showMessage("");


        form.scrollIntoView({

            behavior: "smooth",

            block: "center"

        });


        nameInput.focus({

            preventScroll: true

        });

    }


    // =================================
    // 19. DELETE ASSIGNMENT
    // =================================

    function deleteAssignment(id) {

        const confirmed = confirm(

            "Are you sure you want to delete this assignment?"

        );


        if (!confirmed) {

            return;

        }


        const updatedAssignments = assignments.filter(

            item => item.id !== id

        );


        if (!saveAssignments(updatedAssignments)) {

            return;

        }


        if (editingId === id) {

            resetForm();

        }


        showMessage(

            "Assignment deleted successfully.",

            "success"

        );


        renderAll();

    }


    // =================================
    // 20. UPDATE STATISTICS
    // =================================

    function updateStatistics() {

        const total = assignments.length;


        const completed = assignments.filter(

            item => item.completed === true

        ).length;


        const overdue = assignments.filter(

            item => getAssignmentStatus(item) === "overdue"

        ).length;


        const active = total - completed - overdue;


        document.getElementById("totalAssignments")
            .textContent = total;


        document.getElementById("completedAssignments")
            .textContent = completed;


        document.getElementById("activeAssignments")
            .textContent = active;


        document.getElementById("overdueAssignments")
            .textContent = overdue;


        // Calculate completion percentage

        const percentage = total > 0

            ? Math.round(

                (completed / total) * 100

            )

            : 0;


        document.getElementById("assignmentPercentage")
            .textContent = percentage + "%";


        document.getElementById("assignmentProgressBar")
            .value = percentage;


        document.getElementById("assignmentProgressText")
            .textContent =

                completed + " of " +

                total + " assignments completed";

    }


    // =================================
    // 21. UPCOMING DEADLINE
    // =================================

    function showUpcomingDeadline() {

        const upcoming = assignments.filter(

            function (assignment) {

                return !assignment.completed &&

                    remainingDays(assignment.deadline) >= 0;

            }

        );


        upcoming.sort(function (a, b) {

            return a.deadline.localeCompare(

                b.deadline

            );

        });


        const title = document.getElementById(

            "upcomingAssignment"

        );


        const details = document.getElementById(

            "upcomingDeadline"

        );


        if (upcoming.length === 0) {

            title.textContent =

                "No upcoming deadlines";


            const overdueCount = assignments.filter(

                item => getAssignmentStatus(item) === "overdue"

            ).length;


            if (overdueCount > 0) {

                details.textContent =

                    "⚠️ You have " +

                    overdueCount +

                    " overdue assignment(s).";

            } else {

                details.textContent =

                    "You're all caught up! 🌸";

            }


            return;

        }


        const nextAssignment = upcoming[0];


        title.textContent = nextAssignment.name;


        details.textContent =

            nextAssignment.subject +

            " | " +

            formatDeadline(nextAssignment.deadline) +

            " | " +

            getCountdown(nextAssignment).text;

    }


    // =================================
    // 22. SEARCH, FILTER AND SORT EVENTS
    // =================================

    searchInput.addEventListener(

        "input",

        renderAssignments

    );


    filterInput.addEventListener(

        "change",

        renderAssignments

    );


    sortInput.addEventListener(

        "change",

        renderAssignments

    );


    // =================================
    // 23. RENDER EVERYTHING
    // =================================

    function renderAll() {

        updateStatistics();

        showUpcomingDeadline();

        renderAssignments();

    }


    // Load saved assignments

    renderAll();


    // Update deadline information every minute

    setInterval(renderAll, 60000);

}


// =====================================
// START ASSIGNMENT TRACKER
// =====================================

try {

    initializeAssignments();

} catch (error) {

    console.error(error);

    alert(

        "Unable to load Assignment Tracker. Check browser storage."

    );

}


// Reload when restored from browser history

window.addEventListener("pageshow", function (event) {

    if (event.persisted) {

        window.location.reload();

    }

});
