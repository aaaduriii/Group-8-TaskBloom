
<?php
session_start();

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "worker"
) {
    header("Location: login.html");
    exit;
}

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
    <title>My Focus | TaskBloom</title>
    <link rel="stylesheet" href="my-focus.css">
</head>

<body>

<div class="focus-dashboard">

    <header class="focus-header">
        <div>
            <h2>TaskBloom 🌸</h2>
            <p>MY FOCUS · PERSONAL LIFE HUB</p>
        </div>

        <a href="worker.html" class="back-link">← Workspace</a>
    </header>

    <main class="focus-main">

        <section class="focus-welcome">
            <span>YOUR PERSONAL SPACE</span>

            <h1>Hello, <?php echo $fullName; ?>! 🌿</h1>

            <p>
                Your work matters. Your life matters too.
                Keep everything important organized in one place.
            </p>
        </section>

        <section class="focus-section">

            <div class="focus-section-heading">
                <span>YOUR PERSONAL TOOLKIT</span>
                <h2>Make room for what matters.</h2>
            </div>

            <div class="focus-grid">

                <a href="daily-tasks.php" class="focus-card daybloom">
                    <div class="focus-icon">🌸</div>
                    <span class="focus-tag">DAILY PLANNING</span>
                    <h3>DayBloom</h3>
                    <p>Daily assistant, tasks, schedule and reminders.</p>
                    <span class="focus-arrow">Open DayBloom →</span>
                </a>

                <a href="daymark.php" class="focus-card daymark">
                    <div class="focus-icon">📅</div>
                    <span class="focus-tag">IMPORTANT DATES</span>
                    <h3>Daymark</h3>
                    <p>Birthdays, anniversaries and life-event countdowns.</p>
                    <span class="focus-arrow">Open Daymark →</span>
                </a>

                <a href="skybloom.php" class="focus-card skybloom">
                    <div class="focus-icon">🌤️</div>
                    <span class="focus-tag">DAILY WEATHER</span>
                    <h3>SkyBloom</h3>
                    <p>Weather updates to help plan your day.</p>
                    <span class="focus-arrow">Open SkyBloom →</span>
                </a>

                <a href="salahsync.php" class="focus-card salahsync">
                    <div class="focus-icon">🕌</div>
                    <span class="focus-tag">DAILY PRAYERS</span>
                    <h3>SalahSync</h3>
                    <p>Prayer timings and daily prayer tracking.</p>
                    <span class="focus-arrow">Open SalahSync →</span>
                </a>

                <a href="wellnest.php" class="focus-card wellnest">
                    <div class="focus-icon">💗</div>
                    <span class="focus-tag">PERSONAL WELLNESS</span>
                    <h3>WellNest</h3>
                    <p>Track water, sleep, walking and healthy habits.</p>
                    <span class="focus-arrow">Open WellNest →</span>
                </a>

                
<a href="worknest.php" class="focus-card worknest">
    <div class="focus-icon">💼</div>
    <span class="focus-tag">WORK & PRODUCTIVITY</span>
    <h3>WorkNest</h3>
    <p>Focus better, enjoy peaceful sounds and organize your useful resources.</p>
    <span class="focus-arrow">Open WorkNest →</span>
</a>


            </div>

        </section>

        <section class="focus-quote">
            <span>💜</span>
            <p>
                Build a life where your responsibilities have a place
                and your important moments are never forgotten.
            </p>
        </section>

    </main>

    <footer class="focus-footer">
        TaskBloom · Make every part of life count.
    </footer>

</div>

</body>
</html>
