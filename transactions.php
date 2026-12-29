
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
    <title>Transactions | TaskBloom</title>
    <link rel="stylesheet" href="finance.css?v=14">
</head>

<body>

<div class="finance-container">

    <header class="finance-header">
        <div>
            <a href="finance.php" class="back-btn">
                ← Money Tracker Home
            </a>

            <h1>🧾 Transactions</h1>
            <p>Hello, <?php echo $fullName; ?>! Record your income and expenses.</p>
        </div>
    </header>

    <section class="finance-section">

        <h2>🌷 Add Transaction</h2>

        <form id="transactionForm">

            <div class="form-grid">

                <div>
                    <label>Transaction Type</label>
                    <select id="transactionType" required>
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                    </select>
                </div>

                <div>
                    <label>Title</label>
                    <input type="text" id="transactionTitle"
                           placeholder="e.g. Grocery shopping" required>
                </div>

                <div>
                    <label>Category</label>
                    <select id="transactionCategory" required>
                        <option value="Food & Groceries">Food & Groceries</option>
                        <option value="Bills">Bills</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Transport">Transport</option>
                        <option value="Health">Health</option>
                        <option value="Education">Education</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Household">Household</option>
                        <option value="Others">Others</option>
                    </select>
                </div>

                <div>
                    <label>Amount (৳)</label>
                    <input type="number" id="transactionAmount"
                           min="0.01" step="0.01"
                           placeholder="Enter amount" required>
                </div>

                <div>
                    <label>Date</label>
                    <input type="date" id="transactionDate"
                           value="<?php echo date('Y-m-d'); ?>" required>
                </div>

                <div>
                    <label>Note (Optional)</label>
                    <input type="text" id="transactionNote"
                           placeholder="Add a note">
                </div>

            </div>

            <button type="submit" class="primary-btn">
                + Add Transaction
            </button>

        </form>

    </section>

    <section class="finance-section">

        <h2>📋 Transaction History</h2>

        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody id="transactionList">
                    <tr>
                        <td colspan="6">Loading transactions...</td>
                    </tr>
                </tbody>
            </table>
        </div>

    </section>

</div>

<script src="transactions.js?v=1"></script>

</body>
</html>
