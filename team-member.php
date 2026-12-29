<?php
session_start();
require_once "db.php";

if (!isset($_SESSION["user_id"]) || $_SESSION["category"] !== "worker") {
    header("Location: login.html");
    exit;
}

$userId = (int)$_SESSION["user_id"];
$teamId = (int)($_GET["team_id"] ?? 0);

// Verify approved team membership
$stmt = $conn->prepare("
    SELECT t.team_name
    FROM teams t
    INNER JOIN team_members tm ON t.id = tm.team_id
    WHERE t.id = ?
    AND tm.user_id = ?
    AND tm.status = 'approved'
");

$stmt->bind_param("ii", $teamId, $userId);
$stmt->execute();
$stmt->bind_result($teamName);

if (!$stmt->fetch()) {
    die("You are not an approved member of this team.");
}
$stmt->close();

// Fetch only tasks assigned to this member
$stmt = $conn->prepare("
    SELECT id, title, description, priority, status,
           progress_percent, due_date
    FROM team_tasks
    WHERE team_id = ?
    AND assigned_to = ?
    ORDER BY created_at DESC
");

$stmt->bind_param("ii", $teamId, $userId);
$stmt->execute();

$stmt->bind_result(
    $taskId,
    $title,
    $description,
    $priority,
    $status,
    $progress,
    $dueDate
);

$tasks = [];

while ($stmt->fetch()) {
    $tasks[] = [
        "id" => $taskId,
        "title" => $title,
        "description" => $description,
        "priority" => $priority,
        "status" => $status,
        "progress" => $progress,
        "due_date" => $dueDate
    ];
}

$stmt->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Team Member Dashboard | TaskBloom</title>
    <link rel="stylesheet" href="team-member.css">
</head>
<body>

<div class="member-container">

    <header class="member-header">
        <div>
            <h1>Team Member Dashboard</h1>
            <p><?php echo htmlspecialchars($teamName); ?></p>
        </div>

        <a href="teamconnect.php">← TeamConnect</a>
    </header>

    <section class="member-welcome">
        <h2>My Assigned Tasks</h2>
        <p>View your tasks and keep your team updated on your progress.</p>
    </section>

    <section class="task-section">

        <?php if (empty($tasks)): ?>

            <div class="empty-state">
                <h3>No Tasks Assigned Yet</h3>
                <p>Your team leader has not assigned any tasks to you.</p>
            </div>

        <?php else: ?>

            <div class="member-task-list">

                <?php foreach ($tasks as $task): ?>

                    <div class="member-task-card">

                        <div class="task-card-heading">
                            <h3>
                                <?php echo htmlspecialchars($task["title"]); ?>
                            </h3>

                            <span class="priority <?php echo htmlspecialchars($task["priority"]); ?>">
                                <?php echo ucfirst($task["priority"]); ?> Priority
                            </span>
                        </div>

                        <p class="task-description">
                            <?php echo nl2br(htmlspecialchars($task["description"] ?? "")); ?>
                        </p>

                        <div class="task-meta">
                            <span>Status: <?php echo ucfirst(str_replace("_", " ", $task["status"])); ?></span>

                            <span>
                                Due:
                                <?php echo $task["due_date"]
                                    ? htmlspecialchars($task["due_date"])
                                    : "Not set"; ?>
                            </span>
                        </div>

                        <div class="progress-heading">
                            <span>Progress</span>
                            <strong><?php echo (int)$task["progress"]; ?>%</strong>
                        </div>

                        <div class="progress-track">
                            <div class="progress-fill"
                                 style="width: <?php echo (int)$task["progress"]; ?>%;">
                            </div>
                        </div>

                        <a class="update-task-button"
                           href="update-task.php?task_id=<?php echo (int)$task["id"]; ?>&team_id=<?php echo $teamId; ?>">
                            Update Task →
                        </a>

                    </div>

                <?php endforeach; ?>

            </div>

        <?php endif; ?>

    </section>

</div>

</body>
</html>