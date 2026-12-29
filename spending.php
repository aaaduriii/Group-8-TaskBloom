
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
    <title>Spending Breakdown | TaskBloom</title>
    <link rel="stylesheet" href="spending.css?v=1">
</head>
<body>

<div class="spending-container">

    <header class="spending-header">
        <a href="finance.php" class="back-btn">← Money Tracker</a>
        <p class="eyebrow">UNDERSTAND YOUR MONEY ✨</p>
        <h1>Spending Breakdown</h1>
        <p>See where your money goes this month.</p>
    </header>

    <section class="summary-card">
        <p>Total Monthly Spending</p>
        <h2 id="totalSpending">৳0</h2>
        <span id="categoryCount">0 spending categories</span>
    </section>

    <section class="breakdown-section">
        <h2>🌷 Spending by Category</h2>
        <p class="section-subtitle">Your current month's expense distribution.</p>
        <div class="chart-wrapper">
    <canvas id="spendingChart"></canvas>
</div>
        <div id="breakdownContainer">
            <p>Loading spending details...</p>
        </div>
    </section>

</div>

<script src="spending.js?v=1"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</body>
</html>
