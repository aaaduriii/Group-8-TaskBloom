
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

    <title>WorkNest | TaskBloom</title>

    <link rel="stylesheet" href="worknest.css">
</head>

<body>

<div class="worknest-container">

    <header class="worknest-header">
        <a href="my-focus.php">← My Focus</a>
        <span>🌸 TASKBLOOM</span>
    </header>

    <section class="worknest-welcome">

        <div>
            <p class="worknest-eyebrow">YOUR PERSONAL WORKSPACE</p>

            <h1>Welcome to WorkNest 🪺</h1>

            <p>
                Hello, <?php echo $fullName; ?>!
                A little space to focus, learn and keep your
                useful resources organized.
            </p>
        </div>

        <div class="worknest-decoration">🧸</div>

    </section>

    <section class="worknest-grid">

        <article class="worknest-card focus-card">

            <div class="worknest-icon">🎧</div>

            <span class="worknest-tag">FOCUS & PRODUCTIVITY</span>

            <h2>Focus Studio</h2>

            <p>
                Block distractions, enjoy peaceful sounds
                and make your working sessions count.
            </p>

            <a href="focus-studio.php" class="worknest-button">
                Enter Focus Studio →
            </a>

            <div class="worknest-highlights">
                <span>⏱️ Focus Timer</span>
                <span>🍅 Pomodoro</span>
                <span>🎵 Ambient Sounds</span>
            </div>

        </article>

        <article class="worknest-card resource-card">

            <div class="worknest-icon">📚</div>

            <span class="worknest-tag">YOUR KNOWLEDGE SPACE</span>

            <h2>Resource Library</h2>

            <p>
                Keep useful websites, tutorials, documents
                and learning resources together.
            </p>

            <a href="resource-library.php" class="worknest-button">
                Open My Library →
            </a>

            <div class="worknest-highlights">
                <span>🔗 Useful Links</span>
                <span>📄 Documents</span>
                <span>🎓 Tutorials</span>
            </div>

        </article>

    </section>

    <footer class="worknest-footer">
        Make time for meaningful work. One session at a time. 💗
    </footer>

</div>

</body>
</html>
