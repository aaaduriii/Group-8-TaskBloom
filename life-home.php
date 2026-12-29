
<?php
session_start();

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "personal"
) {
    header("Location: login.html");
    exit;
}
header("Location: home-overview.php");
exit;

$fullName = htmlspecialchars($_SESSION["full_name"] ?? "Creative Soul");
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Life & Home | TaskBloom</title>
    <link rel="stylesheet" href="life-home.css">
</head>
<body>

    <header class="life-header">
        <a href="personal.php" class="back-btn">← Back to Dashboard</a>
        <div class="header-content">
            <span>🏡</span>
            <h1>Life & Home</h1>
            <p>A little space to organise your everyday life 🌷</p>
            <h3>Welcome, <?php echo $fullName; ?>!</h3>
        </div>
    </header>

    <main class="life-container">

        <section class="welcome-card">
            <h2>Make your home life bloom ✨</h2>
            <p>Manage your home, organise your chores and keep everything in balance.</p>
        </section>


<section class="feature-grid">


    <a href="chores.php" class="feature-card">
        <span>🧹</span>
        <h3>Chore Manager</h3>
        <p>Organise your daily household tasks.</p>
    </a>

    <a href="grocery.php" class="feature-card">
        <span>🛒</span>
        <h3>Grocery & Inventory</h3>
        <p>Keep track of groceries and essentials.</p>
    </a>

<a href="plant-care.php" class="feature-card">
    <span>🌱</span>
    <h3>Home & Plant Care</h3>
    <p>Take care of your home and plants.</p>
</a>

    <a href="#" class="feature-card">
        <span>📅</span>
        <h3>Weekly Planner</h3>
        <p>Plan your household week.</p>
    </a>

</section>


    </main>

</body>
</html>
