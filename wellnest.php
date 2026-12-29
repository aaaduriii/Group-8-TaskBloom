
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

$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $water = max(0, min(30, (int)($_POST["water_glasses"] ?? 0)));
    $sleep = max(0, min(24, (float)($_POST["sleep_hours"] ?? 0)));
    $steps = max(0, min(200000, (int)($_POST["steps"] ?? 0)));

    $exercise = isset($_POST["exercise_done"]) ? 1 : 0;
    $meditation = isset($_POST["meditation_done"]) ? 1 : 0;
    $mindful = isset($_POST["mindful_break_done"]) ? 1 : 0;

    $notes = trim($_POST["notes"] ?? "");

    $stmt = $conn->prepare(
        "INSERT INTO worker_wellness_logs
        (user_id, log_date, water_glasses, sleep_hours,
         steps, exercise_done, meditation_done,
         mindful_break_done, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        water_glasses = VALUES(water_glasses),
        sleep_hours = VALUES(sleep_hours),
        steps = VALUES(steps),
        exercise_done = VALUES(exercise_done),
        meditation_done = VALUES(meditation_done),
        mindful_break_done = VALUES(mindful_break_done),
        notes = VALUES(notes)"
    );

    if ($stmt) {
        $stmt->bind_param(
            "isidiiiis",
            $userId,
            $today,
            $water,
            $sleep,
            $steps,
            $exercise,
            $meditation,
            $mindful,
            $notes
        );

        if ($stmt->execute()) {
            header("Location: wellnest.php?saved=1");
            exit;
        }

        $message = "Could not save your wellness record.";
        $stmt->close();
    } else {
        $message = "Database error. Please try again.";
    }
}

if (isset($_GET["saved"])) {
    $message = "Your daily wellness progress has been saved! 🌸";
}

$stmt = $conn->prepare(
    "SELECT * FROM worker_wellness_logs
     WHERE user_id = ? AND log_date = ?"
);

$stmt->bind_param("is", $userId, $today);
$stmt->execute();

$result = $stmt->get_result();
$wellness = $result->fetch_assoc();

$stmt->close();

$water = (int)($wellness["water_glasses"] ?? 0);
$sleep = (float)($wellness["sleep_hours"] ?? 0);
$steps = (int)($wellness["steps"] ?? 0);

$exercise = (int)($wellness["exercise_done"] ?? 0);
$meditation = (int)($wellness["meditation_done"] ?? 0);
$mindful = (int)($wellness["mindful_break_done"] ?? 0);

$notes = $wellness["notes"] ?? "";

// Calculate daily goal progress
$waterPercent = min(100, round(($water / 8) * 100));
$sleepPercent = min(100, round(($sleep / 8) * 100));
$stepsPercent = min(100, round(($steps / 8000) * 100));

$waterRemaining = max(0, 8 - $water);
$sleepRemaining = max(0, 8 - $sleep);
$stepsRemaining = max(0, 8000 - $steps);

$fullName = htmlspecialchars(
    $_SESSION["full_name"] ?? "Creative Soul",
    ENT_QUOTES,
    "UTF-8"
);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>WellNest | TaskBloom</title>

    <link rel="stylesheet" href="wellnest.css">
</head>

<body>

<div class="wellnest-container">

    <header class="wellnest-header">
        <a href="my-focus.php">← My Focus</a>
        <span>🌸 TASKBLOOM</span>
    </header>

    <section class="wellnest-welcome">
        <div>
            <p class="wellnest-eyebrow">A LITTLE CARE FOR YOURSELF</p>
            <h1>WellNest 🌷</h1>
            <p>
                Hello, <?php echo $fullName; ?>!
                Take a moment to care for yourself today.
            </p>
        </div>

        <div class="wellnest-decoration">🧸</div>
    </section>

    <?php if ($message !== ""): ?>
        <div class="wellnest-message">
            <?php echo htmlspecialchars($message); ?>
        </div>
    <?php endif; ?>

    <div class="wellnest-date">
        📅 <?php echo date("l, F j, Y"); ?>
    </div>

    <form method="POST" action="wellnest.php">

        <section class="wellness-grid">

            <div class="wellness-card water-card">
                <span class="wellness-icon">💧</span>
                <h3>Water Tracker</h3>
                <p>Daily goal: 8 glasses</p>

                <input
                    type="number"
                    name="water_glasses"
                    min="0"
                    max="30"
                    value="<?php echo $water; ?>"
                    required
                >

                <span class="unit">Glasses of water</span>

                <div class="wellness-progress">
                    <div class="progress-info">
                        <span>Daily Progress</span>
                        <strong><?php echo $waterPercent; ?>%</strong>
                    </div>

                    <div class="progress-track">
                        <div class="progress-fill water-fill"
                             style="width: <?php echo $waterPercent; ?>%">
                        </div>
                    </div>

                    <p class="goal-status">
                        <?php if ($water >= 8): ?>
                            🌸 Goal Achieved!
                        <?php else: ?>
                            <?php echo $waterRemaining; ?> more glasses to reach your goal.
                        <?php endif; ?>
                    </p>
                </div>
            </div>

            <div class="wellness-card sleep-card">
                <span class="wellness-icon">😴</span>
                <h3>Sleep Tracker</h3>
                <p>Daily goal: 8 hours</p>

                <input
                    type="number"
                    name="sleep_hours"
                    min="0"
                    max="24"
                    step="0.5"
                    value="<?php echo $sleep; ?>"
                    required
                >

                <span class="unit">Hours of sleep</span>

                <div class="wellness-progress">
                    <div class="progress-info">
                        <span>Daily Progress</span>
                        <strong><?php echo $sleepPercent; ?>%</strong>
                    </div>

                    <div class="progress-track">
                        <div class="progress-fill sleep-fill"
                             style="width: <?php echo $sleepPercent; ?>%">
                        </div>
                    </div>

                    <p class="goal-status">
                        <?php if ($sleep >= 8): ?>
                            🌸 Goal Achieved!
                        <?php else: ?>
                            <?php echo $sleepRemaining; ?> more hours to reach your goal.
                        <?php endif; ?>
                    </p>
                </div>
            </div>

            <div class="wellness-card walking-card">
                <span class="wellness-icon">🚶</span>
                <h3>Walking Tracker</h3>
                <p>Daily goal: 8,000 steps</p>

                <input
                    type="number"
                    name="steps"
                    min="0"
                    max="200000"
                    value="<?php echo $steps; ?>"
                    required
                >

                <span class="unit">Steps walked</span>

                <div class="wellness-progress">
                    <div class="progress-info">
                        <span>Daily Progress</span>
                        <strong><?php echo $stepsPercent; ?>%</strong>
                    </div>

                    <div class="progress-track">
                        <div class="progress-fill steps-fill"
                             style="width: <?php echo $stepsPercent; ?>%">
                        </div>
                    </div>

                    <p class="goal-status">
                        <?php if ($steps >= 8000): ?>
                            🌸 Goal Achieved!
                        <?php else: ?>
                            <?php echo number_format($stepsRemaining); ?> more steps to reach your goal.
                        <?php endif; ?>
                    </p>
                </div>
            </div>

        </section>

        <section class="selfcare-section">
            <h2>My Self-care Checklist 🌸</h2>
            <p>Small habits make a lovely day.</p>

            <label class="selfcare-item">
                <input type="checkbox" name="exercise_done"
                    <?php echo $exercise ? "checked" : ""; ?>>
                <span>🏃 I did some exercise</span>
            </label>

            <label class="selfcare-item">
                <input type="checkbox" name="meditation_done"
                    <?php echo $meditation ? "checked" : ""; ?>>
                <span>🧘 I took time for meditation</span>
            </label>

            <label class="selfcare-item">
                <input type="checkbox" name="mindful_break_done"
                    <?php echo $mindful ? "checked" : ""; ?>>
                <span>🌿 I took a mindful break</span>
            </label>
        </section>

        <section class="wellness-notes">
            <h2>Today's Little Notes 💌</h2>

            <textarea
                name="notes"
                placeholder="How are you feeling today? Write something for yourself..."
            ><?php echo htmlspecialchars($notes); ?></textarea>
        </section>

        <button type="submit" class="wellness-save">
            Save Today's Wellness 🌷
        </button>

    </form>

    <footer class="wellnest-footer">
        Take care of yourself, one little habit at a time. 💗
    </footer>

</div>

</body>
</html>
