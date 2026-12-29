
<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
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

if (empty($_SESSION["daily_task_csrf"])) {
    $_SESSION["daily_task_csrf"] = bin2hex(random_bytes(32));
}

$message = "";

// Handle form submissions
if ($_SERVER["REQUEST_METHOD"] === "POST") {

    if (
        !isset($_POST["csrf_token"]) ||
        !hash_equals($_SESSION["daily_task_csrf"], $_POST["csrf_token"])
    ) {
        die("Invalid request. Please refresh the page.");
    }

    $action = $_POST["action"] ?? "";

    // Handle weekly routine submission
    if ($action === "add_routine") {

        $title = trim($_POST["routine_title"] ?? "");
        $description = trim($_POST["routine_description"] ?? "");
        $day = (int)($_POST["day_of_week"] ?? -1);
        $start = $_POST["routine_start"] ?? "";
        $end = $_POST["routine_end"] ?? "";
        $location = trim($_POST["routine_location"] ?? "");
        $reminder = (int)($_POST["routine_reminder"] ?? 15);

        if (
            $title === "" ||
            $day < 0 || $day > 6 ||
            $start === "" || $end === "" ||
            $start >= $end
        ) {
            die("Invalid routine details. Please check your form.");
        }

        $stmt = $conn->prepare(
            "INSERT INTO worker_routines
            (user_id, title, description, day_of_week,
             start_time, end_time, location, reminder_minutes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        );

        if (!$stmt) {
            die("Database error: " . $conn->error);
        }

        $stmt->bind_param(
            "ississsi",
            $userId, $title, $description, $day,
            $start, $end, $location, $reminder
        );

        if (!$stmt->execute()) {
            die("Routine save failed: " . $stmt->error);
        }

        $stmt->close();

        header("Location: daily-tasks.php");
        exit;
    }

    

    // Add new task
    elseif ($action === "add") {

        $title = trim($_POST["title"] ?? "");
        $description = trim($_POST["description"] ?? "");
        $priority = $_POST["priority"] ?? "medium";

        if (
            $title !== "" &&
            in_array($priority, ["low", "medium", "high"], true)
        ) {
            $stmt = $conn->prepare(
                "INSERT INTO worker_daily_tasks
                (user_id, title, description, original_date, task_date, priority)
                VALUES (?, ?, ?, ?, ?, ?)"
            );

            $stmt->bind_param(
                "isssss",
                $userId,
                $title,
                $description,
                $today,
                $today,
                $priority
            );

            if ($stmt->execute()) {

                $taskId = $stmt->insert_id;
                $stmt->close();

                $history = $conn->prepare(
                    "INSERT INTO worker_task_history
                    (task_id, user_id, activity_date, action, status)
                    VALUES (?, ?, ?, 'created', 'pending')"
                );

                $history->bind_param("iis", $taskId, $userId, $today);
                $history->execute();
                $history->close();

                header("Location: daily-tasks.php");
                exit;
            }

            $stmt->close();
            $message = "Could not add task.";

        } else {
            $message = "Please enter a task title and valid priority.";
        }
    }


    // Complete or reopen task

    // Complete or reopen task
    if ($action === "toggle") {

        $taskId = (int) ($_POST["task_id"] ?? 0);
        $newStatus = $_POST["new_status"] ?? "";

        if (in_array($newStatus, ["pending", "completed"], true)) {

            $conn->begin_transaction();

            try {

                // Lock task row to prevent duplicate point awards
                $stmt = $conn->prepare(
                    "SELECT status, points_awarded
                     FROM worker_daily_tasks
                     WHERE id = ? AND user_id = ?
                     FOR UPDATE"
                );

                $stmt->bind_param("ii", $taskId, $userId);
                $stmt->execute();
                $taskResult = $stmt->get_result();
                $task = $taskResult->fetch_assoc();
                $stmt->close();

                if ($task && $task["status"] !== $newStatus) {

                    $update = $conn->prepare(
                        "UPDATE worker_daily_tasks
                         SET status = ?,
                             completed_at = CASE
                                 WHEN ? = 'completed' THEN NOW()
                                 ELSE NULL
                             END
                         WHERE id = ? AND user_id = ?"
                    );

                    $update->bind_param(
                        "ssii",
                        $newStatus,
                        $newStatus,
                        $taskId,
                        $userId
                    );

                    $update->execute();
                    $update->close();

                    // Award points only on the first completion
                    if (
                        $newStatus === "completed" &&
                        (int)$task["points_awarded"] === 0
                    ) {

                        $award = $conn->prepare(
                            "UPDATE worker_bloom_points
                             SET total_points = total_points + 10
                             WHERE user_id = ?"
                        );

                        $award->bind_param("i", $userId);
                        $award->execute();
                        $pointsUpdated = $award->affected_rows;
                        $award->close();

                        // Create points record if user has none
                        if ($pointsUpdated === 0) {

                            $createPoints = $conn->prepare(
                                "INSERT INTO worker_bloom_points
                                 (user_id, total_points, current_level)
                                 VALUES (?, 10, 1)"
                            );

                            $createPoints->bind_param("i", $userId);
                            $createPoints->execute();
                            $createPoints->close();
                        }

                        $mark = $conn->prepare(
                            "UPDATE worker_daily_tasks
                             SET points_awarded = 1
                             WHERE id = ? AND user_id = ?"
                        );

                        $mark->bind_param("ii", $taskId, $userId);
                        $mark->execute();
                        $mark->close();
                    }

                    $activity = ($newStatus === "completed")
                        ? "completed"
                        : "reopened";

                    $history = $conn->prepare(
                        "INSERT INTO worker_task_history
                         (task_id, user_id, activity_date, action, status)
                         VALUES (?, ?, ?, ?, ?)"
                    );

                    $history->bind_param(
                        "iisss",
                        $taskId,
                        $userId,
                        $today,
                        $activity,
                        $newStatus
                    );

                    $history->execute();
                    $history->close();
                }

                $conn->commit();

            } catch (Throwable $e) {

                $conn->rollback();
                die("Could not update task. Please try again.");
            }

            header("Location: daily-tasks.php");
            exit;
        }
    }
}
// Carry forward unfinished tasks from previous dates.
// The task ID stays the same, preserving its history.
$carry = $conn->prepare(
    "SELECT id FROM worker_daily_tasks
     WHERE user_id = ?
       AND task_date < ?
       AND status = 'pending'"
);

$carry->bind_param("is", $userId, $today);
$carry->execute();
$carryResult = $carry->get_result();

$carryIds = [];

while ($row = $carryResult->fetch_assoc()) {
    $carryIds[] = (int) $row["id"];
}

$carry->close();

if (!empty($carryIds)) {

    $update = $conn->prepare(
        "UPDATE worker_daily_tasks
         SET task_date = ?
         WHERE id = ? AND user_id = ?"
    );

    $history = $conn->prepare(
        "INSERT INTO worker_task_history
        (task_id, user_id, activity_date, action, status, note)
        VALUES (?, ?, ?, 'carried_forward', 'pending', 'Carried forward to a new day')"
    );

    foreach ($carryIds as $taskId) {

        $update->bind_param("sii", $today, $taskId, $userId);
        $update->execute();

        $history->bind_param("iis", $taskId, $userId, $today);
        $history->execute();
    }

    $update->close();
    $history->close();
}

// Fetch today's tasks
$stmt = $conn->prepare(
    "SELECT id, title, description, priority, status, original_date
     FROM worker_daily_tasks
     WHERE user_id = ? AND task_date = ?
     ORDER BY
        FIELD(priority, 'high', 'medium', 'low'),
        created_at DESC"
);

$stmt->bind_param("is", $userId, $today);
$stmt->execute();
$result = $stmt->get_result();

$tasks = [];

while ($row = $result->fetch_assoc()) {
    $tasks[] = $row;
}

$stmt->close();

$totalTasks = count($tasks);
$completedTasks = 0;

foreach ($tasks as $task) {
    if ($task["status"] === "completed") {
        $completedTasks++;
    }
}

$progress = $totalTasks > 0
    ? round(($completedTasks / $totalTasks) * 100)
    : 0;
// Get or create Bloom Points record
$createBloom = $conn->prepare(
    "INSERT IGNORE INTO worker_bloom_points
     (user_id, total_points, current_level)
     VALUES (?, 0, 1)"
);

$createBloom->bind_param("i", $userId);
$createBloom->execute();
$createBloom->close();

// Fetch current points
$bloomStmt = $conn->prepare(
    "SELECT total_points FROM worker_bloom_points
     WHERE user_id = ?"
);

$bloomStmt->bind_param("i", $userId);
$bloomStmt->execute();
$bloomResult = $bloomStmt->get_result();
$bloomData = $bloomResult->fetch_assoc();
$bloomStmt->close();

$totalPoints = (int)($bloomData["total_points"] ?? 0);

// Every 100 points = one new level
$currentLevel = (int)floor($totalPoints / 100) + 1;
$levelProgress = $totalPoints % 100;
$pointsToNextLevel = 100 - $levelProgress;

// Save current level
$levelStmt = $conn->prepare(
    "UPDATE worker_bloom_points
     SET current_level = ?
     WHERE user_id = ?"
);

$levelStmt->bind_param("ii", $currentLevel, $userId);
$levelStmt->execute();
$levelStmt->close();

// Fetch today's DayFlow schedule

$dayOfWeek = (int)date("w");

$schedule = [];

// Fetch recurring weekly routines
$routineStmt = $conn->prepare(
    "SELECT title, description, start_time, end_time,
            location, reminder_minutes
     FROM worker_routines
     WHERE user_id = ?
       AND day_of_week = ?
       AND is_active = 1"
);

$routineStmt->bind_param("ii", $userId, $dayOfWeek);
$routineStmt->execute();

$routineResult = $routineStmt->get_result();

while ($row = $routineResult->fetch_assoc()) {
    $row["schedule_type"] = "Weekly Routine";
    $row["schedule_date"] = $today;
    $schedule[] = $row;
}

$routineStmt->close();



// Sort all events by starting time
usort($schedule, function ($a, $b) {
    return strcmp($a["start_time"], $b["start_time"]);
});

// Detect overlapping schedule events
$scheduleConflicts = [];

for ($i = 0; $i < count($schedule); $i++) {

    for ($j = $i + 1; $j < count($schedule); $j++) {

        if (
            $schedule[$i]["start_time"] < $schedule[$j]["end_time"] &&
            $schedule[$j]["start_time"] < $schedule[$i]["end_time"]
        ) {

            $scheduleConflicts[] = [
                "first" => $schedule[$i]["title"],
                "second" => $schedule[$j]["title"]
            ];
        }
    }
}

function escapeOutput($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, "UTF-8");
}
?>


<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Focus | TaskBloom</title>
    <link rel="stylesheet" href="daily-tasks.css?v=10">

<body>

<div class="dashboard-layout">

    <!-- LEFT SIDEBAR -->
    <aside class="sidebar">

        <div class="sidebar-brand">
            <span class="brand-symbol">✿</span>
            <h2>TaskBloom</h2>
        </div>

        <div class="sidebar-menu">
            <p class="menu-heading">WORKSPACE</p>

            <a href="worker.html" class="sidebar-link">
                <span>⌂</span> Dashboard
            </a>

            <a href="daily-tasks.php" class="sidebar-link active">
                <span>☑</span> My Focus
            </a>

            <a href="teamconnect.php" class="sidebar-link">
                <span>✧</span> TeamConnect
            </a>
        </div>

        <div class="sidebar-bottom">
            <div class="sidebar-moon">☾ ✦</div>
            <p>One step at a time.</p>
            <span>Make today meaningful.</span>
        </div>

    </aside>


    <!-- MAIN DASHBOARD -->
    <main class="main-content">

        <!-- TOP BAR -->
        <header class="topbar">
            <div>
                <span class="topbar-label">YOUR PERSONAL WORKSPACE</span>
                <h2>My Focus</h2>
            </div>

            <div class="today-date">
                <?php echo date("l, F j, Y"); ?>
            </div>
        </header>


        <!-- WELCOME BANNER -->
        <section class="welcome-banner">

            <div class="banner-text">
                <span class="banner-tag">A NEW DAY, A NEW CHANCE ✨</span>

                <h1>Make Today Count!</h1>

                <p>
                    Every little step matters.
                    Focus on what you can do today.
                </p>
            </div>

            <div class="banner-decoration">
                ☾
                <span class="banner-star star-one">✦</span>
                <span class="banner-star star-two">✧</span>
                <span class="banner-star star-three">⋆</span>
            </div>

        </section>


        <!-- PROGRESS SUMMARY -->
        <section class="progress-overview">

            <div class="progress-info">
                <span class="summary-label">TODAY'S PROGRESS</span>

                <div class="progress-number">
                    <strong><?php echo $progress; ?>%</strong>
                    <span>
                        <?php echo $completedTasks; ?> of
                        <?php echo $totalTasks; ?> tasks completed
                    </span>
                </div>

                <div class="progress-track">
                    <div
                        class="progress-fill"
                        style="width: <?php echo $progress; ?>%;">
                    </div>
                </div>
            </div>

            <div class="progress-message">
                <span class="progress-illustration">🌙</span>
                <p>
                    <?php if ($progress === 100 && $totalTasks > 0): ?>
                        Beautiful work! You completed everything today.
                    <?php elseif ($progress > 0): ?>
                        You're making progress. Keep going!
                    <?php else: ?>
                        Your day is waiting for its first little win.
                    <?php endif; ?>
                </p>
            </div>

        </section>


<!-- BLOOM POINTS & LEVEL -->
<section class="bloom-level-section">

    <div class="bloom-icon">✿</div>

    <div class="bloom-info">
        <span class="bloom-label">YOUR BLOOM JOURNEY</span>
        <h2>Level <?php echo $currentLevel; ?></h2>
        <p><?php echo $totalPoints; ?> Bloom Points</p>
    </div>

    <div class="bloom-progress">
        <div class="bloom-progress-text">
            <span>Next Level</span>
            <strong><?php echo $pointsToNextLevel; ?> points to go</strong>
        </div>

        <div class="bloom-track">
            <div class="bloom-fill"
                 style="width: <?php echo $levelProgress; ?>%;">
            </div>
        </div>
    </div>

</section>

<!-- DAYFLOW WORKDAY PLANNER -->
<section class="dayflow-section">

    <div class="section-heading">
        <div>
            <span class="section-eyebrow">YOUR WORKDAY ASSISTANT</span>
            <h2>🕒 DayFlow – Today's Schedule</h2>
        </div>
        <span class="task-count">
            <?php echo count($schedule); ?> Activities
        </span>
    </div>

<?php if (!empty($scheduleConflicts)): ?>

    <div class="dayflow-conflict-warning">
        <strong>⚠️ Schedule Conflict Detected!</strong>

        <p>Some of your activities overlap. Please review your schedule.</p>

        <?php foreach ($scheduleConflicts as $conflict): ?>

            <div class="conflict-item">
                <span>
                    <?php echo escapeOutput($conflict["first"]); ?>
                </span>

                <span> overlaps with </span>

                <strong>
                    <?php echo escapeOutput($conflict["second"]); ?>
                </strong>
            </div>

        <?php endforeach; ?>

    </div>

<?php endif; ?>

    <div class="dayflow-timeline">

        <?php if (empty($schedule)): ?>

            <div class="dayflow-empty">
                <span>🌷</span>
                <h3>Your schedule is clear!</h3>
                <p>Add your weekly routine below to organize your day.</p>
            </div>

        <?php else: ?>

            <?php foreach ($schedule as $item): ?>

                <article class="dayflow-item">

                    <div class="dayflow-time">
                        <strong>
                            <?php echo date("g:i A", strtotime($item["start_time"])); ?>
                        </strong>
                        <span>
                            <?php echo date("g:i A", strtotime($item["end_time"])); ?>
                        </span>
                    </div>

                    <div class="dayflow-details">
                        <span class="dayflow-type">
                            <?php echo escapeOutput($item["schedule_type"]); ?>
                        </span>

                        <h3><?php echo escapeOutput($item["title"]); ?></h3>

                        <?php if (!empty($item["description"])): ?>
                            <p><?php echo escapeOutput($item["description"]); ?></p>
                        <?php endif; ?>

                        <?php if (!empty($item["location"])): ?>
                            <span>📍 <?php echo escapeOutput($item["location"]); ?></span>
                        <?php endif; ?>

                        <small>
                            🔔 Reminder: <?php echo (int)$item["reminder_minutes"]; ?> minutes before
                        </small>
                    </div>

                </article>

            <?php endforeach; ?>

        <?php endif; ?>

    </div>

    <div class="dayflow-forms">

        <!-- WEEKLY ROUTINE FORM -->
        <div class="dayflow-form-card">

            <h3>📅 Add Weekly Routine</h3>
            <p>Set a routine once. It will appear every matching weekday.</p>

            <form method="POST" action="daily-tasks.php">

                <input type="hidden" name="csrf_token"
                       value="<?php echo escapeOutput($_SESSION["daily_task_csrf"]); ?>">

                <input type="hidden" name="action" value="add_routine">

                <label>Routine Title</label>
                <input type="text" name="routine_title"
                       placeholder="e.g. English Class" required>

                <label>Description</label>
                <textarea name="routine_description"
                          placeholder="Add details..."></textarea>

                <label>Day</label>
                <select name="day_of_week" required>
                    <option value="0">Sunday</option>
                    <option value="1">Monday</option>
                    <option value="2">Tuesday</option>
                    <option value="3">Wednesday</option>
                    <option value="4">Thursday</option>
                    <option value="5">Friday</option>
                    <option value="6">Saturday</option>
                </select>

                <label>Start Time</label>
                <input type="time" name="routine_start" required>

                <label>End Time</label>
                <input type="time" name="routine_end" required>

                <label>Location</label>
                <input type="text" name="routine_location"
                       placeholder="e.g. Room 204">

                <label>Reminder</label>
                <select name="routine_reminder">
                    <option value="5">5 minutes before</option>
                    <option value="15" selected>15 minutes before</option>
                    <option value="30">30 minutes before</option>
                </select>

                <button type="submit">+ Save Weekly Routine</button>

            </form>

        </div>


       

    </div>

</section>

        <!-- MAIN WORK AREA -->
        <div class="focus-workspace">

            <!-- TASK LIST -->
            <section class="task-list-section">

                <div class="section-heading">
                    <div>
                        <span class="section-eyebrow">YOUR DAILY PLAN</span>
                        <h2>Today's Tasks</h2>
                    </div>

                    <span class="task-count">
                        <?php echo $totalTasks; ?> Tasks
                    </span>
                </div>

                <?php if (empty($tasks)): ?>

                    <div class="empty-state">
                        <div class="empty-illustration">🐈‍⬛</div>
                        <h3>Your day is still a blank page!</h3>
                        <p>Add your first task and start making progress.</p>
                    </div>

                <?php else: ?>

                    <div class="task-list">

                        <?php foreach ($tasks as $task): ?>

                            <article class="task-card <?php echo $task["status"] === "completed" ? "completed" : ""; ?>">

                                <div class="task-details">

                                    <h3>
                                        <?php echo escapeOutput($task["title"]); ?>
                                    </h3>

                                    <?php if (!empty($task["description"])): ?>
                                        <p>
                                            <?php echo escapeOutput($task["description"]); ?>
                                        </p>
                                    <?php endif; ?>

                                    <div class="task-meta">

                                        <span class="priority <?php echo escapeOutput($task["priority"]); ?>">
                                            <?php echo ucfirst(escapeOutput($task["priority"])); ?> Priority
                                        </span>

                                        <?php if ($task["original_date"] !== $today): ?>
                                            <span class="carried-label">
                                                Carried forward
                                            </span>
                                        <?php endif; ?>

                                    </div>

                                </div>

                                <form method="POST" action="daily-tasks.php">

                                    <input
                                        type="hidden"
                                        name="csrf_token"
                                        value="<?php echo escapeOutput($_SESSION["daily_task_csrf"]); ?>"
                                    >

                                    <input type="hidden" name="action" value="toggle">

                                    <input
                                        type="hidden"
                                        name="task_id"
                                        value="<?php echo (int)$task["id"]; ?>"
                                    >

                                    <?php if ($task["status"] === "completed"): ?>

                                        <input type="hidden" name="new_status" value="pending">

                                        <button type="submit" class="reopen-button">
                                            Reopen
                                        </button>

                                    <?php else: ?>

                                        <input type="hidden" name="new_status" value="completed">

                                        <button type="submit" class="complete-button">
                                            ✓ Complete
                                        </button>

                                    <?php endif; ?>

                                </form>

                            </article>

                        <?php endforeach; ?>

                    </div>

                <?php endif; ?>

            </section>


            <!-- ADD TASK AREA -->
            <aside class="add-task-section">

                <div class="add-task-heading">
                    <span class="section-eyebrow">PLAN SOMETHING</span>
                    <h2>Add a Task</h2>
                    <p>Write down what you want to accomplish today.</p>
                </div>

                <?php if ($message !== ""): ?>
                    <p class="error-message">
                        <?php echo escapeOutput($message); ?>
                    </p>
                <?php endif; ?>

                <form method="POST" action="daily-tasks.php" class="add-task-form">

                    <input
                        type="hidden"
                        name="csrf_token"
                        value="<?php echo escapeOutput($_SESSION["daily_task_csrf"]); ?>"
                    >

                    <input type="hidden" name="action" value="add">

                    <label for="title">Task Title</label>

                    <input
                        type="text"
                        id="title"
                        name="title"
                        maxlength="255"
                        placeholder="What needs to be done?"
                        required
                    >

                    <label for="description">Description</label>

                    <textarea
                        id="description"
                        name="description"
                        placeholder="Add a little detail..."
                    ></textarea>

                    <label for="priority">Priority</label>

                    <select id="priority" name="priority">
                        <option value="low">Low</option>
                        <option value="medium" selected>Medium</option>
                        <option value="high">High</option>
                    </select>

                    <button type="submit" class="add-task-button">
                        + Add Task
                    </button>

                </form>

                <div class="focus-note">
                    <span>✧</span>
                    <p>Small progress is still progress.</p>
                </div>

            </aside>

        </div>


        <footer class="dashboard-footer">
            Made with 💜 by TaskBloom
        </footer>

    </main>

</div>

</body>
</html>
