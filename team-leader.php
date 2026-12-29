
<?php

session_start();

require_once "db.php";

// Worker authentication
if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "worker"
) {
    header("Location: login.html");
    exit;
}

$userId = (int) $_SESSION["user_id"];

$teamId = filter_input(INPUT_GET, "team_id", FILTER_VALIDATE_INT);

if (!$teamId) {
    header("Location: teamconnect.php");
    exit;
}

// Verify that the logged-in user is the approved leader
$stmt = $conn->prepare("
    SELECT t.team_name, t.organization_name,
           t.description, t.team_code
    FROM teams t
    INNER JOIN team_members tm ON t.id = tm.team_id
    WHERE t.id = ?
    AND tm.user_id = ?
    AND tm.role = 'leader'
    AND tm.status = 'approved'
    LIMIT 1
");

$stmt->bind_param("ii", $teamId, $userId);
$stmt->execute();
$stmt->bind_result(
    $teamName,
    $organizationName,
    $description,
    $teamCode
);

$teamExists = $stmt->fetch();
$stmt->close();

if (!$teamExists) {
    http_response_code(403);
    exit("You are not authorized to access this team.");
}

// Count approved members
$stmt = $conn->prepare("
    SELECT COUNT(*)
    FROM team_members
    WHERE team_id = ?
    AND status = 'approved'
");

$stmt->bind_param("i", $teamId);
$stmt->execute();
$stmt->bind_result($memberCount);
$stmt->fetch();
$stmt->close();

// Count pending requests
$stmt = $conn->prepare("
    SELECT COUNT(*)
    FROM team_members
    WHERE team_id = ?
    AND status = 'pending'
");

$stmt->bind_param("i", $teamId);
$stmt->execute();
$stmt->bind_result($pendingCount);
$stmt->fetch();
$stmt->close();

// Count tasks
$stmt = $conn->prepare("
    SELECT COUNT(*)
    FROM team_tasks
    WHERE team_id = ?
");

$stmt->bind_param("i", $teamId);
$stmt->execute();
$stmt->bind_result($taskCount);
$stmt->fetch();
$stmt->close();

// Count submitted tasks awaiting review
$stmt = $conn->prepare("
    SELECT COUNT(*)
    FROM team_tasks
    WHERE team_id = ?
    AND status = 'submitted'
");

$stmt->bind_param("i", $teamId);
$stmt->execute();
$stmt->bind_result($reviewCount);
$stmt->fetch();
$stmt->close();

// Fetch approved team members
$members = [];

$stmt = $conn->prepare("
    SELECT u.full_name, u.email, tm.role
    FROM team_members tm
    INNER JOIN users u ON tm.user_id = u.id
    WHERE tm.team_id = ?
    AND tm.status = 'approved'
    ORDER BY tm.role, u.full_name
");

$stmt->bind_param("i", $teamId);
$stmt->execute();
$stmt->bind_result($memberName, $memberEmail, $memberRole);

while ($stmt->fetch()) {
    $members[] = [
        "name" => $memberName,
        "email" => $memberEmail,
        "role" => $memberRole
    ];
}
$stmt->close();

// Fetch recent tasks
$tasks = [];

$stmt = $conn->prepare("
    SELECT tt.id, tt.title, tt.priority, tt.status,
           tt.progress_percent, tt.due_date, u.full_name
    FROM team_tasks tt
    LEFT JOIN users u ON tt.assigned_to = u.id
    WHERE tt.team_id = ?
    ORDER BY tt.created_at DESC
");

$stmt->bind_param("i", $teamId);
$stmt->execute();

$stmt->bind_result(
    $taskId,
    $taskTitle,
    $taskPriority,
    $taskStatus,
    $taskProgress,
    $taskDueDate,
    $assignedName
);

while ($stmt->fetch()) {
    $tasks[] = [
        "id" => $taskId,
        "title" => $taskTitle,
        "priority" => $taskPriority,
        "status" => $taskStatus,
        "progress" => $taskProgress,
        "due_date" => $taskDueDate,
        "assigned_to" => $assignedName
    ];
}
$stmt->close();

function h($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, "UTF-8");
}

?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Team Leader Dashboard | TaskBloom</title>

    <link rel="stylesheet" href="team-leader.css">
</head>

<body>

<div class="leader-container">

    <header class="leader-header">

        <div>
            <a href="teamconnect.php" class="back-link">
                ← Back to TeamConnect
            </a>

            <h1>Team Leader Dashboard 👑</h1>

            <p>Lead your team. Manage work. Track progress.</p>
        </div>

        <div class="leader-profile">
            <span>👤</span>
            <div>
                <strong><?php echo h($_SESSION["full_name"] ?? "Leader"); ?></strong>
                <small>Team Leader</small>
            </div>
        </div>

    </header>


    <section class="leader-welcome">

        <div>
            <span>YOUR TEAM WORKSPACE</span>

            <h2><?php echo h($teamName); ?></h2>

            <p><?php echo h($organizationName); ?></p>

            <p><?php echo h($description); ?></p>
        </div>

        <div class="leader-crown">👑</div>

    </section>


    <section class="team-code-panel">

        <div>
            <h3>Team Invitation Code</h3>
            <p>Share this code with colleagues who want to join.</p>
        </div>

        <strong><?php echo h($teamCode); ?></strong>

    </section>


    <!-- Overview -->
    <section class="leader-stats">

        <div class="stat-card">
            <span>👥</span>
            <h3><?php echo (int)$memberCount; ?></h3>
            <p>Team Members</p>
        </div>

        <div class="stat-card">
            <span>📋</span>
            <h3><?php echo (int)$taskCount; ?></h3>
            <p>Total Tasks</p>
        </div>

        <div class="stat-card">
            <span>⏳</span>
            <h3><?php echo (int)$pendingCount; ?></h3>
            <p>Join Requests</p>
        </div>

        <div class="stat-card">
            <span>🔍</span>
            <h3><?php echo (int)$reviewCount; ?></h3>
            <p>Tasks to Review</p>
        </div>

    </section>


    <!-- Leader Actions -->
    <section class="leader-actions">

        <h2>Team Management</h2>

        <div class="action-grid">

            <a href="manage-requests.php?team_id=<?php echo $teamId; ?>"
               class="action-card">
                <span>📨</span>
                <h3>Join Requests</h3>
                <p>Review and approve new members.</p>
            </a>

            <a href="create-task.php?team_id=<?php echo $teamId; ?>"
               class="action-card">
                <span>➕</span>
                <h3>Assign New Task</h3>
                <p>Distribute work among team members.</p>
            </a>

            <a href="team-board.php?team_id=<?php echo $teamId; ?>"
               class="action-card">
                <span>📊</span>
                <h3>Team Task Board</h3>
                <p>Monitor all tasks and progress.</p>
            </a>

            <a href="review-tasks.php?team_id=<?php echo $teamId; ?>"
               class="action-card">
                <span>✅</span>
                <h3>Review Submissions</h3>
                <p>Verify completed work.</p>
            </a>

        </div>

    </section>


    <!-- Team Members -->
    <section class="leader-section">

        <h2>Team Members 👥</h2>

        <div class="member-list">

            <?php foreach ($members as $member): ?>

                <div class="member-item">

                    <div class="member-avatar">👤</div>

                    <div class="member-info">
                        <strong><?php echo h($member["name"]); ?></strong>
                        <small><?php echo h($member["email"]); ?></small>
                    </div>

                    <span class="member-role">
                        <?php echo h(ucfirst($member["role"])); ?>
                    </span>

                </div>

            <?php endforeach; ?>

        </div>

    </section>


    <!-- Recent Tasks -->
    <section class="leader-section">

        <h2>Recent Team Tasks 📋</h2>

        <?php if (count($tasks) > 0): ?>

            <div class="task-list">

                <?php foreach ($tasks as $task): ?>

                    <div class="leader-task">

                        <div>
                            <h3><?php echo h($task["title"]); ?></h3>

                            <p>
                                Assigned to:
                                <?php echo h($task["assigned_to"] ?? "Unknown"); ?>
                            </p>

                            <p>
                                Priority: <?php echo h(ucfirst($task["priority"])); ?>
                                |
                                Status: <?php echo h(ucfirst(str_replace("_", " ", $task["status"]))); ?>
                            </p>

                            <p>
                                Due:
                                <?php echo h($task["due_date"] ?? "Not set"); ?>
                            </p>
                        </div>

                        <div class="task-progress">

                            <strong>
                                <?php echo (int)$task["progress"]; ?>%
                            </strong>

                            <div class="progress-track">
                                <div class="progress-fill"
                                     style="width: <?php echo max(0, min(100, (int)$task["progress"])); ?>%">
                                </div>
                            </div>

                        </div>

                    </div>

                <?php endforeach; ?>

            </div>

        <?php else: ?>

            <div class="leader-empty">
                <span>🌱</span>
                <h3>No tasks assigned yet.</h3>
                <p>Create your first team task to get started.</p>
            </div>

        <?php endif; ?>

    </section>


    <footer class="leader-footer">
        TaskBloom TeamConnect | Better teamwork, better results 💙
    </footer>

</div>

</body>
</html>
