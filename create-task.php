<?php
session_start();
require_once "db.php";

if (!isset($_SESSION["user_id"]) || $_SESSION["category"] !== "worker") {
    header("Location: login.html");
    exit;
}

$teamId = (int)($_GET["team_id"] ?? $_POST["team_id"] ?? 0);
$userId = (int)$_SESSION["user_id"];

if ($teamId <= 0) {
    die("Invalid team.");
}

// Verify Team Leader
$stmt = $conn->prepare("
    SELECT team_name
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
    die("Access denied.");
}
$stmt->close();

// Fetch approved members
$stmt = $conn->prepare("
    SELECT u.id, u.full_name
    FROM users u
    INNER JOIN team_members tm ON u.id = tm.user_id
    WHERE tm.team_id = ?
    AND tm.status = 'approved'
    AND tm.role = 'member'
    ORDER BY u.full_name
");

$stmt->bind_param("i", $teamId);
$stmt->execute();
$stmt->bind_result($memberId, $memberName);

$members = [];

while ($stmt->fetch()) {
    $members[] = [
        "id" => $memberId,
        "name" => $memberName
    ];
}
$stmt->close();

$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $title = trim($_POST["title"] ?? "");
    $description = trim($_POST["description"] ?? "");
    $assignedTo = (int)($_POST["assigned_to"] ?? 0);
    $priority = $_POST["priority"] ?? "medium";
    $dueDate = $_POST["due_date"] ?? "";

    if ($title === "" || $assignedTo <= 0) {
        $message = "Please complete all required fields.";
    } elseif (!in_array($priority, ["low", "medium", "high"], true)) {
        $message = "Invalid priority.";
    } else {

        // Confirm assignee belongs to this team
        $check = $conn->prepare("
            SELECT id
            FROM team_members
            WHERE team_id = ?
            AND user_id = ?
            AND role = 'member'
            AND status = 'approved'
        ");

        $check->bind_param("ii", $teamId, $assignedTo);
        $check->execute();
        $check->store_result();

        if ($check->num_rows === 0) {
            $message = "Invalid team member.";
        } else {

            $dueDateValue = $dueDate !== "" ? $dueDate : null;

            $insert = $conn->prepare("
                INSERT INTO team_tasks
                (team_id, assigned_to, created_by, title, description,
                 priority, status, progress_percent, due_date)
                VALUES (?, ?, ?, ?, ?, ?, 'pending', 0, ?)
            ");

            $insert->bind_param(
                "iiissss",
                $teamId,
                $assignedTo,
                $userId,
                $title,
                $description,
                $priority,
                $dueDateValue
            );

            if ($insert->execute()) {
                header("Location: team-leader.php?team_id=" . $teamId);
                exit;
            } else {
                $message = "Could not create task. Please try again.";
            }

            $insert->close();
        }

        $check->close();
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Create Team Task | TaskBloom</title>
    <link rel="stylesheet" href="create-task.css">
</head>
<body>

<div class="task-container">

    <a class="back-link"
       href="team-leader.php?team_id=<?php echo $teamId; ?>">
        ← Back to Team Dashboard
    </a>

    <div class="task-card">

        <h1>Create New Task</h1>

        <p class="team-name">
            Assign a task for <?php echo htmlspecialchars($teamName); ?>
        </p>

        <?php if ($message !== ""): ?>
            <div class="message">
                <?php echo htmlspecialchars($message); ?>
            </div>
        <?php endif; ?>

        <form method="POST">

            <input type="hidden" name="team_id"
                   value="<?php echo $teamId; ?>">

            <label>Task Title *</label>
            <input type="text" name="title"
                   placeholder="Enter task title" required>

            <label>Task Description</label>
            <textarea name="description"
                      placeholder="Describe the task"></textarea>

            <label>Assign To *</label>

            <select name="assigned_to" required>
                <option value="">Select a team member</option>

                <?php foreach ($members as $member): ?>
                    <option value="<?php echo $member["id"]; ?>">
                        <?php echo htmlspecialchars($member["name"]); ?>
                    </option>
                <?php endforeach; ?>

            </select>

            <label>Priority</label>
            <select name="priority">
                <option value="low">Low</option>
                <option value="medium" selected>Medium</option>
                <option value="high">High</option>
            </select>

            <label>Due Date</label>
            <input type="date" name="due_date">

            <button type="submit">Assign Task</button>

        </form>

    </div>
</div>

</body>
</html>