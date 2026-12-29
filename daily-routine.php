
<?php
session_start();

if (!isset($_SESSION["user_id"])) {
    header("Location: login.html");
    exit;
}

if (!isset($_SESSION["category"]) || $_SESSION["category"] !== "student") {
    header("Location: login.html");
    exit;
}

$dailyTasks = [
    "wake_up" => "Wake up on time",
    "make_bed" => "Make my bed",
    "freshen_up" => "Freshen up",
    "breakfast" => "Have breakfast",
    "attend_classes" => "Attend classes",
    "study" => "Study and revise lessons",
    "assignments" => "Complete assignments",
    "exercise" => "Exercise or take a walk",
    "drink_water" => "Drink enough water",
    "prepare_tomorrow" => "Prepare for tomorrow",
    "sleep" => "Sleep on time"
];

$prayers = [
    "fajr" => "Fajr",
    "dhuhr" => "Dhuhr",
    "asr" => "Asr",
    "maghrib" => "Maghrib",
    "isha" => "Isha"
];
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Daily Routine | TaskBloom</title>

    <link rel="stylesheet" href="daily-routine.css">
</head>

<body>

    <main class="routine-container">

        <header class="routine-header">
            <a href="student.html" class="back-link">
                ← Back to Dashboard
            </a>

            <h1>My Daily Routine 🌸</h1>

            <p>Build healthy habits, one day at a time.</p>

            <p id="currentDate"></p>
        </header>

        <section class="progress-section">

            <h2>My Progress</h2>

            <div class="progress-grid">

                <div class="progress-card">
                    <h3>Weekly</h3>
                    <p id="weeklyProgress">Loading...</p>
                </div>

                <div class="progress-card">
                    <h3>Monthly</h3>
                    <p id="monthlyProgress">Loading...</p>
                </div>

                <div class="progress-card">
                    <h3>Yearly</h3>
                    <p id="yearlyProgress">Loading...</p>
                </div>

            </div>
        </section>

        <section class="routine-section">

            <h2>Today's Checklist</h2>

            <p>Tick each activity when you complete it.</p>

            <div class="task-list">

                <?php foreach ($dailyTasks as $key => $task): ?>

                    <label class="task-item">
                        <input
                            type="checkbox"
                            class="routine-checkbox"
                            data-task-key="<?php echo htmlspecialchars($key); ?>"
                        >

                        <span>
                            <?php echo htmlspecialchars($task); ?>
                        </span>
                    </label>

                <?php endforeach; ?>

            </div>

        </section>

        <section class="routine-section prayer-section">

            <h2>My Daily Prayers 🤍</h2>

            <p>Complete your five daily prayers.</p>
            <p data-prayer-status>
    Waiting for location...
</p>
            <div class="task-list">

                <?php foreach ($prayers as $key => $prayer): ?>

                    <label class="task-item prayer-item">

                        <input
                            type="checkbox"
                            class="routine-checkbox"
                            data-task-key="<?php echo htmlspecialchars($key); ?>"
                        >

                        <span>
                            <?php echo htmlspecialchars($prayer); ?>
                        </span>

                        <span class="prayer-time"
      data-prayer-time="<?php echo htmlspecialchars(ucfirst($key)); ?>">
    Loading...
</span>

                    </label>

                <?php endforeach; ?>

            </div>

        </section>

    </main>
<script src="prayer-time.js"></script>
<script src="daily-routine.js"></script>
    

</body>
</html>
