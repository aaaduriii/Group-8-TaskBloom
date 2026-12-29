
<?php
session_start();

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "personal"
) {
    header("Location: login.html");
    exit;
}

require_once "db.php";

$userId = (int) $_SESSION["user_id"];

$fullName = htmlspecialchars(
    $_SESSION["full_name"] ?? "User",
    ENT_QUOTES,
    "UTF-8"
);

$currentMonth = date("Y-m");

$income = 0;
$expenses = 0;
$budget = 0;

// MONTHLY SUMMARY

$stmt = $conn->prepare("
    SELECT
        COALESCE(SUM(CASE WHEN transaction_type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
        COALESCE(SUM(CASE WHEN transaction_type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses
    FROM money_transactions
    WHERE user_id = ?
    AND DATE_FORMAT(transaction_date, '%Y-%m') = ?
");

$stmt->bind_param("is", $userId, $currentMonth);
$stmt->execute();

$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    $income = (float) $row["total_income"];
    $expenses = (float) $row["total_expenses"];
}

$stmt->close();

// MONTHLY BUDGET

$stmt = $conn->prepare("
    SELECT COALESCE(SUM(budget_amount), 0) AS total_budget
    FROM money_budgets
    WHERE user_id = ?
    AND month = ?
    AND category = 'Overall'
");

$stmt->bind_param("is", $userId, $currentMonth);
$stmt->execute();

$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    $budget = (float) $row["total_budget"];
}

$stmt->close();

$remaining = $budget - $expenses;
?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Money Tracker | TaskBloom</title>

    <link rel="stylesheet" href="finance.css?v=14">
</head>

<body>

<div class="finance-container">

    <header class="finance-header">

        <div>
            <a href="personal.php" class="back-btn">
                ← Personal Dashboard
            </a>

            <h1>💸 Money Tracker</h1>

            <p>
                Hello, <?php echo $fullName; ?>!
                Manage your money in one place.
            </p>
        </div>

    </header>


    <!-- MONTHLY OVERVIEW -->

    <section class="money-summary">

        <div class="summary-card">
            <p>Monthly Income</p>
            <h2>৳<?php echo number_format($income, 2); ?></h2>
        </div>

        <div class="summary-card">
            <p>Monthly Expenses</p>
            <h2>৳<?php echo number_format($expenses, 2); ?></h2>
        </div>

        <div class="summary-card">
            <p>Monthly Budget</p>
            <h2>৳<?php echo number_format($budget, 2); ?></h2>
        </div>

        <div class="summary-card">
            <p>Budget Remaining</p>
            <h2>৳<?php echo number_format($remaining, 2); ?></h2>
        </div>

    </section>


    <!-- MONEY MANAGEMENT FEATURES -->

    <section class="finance-section">

        <h2>🌷 Manage Your Money</h2>

        <p class="chart-description">
            Choose a section to manage your finances.
        </p>

        <div class="money-feature-grid">

            <a href="transactions.php" class="money-feature-card">
                <span>🧾</span>
                <h3>Transactions</h3>
                <p>Record your income and daily expenses.</p>
                <small>Explore →</small>
            </a>

            <a href="budget.php" class="money-feature-card">
                <span>🎯</span>
                <h3>Monthly Budget</h3>
                <p>Set your budget and monitor spending.</p>
                <small>Explore →</small>
            </a>

            <a href="bills.php" class="money-feature-card">
                <span>🧾</span>
                <h3>Bill Reminders</h3>
                <p>Manage bills, payments and due dates.</p>
                <small>Explore →</small>
            </a>

            
            <a href="wishlist.php" class="money-feature-card">
                <span>🛍️</span>
                <h3>Wishlist</h3>
                <p>Plan purchases and save for things you want.</p>
                <small>Explore →</small>
            </a>

            <a href="spending.php" class="money-feature-card">
                <span>📊</span>
                <h3>Spending Breakdown</h3>
                <p>Understand where your money goes.</p>
                <small>Explore →</small>
            </a>

        </div>

    </section>

</div>

</body>
</html>
