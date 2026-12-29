
<?php
session_start();

require_once __DIR__ . "/db.php";

// Login check
if (!isset($_SESSION["user_id"])) {
    header("Location: login.html");
    exit;
}

if ($_SESSION["category"] !== "worker") {
    header("Location: login.html");
    exit;
}

$user_id = (int) $_SESSION["user_id"];
$team_id = isset($_GET["team_id"]) ? (int) $_GET["team_id"] : 0;

// Check approved team membership
$check = $conn->prepare("
    SELECT t.team_name
    FROM teams t
    INNER JOIN team_members tm ON t.id = tm.team_id
    WHERE t.id = ? AND tm.user_id = ? AND tm.status = 'approved'
");

$check->bind_param("ii", $team_id, $user_id);
$check->execute();
$team = $check->get_result()->fetch_assoc();

if (!$team) {
    die("You are not an approved member of this team.");
}

// Send message
$error = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $message = trim($_POST["message_text"] ?? "");

    if ($message === "") {
        $error = "Message cannot be empty.";
    } elseif (strlen($message) > 5000) {
        $error = "Message is too long.";
    } else {

        $insert = $conn->prepare("
            INSERT INTO team_messages
            (team_id, sender_id, message_type, message_text)
            VALUES (?, ?, 'chat', ?)
        ");

        $insert->bind_param("iis", $team_id, $user_id, $message);

        if ($insert->execute()) {
            header("Location: team-chat.php?team_id=" . $team_id);
            exit;
        } else {
            $error = "Message could not be sent.";
        }
    }
}

// Get team messages
$query = $conn->prepare("
    SELECT tm.message_text, tm.created_at, u.full_name
    FROM team_messages tm
    INNER JOIN users u ON tm.sender_id = u.id
    WHERE tm.team_id = ? AND tm.message_type = 'chat'
    ORDER BY tm.created_at DESC
    LIMIT 100
");

$query->bind_param("i", $team_id);
$query->execute();

$result = $query->get_result();

$messages = [];

while ($row = $result->fetch_assoc()) {
    $messages[] = $row;
}

$messages = array_reverse($messages);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Team Chat | TaskBloom</title>
    <link rel="stylesheet" href="team-chat.css">
</head>

<body>

<div class="chat-container">

    <div class="chat-header">
        <h1>💬 Team Chat</h1>
        <h3><?php echo htmlspecialchars($team["team_name"]); ?></h3>
        <a href="teamconnect.php">← Back to TeamConnect</a>
    </div>

    <div class="chat-messages">

        <?php if (count($messages) === 0): ?>

            <p class="empty-message">
                No messages yet. Start the conversation! 🌸
            </p>

        <?php else: ?>

            <?php foreach ($messages as $msg): ?>

                <div class="message-card">

                    <strong>
                        <?php echo htmlspecialchars($msg["full_name"]); ?>
                    </strong>

                    <p>
                        <?php echo nl2br(htmlspecialchars($msg["message_text"])); ?>
                    </p>

                    <small>
                        <?php echo date("d M Y, h:i A", strtotime($msg["created_at"])); ?>
                    </small>

                </div>

            <?php endforeach; ?>

        <?php endif; ?>

    </div>

    <?php if ($error !== ""): ?>
        <p class="error-message">
            <?php echo htmlspecialchars($error); ?>
        </p>
    <?php endif; ?>

    <form method="POST" class="chat-form">

        <textarea
            name="message_text"
            placeholder="Write your message..."
            required
        ></textarea>

        <button type="submit">Send Message ✉️</button>

    </form>

</div>

</body>
</html>
