
// =====================================
// 1. INITIALIZE CLASS ROUTINE
// =====================================

function initializeClassRoutine() {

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


    // Display student name

    document.getElementById("routineStudentName")
        .textContent = currentUser.fullName;


    // =================================
    // 2. LOCAL STORAGE
    // =================================

    const classKey =
        "classRoutines_" + currentUser.id;


    let classes = JSON.parse(

        localStorage.getItem(classKey)

    ) || [];


    // =================================
    // 3. SELECT HTML ELEMENTS
    // =================================

    const form =
        document.getElementById("classForm");

    const subjectInput =
        document.getElementById("classSubject");

    const codeInput =
        document.getElementById("courseCode");

    const teacherInput =
        document.getElementById("teacherName");

    const dayInput =
        document.getElementById("classDay");

    const startInput =
        document.getElementById("classStartTime");

    const endInput =
        document.getElementById("classEndTime");

    const roomInput =
        document.getElementById("roomNumber");

    const typeInput =
        document.getElementById("classType");

    const notesInput =
        document.getElementById("classNotes");

    const message =
        document.getElementById("classMessage");

    const saveButton =
        document.getElementById("saveClassBtn");

    const cancelButton =
        document.getElementById("cancelClassEdit");

    const formTitle =
        document.getElementById("classFormTitle");


    // =================================
    // 4. DAYS AND VARIABLES
    // =================================

    const weekDays = [

        "Saturday",

        "Sunday",

        "Monday",

        "Tuesday",

        "Wednesday",

        "Thursday",

        "Friday"

    ];


    let editingId = null;

    let selectedDay = "all";


    // Get today's weekday

    function getTodayName() {

        return new Date().toLocaleDateString(

            "en-US",

            { weekday: "long" }

        );

    }


    // Set default values

    dayInput.value = getTodayName();

    startInput.value = "09:00";

    endInput.value = "10:00";

    saveButton.disabled = false;


    // =================================
    // 5. SHOW MESSAGE
    // =================================

    function showMessage(text, type = "") {

        message.textContent = text;

        message.className =
            "dashboard-message " + type;

    }


    // =================================
    // 6. SAVE CLASS DATA
    // =================================

    function saveClasses(newClasses) {

        try {

            localStorage.setItem(

                classKey,

                JSON.stringify(newClasses)

            );


            classes = newClasses;

            return true;

        } catch (error) {

            console.error(error);

            showMessage(

                "Unable to save class routine.",

                "error"

            );

            return false;

        }

    }


    // =================================
    // 7. CONVERT TIME TO MINUTES
    // =================================

    function timeToMinutes(time) {

        const parts = time.split(":");

        const hours = Number(parts[0]);

        const minutes = Number(parts[1]);


        return hours * 60 + minutes;

    }


    // =================================
    // 8. FORMAT TIME
    // =================================

    function formatTime(time) {

        const parts = time.split(":");

        let hours = Number(parts[0]);

        const minutes = parts[1];


        const period = hours >= 12
            ? "PM"
            : "AM";


        hours = hours % 12 || 12;


        return hours + ":" +
               minutes + " " +
               period;

    }


    // Format duration

    function formatDuration(minutes) {

        const hours = Math.floor(minutes / 60);

        const remaining = minutes % 60;


        if (hours > 0) {

            return hours + "h " +
                   remaining + "m";

        }

        return remaining + " min";

    }


    // =================================
    // 9. CHECK CLASS TIME CONFLICT
    // =================================

    function findTimeConflict(day, start, end) {

        const newStart = timeToMinutes(start);

        const newEnd = timeToMinutes(end);


        return classes.find(function (item) {

            // Ignore the class being edited

            if (item.id === editingId) {

                return false;

            }


            // Only check the same day

            if (item.day !== day) {

                return false;

            }


            const existingStart =
                timeToMinutes(item.startTime);

            const existingEnd =
                timeToMinutes(item.endTime);


            // Check overlapping time

            return newStart < existingEnd &&
                   newEnd > existingStart;

        });

    }


    // =================================
    // 10. ADD OR UPDATE CLASS
    // =================================

    form.addEventListener("submit", function (event) {

        event.preventDefault();


        // Collect class information

        const subject = subjectInput.value.trim();

        const courseCode = codeInput.value.trim();

        const teacher = teacherInput.value.trim();

        const day = dayInput.value;

        const startTime = startInput.value;

        const endTime = endInput.value;

        const room = roomInput.value.trim();

        const classType = typeInput.value;

        const notes = notesInput.value.trim();


        // Validate required information

        if (!subject || !teacher || !day ||
            !startTime || !endTime) {

            showMessage(

                "Please fill in all required fields.",

                "error"

            );

            return;

        }


        // Validate class time

        if (timeToMinutes(endTime) <=
            timeToMinutes(startTime)) {

            showMessage(

                "Ending time must be after starting time.",

                "error"

            );

            return;

        }


        // Check existing class conflicts

        const conflict = findTimeConflict(

            day,

            startTime,

            endTime

        );


        if (conflict) {

            showMessage(

                "Time conflict! You already have " +

                conflict.subject +

                " from " +

                formatTime(conflict.startTime) +

                " to " +

                formatTime(conflict.endTime) +

                " on " + day + ".",

                "error"

            );

            return;

        }


        // Create class object

        const classData = {

            subject: subject,

            courseCode: courseCode,

            teacher: teacher,

            day: day,

            startTime: startTime,

            endTime: endTime,

            room: room,

            classType: classType,

            notes: notes

        };


        let updatedClasses;


        // Update existing class

        if (editingId !== null) {

            updatedClasses = classes.map(
                function (item) {

                    if (item.id === editingId) {

                        return {

                            ...item,

                            ...classData

                        };

                    }

                    return item;

                }
            );


        } else {

            // Add new class

            const newClass = {

                id: crypto.randomUUID(),

                ...classData,

                createdAt:
                    new Date().toISOString()

            };


            updatedClasses = [

                ...classes,

                newClass

            ];

        }


        // Save data

        if (!saveClasses(updatedClasses)) {

            return;

        }


        showMessage(

            editingId !== null

                ? "Class updated successfully! 🌸"

                : "Class added successfully! 🌷",

            "success"

        );


        resetForm();

        renderAll();

    });


    // =================================
    // 11. RESET FORM
    // =================================

    function resetForm() {

        form.reset();

        editingId = null;

        dayInput.value = getTodayName();

        startInput.value = "09:00";

        endInput.value = "10:00";


        formTitle.textContent =
            "Add a New Class 🌸";

        saveButton.textContent =
            "+ Add Class";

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


    // Create action button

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
    // 13. GET CURRENT CLASS STATUS
    // =================================

    function getClassStatus(item) {

        const now = new Date();


        const currentMinutes =

            now.getHours() * 60 +

            now.getMinutes();


        const start =
            timeToMinutes(item.startTime);

        const end =
            timeToMinutes(item.endTime);


        if (currentMinutes < start) {

            return {

                text: "Upcoming",

                className: "class-upcoming"

            };

        }


        if (currentMinutes >= start &&
            currentMinutes < end) {

            return {

                text: "● Ongoing",

                className: "class-ongoing"

            };

        }


        return {

            text: "Ended",

            className: "class-ended"

        };

    }


    // =================================
    // 14. CREATE CLASS CARD
    // =================================

    function createClassCard(item, showActions) {

        const card = document.createElement("article");

        card.className = "routine-class-card";


        // Card top section

        const top = document.createElement("div");

        top.className = "class-card-top";


        const time = createElement(

            "span",

            "⏰ " + formatTime(item.startTime) +

            " – " + formatTime(item.endTime),

            "class-time-label"

        );


        const type = createElement(

            "span",

            item.classType || "Lecture",

            "class-type-label"

        );


        top.append(time, type);


        // Subject

        const subject = createElement(

            "h3",

            item.subject

        );


        // Course code

        const code = createElement(

            "p",

            item.courseCode || "No course code",

            "class-course-code"

        );


        // Class details

        const details =
            document.createElement("div");

        details.className = "class-information";


        const teacher = createElement(

            "p",

            "👩‍🏫 Teacher: " + item.teacher

        );


        const room = createElement(

            "p",

            "🏫 Room: " +
            (item.room || "Not specified")

        );


        const duration =

            timeToMinutes(item.endTime) -

            timeToMinutes(item.startTime);


        const classDuration = createElement(

            "p",

            "⏳ Duration: " +
            formatDuration(duration)

        );


        details.append(

            teacher,

            room,

            classDuration

        );


        card.append(top, subject, code, details);


        // Additional notes

        if (item.notes) {

            const notes = createElement(

                "p",

                "📝 " + item.notes,

                "class-notes"

            );


            card.appendChild(notes);

        }


        // Show status for today's classes

        if (item.day === getTodayName()) {

            const currentStatus =
                getClassStatus(item);


            const status = createElement(

                "span",

                currentStatus.text,

                "class-live-status " +
                currentStatus.className

            );


            card.appendChild(status);

        }


        // Edit and Delete buttons

        if (showActions) {

            const actions =
                document.createElement("div");

            actions.className = "class-card-actions";


            const editButton = createButton(

                "✏️ Edit",

                "class-edit-btn",

                function () {

                    editClass(item.id);

                }

            );


            const deleteButton = createButton(

                "Delete",

                "class-delete-btn",

                function () {

                    deleteClass(item.id);

                }

            );


            actions.append(

                editButton,

                deleteButton

            );


            card.appendChild(actions);

        }


        return card;

    }


    // =================================
    // 15. DISPLAY TODAY'S CLASSES
    // =================================

    function renderTodayClasses() {

        const list =
            document.getElementById("todayRoutineList");

        list.innerHTML = "";


        const todaysClasses = classes.filter(
            function (item) {

                return item.day === getTodayName();

            }
        );


        // Sort classes by starting time

        todaysClasses.sort(function (a, b) {

            return a.startTime.localeCompare(b.startTime);

        });


        document.getElementById("todayRoutineDate")
            .textContent = new Date().toLocaleDateString(

                "en-GB",

                {

                    weekday: "long",

                    day: "numeric",

                    month: "long",

                    year: "numeric"

                }

            );


        if (todaysClasses.length === 0) {

            const empty = createElement(

                "p",

                "No classes scheduled for today. Enjoy your day! 🌱",

                "overview-empty"

            );


            list.appendChild(empty);

            return;

        }


        todaysClasses.forEach(function (item) {

            const card = createClassCard(

                item,

                false

            );


            list.appendChild(card);

        });

    }


    // =================================
    // 16. DISPLAY WEEKLY ROUTINE
    // =================================

    function renderWeeklyRoutine() {

        const list = document.getElementById(

            "weeklyRoutineList"

        );


        list.innerHTML = "";


        const visibleDays = selectedDay === "all"

            ? weekDays

            : [selectedDay];


        visibleDays.forEach(function (day) {

            const dayClasses = classes.filter(
                function (item) {

                    return item.day === day;

                }
            );


            dayClasses.sort(function (a, b) {

                return a.startTime.localeCompare(

                    b.startTime

                );

            });


            // Create day section

            const section =
                document.createElement("section");

            section.className = "routine-day-section";


            const heading =
                document.createElement("div");

            heading.className = "routine-day-heading";


            const title = createElement(

                "h3",

                day === getTodayName()

                    ? day + " · Today 🌸"

                    : day

            );


            const count = createElement(

                "span",

                dayClasses.length + " classes"

            );


            heading.append(title, count);

            section.appendChild(heading);


            // Create day class grid

            const grid =
                document.createElement("div");

            grid.className = "class-routine-list";


            if (dayClasses.length === 0) {

                const empty = createElement(

                    "p",

                    "No classes scheduled. 🌱",

                    "overview-empty"

                );


                grid.appendChild(empty);

            }


            dayClasses.forEach(function (item) {

                grid.appendChild(

                    createClassCard(item, true)

                );

            });


            section.appendChild(grid);

            list.appendChild(section);

        });

    }


    // =================================
    // 17. EDIT CLASS
    // =================================

    function editClass(id) {

        const item = classes.find(
            function (classItem) {

                return classItem.id === id;

            }
        );


        if (!item) {

            return;

        }


        editingId = id;


        // Fill form with saved information

        subjectInput.value = item.subject;

        codeInput.value = item.courseCode || "";

        teacherInput.value = item.teacher;

        dayInput.value = item.day;

        startInput.value = item.startTime;

        endInput.value = item.endTime;

        roomInput.value = item.room || "";

        typeInput.value = item.classType || "Lecture";

        notesInput.value = item.notes || "";


        formTitle.textContent = "Edit Class ✏️";

        saveButton.textContent = "Save Changes";

        cancelButton.hidden = false;

        showMessage("");


        form.scrollIntoView({

            behavior: "smooth",

            block: "center"

        });


        subjectInput.focus({

            preventScroll: true

        });

    }


    // =================================
    // 18. DELETE CLASS
    // =================================

    function deleteClass(id) {

        const confirmed = confirm(

            "Are you sure you want to delete this class?"

        );


        if (!confirmed) {

            return;

        }


        const updatedClasses = classes.filter(

            function (item) {

                return item.id !== id;

            }

        );


        if (!saveClasses(updatedClasses)) {

            return;

        }


        if (editingId === id) {

            resetForm();

        }


        showMessage(

            "Class deleted successfully.",

            "success"

        );


        renderAll();

    }


    // =================================
    // 19. UPDATE CLASS STATISTICS
    // =================================

    function updateStatistics() {

        const total = classes.length;


        const todayCount = classes.filter(
            function (item) {

                return item.day === getTodayName();

            }
        ).length;


        const weeklyMinutes = classes.reduce(

            function (totalMinutes, item) {

                const duration =

                    timeToMinutes(item.endTime) -

                    timeToMinutes(item.startTime);


                return totalMinutes + duration;

            },

            0

        );


        document.getElementById("totalClasses")
            .textContent = total;


        document.getElementById("todayClassCount")
            .textContent = todayCount;


        document.getElementById("weeklyClassHours")
            .textContent = formatDuration(weeklyMinutes);

    }


    // =================================
    // 20. FIND NEXT UPCOMING CLASS
    // =================================

    function showNextClass() {

        const now = new Date();


        const subjectElement =
            document.getElementById("nextClassSubject");

        const detailsElement =
            document.getElementById("nextClassDetails");


        if (classes.length === 0) {

            subjectElement.textContent =
                "No upcoming class";


            detailsElement.textContent =
                "Add your class routine to get started.";

            return;

        }


        const calendarDays = [

            "Sunday",

            "Monday",

            "Tuesday",

            "Wednesday",

            "Thursday",

            "Friday",

            "Saturday"

        ];


        const upcomingClasses = classes.map(
            function (item) {

                const targetDay =
                    calendarDays.indexOf(item.day);


                const daysUntil =

                    (targetDay - now.getDay() + 7) % 7;


                const classDate = new Date(now);


                classDate.setDate(

                    now.getDate() + daysUntil

                );


                const timeParts =
                    item.startTime.split(":").map(Number);


                classDate.setHours(

                    timeParts[0],

                    timeParts[1],

                    0,

                    0

                );


                // If class has already started,
                // find its next weekly occurrence

                if (classDate <= now) {

                    classDate.setDate(

                        classDate.getDate() + 7

                    );

                }


                return {

                    item: item,

                    date: classDate

                };

            }
        );


        // Sort by nearest upcoming date

        upcomingClasses.sort(function (a, b) {

            return a.date - b.date;

        });


        const nextClass = upcomingClasses[0];


        subjectElement.textContent =

            "📚 " + nextClass.item.subject;


        detailsElement.textContent =

            nextClass.date.toLocaleDateString(

                "en-GB",

                {

                    weekday: "long",

                    day: "numeric",

                    month: "short"

                }

            ) +

            " | " +

            formatTime(nextClass.item.startTime) +

            " | Room: " +

            (nextClass.item.room || "Not specified");

    }


    // =================================
    // 21. DAY FILTER BUTTONS
    // =================================

    const dayButtons =
        document.querySelectorAll(".day-tab");


    dayButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            selectedDay = button.dataset.day;


            dayButtons.forEach(function (item) {

                item.classList.remove("active");

            });


            button.classList.add("active");


            renderWeeklyRoutine();

        });

    });


    // =================================
    // 22. RENDER ALL INFORMATION
    // =================================

    function renderAll() {

        updateStatistics();

        showNextClass();

        renderTodayClasses();

        renderWeeklyRoutine();

    }


    // Load all saved information

    renderAll();


    // Refresh class status every minute

    setInterval(function () {

        updateStatistics();

        showNextClass();

        renderTodayClasses();

        renderWeeklyRoutine();

    }, 60000);

}


// =====================================
// START CLASS ROUTINE PAGE
// =====================================

try {

    initializeClassRoutine();

} catch (error) {

    console.error(error);

    alert(

        "Unable to load Class Routine. Check browser storage."

    );

}


// Refresh when returning from browser history

window.addEventListener("pageshow", function (event) {

    if (event.persisted) {

        window.location.reload();

    }

});
