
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

if (empty($_SESSION["join_team_token"])) {
    $_SESSION["join_team_token"] = bin2hex(random_bytes(32));
}

$message = "";
$messageType = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $token = $_POST["csrf_token"] ?? "";
    $teamCode = strtoupper(trim($_POST["team_code"] ?? ""));

    if (!hash_equals($_SESSION["join_team_token"], $token)) {

        $message = "Invalid request. Please try again.";
        $messageType = "error";

    } elseif ($teamCode === "") {

        $message = "Please enter a Team Code.";
        $messageType = "error";

    } else {

        // Find team using Team Code
        $stmt = $conn->prepare("
            SELECT id, team_name
            FROM teams
            WHERE team_code = ?
            LIMIT 1
        ");

        $stmt->bind_param("s", $teamCode);
        $stmt->execute();
        $stmt->bind_result($teamId, $teamName);

        $teamFound = $stmt->fetch();
        $stmt->close();

        if (!$teamFound) {

            $message = "Team not found. Please check your Team Code.";
            $messageType = "error";

        } else {

            // Check existing membership
            $check = $conn->prepare("
                SELECT status
                FROM team_members
                WHERE team_id = ? AND user_id = ?
                LIMIT 1
            ");

            $check->bind_param("ii", $teamId, $userId);
            $check->execute();
            $check->bind_result($existingStatus);

            $membershipExists = $check->fetch();
            $check->close();

            if ($membershipExists && $existingStatus === "approved") {

                $message = "You are already a member of this team.";
                $messageType = "error";

            } elseif ($membershipExists && $existingStatus === "pending") {

                $message = "Your join request is already pending.";
                $messageType = "error";

            } elseif ($membershipExists && $existingStatus === "rejected") {

                // Allow rejected users to request again
                $update = $conn->prepare("
                    UPDATE team_members
                    SET status = 'pending', role = 'member'
                    WHERE team_id = ? AND user_id = ?
                ");

                $update->bind_param("ii", $teamId, $userId);

                if ($update->execute() && $update->affected_rows > 0) {
                    $message = "Your new join request has been sent!";
                    $messageType = "success";
                } else {
                    $message = "Unable to send your request. Please try again.";
                    $messageType = "error";
                }

                $update->close();

            } else {

                // Create new join request
                $insert = $conn->prepare("
                    INSERT INTO team_members
                    (team_id, user_id, role, status)
                    VALUES (?, ?, 'member', 'pending')
                ");

                $insert->bind_param("ii", $teamId, $userId);

                if ($insert->execute()) {
                    $message = "Your join request has been sent successfully!";
                    $messageType = "success";
                } else {
                    $message = "Unable to send your request. Please try again.";
                    $messageType = "error";
                }

                $insert->close();
            }
        }
    }
}

?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Join Team | TaskBloom</title>

    <link rel="stylesheet" href="join-team.css">
</head>

<body>

<div class="join-container">

    <a href="teamconnect.php" class="back-link">
        ← Back to TeamConnect
    </a>

    <div class="join-card">

        <div class="join-icon">🤝</div>

        <h1>Join a Team</h1>

        <p class="join-description">
            Enter the Team Code shared by your team leader
            to send a request to join their workspace.
        </p>

        <?php if ($message !== ""): ?>

            <div class="join-message <?php echo htmlspecialchars($messageType); ?>">
                <?php echo htmlspecialchars($message, ENT_QUOTES, "UTF-8"); ?>
            </div>

        <?php endif; ?>

        <form method="POST" action="">

            <input
                type="hidden"
                name="csrf_token"
                value="<?php echo htmlspecialchars($_SESSION["join_team_token"]); ?>"
            >

            <label for="team_code">Team Code</label>

            <input
                type="text"
                id="team_code"
                name="team_code"
                placeholder="Enter 8-character Team Code"
                maxlength="8"
                required
                autocomplete="off"
            >

            <button type="submit">
                Send Join Request →
            </button>

        </form>

        <div class="join-note">
            ✦ Your team leader must approve your request
            before you can access the team.
        </div>

    </div>

</div>

</body>
</html>
