
<?php
session_start();

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "worker"
) {
    header("Location: login.html");
    exit;
}

require_once "db.php";

$userId = (int) $_SESSION["user_id"];

date_default_timezone_set("Asia/Dhaka");

$today = date("Y-m-d");
$dayOfWeek = (int) date("w");

if (empty($_SESSION["dayflow_csrf"])) {
    $_SESSION["dayflow_csrf"] = bin2hex(random_bytes(32));
}

function e($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, "UTF-8");
}

$error = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    if (
        !hash_equals(
            $_SESSION["dayflow_csrf"],
            $_POST["csrf_token"] ?? ""
        )
    ) {
        die("Invalid request. Please refresh the page.");
    }

    $action = $_POST["action"] ?? "";

    if ($action === "add_routine") {

        $title = trim($_POST["title"] ?? "");
        $description = trim($_POST["description"] ?? "");
        $day = (int)($_POST["day_of_week"] ?? -1);
        $start = $_POST["start_time"] ?? "";
        $end = $_POST["end_time"] ?? "";
        $location = trim($_POST["location"] ?? "");
        $reminder = (int)($_POST["reminder_minutes"] ?? 15);

        if (
            $title === "" ||
            $day < 0 || $day > 6 ||
            $start === "" || $end === "" ||
            $start >= $end
        ) {
            $error = "Please enter valid routine details.";
        } else {
            $stmt = $conn->prepare(
                "INSERT INTO worker_routines
                (user_id, title, description, day_of_week,
                 start_time, end_time, location, reminder_minutes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
            );

            $stmt->bind_param(
                "ississsi",
                $userId,
                $title,
                $description,
                $day,
                $start,
                $end,
                $location,
                $reminder
            );

            if ($stmt->execute()) {
                header("Location: dayflow.php?saved=1");
                exit;
            }

            $error = "Could not save routine.";
        }
    }

    if ($action === "add_event") {

        $title = trim($_POST["title"] ?? "");
        $description = trim($_POST["description"] ?? "");
        $eventDate = $_POST["event_date"] ?? "";
        $start = $_POST["start_time"] ?? "";
        $end = $_POST["end_time"] ?? "";
        $location = trim($_POST["location"] ?? "");
        $reminder = (int)($_POST["reminder_minutes"] ?? 15);

        if (
            $title === "" ||
            $eventDate === "" ||
            $start === "" || $end === "" ||
            $start >= $end
        ) {
            $error = "Please enter valid event details.";
        } else {
            $stmt = $conn->prepare(
                "INSERT INTO worker_schedule_events
                (user_id, title, description, event_date,
                 start_time, end_time, location, reminder_minutes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
            );

            $stmt->bind_param(
                "issssssi",
                $userId,
                $title,
                $description,
                $eventDate,
                $start,
                $end,
                $location,
                $reminder
            );

            if ($stmt->execute()) {
                header("Location: dayflow.php?saved=1");
                exit;
            }

            $error = "Could not save event.";
        }
    }
}

// Today's recurring routines
$routines = [];

$stmt = $conn->prepare(
    "SELECT title, description, start_time, end_time,
            location, reminder_minutes
     FROM worker_routines
     WHERE user_id = ? AND day_of_week = ?
       AND is_active = 1"
);

$stmt->bind_param("ii", $userId, $dayOfWeek);
$stmt->execute();

$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {
    $row["type"] = "Weekly routine";
    $routines[] = $row;
}

// Today's individual events
$events = [];

$stmt = $conn->prepare(
    "SELECT title, description, start_time, end_time,
            location, reminder_minutes
     FROM worker_schedule_events
     WHERE user_id = ? AND event_date = ?
       AND status = 'upcoming'"
);

$stmt->bind_param("is", $userId, $today);
$stmt->execute();

$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {
    $row["type"] = "Special event";
    $events[] = $row;
}

// Combine and sort today's schedule
$schedule = array_merge($routines, $events);

usort($schedule, function ($a, $b) {
    return strcmp($a["start_time"], $b["start_time"]);
});

$weekdays = [
    "Sunday", "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday"
];

$fullName = $_SESSION["full_name"] ?? "Worker";
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DayFlow | TaskBloom</title>
    <link rel="stylesheet" href="dayflow.css">
</head>
<body>

<div class="dayflow-container">

    <header class="dayflow-header">
        <div>
            <p class="eyebrow">TASKBLOOM PERSONAL ASSISTANT</p>
            <h1>DayFlow <span>☁</span></h1>
            <p>Your day, beautifully organized.</p>
        </div>

        <a href="worker.html" class="back-link">← Dashboard</a>
    </header>

    <section class="dayflow-welcome">
        <p>YOUR DAILY OVERVIEW</p>
        <h2>Hello, <?= e($fullName) ?>! 🌷</h2>
        <h3><?= e($weekdays[$dayOfWeek]) ?> · <?= e(date("d F Y")) ?></h3>
        <p>Here is what your day looks like.</p>
    </section>

    <?php if (isset($_GET["saved"])): ?>
        <p class="success-message">Your schedule has been saved!</p>
    <?php endif; ?>

    <?php if ($error !== ""): ?>
        <p class="error-message"><?= e($error) ?></p>
    <?php endif; ?>

    <section class="schedule-section">
        <h2>Today's Schedule</h2>
        <p class="section-description">
            Your weekly routines and special events in one timeline.
        </p>

        <?php if (empty($schedule)): ?>
            <div class="empty-schedule">
                <h3>A little space in your day 🌙</h3>
                <p>No events scheduled for today.</p>
            </div>
        <?php else: ?>

            <div class="schedule-list">

                <?php foreach ($schedule as $item): ?>
                    <article class="schedule-item">

                        <div class="schedule-time">
                            <?= e(date("h:i A", strtotime($item["start_time"]))) ?>
                            <span>
                                <?= e(date("h:i A", strtotime($item["end_time"]))) ?>
                            </span>
                        </div>

                        <div class="schedule-details">
                            <span class="event-type">
                                <?= e($item["type"]) ?>
                            </span>

                            <h3><?= e($item["title"]) ?></h3>

                            <?php if (!empty($item["description"])): ?>
                                <p><?= e($item["description"]) ?></p>
                            <?php endif; ?>

                            <?php if (!empty($item["location"])): ?>
                                <small>📍 <?= e($item["location"]) ?></small>
                            <?php endif; ?>

                            <small>
                                🔔 Reminder: <?= (int)$item["reminder_minutes"] ?> minutes before
                            </small>
                        </div>

                    </article>
                <?php endforeach; ?>

            </div>

        <?php endif; ?>
    </section>

    <section class="dayflow-forms">

        <div class="form-card">
            <h2>Weekly Routine</h2>
            <p>Set a repeating activity once. DayFlow will show it every week.</p>

            <form method="POST">
                <input type="hidden" name="csrf_token"
                    value="<?= e($_SESSION["dayflow_csrf"]) ?>">
                <input type="hidden" name="action" value="add_routine">

                <label>Activity name</label>
                <input type="text" name="title" placeholder="e.g. English Class" required>

                <label>Description</label>
                <input type="text" name="description" placeholder="e.g. Class 8">

                <label>Day</label>
                <select name="day_of_week" required>
                    <?php foreach ($weekdays as $index => $day): ?>
                        <option value="<?= $index ?>"><?= e($day) ?></option>
                    <?php endforeach; ?>
                </select>

                <label>Start time</label>
                <input type="time" name="start_time" required>

                <label>End time</label>
                <input type="time" name="end_time" required>

                <label>Location</label>
                <input type="text" name="location" placeholder="Optional">

                <label>Reminder</label>
                <select name="reminder_minutes">
                    <option value="5">5 minutes before</option>
                    <option value="15" selected>15 minutes before</option>
                    <option value="30">30 minutes before</option>
                </select>

                <button type="submit">Save Weekly Routine</button>
            </form>
        </div>

        <div class="form-card">
            <h2>Special Event</h2>
            <p>Add a one-time meeting, appointment or special activity.</p>

            <form method="POST">
                <input type="hidden" name="csrf_token"
                    value="<?= e($_SESSION["dayflow_csrf"]) ?>">
                <input type="hidden" name="action" value="add_event">

                <label>Event name</label>
                <input type="text" name="title" placeholder="e.g. Staff Meeting" required>

                <label>Description</label>
                <input type="text" name="description" placeholder="Optional">

                <label>Date</label>
                <input type="date" name="event_date" value="<?= e($today) ?>" required>

                <label>Start time</label>
                <input type="time" name="start_time" required>

                <label>End time</label>
                <input type="time" name="end_time" required>

                <label>Location</label>
                <input type="text" name="location" placeholder="Optional">

                <label>Reminder</label>
                <select name="reminder_minutes">
                    <option value="5">5 minutes before</option>
                    <option value="15" selected>15 minutes before</option>
                    <option value="30">30 minutes before</option>
                </select>

                <button type="submit">Add Special Event</button>
            </form>
        </div>

    </section>

    <footer class="dayflow-footer">
        Made for your better workdays · TaskBloom 🌷
    </footer>

</div>

</body>
</html>
