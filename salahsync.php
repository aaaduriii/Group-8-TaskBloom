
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
    <title>SalahSync | TaskBloom</title>
    <link rel="stylesheet" href="salahsync.css">
</head>

<body>

<div class="salah-container">

    <header class="salah-header">
        <a href="my-focus.php">← My Focus</a>
        <span>🌸 TASKBLOOM</span>
    </header>

    <section class="salah-welcome">
        <div>
            <p class="salah-eyebrow">YOUR DAILY SPIRITUAL ROUTINE</p>
            <h1>SalahSync 🕌</h1>
            <p>Hello, <?php echo $fullName; ?>! Stay connected with your five daily prayers.</p>
        </div>
        <div class="salah-decoration">🌙</div>
    </section>

    <section class="salah-date-card">
        <p>TODAY'S PRAYER SCHEDULE</p>
        <h2 id="salahDate">Loading date...</h2>
        <p id="salahLocation">Finding your location...</p>
    </section>

    <section class="next-prayer-card">
        <p>NEXT PRAYER</p>
        <h2 id="nextPrayer">Calculating...</h2>
        <p id="nextPrayerCountdown">Please wait for prayer timings.</p>
    </section>

    <section class="prayer-progress">
        <div class="progress-heading">
            <h2>My Daily Progress 🌸</h2>
            <strong id="prayerCount">0 / 5</strong>
        </div>

        <div class="progress-track">
            <div class="progress-fill" id="prayerProgressFill"></div>
        </div>

        <p id="progressMessage">Your daily prayer journey starts here.</p>
    </section>

    <section class="prayer-list">

        <h2>Five Daily Prayers</h2>

        <div class="prayer-card">
            <div class="prayer-icon">🌅</div>
            <div class="prayer-info">
                <h3>Fajr</h3>
                <p data-prayer-status="Fajr">Daily prayer</p>
            </div>
            <strong data-prayer-time="Fajr">--:--</strong>
            <label class="prayer-check">
                <input type="checkbox" class="prayer-done" data-prayer="Fajr">
                <span>Done</span>
            </label>
        </div>

        <div class="prayer-card">
            <div class="prayer-icon">☀️</div>
            <div class="prayer-info">
                <h3>Dhuhr</h3>
                <p data-prayer-status="Dhuhr">Daily prayer</p>
            </div>
            <strong data-prayer-time="Dhuhr">--:--</strong>
            <label class="prayer-check">
                <input type="checkbox" class="prayer-done" data-prayer="Dhuhr">
                <span>Done</span>
            </label>
        </div>

        <div class="prayer-card">
            <div class="prayer-icon">🌤️</div>
            <div class="prayer-info">
                <h3>Asr</h3>
                <p data-prayer-status="Asr">Daily prayer</p>
            </div>
            <strong data-prayer-time="Asr">--:--</strong>
            <label class="prayer-check">
                <input type="checkbox" class="prayer-done" data-prayer="Asr">
                <span>Done</span>
            </label>
        </div>

        <div class="prayer-card">
            <div class="prayer-icon">🌇</div>
            <div class="prayer-info">
                <h3>Maghrib</h3>
                <p data-prayer-status="Maghrib">Daily prayer</p>
            </div>
            <strong data-prayer-time="Maghrib">--:--</strong>
            <label class="prayer-check">
                <input type="checkbox" class="prayer-done" data-prayer="Maghrib">
                <span>Done</span>
            </label>
        </div>

        <div class="prayer-card">
            <div class="prayer-icon">🌙</div>
            <div class="prayer-info">
                <h3>Isha</h3>
                <p data-prayer-status="Isha">Daily prayer</p>
            </div>
            <strong data-prayer-time="Isha">--:--</strong>
            <label class="prayer-check">
                <input type="checkbox" class="prayer-done" data-prayer="Isha">
                <span>Done</span>
            </label>
        </div>

    </section>

    <footer class="salah-footer">
        One prayer at a time. One day at a time. 💜
    </footer>

</div>

<script src="prayer-time.js"></script>
<script src="salahsync.js"></script>

</body>
</html>
