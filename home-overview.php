
<?php
session_start();

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "personal"
) {
    header("Location: login.html");
    exit;
}

$fullName = htmlspecialchars($_SESSION["full_name"] ?? "Creative Soul");
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Home Overview | TaskBloom</title>
    <link rel="stylesheet" href="home-overview.css">
</head>
<body>

<header class="overview-header">
  
<a href="personal.php" class="back-btn">
    ← Back to Dashboard
</a>
    <div class="header-content">
        <span class="main-icon">🏡</span>
        <h1>Home Overview</h1>
        <p>Your little home management space 🌷</p>
        <h3>Welcome, <?php echo $fullName; ?>!</h3>
    </div>
</header>

<main class="overview-container">

    <section class="welcome-card">
        <h2>Let's make home life easier ✨</h2>
        <p>Keep your household organised, one little step at a time.</p>
        <p id="currentDate"></p>
    </section>

    <section class="summary-grid">

        <div class="summary-card">
            <span>📝</span>
            <h3>Today's Tasks</h3>
            <strong>0</strong>
            <p>Tasks scheduled for today</p>
        </div>

        <div class="summary-card">
            <span>⏳</span>
            <h3>Pending Tasks</h3>
            <strong>0</strong>
            <p>Tasks waiting to be completed</p>
        </div>

        <div class="summary-card">
            <span>✅</span>
            <h3>Completed Tasks</h3>
            <strong>0</strong>
            <p>Tasks completed this week</p>
        </div>

        <div class="summary-card">
            <span>📊</span>
            <h3>Weekly Progress</h3>
            <strong>0%</strong>
            <p>Your household progress</p>
        </div>

    </section>

    <section class="overview-section">
        <h2>🌸 Quick Access</h2>

        <div class="quick-grid">

            <a href="chores.php" class="quick-card">
                <span>🧹</span>
                <h3>Chore Manager</h3>
                <p>Manage household tasks</p>
            </a>

            <a href="grocery.php" class="quick-card">
                <span>🛒</span>
                <h3>Grocery & Inventory</h3>
                <p>Manage household essentials</p>
            </a>

            

           <a href="plant-care.php" class="quick-card">
                <span>🌱</span>
                <h3>Home & Plant Care</h3>
                <p>Manage home care reminders</p>
            </a>


        </div>
    </section>

    <section class="overview-section">
        <h2>📌 Today's Home Reminders</h2>

        <div class="empty-card">
            <span>🌷</span>
            <h3>Your reminders will appear here.</h3>
            <p>Add household tasks and reminders through the relevant sections.</p>
        </div>
    </section>

</main>

<script>
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
</script>

</body>
</html>
