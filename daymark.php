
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

$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $title = trim($_POST["title"] ?? "");
    $eventType = $_POST["event_type"] ?? "important";
    $eventDate = $_POST["event_date"] ?? "";
    $repeatYearly = isset($_POST["repeat_yearly"]) ? 1 : 0;
    $reminderDays = (int) ($_POST["reminder_days"] ?? 1);
    $notes = trim($_POST["notes"] ?? "");

    $allowedTypes = ["birthday", "anniversary", "important"];

    if (
        $title !== "" &&
        in_array($eventType, $allowedTypes, true) &&
        $eventDate !== "" &&
        $reminderDays >= 0 &&
        $reminderDays <= 30
    ) {
        $stmt = $conn->prepare(
            "INSERT INTO worker_daymarks
            (user_id, title, event_type, event_date,
             repeat_yearly, reminder_days, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)"
        );

        if ($stmt) {
            $stmt->bind_param(
                "isssiis",
                $userId,
                $title,
                $eventType,
                $eventDate,
                $repeatYearly,
                $reminderDays,
                $notes
            );

            if ($stmt->execute()) {
                header("Location: daymark.php?saved=1");
                exit;
            }

            $message = "Could not save this event.";
            $stmt->close();
        } else {
            $message = "Database error. Please try again.";
        }
    } else {
        $message = "Please enter valid event information.";
    }
}

if (isset($_GET["saved"])) {
    $message = "Your special date has been saved! 💗";
}

$stmt = $conn->prepare(
    "SELECT * FROM worker_daymarks
     WHERE user_id = ?
     ORDER BY event_date ASC"
);
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

$events = [];

while ($row = $result->fetch_assoc()) {
    $date = new DateTime($row["event_date"]);
    $today = new DateTime(date("Y-m-d"));

    if ($row["repeat_yearly"]) {
        $date->setDate(
            (int) date("Y", strtotime("today")),
            (int) $date->format("m"),
            (int) $date->format("d")
        );

        if ($date < $today) {
            $date->modify("+1 year");
        }
    }

    $row["next_date"] = $date->format("Y-m-d");
    $row["days_left"] = (int) $today->diff($date)->format("%r%a");

    $events[] = $row;
}

usort($events, function ($a, $b) {
    return strcmp($a["next_date"], $b["next_date"]);
});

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
    <title>Daymark | TaskBloom</title>
    <link rel="stylesheet" href="daymark.css">
</head>
<body>

<div class="daymark-container">

    <header class="daymark-header">
        <a href="my-focus.php" class="back-link">← My Focus</a>
        <span>🌸 TASKBLOOM</span>
    </header>

    <section class="daymark-welcome">
        <div>
            <p class="eyebrow">YOUR SPECIAL MOMENTS</p>
            <h1>Daymark 💝</h1>
            <p>Never miss a date that matters to you, <?php echo $fullName; ?>.</p>
        </div>
        <div class="welcome-icon">🎀</div>
    </section>

    <?php if ($message !== ""): ?>
        <div class="daymark-message">
            <?php echo htmlspecialchars($message); ?>
        </div>
    <?php endif; ?>

    <section class="daymark-form-card">
        <h2>＋ Add a Special Date</h2>
        <p>Save birthdays, anniversaries and meaningful moments.</p>

        <form method="POST" action="daymark.php">

            <label>Event Name</label>
            <input type="text" name="title"
                   placeholder="e.g. Mom's Birthday" required>

            <label>Event Type</label>
            <select name="event_type" required>
                <option value="birthday">🎂 Birthday</option>
                <option value="anniversary">💍 Anniversary</option>
                <option value="important">💗 Important Date</option>
            </select>

            <label>Date</label>
            <input type="date" name="event_date" required>

            <label>Reminder Before</label>
            <select name="reminder_days">
                <option value="0">On the day</option>
                <option value="1" selected>1 day before</option>
                <option value="3">3 days before</option>
                <option value="7">1 week before</option>
                <option value="14">2 weeks before</option>
                <option value="30">1 month before</option>
            </select>

            <label class="repeat-option">
                <input type="checkbox" name="repeat_yearly" checked>
                Repeat every year
            </label>

            <label>Notes (Optional)</label>
            <textarea name="notes"
                      placeholder="Add a little note about this day..."></textarea>

            <button type="submit">Save This Moment 💗</button>

        </form>
    </section>

    <section class="daymark-events">
        <h2>Upcoming Moments ✨</h2>

        <?php if (empty($events)): ?>
            <div class="empty-state">
                <span>🌷</span>
                <h3>Your calendar is waiting!</h3>
                <p>Add your first special date above.</p>
            </div>
        <?php else: ?>

            <div class="event-grid">

                <?php foreach ($events as $event): ?>
                    <article class="event-card">

                        <div class="event-card-top">
                            <span>
                                <?php
                                echo $event["event_type"] === "birthday"
                                    ? "🎂"
                                    : ($event["event_type"] === "anniversary"
                                        ? "💍" : "💗");
                                ?>
                            </span>

                            <span class="event-type">
                                <?php echo ucfirst($event["event_type"]); ?>
                            </span>
                        </div>

                        <h3>
                            <?php echo htmlspecialchars($event["title"]); ?>
                        </h3>

                        <p class="event-date">
                            <?php echo date("F j, Y", strtotime($event["next_date"])); ?>
                        </p>

                        <div class="countdown">
                            <?php if ($event["days_left"] === 0): ?>
                                🎉 Today is the day!
                            <?php else: ?>
                                <strong><?php echo $event["days_left"]; ?></strong>
                                days to go
                            <?php endif; ?>
                        </div>

                        <?php if (!empty($event["notes"])): ?>
                            <p class="event-notes">
                                <?php echo nl2br(htmlspecialchars($event["notes"])); ?>
                            </p>
                        <?php endif; ?>

                        <p class="reminder-info">
                            🔔 Reminder: <?php echo (int) $event["reminder_days"]; ?>
                            days before
                        </p>

                    </article>
                <?php endforeach; ?>

            </div>

        <?php endif; ?>
    </section>

</div>

</body>
</html>
