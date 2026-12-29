
<?php
session_start();

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "personal"
) {
    header("Location: login.html");
    exit;
}

$userId = (int) $_SESSION["user_id"];
$fullName = htmlspecialchars($_SESSION["full_name"] ?? "Creative Soul");
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Grocery & Inventory | TaskBloom</title>
    <link rel="stylesheet" href="grocery.css">
</head>
<body>

<header class="grocery-header">
    <a href="life-home.php" class="back-btn">← Life & Home</a>
    <div class="header-content">
        <span>🛒</span>
        <h1>Grocery & Inventory</h1>
        <p>Keep your household essentials organised.</p>
        <h3>Welcome, <?php echo $fullName; ?>!</h3>
    </div>
</header>

<main class="grocery-container">

    <section class="grocery-welcome">
        <h2>Shop smart, manage better 🌷</h2>
        <p>Keep track of what you have and what you need to buy.</p>
    </section>

    <section class="grocery-stats">
        <div class="stat-card">
            <span>🛍️</span>
            <h3>Total Items</h3>
            <strong id="totalItems">0</strong>
        </div>
        <div class="stat-card">
            <span>⚠️</span>
            <h3>Low / Finished</h3>
            <strong id="lowItems">0</strong>
        </div>
        <div class="stat-card">
            <span>💰</span>
            <h3>Estimated Cost</h3>
            <strong id="totalCost">৳0</strong>
        </div>
    </section>

    <section class="grocery-form-card">
        <h2>🌸 Add Grocery Item</h2>

        <form id="groceryForm">

            <div class="form-group">
                <label for="itemName">Item Name</label>
                <input type="text" id="itemName"
                       placeholder="e.g. Rice, Milk, Eggs" required>
            </div>

            <div class="form-row">
                <div class="form-group">
                    <label for="itemCategory">Category</label>
                    <select id="itemCategory">
                        <option value="Food">Food</option>
                        <option value="Vegetables">Vegetables</option>
                        <option value="Fruits">Fruits</option>
                        <option value="Dairy">Dairy</option>
                        <option value="Cleaning">Cleaning</option>
                        <option value="Personal Care">Personal Care</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="itemQuantity">Quantity</label>
                    <input type="number" id="itemQuantity"
                           min="0.01" step="any" placeholder="e.g. 2" required>
                </div>
            </div>

            <div class="form-row">
                <div class="form-group">
                    <label for="itemUnit">Unit</label>
                    <select id="itemUnit">
                        <option value="pcs">Pieces</option>
                        <option value="kg">Kg</option>
                        <option value="g">Gram</option>
                        <option value="litre">Litre</option>
                        <option value="packets">Packets</option>
                        <option value="bottles">Bottles</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="itemPrice">Estimated Price (৳)</label>
                    <input type="number" id="itemPrice"
                           min="0" step="0.01" placeholder="e.g. 150" required>
                </div>
            </div>

            <div class="form-group">
                <label for="itemStatus">Stock Status</label>
                <select id="itemStatus">
                    <option value="Available">Available</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Finished">Finished</option>
                </select>
            </div>

            <button type="submit" class="add-btn">+ Add Item</button>
        </form>
    </section>

    <section class="inventory-section">
        <div class="list-heading">
            <h2>📦 My Inventory</h2>
            <select id="inventoryFilter">
                <option value="All">All Items</option>
                <option value="Available">Available</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Finished">Finished</option>
            </select>
        </div>

        <div id="inventoryList">
            <p class="empty-message">No grocery items added yet.</p>
        </div>
    </section>

</main>

<script>
const groceryUserId = <?php echo $userId; ?>;
</script>
<script src="grocery.js"></script>

</body>
</html>
