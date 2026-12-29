<?php
session_start();

if (!isset($_SESSION["user_id"])) {
    header("Location: login.html");
    exit;
}

if ($_SESSION["category"] !== "personal") {
    header("Location: login.html");
    exit;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Brainstorming Studio | TaskBloom</title>

    <link rel="stylesheet" href="brainstorm.css?v=2">
</head>

<body>

    <main class="brainstorm-container">

        <a href="personal.php" class="back-link">← Back to Dashboard</a>

        <div class="brainstorm-header">
            <h1>🧠 Brainstorming Studio</h1>
            <p>Think freely, explore ideas and turn your thoughts into possibilities.</p>
        </div>
         <div class="bubu-card">

    <h2>🌷 Meet Bubu!</h2>

    <p>Your Little Brainstorming Buddy</p>

    <label for="bubuTopic">
        What do you need ideas for?
    </label>

    <textarea
        id="bubuTopic"
        rows="3"
        placeholder="e.g. Give me some handmade business ideas..."
    ></textarea>

    <button type="button" id="bubuGenerate">
        ✨ Generate Ideas
    </button>

    <div id="bubuResults"></div>

</div>
        <div class="brainstorm-card">

            <h2>✨ Start a New Brainstorming Session</h2>

            <label for="brainstormTitle">Session Title</label>
            <input type="text" id="brainstormTitle"
                placeholder="e.g. My New Business Ideas"
                maxlength="150" required>

            <label for="mainIdea">What's your main idea?</label>
            <textarea id="mainIdea"
                placeholder="Write your main thought here..."
                rows="3" required></textarea>

            <label for="brainstormIdeas">Explore Your Thoughts</label>
            <textarea id="brainstormIdeas"
                placeholder="Write freely... Add different ideas, possibilities, questions or solutions."
                rows="6"></textarea>

            <button type="button" id="saveBrainstorm">
                💾 Save Brainstorming Session
            </button>

            <p id="brainstormMessage"></p>

        </div>
     <!-- Saved Brainstorming Sessions -->
<div class="brainstorm-card">

    <h2>📚 My Saved Brainstorming Sessions</h2>

    <div id="savedBrainstormSessions">
        <p>Loading your saved sessions...</p>
    </div>

</div>
    </main>

    <script src="brainstorm.js"></script>

</body>
</html>