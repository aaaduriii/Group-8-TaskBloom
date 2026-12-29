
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
    <title>Monthly Budget | TaskBloom</title>
    <link rel="stylesheet" href="finance.css?v=14">
</head>

<body>

<div class="finance-container">

    <header class="finance-header">
        <div>
            <h1>Monthly Budget 💰</h1>
            <p>Plan your monthly spending wisely.</p>
        </div>

        <a href="finance.php" class="back-btn">
            ← Money Tracker Home
        </a>
    </header>

    <section class="money-summary">

        <div class="summary-card">
            <h3>Monthly Budget</h3>
            <h2 id="currentBudget">৳0</h2>
        </div>

        <div class="summary-card">
            <h3>Total Expenses</h3>
            <h2 id="totalSpent">৳0</h2>
        </div>

        <div class="summary-card">
            <h3>Remaining</h3>
            <h2 id="remainingBudget">৳0</h2>
        </div>

    </section>

    <section class="finance-section">

        <h2>Set Your Monthly Budget</h2>

        <form id="budgetForm">

            <div class="form-grid">

                <div>
                    <label for="budgetAmount">
                        Monthly Budget Amount (৳)
                    </label>

                    <input
                        type="number"
                        id="budgetAmount"
                        min="0.01"
                        step="0.01"
                        placeholder="Enter your monthly budget"
                        required
                    >
                </div>

            </div>

            <button type="submit" class="primary-btn">
                Save Budget
            </button>

            <p id="budgetMessage">
                Set a budget to monitor your spending.
            </p>

        </form>

    </section>

    <section class="finance-section">

        <h2>Budget Overview</h2>

        <div class="progress-track">
            <div
                class="progress-fill"
                id="budgetProgressBar"
                style="width: 0%;"
            ></div>
        </div>

        <p id="budgetStatus">
            Your monthly budget progress will appear here.
        </p>

    </section>

</div>

<script src="budget.js?v=1"></script>

</body>
</html>
