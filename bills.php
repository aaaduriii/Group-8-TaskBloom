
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

    <title>Bills & Payments | TaskBloom</title>

    <link rel="stylesheet" href="finance.css?v=15">
</head>

<body>

<div class="finance-container">

    <header class="finance-header">
        <div>
            <h1>Bills & Payments 🧾</h1>
            <p>Organise your bills and track your monthly payments.</p>
        </div>

        <a href="finance.php" class="back-btn">
            ← Money Tracker Home
        </a>
    </header>

    <!-- MONTHLY FIXED BILLS -->

    <section class="finance-section">

        <h2>Monthly Fixed Bills</h2>

        <p>Complete these payments by the 5th of every month.</p>

        <div id="fixedBillsList">
            Loading monthly bills...
        </div>

    </section>


    <!-- BILL CATEGORY SECTION -->

    <section class="finance-section">

        <h2>Choose Your Bill Category 🧾</h2>

        <p>Select a category to find your biller.</p>

        <div class="bill-category-grid" id="billCategoryGrid">

            <button type="button" class="bill-category-card" data-category="Electricity">
                ⚡ Electricity
            </button>

            <button type="button" class="bill-category-card" data-category="Gas">
                🔥 Gas
            </button>

            <button type="button" class="bill-category-card" data-category="Water">
                💧 Water
            </button>

            <button type="button" class="bill-category-card" data-category="Internet">
                🌐 Internet
            </button>

            <button type="button" class="bill-category-card" data-category="Telephone">
                ☎️ Telephone
            </button>

            <button type="button" class="bill-category-card" data-category="Cable TV">
                📺 Cable TV
            </button>

            <button type="button" class="bill-category-card" data-category="Credit Card">
                💳 Credit Card
            </button>

            <button type="button" class="bill-category-card" data-category="Government Fees">
                🏛️ Government Fees
            </button>

            <button type="button" class="bill-category-card" data-category="Other Bills">
                🏠 Other Bills
            </button>

        </div>


        <!-- BILLER FORM -->

        <div id="billerFormArea" hidden>

            <h3 id="selectedBillCategory">Select Biller</h3>

            <form id="billForm">

                <div class="form-grid">

                    <div>
                        <label for="billName">Select Biller</label>

                        <select id="billName" required>
                            <option value="">Choose a biller</option>
                        </select>
                    </div>

                    <div>
                        <label for="billAmount">Amount (৳)</label>

                        <input
                            type="number"
                            id="billAmount"
                            min="0.01"
                            step="0.01"
                            placeholder="Enter amount"
                            required
                        >
                    </div>

                    <div>
                        <label for="billDueDate">Due Date</label>

                        <input
                            type="date"
                            id="billDueDate"
                            required
                        >
                    </div>

                </div>

                <button type="submit" class="primary-btn">
                    Add Bill
                </button>

            </form>

        </div>

        <div id="billList"></div>

    </section>

</div>
<script src="./bills.js?v=21"></script>
</body>
</html>
