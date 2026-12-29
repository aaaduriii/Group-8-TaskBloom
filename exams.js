
// =====================================
// 1. INITIALIZE EXAM COUNTDOWN
// =====================================

function initializeExams() {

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

    document.getElementById("examStudentName")
        .textContent = currentUser.fullName;


    // =================================
    // 2. LOCAL STORAGE
    // =================================

    const examKey =
        "exams_" + currentUser.id;


    let exams = JSON.parse(

        localStorage.getItem(examKey)

    ) || [];


    // =================================
    // 3. SELECT HTML ELEMENTS
    // =================================

    const form =
        document.getElementById("examForm");

    const nameInput =
        document.getElementById("examName");

    const subjectInput =
        document.getElementById("examSubject");

    const codeInput =
        document.getElementById("examCourseCode");

    const typeInput =
        document.getElementById("examType");

    const dateInput =
        document.getElementById("examDate");

    const timeInput =
        document.getElementById("examTime");

    const roomInput =
        document.getElementById("examRoom");

    const preparationInput =
        document.getElementById("examPreparation");

    const syllabusInput =
        document.getElementById("examSyllabus");

    const message =
        document.getElementById("examMessage");

    const formTitle =
        document.getElementById("examFormTitle");

    const saveButton =
        document.getElementById("saveExamBtn");

    const cancelButton =
        document.getElementById("cancelExamEdit");

    const searchInput =
        document.getElementById("examSearch");

    const filterInput =
        document.getElementById("examFilter");

    const examList =
        document.getElementById("examList");


    let editingId = null;

    let previousUpcomingCount = -1;


    // =================================
    // 4. GET LOCAL DATE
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


    // Default form values

    dateInput.value = getDate();

    timeInput.value = "10:00";

    preparationInput.value = 0;

    saveButton.disabled = false;


    // =================================
    // 5. EXAM DATE AND TIME
    // =================================

    function getExamDateTime(exam) {

        // Default to midnight for older
        // exams without a saved time

        return new Date(

            exam.date + "T" +
            (exam.time || "00:00") + ":00"

        ).getTime();

    }


    // Check if exam start time has passed

    function isPastExam(exam) {

        return getExamDateTime(exam) <= Date.now();

    }


    // =================================
    // 6. FORMAT DATE AND TIME
    // =================================

    function formatExamDate(exam) {

        const date = new Date(
            getExamDateTime(exam)
        );


        return date.toLocaleDateString(

            "en-GB",

            {

                weekday: "long",

                day: "numeric",

                month: "long",

                year: "numeric"

            }

        );

    }


    function formatExamTime(exam) {

        const date = new Date(
            getExamDateTime(exam)
        );


        return date.toLocaleTimeString(

            "en-US",

            {

                hour: "numeric",

                minute: "2-digit",

                hour12: true

            }

        );

    }


    // =================================
    // 7. DISPLAY MESSAGE
    // =================================

    function showMessage(text, type = "") {

        message.textContent = text;

        message.className =
            "dashboard-message " + type;

    }


    // =================================
    // 8. SAVE EXAM DATA
    // =================================

    function saveExams(newExams) {

        try {

            localStorage.setItem(

                examKey,

                JSON.stringify(newExams)

            );


            exams = newExams;

            return true;

        } catch (error) {

            console.error(error);

            showMessage(

                "Unable to save exam information.",

                "error"

            );

            return false;

        }

    }


    // =================================
    // 9. PREPARATION STATUS
    // =================================

    function getPreparationStatus(progress) {

        if (progress === 100) {

            return "Ready for Exam";

        }


        if (progress > 0) {

            return "Preparing";

        }


        return "Not Started";

    }


    function updatePreparationLabel() {

        const progress =
            Number(preparationInput.value);


        document.getElementById("preparationStatus")
            .textContent =

                getPreparationStatus(progress) +

                " — " +

                progress + "%";

    }


    preparationInput.addEventListener(

        "input",

        updatePreparationLabel

    );


    // =================================
    // 10. ADD OR UPDATE EXAM
    // =================================

    form.addEventListener("submit", function (event) {

        event.preventDefault();


        const name = nameInput.value.trim();

        const subject = subjectInput.value.trim();

        const courseCode = codeInput.value.trim();

        const examType = typeInput.value;

        const date = dateInput.value;

        const time = timeInput.value;

        const room = roomInput.value.trim();

        const preparation =
            Number(preparationInput.value);

        const syllabus =
            syllabusInput.value.trim();


        // Validate required information

        if (!name || !subject || !date || !time) {

            showMessage(

                "Please fill in all required fields.",

                "error"

            );

            return;

        }


        // Validate preparation percentage

        if (!Number.isInteger(preparation) ||
            preparation < 0 ||
            preparation > 100) {

            showMessage(

                "Preparation must be between 0 and 100.",

                "error"

            );

            return;

        }


        // Validate exam date and time

        const examDateTime = new Date(

            date + "T" + time + ":00"

        ).getTime();


        if (!Number.isFinite(examDateTime)) {

            showMessage(

                "Please select a valid exam date and time.",

                "error"

            );

            return;

        }


        // Create exam data

        const examData = {

            name: name,

            subject: subject,

            courseCode: courseCode,

            examType: examType,

            date: date,

            time: time,

            room: room,

            preparation: preparation,

            preparationStatus:

                getPreparationStatus(preparation),

            syllabus: syllabus

        };


        let updatedExams;


        // Edit existing exam

        if (editingId !== null) {

            updatedExams = exams.map(function (exam) {

                if (exam.id === editingId) {

                    return {

                        ...exam,

                        ...examData

                    };

                }

                return exam;

            });


        } else {

            // Create new exam

            const newExam = {

                id: crypto.randomUUID(),

                ...examData,

                createdAt: new Date().toISOString()

            };


            updatedExams = [

                ...exams,

                newExam

            ];

        }


        // Save data

        if (!saveExams(updatedExams)) {

            return;

        }


        showMessage(

            editingId !== null

                ? "Exam updated successfully! 🌸"

                : "Exam added successfully! 🌷",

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

        dateInput.value = getDate();

        timeInput.value = "10:00";

        preparationInput.value = 0;


        formTitle.textContent =
            "Add a New Exam 📖";

        saveButton.textContent =
            "+ Add Exam";

        cancelButton.hidden = true;


        updatePreparationLabel();

    }


    cancelButton.addEventListener(

        "click",

        function () {

            resetForm();

            showMessage("");

        }

    );


    // =================================
    // 12. GET UPCOMING EXAMS
    // =================================

    function getUpcomingExams() {

        return exams.filter(function (exam) {

            return !isPastExam(exam);

        }).sort(function (a, b) {

            return getExamDateTime(a) -
                   getExamDateTime(b);

        });

    }


    // =================================
    // 13. CALCULATE COUNTDOWN
    // =================================

    function getCountdown(exam) {

        const difference = Math.max(

            0,

            getExamDateTime(exam) - Date.now()

        );


        const totalSeconds =
            Math.ceil(difference / 1000);


        const days =
            Math.floor(totalSeconds / 86400);


        const hours =
            Math.floor(
                (totalSeconds % 86400) / 3600
            );


        const minutes =
            Math.floor(
                (totalSeconds % 3600) / 60
            );


        const seconds =
            totalSeconds % 60;


        return {

            days: days,

            hours: hours,

            minutes: minutes,

            seconds: seconds

        };

    }


    // =================================
    // 14. UPDATE COUNTDOWN BOXES
    // =================================

    function displayCountdown(countdown) {

        document.getElementById("countdownDays")
            .textContent =

                String(countdown.days)
                    .padStart(2, "0");


        document.getElementById("countdownHours")
            .textContent =

                String(countdown.hours)
                    .padStart(2, "0");


        document.getElementById("countdownMinutes")
            .textContent =

                String(countdown.minutes)
                    .padStart(2, "0");


        document.getElementById("countdownSeconds")
            .textContent =

                String(countdown.seconds)
                    .padStart(2, "0");

    }


    // =================================
    // 15. LIVE NEXT EXAM COUNTDOWN
    // =================================

    function updateNextExamCountdown() {

        const upcoming = getUpcomingExams();


        const subject =
            document.getElementById("countdownExamSubject");

        const details =
            document.getElementById("countdownExamDetails");

        const motivation =
            document.getElementById("examCountdownMessage");


        // No upcoming exam

        if (upcoming.length === 0) {

            subject.textContent =
                "No Upcoming Exam";

            details.textContent =
                "Add an upcoming exam to start the countdown.";


            displayCountdown({

                days: 0,

                hours: 0,

                minutes: 0,

                seconds: 0

            });


            motivation.textContent =
                "Keep learning and growing! 🌷";

            return;

        }


        // Get nearest exam

        const nextExam = upcoming[0];


        subject.textContent =
            nextExam.subject;


        details.textContent =

            nextExam.name +

            " | " +

            formatExamDate(nextExam) +

            " | " +

            formatExamTime(nextExam) +

            " | Room: " +

            (nextExam.room || "Not specified");


        const countdown = getCountdown(nextExam);


        displayCountdown(countdown);


        // Motivational message

        if (countdown.days === 0) {

            motivation.textContent =
                "Your exam is getting close! Stay prepared. 💜";

        } else if (countdown.days <= 3) {

            motivation.textContent =
                "Time for revision. Make every minute count! 📚";

        } else {

            motivation.textContent =
                "Prepare a little every day. You've got this! 🌸";

        }

    }


    // =================================
    // 16. CREATE HTML ELEMENT
    // =================================

    function createElement(tag, text, className) {

        const element = document.createElement(tag);

        element.textContent = text;


        if (className) {

            element.className = className;

        }


        return element;

    }


    // Create buttons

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
    // 17. GET COUNTDOWN TEXT
    // =================================

    function getCountdownText(exam) {

        if (isPastExam(exam)) {

            return "Exam start time has passed";

        }


        const countdown = getCountdown(exam);


        if (countdown.days > 0) {

            return countdown.days + "d " +

                   countdown.hours + "h left";

        }


        return countdown.hours + "h " +

               countdown.minutes + "m " +

               countdown.seconds + "s left";

    }


    // =================================
    // 18. CREATE EXAM CARD
    // =================================

    function createExamCard(exam) {

        const past = isPastExam(exam);


        const preparation =
            Number(exam.preparation || 0);


        const card = document.createElement("article");

        card.className = "exam-card";


        if (past) {

            card.classList.add("exam-past");

        } else if (

            getExamDateTime(exam) - Date.now()
                <= 86400000

        ) {

            card.classList.add("exam-urgent");

        }


        // Card top

        const top = document.createElement("div");

        top.className = "exam-card-top";


        const type = createElement(

            "span",

            exam.examType || "Exam",

            "exam-type-label"

        );


        const status = createElement(

            "span",

            past ? "Past Exam" : "Upcoming",

            past

                ? "exam-status-label exam-status-past"

                : "exam-status-label exam-status-upcoming"

        );


        top.append(type, status);


        // Subject and exam name

        const subject = createElement(

            "h3",

            "📚 " + exam.subject

        );


        const name = createElement(

            "p",

            exam.name,

            "exam-name-text"

        );


        const courseCode = createElement(

            "p",

            exam.courseCode || "No course code",

            "exam-course-text"

        );


        // Exam information

        const details =
            document.createElement("div");

        details.className = "exam-card-details";


        const date = createElement(

            "p",

            "📅 " + formatExamDate(exam)

        );


        const time = createElement(

            "p",

            "⏰ " + formatExamTime(exam)

        );


        const room = createElement(

            "p",

            "🏫 Room: " +
            (exam.room || "Not specified")

        );


        const countdown = createElement(

            "p",

            getCountdownText(exam),

            "exam-time-left"

        );


        countdown.dataset.examId = exam.id;


        details.append(date, time, room, countdown);


        card.append(

            top,

            subject,

            name,

            courseCode,

            details

        );


        // Display syllabus

        if (exam.syllabus) {

            const syllabusBox =
                document.createElement("div");

            syllabusBox.className = "exam-syllabus";


            const syllabusTitle = createElement(

                "h4",

                "📝 Syllabus / Notes"

            );


            const syllabusText = createElement(

                "p",

                exam.syllabus

            );


            syllabusBox.append(

                syllabusTitle,

                syllabusText

            );


            card.appendChild(syllabusBox);

        }


        // Preparation progress

        const preparationBox =
            document.createElement("div");

        preparationBox.className =
            "exam-preparation-box";


        const heading =
            document.createElement("div");

        heading.className =
            "exam-preparation-heading";


        const label = createElement(

            "span",

            "Exam Preparation"

        );


        const percentage = createElement(

            "span",

            preparation + "%"

        );


        heading.append(label, percentage);


        const progressBar =
            document.createElement("progress");

        progressBar.className =
            "exam-preparation-bar";

        progressBar.max = 100;

        progressBar.value = preparation;


        const preparationStatus = createElement(

            "p",

            getPreparationStatus(preparation),

            "exam-preparation-status"

        );


        preparationBox.append(

            heading,

            progressBar,

            preparationStatus

        );


        // Preparation slider for upcoming exams

        if (!past) {

            const slider =
                document.createElement("input");


            slider.type = "range";

            slider.min = 0;

            slider.max = 100;

            slider.step = 5;

            slider.value = preparation;

            slider.className =
                "exam-preparation-slider";


            slider.setAttribute(

                "aria-label",

                "Preparation percentage for " +

                exam.subject

            );


            // Update preview while moving slider

            slider.addEventListener("input", function () {

                const value = Number(slider.value);

                percentage.textContent =
                    value + "%";

                progressBar.value = value;

                preparationStatus.textContent =
                    getPreparationStatus(value);

            });


            // Save preparation value

            slider.addEventListener("change", function () {

                updateExamPreparation(

                    exam.id,

                    Number(slider.value)

                );

            });


            preparationBox.appendChild(slider);

        }


        card.appendChild(preparationBox);


        // Action buttons

        const actions =
            document.createElement("div");

        actions.className = "exam-card-actions";


        if (!past) {

            const studyLink = createElement(

                "a",

                "📚 Plan Study",

                "action-btn exam-study-btn"

            );


            studyLink.href =
                "study-planner.html";


            actions.appendChild(studyLink);

        }


        const editButton = createButton(

            "✏️ Edit",

            "exam-edit-btn",

            function () {

                editExam(exam.id);

            }

        );


        const deleteButton = createButton(

            "Delete",

            "exam-delete-btn",

            function () {

                deleteExam(exam.id);

            }

        );


        actions.append(

            editButton,

            deleteButton

        );


        card.appendChild(actions);


        return card;

    }


    // =================================
    // 19. UPDATE EXAM PREPARATION
    // =================================

    function updateExamPreparation(id, progress) {

        const updatedExams = exams.map(

            function (exam) {

                if (exam.id === id) {

                    return {

                        ...exam,

                        preparation: progress,

                        preparationStatus:

                            getPreparationStatus(progress)

                    };

                }


                return exam;

            }

        );


        if (!saveExams(updatedExams)) {

            renderExams();

            return;

        }


        // Synchronize editing form

        if (editingId === id) {

            preparationInput.value = progress;

            updatePreparationLabel();

        }


        renderAll();

    }


    // =================================
    // 20. RENDER EXAM LIST
    // =================================

    function renderExams() {

        examList.innerHTML = "";


        const search = searchInput.value

            .trim()

            .toLowerCase();


        const selectedFilter = filterInput.value;


        const filteredExams = exams.filter(

            function (exam) {

                const searchableText = (

                    exam.name + " " +

                    exam.subject + " " +

                    (exam.courseCode || "")

                ).toLowerCase();


                if (!searchableText.includes(search)) {

                    return false;

                }


                if (selectedFilter === "upcoming") {

                    return !isPastExam(exam);

                }


                if (selectedFilter === "past") {

                    return isPastExam(exam);

                }


                if (selectedFilter === "ready") {

                    return !isPastExam(exam) &&

                        Number(exam.preparation) === 100;

                }


                if (selectedFilter === "not-ready") {

                    return !isPastExam(exam) &&

                        Number(exam.preparation || 0) < 100;

                }


                return true;

            }

        );


        // Upcoming exams first

        filteredExams.sort(function (a, b) {

            const aPast = isPastExam(a);

            const bPast = isPastExam(b);


            if (aPast !== bPast) {

                return Number(aPast) -
                       Number(bPast);

            }


            // Upcoming exams: nearest first

            if (!aPast) {

                return getExamDateTime(a) -
                       getExamDateTime(b);

            }


            // Past exams: most recent first

            return getExamDateTime(b) -
                   getExamDateTime(a);

        });


        if (filteredExams.length === 0) {

            const empty = createElement(

                "p",

                "No exams found. Add your exam schedule! 🌱",

                "overview-empty"

            );


            examList.appendChild(empty);

            return;

        }


        filteredExams.forEach(function (exam) {

            examList.appendChild(

                createExamCard(exam)

            );

        });

    }


    // =================================
    // 21. EDIT EXAM
    // =================================

    function editExam(id) {

        const exam = exams.find(

            item => item.id === id

        );


        if (!exam) {

            return;

        }


        editingId = id;


        nameInput.value = exam.name;

        subjectInput.value = exam.subject;

        codeInput.value = exam.courseCode || "";

        typeInput.value = exam.examType || "Other";

        dateInput.value = exam.date;

        timeInput.value = exam.time || "00:00";

        roomInput.value = exam.room || "";

        preparationInput.value =
            exam.preparation || 0;

        syllabusInput.value =
            exam.syllabus || "";


        formTitle.textContent =
            "Edit Exam ✏️";

        saveButton.textContent =
            "Save Changes";

        cancelButton.hidden = false;


        updatePreparationLabel();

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
    // 22. DELETE EXAM
    // =================================

    function deleteExam(id) {

        const confirmed = confirm(

            "Are you sure you want to delete this exam?"

        );


        if (!confirmed) {

            return;

        }


        const updatedExams = exams.filter(

            exam => exam.id !== id

        );


        if (!saveExams(updatedExams)) {

            return;

        }


        if (editingId === id) {

            resetForm();

        }


        showMessage(

            "Exam deleted successfully.",

            "success"

        );


        renderAll();

    }


    // =================================
    // 23. UPDATE EXAM STATISTICS
    // =================================

    function updateStatistics() {

        const total = exams.length;

        const upcoming =
            getUpcomingExams().length;

        const past = total - upcoming;


        document.getElementById("totalExams")
            .textContent = total;


        document.getElementById("upcomingExamsCount")
            .textContent = upcoming;


        document.getElementById("pastExamsCount")
            .textContent = past;


        previousUpcomingCount = upcoming;

    }


    // =================================
    // 24. SEARCH AND FILTER EVENTS
    // =================================

    searchInput.addEventListener(

        "input",

        renderExams

    );


    filterInput.addEventListener(

        "change",

        renderExams

    );


    // =================================
    // 25. UPDATE LIVE COUNTDOWNS
    // =================================

    function updateLiveCountdowns() {

        updateNextExamCountdown();


        // Check if any exam time has passed

        const upcomingCount =
            getUpcomingExams().length;


        if (upcomingCount !== previousUpcomingCount) {

            updateStatistics();

            renderExams();

            return;

        }


        // Update each visible exam countdown

        document.querySelectorAll(

            ".exam-time-left"

        ).forEach(function (element) {

            const exam = exams.find(

                item => String(item.id) ===
                    element.dataset.examId

            );


            if (exam) {

                element.textContent =
                    getCountdownText(exam);


                const card =
                    element.closest(".exam-card");


                card.classList.toggle(

                    "exam-urgent",

                    !isPastExam(exam) &&

                    getExamDateTime(exam) -
                    Date.now() <= 86400000

                );

            }

        });

    }


    // =================================
    // 26. RENDER ALL INFORMATION
    // =================================

    function renderAll() {

        updateStatistics();

        updateNextExamCountdown();

        renderExams();

    }


    // Load all saved exams

    renderAll();


    // Update countdown every second

    setInterval(

        updateLiveCountdowns,

        1000

    );


    // Update immediately after returning to tab

    document.addEventListener(

        "visibilitychange",

        function () {

            if (!document.hidden) {

                updateLiveCountdowns();

            }

        }

    );

}


// =====================================
// START EXAM COUNTDOWN PAGE
// =====================================

try {

    initializeExams();

} catch (error) {

    console.error(error);

    alert(

        "Unable to load Exam Countdown. Check browser storage."

    );

}


// Reload when returning from browser history

window.addEventListener("pageshow", function (event) {

    if (event.persisted) {

        window.location.reload();

    }

});
