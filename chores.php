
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
    <title>Chore Manager | TaskBloom</title>
    <link rel="stylesheet" href="chores.css">
</head>
<body>

<header class="chore-header">
    <a href="life-home.php" class="back-btn">← Life & Home</a>
    <div class="header-content">
        <span>🧹</span>
        <h1>Chore Manager</h1>
        <p>Organise your household, one task at a time.</p>
        <h3>Welcome, <?php echo $fullName; ?>!</h3>
    </div>
</header>

<main class="chore-container">

    <section class="chore-welcome">
        <h2>A clean home, a peaceful mind 🌷</h2>
        <p>Plan your household chores and keep track of your progress.</p>
    </section>

    <section class="chore-stats">
        <div class="stat-card">
            <span>📋</span>
            <h3>Total Tasks</h3>
            <strong id="totalTasks">0</strong>
        </div>
        <div class="stat-card">
            <span>⏳</span>
            <h3>Pending</h3>
            <strong id="pendingTasks">0</strong>
        </div>
        <div class="stat-card">
            <span>✅</span>
            <h3>Completed</h3>
            <strong id="completedTasks">0</strong>
        </div>
    </section>

    <section class="add-chore-card">
        <h2>🌸 Add a New Chore</h2>

        <form id="choreForm">
            <div class="form-group">
                <label for="choreTitle">Task Name</label>
                <input type="text" id="choreTitle"
                       placeholder="e.g. Clean the bedroom" required>
            </div>

            <div class="form-row">
                <div class="form-group">
                    <label for="choreCategory">Category</label>
                    <select id="choreCategory" required>
                        <option value="Cleaning">Cleaning</option>
                        <option value="Cooking">Cooking</option>
                        <option value="Laundry">Laundry</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="choreDate">Due Date</label>
                    <input type="date" id="choreDate" required>
                </div>
            </div>

            <button type="submit" class="add-btn">+ Add Chore</button>
        </form>
    </section>

    <section class="chore-list-section">
        <div class="list-heading">
            <h2>📝 My Household Tasks</h2>
            <select id="choreFilter">
                <option value="All">All Tasks</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
            </select>
        </div>

        <div id="choreList" class="chore-list">
            <p class="empty-message">No chores added yet. Add your first task!</p>
        </div>
    </section>

</main>

<script>
const choreUserId = <?php echo $userId; ?>;
</script>
<script src="chores.js"></script>

</body>
</html>
