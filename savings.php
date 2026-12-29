
<?php
session_start();

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "personal"
) {
    header("Location: login.html");
    exit;
}

$fullName = htmlspecialchars(
    $_SESSION["full_name"] ?? "User",
    ENT_QUOTES,
    "UTF-8"
);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Savings Goals | TaskBloom</title>

    <link rel="stylesheet" href="savings.css?v=1">
</head>

<body>

<div class="savings-container">

    <header class="savings-header">
        <a href="finance.php" class="back-btn">
            ← Money Tracker
        </a>

        <div>
            <h1>🌱 My Savings Garden</h1>
            <p>Hello, <?php echo $fullName; ?>! Grow your savings, one step at a time.</p>
        </div>
    </header>

    <section class="savings-intro">
        <h2>Little Savings, Big Dreams ✨</h2>
        <p>Create a savings goal, add the amount you have saved,
        and watch your progress grow.</p>
    </section>

    <section class="goal-form-section">
        <h2>🌷 Create a Savings Goal</h2>

        <form id="goalForm">

            <label for="goalName">Goal Name</label>
            <input type="text" id="goalName"
                placeholder="e.g. New Laptop" required>

            <label for="targetAmount">Target Amount (৳)</label>
            <input type="number" id="targetAmount"
                min="1" step="0.01" placeholder="50000" required>

            <label for="savedAmount">Already Saved (৳)</label>
            <input type="number" id="savedAmount"
                min="0" step="0.01" value="0" required>

            <button type="submit">+ Create Goal</button>

        </form>
    </section>

    <section class="goals-section">
        <h2>🪴 My Savings Goals</h2>

        <div id="goalsContainer">
            <p>Loading your savings goals...</p>
        </div>
    </section>

</div>

<script src="savings.js?v=1"></script>

</body>
</html>
