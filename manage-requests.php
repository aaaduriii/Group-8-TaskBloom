
<?php
session_start();
require_once "db.php";

if (!isset($_SESSION["user_id"]) || ($_SESSION["category"] ?? "") !== "worker") {
    header("Location: login.html");
    exit;
}

$userId = (int)$_SESSION["user_id"];
$teamId = (int)($_GET["team_id"] ?? $_POST["team_id"] ?? 0);

if ($teamId <= 0) {
    die("Invalid team.");
}

// Verify leader access
$stmt = $conn->prepare("
    SELECT t.team_name
    FROM teams t
    INNER JOIN team_members tm ON t.id = tm.team_id
    WHERE t.id = ?
    AND tm.user_id = ?
    AND tm.role = 'leader'
    AND tm.status = 'approved'
");

$stmt->bind_param("ii", $teamId, $userId);
$stmt->execute();
$stmt->bind_result($teamName);

if (!$stmt->fetch()) {
    $stmt->close();
    die("Access denied.");
}
$stmt->close();

// CSRF protection
if (empty($_SESSION["request_csrf"])) {
    $_SESSION["request_csrf"] = bin2hex(random_bytes(32));
}

$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $requestId = (int)($_POST["request_id"] ?? 0);
    $action = $_POST["action"] ?? "";
    $token = $_POST["csrf_token"] ?? "";

    if (!hash_equals($_SESSION["request_csrf"], $token)) {
        $message = "Invalid request. Refresh the page.";
    } elseif ($requestId <= 0 || !in_array($action, ["approve", "reject"], true)) {
        $message = "Invalid action.";
    } else {

        $newStatus = $action === "approve" ? "approved" : "rejected";

        $update = $conn->prepare("
            UPDATE team_members
            SET status = ?
            WHERE id = ?
            AND team_id = ?
            AND role = 'member'
            AND status = 'pending'
        ");

        $update->bind_param("sii", $newStatus, $requestId, $teamId);

        if ($update->execute() && $update->affected_rows === 1) {
            $update->close();

            header("Location: manage-requests.php?team_id=" . $teamId . "&result=" . $action);
            exit;
        } else {
            $message = "Request could not be updated.";
            $update->close();
        }
    }
}

if (isset($_GET["result"])) {
    if ($_GET["result"] === "approve") {
        $message = "Member request approved successfully!";
    } elseif ($_GET["result"] === "reject") {
        $message = "Member request rejected.";
    }
}

// Fetch pending requests
$stmt = $conn->prepare("
    SELECT tm.id, u.full_name, u.email, u.profession, tm.joined_at
    FROM team_members tm
    INNER JOIN users u ON tm.user_id = u.id
    WHERE tm.team_id = ?
    AND tm.role = 'member'
    AND tm.status = 'pending'
    ORDER BY tm.joined_at ASC
");

$stmt->bind_param("i", $teamId);
$stmt->execute();

$stmt->bind_result($requestId, $fullName, $email, $profession, $joinedAt);

$requests = [];

while ($stmt->fetch()) {
    $requests[] = [
        "id" => $requestId,
        "name" => $fullName,
        "email" => $email,
        "profession" => $profession,
        "joined_at" => $joinedAt
    ];
}

$stmt->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Manage Requests | TaskBloom</title>
    <link rel="stylesheet" href="manage-requests.css">
</head>

<body>

<div class="requests-container">

    <header class="requests-header">
        <div>
            <h1>Team Join Requests 🌸</h1>
            <p><?php echo htmlspecialchars($teamName); ?></p>
        </div>

        <a href="team-leader.php?team_id=<?php echo $teamId; ?>">
            ← Leader Dashboard
        </a>
    </header>

    <section class="requests-welcome">
        <h2>New Teammates? ✨</h2>
        <p>Review incoming requests and decide who can join your team.</p>
    </section>

    <?php if ($message !== ""): ?>
        <div class="request-message">
            <?php echo htmlspecialchars($message); ?>
        </div>
    <?php endif; ?>

    <section class="request-list">

        <?php if (empty($requests)): ?>

            <div class="request-empty">
                <h3>No Pending Requests 🐾</h3>
                <p>There are no new team join requests right now.</p>
            </div>

        <?php else: ?>

            <?php foreach ($requests as $request): ?>

                <article class="request-card">

                    <div class="request-avatar">👤</div>

                    <div class="request-details">

                        <h3>
                            <?php echo htmlspecialchars($request["name"]); ?>
                        </h3>

                        <p>
                            <?php echo htmlspecialchars($request["email"]); ?>
                        </p>

                        <p>
                            Profession:
                            <?php echo htmlspecialchars($request["profession"] ?: "Not specified"); ?>
                        </p>

                        <small>
                            Requested:
                            <?php echo htmlspecialchars($request["joined_at"]); ?>
                        </small>

                    </div>

                    <form method="POST" class="request-actions">

                        <input type="hidden" name="csrf_token"
                               value="<?php echo htmlspecialchars($_SESSION["request_csrf"]); ?>">

                        <input type="hidden" name="team_id"
                               value="<?php echo $teamId; ?>">

                        <input type="hidden" name="request_id"
                               value="<?php echo (int)$request["id"]; ?>">

                        <button type="submit"
                                name="action"
                                value="approve"
                                class="approve-button">
                            ✓ Approve
                        </button>

                        <button type="submit"
                                name="action"
                                value="reject"
                                class="reject-button">
                            ✕ Reject
                        </button>

                    </form>

                </article>

            <?php endforeach; ?>

        <?php endif; ?>

    </section>

</div>

</body>
</html>
