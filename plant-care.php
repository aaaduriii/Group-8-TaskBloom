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
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>My Garden | TaskBloom</title>

    <link rel="stylesheet" href="plant-care.css">
</head>

<body>

    <header class="garden-header">
        <a href="home-overview.php" class="back-btn">
            ← Home Overview
        </a>

        <div>
            <h1>🌿 My Little Garden</h1>
            <p>A little care makes every plant bloom.</p>
        </div>
    </header>

    <main class="garden-container">

        <section class="garden-intro">
            <h2>Welcome to Your Garden</h2>
            <p>
                Choose the plants you have at home, keep track of their
                daily care, and learn how to help them grow.
            </p>
        </section>

        <section class="plant-selection">
            <h2>🌱 Find Your Plants</h2>



            <div id="plantCatalogue" class="plant-grid">
                Loading plants...
            </div>
        </section>

        <section class="my-garden">
            <h2>🪴 My Plants</h2>
            <div id="myPlants" class="plant-grid">
                Your selected plants will appear here.
            </div>
        </section>

        <section class="care-calendar">
            <h2>📅 Daily Plant Care</h2>

            <label for="careDate">Select a date:</label>
            <input type="date" id="careDate">

            <div id="dailyCare">
                Select a plant and date to manage its care.
            </div>
        </section>

    </main>
<script src="plant-care.js?v=1"></script>

</body>
</html>