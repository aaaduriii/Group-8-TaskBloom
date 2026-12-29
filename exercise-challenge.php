
<?php
session_start();

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "personal"
) {
    header("Location: login.html");
    exit;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Exercise Challenge | TaskBloom</title>

    <link rel="stylesheet" href="exercise-challenge.css">
</head>

<body>

    <main class="exercise-page">

        <a href="personal.php" class="back-link">
            ← Back to Dashboard
        </a>

        <header class="exercise-header">
            <h1>🌸 My Exercise Challenge</h1>
            <p>Small steps every day make a difference.</p>
        </header>

        <section class="exercise-goal-card">

            <h2>🎯 Set Your Challenge</h2>

            <div class="goal-inputs">

                <div>
                    <label for="exerciseTargetDays">
                        Challenge Duration (Days)
                    </label>

                    <input
                        type="number"
                        id="exerciseTargetDays"
                        min="1"
                        placeholder="Example: 21"
                    >
                </div>

                <div>
                    <label for="exerciseDailyMinutes">
                        Daily Exercise (Minutes)
                    </label>

                    <input
                        type="number"
                        id="exerciseDailyMinutes"
                        min="1"
                        placeholder="Example: 25"
                    >
                </div>

            </div>

            <button id="startExerciseGoal">
                Start My Challenge 🌷
            </button>

            <p id="exerciseGoalMessage"></p>

        </section>

        <section class="exercise-progress-card">

            <h2>🌱 My Progress</h2>

            <div class="progress-details">
                <p>Completed Days: <span id="exerciseCompletedDays">0</span></p>
                <p>Remaining Days: <span id="exerciseRemainingDays">0</span></p>
            </div>

            <div class="progress-bar">
                <div id="exerciseProgressFill"></div>
            </div>

            <p id="exerciseProgressText">0% completed</p>

        </section>
        
<section class="exercise-calendar-card">

    <h2>🗓️ My Exercise Calendar</h2>

    <p>Track your daily exercise journey 🌷</p>

    <div id="exerciseCalendar"></div>

    <div class="calendar-legend">
        <span>🌸 Completed</span>
        <span>💔 Missed</span>
        <span>💜 Today</span>
    </div>

</section>


   

        <section class="exercise-timer-card">

            <h2>⏱️ Daily Exercise Timer</h2>

<div id="exerciseDateRange">
    📅 Challenge Period
</div>

<div id="exerciseDayLabel">
    🌷 DAY 1 OF 21
</div>

            <div id="exerciseTimer">00:00</div>

            <p id="exerciseTimerMessage">
                Set your challenge to begin.
            </p>

            <div class="timer-buttons">

                <button id="startExerciseTimer">
                    ▶ Start
                </button>

                <button id="pauseExerciseTimer">
                    ⏸ Pause
                </button>

                <button id="resetExerciseTimer">
                    ↻ Reset
                </button>

            </div>

        </section>

        <!-- Workout Music Corner -->
        <section class="exercise-music-card">

            <h2>🎧 Workout Music Corner</h2>

            <p>Enjoy some relaxing music while exercising!</p>

            <div class="youtube-player">
                <iframe
                    src="https://www.youtube.com/embed/QR3lp0ptpy8"
                    title="Workout Music"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerpolicy="strict-origin-when-cross-origin"
                    allowfullscreen>
                </iframe>
            </div>

        </section>

    </main>

    <script>
        const exerciseUserId = <?php echo (int) $_SESSION["user_id"]; ?>;
    </script>

    <script src="exercise-challenge.js"></script>

</body>
</html>
