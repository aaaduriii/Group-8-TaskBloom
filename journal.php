
<?php
session_start();

// Check if user is logged in
if (!isset($_SESSION["user_id"])) {
    header("Location: login.html");
    exit();
}

// Only Personal Planner users can access this page
if ($_SESSION["category"] !== "personal") {
    header("Location: login.html");
    exit();
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bloom Journal | TaskBloom</title>

    <link rel="stylesheet" href="journal.css">
</head>

<body class="journal-page">

    <header class="journal-header">
        <a href="personal.php" class="back-link">
            ← Back to Dashboard
        </a>

        <h1>🌷 Bloom Journal</h1>
        <p>A little space for your thoughts, feelings and memories.</p>
    </header>

<main class="journal-container">

    <div class="journal-top-layout">

        <section class="journal-form">
            <h2>Write Your Thoughts ✍️</h2>

            <form id="journalForm">

                <label for="journalTitle">Entry Title</label>
                <input
                    type="text"
                    id="journalTitle"
                    placeholder="Give your entry a title..."
                    required
                >

                <label for="journalMood">How are you feeling today?</label>
                <select id="journalMood" required>
                    <option value="happy">😊 Happy</option>
                    <option value="calm">😌 Calm</option>
                    <option value="neutral" selected>😐 Neutral</option>
                    <option value="sad">😔 Sad</option>
                    <option value="stressed">😣 Stressed</option>
                    <option value="excited">🤩 Excited</option>
                    <option value="tired">😴 Tired</option>
                    <option value="grateful">💗 Grateful</option>
                </select>

                <label for="journalText">Your Journal Entry</label>
                <textarea
                    id="journalText"
                    rows="8"
                    placeholder="Write whatever is on your mind..."
                    required
                ></textarea>

                <button type="button" onclick="loadRecommendations()">
                    Get My Bloom Insights 🌷
                </button>

                <button type="submit">Save My Entry 🌸</button>

            </form>
        </section>

        <section class="journal-recommendations">

            <h2>🌷 Your Bloom Insights</h2>

            <p class="recommendation-intro">
                Little suggestions to help you grow every day.
            </p>

            <div class="recommendation-grid">

                <div class="recommendation-card positive-card">
                    <h3>🌟 Positive</h3>
                    <div id="positiveRecommendations">
                        <p>Your positive insights will appear here.</p>
                    </div>
                </div>

                <div class="recommendation-card improvement-card">
                    <h3>🌱 Improvement</h3>
                    <div id="improvementRecommendations">
                        <p>Your improvement suggestions will appear here.</p>
                    </div>
                </div>

                <div class="recommendation-card challenge-card">
                    <h3>🎯 Challenge</h3>
                    <div id="challengeRecommendations">
                        <p>Your daily challenges will appear here.</p>
                    </div>
                </div>

            </div>

        </section>

    </div>

    <section class="journal-entries">
        <h2>My Journal Entries 📖</h2>

        <div id="journalEntries">
            <p>Your journal entries will appear here.</p>
        </div>
    </section>

</main>


    <script src="journal.js"></script>

</body>
</html>
