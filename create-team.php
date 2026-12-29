
<?php
session_start();

require_once "db.php";

// Check login
if (!isset($_SESSION["user_id"])) {
    header("Location: login.html");
    exit;
}

// Allow only Worker
if (($_SESSION["category"] ?? "") !== "worker") {
    header("Location: login.html");
    exit;
}

$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $teamName = trim($_POST["team_name"] ?? "");
    $organizationName = trim($_POST["organization_name"] ?? "");
    $description = trim($_POST["description"] ?? "");

    if ($teamName === "" || $organizationName === "") {
        $message = "Please enter both team name and organization name.";
    } else {

        // Generate unique team code
        $teamCode = strtoupper(bin2hex(random_bytes(4)));

        // Start transaction
        $conn->begin_transaction();

        try {

            // Insert team
            $stmt = $conn->prepare(
                "INSERT INTO teams
                (team_name, organization_name, description, team_code, created_by)
                VALUES (?, ?, ?, ?, ?)"
            );

            $userId = $_SESSION["user_id"];

            $stmt->bind_param(
                "ssssi",
                $teamName,
                $organizationName,
                $description,
                $teamCode,
                $userId
            );

            $stmt->execute();

            $teamId = $conn->insert_id;
            $stmt->close();

            // Add creator as team leader
            $memberStmt = $conn->prepare(
                "INSERT INTO team_members
                (team_id, user_id, role, status)
                VALUES (?, ?, 'leader', 'approved')"
            );

            $memberStmt->bind_param("ii", $teamId, $userId);
            $memberStmt->execute();
            $memberStmt->close();

            $conn->commit();

            $_SESSION["created_team_code"] = $teamCode;

            header("Location: teamconnect.php?created=1");
            exit;

        } catch (Throwable $e) {

            $conn->rollback();
            $message = "Team creation failed. Please try again.";
        }
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Create Team | TaskBloom</title>
    <link rel="stylesheet" href="teamconnect.css">
</head>

<body>

<div class="teamconnect-container">

    <h1>Create Your Team</h1>
    <p>Build your workspace and collaborate with your team.</p>

    <?php if ($message !== ""): ?>
        <p><?php echo htmlspecialchars($message); ?></p>
    <?php endif; ?>

    <form method="POST" action="">

        <label>Team Name</label>
        <input
            type="text"
            name="team_name"
            placeholder="Enter team name"
            maxlength="150"
            required
        >

        <label>Organization Name</label>
        <input
            type="text"
            name="organization_name"
            placeholder="Enter organization name"
            maxlength="150"
            required
        >

        <label>Team Description</label>
        <textarea
            name="description"
            placeholder="What is this team about?"
            rows="4"
        ></textarea>

        <button type="submit">Create Team</button>

    </form>

    <a href="teamconnect.php">Back to TeamConnect</a>

</div>

</body>
</html>
