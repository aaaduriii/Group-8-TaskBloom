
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

// Save completed focus session
if ($_SERVER["REQUEST_METHOD"] === "POST" &&
    ($_POST["action"] ?? "") === "save_session") {

    header("Content-Type: application/json");

    $duration = max(1, min(180, (int)($_POST["duration"] ?? 0)));
    $sessionType = ($_POST["session_type"] ?? "") === "custom"
        ? "custom"
        : "pomodoro";

    $startedAt = $_POST["started_at"] ?? "";
    $dateTime = DateTime::createFromFormat("Y-m-d H:i:s", $startedAt);

    if (!$dateTime || $dateTime->format("Y-m-d H:i:s") !== $startedAt) {
        $startedAt = date("Y-m-d H:i:s");
    }

    $stmt = $conn->prepare(
        "INSERT INTO worker_focus_sessions
        (user_id, session_type, duration_minutes, completed, started_at)
        VALUES (?, ?, ?, 1, ?)"
    );

    if (!$stmt) {
        echo json_encode([
            "success" => false,
            "message" => "Database error."
        ]);
        exit;
    }

    $stmt->bind_param(
        "isis",
        $userId,
        $sessionType,
        $duration,
        $startedAt
    );

    if ($stmt->execute()) {
        echo json_encode(["success" => true]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Could not save your focus session."
        ]);
    }

    $stmt->close();
    exit;
}

// Today's focus summary
$stmt = $conn->prepare(
    "SELECT COUNT(*) AS total_sessions,
            COALESCE(SUM(duration_minutes), 0) AS total_minutes
     FROM worker_focus_sessions
     WHERE user_id = ?
       AND DATE(started_at) = ?
       AND completed = 1"
);

$stmt->bind_param("is", $userId, $today);
$stmt->execute();

$summary = $stmt->get_result()->fetch_assoc();
$stmt->close();

$totalSessions = (int)($summary["total_sessions"] ?? 0);
$totalMinutes = (int)($summary["total_minutes"] ?? 0);

// Recent completed sessions
$stmt = $conn->prepare(
    "SELECT session_type, duration_minutes, started_at
     FROM worker_focus_sessions
     WHERE user_id = ? AND completed = 1
     ORDER BY id DESC
     LIMIT 5"
);

$stmt->bind_param("i", $userId);
$stmt->execute();

$recentSessions = $stmt->get_result();
$sessionRows = [];

while ($row = $recentSessions->fetch_assoc()) {
    $sessionRows[] = $row;
}

$stmt->close();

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

    <title>Focus Studio | WorkNest</title>

    <link rel="stylesheet" href="focus-studio.css">
</head>

<body>

<div class="studio-container">

    <header class="studio-header">
        <a href="worknest.php">← WorkNest</a>
        <span>🌸 TASKBLOOM</span>
    </header>

    <section class="studio-welcome">
        <div>
            <p class="studio-eyebrow">YOUR QUIET PRODUCTIVITY SPACE</p>
            <h1>Focus Studio 🎧</h1>
            <p>
                Hello, <?php echo $fullName; ?>!
                Take a breath, settle in and focus on one thing at a time.
            </p>
        </div>
        <div class="studio-decoration">☁️</div>
    </section>

    <section class="studio-stats">
        <div class="studio-stat">
            <span>🍅</span>
            <div>
                <strong><?php echo $totalSessions; ?></strong>
                <small>Sessions today</small>
            </div>
        </div>

        <div class="studio-stat">
            <span>⏱️</span>
            <div>
                <strong><?php echo $totalMinutes; ?> min</strong>
                <small>Focus time today</small>
            </div>
        </div>
    </section>

    <section class="timer-section">

        <div class="timer-heading">
            <p class="studio-eyebrow">LET'S GET IN THE ZONE</p>
            <h2>Your Focus Timer</h2>
        </div>

        <div class="timer-modes">
            <button type="button" class="mode-button active" data-mode="pomodoro">
                🍅 Pomodoro
            </button>

            <button type="button" class="mode-button" data-mode="custom">
                ✨ Custom
            </button>
        </div>

        <div class="timer-circle">
            <div class="timer-display" id="timerDisplay">25:00</div>
            <p id="timerStatus">Ready when you are 🌷</p>
        </div>

        <div class="custom-duration" id="customDuration">
            <label for="customMinutes">Choose focus time (minutes)</label>
            <input
                type="number"
                id="customMinutes"
                min="1"
                max="180"
                value="30"
            >
        </div>

        <div class="timer-controls">
            <button type="button" id="startButton" class="timer-start">
                ▶ Start Focus
            </button>

            <button type="button" id="pauseButton" class="timer-secondary">
                ⏸ Pause
            </button>

            <button type="button" id="resetButton" class="timer-secondary">
                ↻ Reset
            </button>
        </div>

    </section>

    <section class="ambient-section">
        <p class="studio-eyebrow">SET YOUR ATMOSPHERE</p>
        <h2>Ambient Sounds 🎵</h2>
        <p class="ambient-description">
            A peaceful background can make focusing feel easier.
        </p>

       <div class="sound-buttons">

    <button type="button" class="sound-button" data-sound="piano">
        🎹 Soft Piano
    </button>

    <button type="button" class="sound-button" data-sound="delta">
        🌙 Delta Waves
    </button>

    <button type="button" class="sound-button" data-sound="waterfall">
        🌊 Waterfall
    </button>

    <button type="button" class="sound-button" data-sound="birds">
        🐦 Waterfall & Birds
    </button>

</div>

<p class="sound-status" id="soundStatus">
    Sound is off.
</p>
<div class="youtube-sound-box">
    <h3>🎵 Your Favourite Ambient Sound</h3>
    <iframe
        src="https://www.youtube-nocookie.com/embed/hrHUcvBRTnU"
        title="Focus Ambient Sound"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen>
    </iframe>
</div>
</section>

    <section class="history-section">
        <p class="studio-eyebrow">YOUR PROGRESS</p>
        <h2>Recent Focus Sessions 📖</h2>

        <?php if (count($sessionRows) > 0): ?>

            <div class="session-list">

                <?php foreach ($sessionRows as $session): ?>

                    <div class="session-item">
                        <span>
                            <?php echo $session["session_type"] === "pomodoro"
                                ? "🍅 Pomodoro"
                                : "✨ Custom Focus"; ?>
                        </span>

                        <strong>
                            <?php echo (int)$session["duration_minutes"]; ?> min
                        </strong>

                        <small>
                            <?php echo date(
                                "M j, g:i A",
                                strtotime($session["started_at"])
                            ); ?>
                        </small>
                    </div>

                <?php endforeach; ?>

            </div>

        <?php else: ?>

            <div class="empty-history">
                🌱 No focus sessions yet. Your first session starts here!
            </div>

        <?php endif; ?>

    </section>

    <footer class="studio-footer">
        Little by little, a little becomes a lot. 💗
    </footer>

</div>

<script src="focus-studio.js"></script>

</body>
</html>
