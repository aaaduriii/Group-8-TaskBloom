
<?php
session_start();

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "worker"
) {
    header("Location: login.html");
    exit;
}

require_once "db.php";

$userId = (int) $_SESSION["user_id"];
$fullName = htmlspecialchars($_SESSION["full_name"] ?? "User");

$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_POST["save_resource"])) {
    $title = trim($_POST["title"] ?? "");
    $category = $_POST["category"] ?? "other";
    $url = trim($_POST["resource_url"] ?? "");
    $description = trim($_POST["description"] ?? "");

    $allowedCategories = ["website", "tutorial", "document", "other"];

    if ($title === "") {
        $message = "Please enter a resource title.";
    } elseif (!in_array($category, $allowedCategories, true)) {
        $message = "Invalid category selected.";
    } elseif ($url !== "" && !filter_var($url, FILTER_VALIDATE_URL)) {
        $message = "Please enter a valid URL.";
    } else {
        $stmt = $conn->prepare(
            "INSERT INTO worker_resources
            (user_id, title, category, resource_url, description)
            VALUES (?, ?, ?, ?, ?)"
        );

        if ($stmt) {
            $stmt->bind_param("issss", $userId, $title, $category, $url, $description);

            if ($stmt->execute()) {
                header("Location: resource-library.php?saved=1");
                exit;
            } else {
                $message = "Could not save resource.";
            }

            $stmt->close();
        } else {
            $message = "Database error. Please try again.";
        }
    }
}

if (isset($_GET["saved"])) {
    $message = "Resource saved successfully!";
}

$resources = [];

$stmt = $conn->prepare(
    "SELECT id, title, category, resource_url, description, created_at
     FROM worker_resources
     WHERE user_id = ?
     ORDER BY created_at DESC"
);

if ($stmt) {
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $result = $stmt->get_result();

    while ($row = $result->fetch_assoc()) {
        $resources[] = $row;
    }

    $stmt->close();
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Resource Library | TaskBloom</title>
    <link rel="stylesheet" href="resource-library.css">
</head>
<body>

<div class="resource-container">

    <header class="resource-header">
        <a href="worknest.php" class="back-link">← WorkNest</a>
        <div>
            <h1>📚 Resource Library</h1>
            <p>Keep your useful resources organized in one place.</p>
        </div>
        <div class="resource-count">
            <strong><?php echo count($resources); ?></strong>
            <span>Saved Resources</span>
        </div>
    </header>

    <?php if ($message !== ""): ?>
        <div class="resource-message">
            <?php echo htmlspecialchars($message); ?>
        </div>
    <?php endif; ?>

    <section class="resource-form-card">
        <h2>✨ Add a New Resource</h2>

        <form method="POST" action="resource-library.php">

            <label for="title">Resource Title</label>
            <input
                type="text"
                id="title"
                name="title"
                placeholder="e.g. PHP Beginner Tutorial"
                maxlength="255"
                required
            >

            <label for="category">Category</label>
            <select id="category" name="category" required>
                <option value="website">🌐 Website</option>
                <option value="tutorial">🎓 Tutorial</option>
                <option value="document">📄 Document / PDF</option>
                <option value="other">📌 Other</option>
            </select>

            <label for="resource_url">Resource Link</label>
            <input
                type="url"
                id="resource_url"
                name="resource_url"
                placeholder="https://example.com"
            >

            <label for="description">Short Description</label>
            <textarea
                id="description"
                name="description"
                rows="3"
                placeholder="What is this resource useful for?"
            ></textarea>

            <button type="submit" name="save_resource" class="save-resource-btn">
                + Save Resource
            </button>

        </form>
    </section>

    <section class="saved-resources">
        <div class="saved-heading">
            <h2>🌷 My Saved Resources</h2>
            <input
                type="search"
                id="resourceSearch"
                placeholder="Search resources..."
            >
        </div>

        <div class="filter-buttons">
            <button class="filter-btn active" data-filter="all">All</button>
            <button class="filter-btn" data-filter="website">Websites</button>
            <button class="filter-btn" data-filter="tutorial">Tutorials</button>
            <button class="filter-btn" data-filter="document">Documents</button>
            <button class="filter-btn" data-filter="other">Others</button>
        </div>

        <div class="resource-grid" id="resourceGrid">

            <?php if (empty($resources)): ?>
                <div class="empty-resources">
                    <span>📚</span>
                    <h3>Your library is waiting!</h3>
                    <p>Add your first useful resource above.</p>
                </div>
            <?php else: ?>

                <?php foreach ($resources as $resource): ?>
                    <article
                        class="resource-card"
                        data-category="<?php echo htmlspecialchars($resource["category"]); ?>"
                    >
                        <span class="resource-category">
                            <?php echo htmlspecialchars(ucfirst($resource["category"])); ?>
                        </span>

                        <h3><?php echo htmlspecialchars($resource["title"]); ?></h3>

                        <p>
                            <?php echo htmlspecialchars($resource["description"] ?? "No description added."); ?>
                        </p>

                        <?php if (!empty($resource["resource_url"])): ?>
                            <a
                                href="<?php echo htmlspecialchars($resource["resource_url"]); ?>"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="open-resource-btn"
                            >
                                Open Resource ↗
                            </a>
                        <?php else: ?>
                            <span class="no-link">No link attached</span>
                        <?php endif; ?>
                    </article>
                <?php endforeach; ?>

            <?php endif; ?>

        </div>
    </section>

</div>

<script src="resource-library.js"></script>
</body>
</html>
