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

    <title>My Wishlist | TaskBloom</title>

    <link rel="stylesheet" href="wishlist.css?v=1">
</head>

<body>

<div class="wishlist-container">

    <header class="wishlist-header">
        <a href="finance.php" class="back-btn">← Money Tracker</a>

        <div>
            <p class="eyebrow">A LITTLE DREAM LIST ✨</p>
            <h1>My Wishlist</h1>
            <p>Keep track of the things you want to bring into your life.</p>
        </div>
    </header>

    <main>

        <section class="wishlist-form-section">
            <h2>💗 Add Something You Want</h2>

            <form id="wishlistForm">

                <div class="form-group">
                    <label for="itemName">Item Name</label>
                    <input
                        type="text"
                        id="itemName"
                        placeholder="e.g. New Laptop"
                        required
                    >
                </div>

                <div class="form-row">

                    <div class="form-group">
                        <label for="targetPrice">Target Price (৳)</label>
                        <input
                            type="number"
                            id="targetPrice"
                            min="1"
                            step="0.01"
                            placeholder="50000"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="savedAmount">Already Saved (৳)</label>
                        <input
                            type="number"
                            id="savedAmount"
                            min="0"
                            step="0.01"
                            value="0"
                        >
                    </div>

                </div>

                <div class="form-row">

                    <div class="form-group">
                        <label for="priority">Priority</label>
                        <select id="priority" required>
                            <option value="Must Have">Must Have</option>
                            <option value="Want" selected>Want</option>
                            <option value="Someday">Someday</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="expectedDate">Expected Date</label>
                        <input type="date" id="expectedDate">
                    </div>

                </div>

                <div class="form-group">
                    <label for="itemNote">Notes (Optional)</label>
                    <textarea
                        id="itemNote"
                        rows="3"
                        placeholder="Why do you want this item?"
                    ></textarea>
                </div>

                <button type="submit" class="add-btn">
                    + Add to Wishlist
                </button>

            </form>
        </section>

        <section class="wishlist-items-section">
            <div class="section-heading">
                <div>
                    <h2>🌸 My Wishlist Collection</h2>
                    <p>Your little goals, one by one.</p>
                </div>
            </div>

            <div id="wishlistContainer">
                <p>Loading your wishlist...</p>
            </div>
        </section>

    </main>

</div>

<script src="wishlist.js?v=1"></script>

</body>
</html>