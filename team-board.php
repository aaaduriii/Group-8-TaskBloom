<?php
session_start();
require_once "db.php";

if (!isset($_SESSION["user_id"]) || $_SESSION["category"] !== "worker") {
    header("Location: login.html");
    exit;
}

$userId = (int)$_SESSION["user_id"];
$teamId = (int)($_GET["team_id"] ?? 0);

// Verify Team Leader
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

// Fetch all team tasks
$stmt = $conn->prepare("
    SELECT tt.id, tt.title, tt.description,
           tt.priority, tt.status, tt.progress_percent,
           tt.due_date, u.full_name
    FROM team_tasks tt
    INNER JOIN users u ON tt.assigned_to = u.id
    WHERE tt.team_id = ?
    ORDER BY tt.created_at DESC
");

$stmt->bind_param("i", $teamId);
$stmt->execute();

$stmt->bind_result(
    $taskId,
    $title,
    $description,
    $priority,
    $status,
    $progress,
    $dueDate,
    $memberName
);

$columns = [
    "pending" => [],
    "in_progress" => [],
    "blocked" => [],
    "submitted" => [],
    "completed" => []
];

while ($stmt->fetch()) {

    $task = [
        "id" => $taskId,
        "title" => $title,
        "description" => $description,
        "priority" => $priority,
        "progress" => $progress,
        "due_date" => $dueDate,
        "member" => $memberName
    ];

    if (isset($columns[$status])) {
        $columns[$status][] = $task;
    }
}

$stmt->close();

$statusLabels = [
    "pending" => "To Do",
    "in_progress" => "In Progress",
    "blocked" => "Blocked",
    "submitted" => "Submitted",
    "completed" => "Completed"
];
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Team Board | TaskBloom</title>

    <link rel="stylesheet" href="team-board.css">
</head>

<body>

<div class="board-container">

    <header class="board-header">

        <div>
            <h1>Team Task Board</h1>
            <p><?php echo htmlspecialchars($teamName); ?></p>
        </div>

        <a href="team-leader.php?team_id=<?php echo $teamId; ?>">
            ← Leader Dashboard
        </a>

    </header>

    <section class="board-welcome">
        <h2>Team Progress Overview</h2>
        <p>Monitor assigned tasks and track each member's progress.</p>
    </section>

    <div class="kanban-board">

        <?php foreach ($columns as $status => $tasks): ?>

            <section class="kanban-column">

                <div class="column-heading">
                    <h3>
                        <?php echo $statusLabels[$status]; ?>
                    </h3>

                    <span><?php echo count($tasks); ?></span>
                </div>

                <div class="column-tasks">

                    <?php if (empty($tasks)): ?>

                        <div class="column-empty">
                            No tasks here
                        </div>

                    <?php else: ?>

                        <?php foreach ($tasks as $task): ?>

                            <article class="board-task-card">

                                <div class="task-top">
                                    <span class="priority <?php echo htmlspecialchars($task["priority"]); ?>">
                                        <?php echo ucfirst($task["priority"]); ?>
                                    </span>

                                    <span class="task-number">
                                        #<?php echo (int)$task["id"]; ?>
                                    </span>
                                </div>

                                <h4>
                                    <?php echo htmlspecialchars($task["title"]); ?>
                                </h4>

                                <p class="task-description">
                                    <?php echo htmlspecialchars($task["description"] ?? ""); ?>
                                </p>

                                <div class="assigned-member">
                                    <span>Assigned to</span>
                                    <strong>
                                        <?php echo htmlspecialchars($task["member"]); ?>
                                    </strong>
                                </div>

                                <div class="progress-info">
                                    <span>Progress</span>
                                    <strong>
                                        <?php echo (int)$task["progress"]; ?>%
                                    </strong>
                                </div>

                                <div class="progress-track">
                                    <div class="progress-fill"
                                         style="width: <?php echo (int)$task["progress"]; ?>%;">
                                    </div>
                                </div>

                                <div class="task-due">
                                    Due:
                                    <?php echo $task["due_date"]
                                        ? htmlspecialchars($task["due_date"])
                                        : "Not set"; ?>
                                </div>

                            </article>

                        <?php endforeach; ?>

                    <?php endif; ?>

                </div>

            </section>

        <?php endforeach; ?>

    </div>

</div>

</body>
</html>