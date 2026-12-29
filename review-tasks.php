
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

// Verify team leader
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

// CSRF token
if (empty($_SESSION["review_csrf"])) {
    $_SESSION["review_csrf"] = bin2hex(random_bytes(32));
}

$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $taskId = (int)($_POST["task_id"] ?? 0);
    $action = $_POST["action"] ?? "";
    $revisionNote = trim($_POST["revision_note"] ?? "");
    $token = $_POST["csrf_token"] ?? "";

    if (!hash_equals($_SESSION["review_csrf"], $token)) {
        $message = "Invalid request. Please refresh the page.";
    } elseif ($taskId <= 0 || !in_array($action, ["approve", "revision"], true)) {
        $message = "Invalid action.";
    } else {

        // Confirm task belongs to this team and is submitted
        $check = $conn->prepare("
            SELECT id, assigned_to, progress_percent
            FROM team_tasks
            WHERE id = ?
            AND team_id = ?
            AND status = 'submitted'
        ");

        $check->bind_param("ii", $taskId, $teamId);
        $check->execute();
        $check->bind_result($checkedTaskId, $assignedTo, $currentProgress);

        $taskExists = $check->fetch();
        $check->close();

        if (!$taskExists) {
            $message = "This submitted task could not be found.";
        } elseif ($action === "revision" && $revisionNote === "") {
            $message = "Please explain what needs to be revised.";
        } else {

            $conn->begin_transaction();

            try {

                if ($action === "approve") {

                    // Leader approves the submitted task
                    $update = $conn->prepare("
                        UPDATE team_tasks
                        SET status = 'completed',
                            progress_percent = 100
                        WHERE id = ?
                        AND team_id = ?
                        AND status = 'submitted'
                    ");

                    $update->bind_param("ii", $taskId, $teamId);

                    if (!$update->execute() || $update->affected_rows !== 1) {
                        throw new Exception("Could not approve task.");
                    }

                    $update->close();

                } else {

                    // Send task back for revision
                    $update = $conn->prepare("
                        UPDATE team_tasks
                        SET status = 'in_progress'
                        WHERE id = ?
                        AND team_id = ?
                        AND status = 'submitted'
                    ");

                    $update->bind_param("ii", $taskId, $teamId);

                    if (!$update->execute() || $update->affected_rows !== 1) {
                        throw new Exception("Could not request revision.");
                    }

                    $update->close();

                    // Save revision instruction in task history
                    $revisionMessage = "Revision requested by team leader: " . $revisionNote;
                    $revisionStatus = "in_progress";

                    $history = $conn->prepare("
                        INSERT INTO task_updates
                        (task_id, user_id, status, progress_percent, update_note)
                        VALUES (?, ?, ?, ?, ?)
                    ");

                    $history->bind_param(
                        "iisis",
                        $taskId,
                        $userId,
                        $revisionStatus,
                        $currentProgress,
                        $revisionMessage
                    );

                    if (!$history->execute()) {
                        throw new Exception("Could not save revision note.");
                    }

                    $history->close();
                }

                $conn->commit();

                header("Location: review-tasks.php?team_id=" . $teamId . "&result=" . $action);
                exit;

            } catch (Exception $e) {
                $conn->rollback();
                $message = "Action failed. Please try again.";
            }
        }
    }
}

// Result message
if (isset($_GET["result"])) {
    if ($_GET["result"] === "approve") {
        $message = "Task approved and marked as completed!";
    } elseif ($_GET["result"] === "revision") {
        $message = "Revision request sent to the member!";
    }
}

// Fetch submitted tasks and their latest update
$stmt = $conn->prepare("
    SELECT
        tt.id,
        tt.title,
        tt.description,
        tt.progress_percent,
        tt.due_date,
        u.full_name,
        tu.update_note,
        tu.created_at
    FROM team_tasks tt
    INNER JOIN users u ON tt.assigned_to = u.id
    LEFT JOIN task_updates tu
        ON tu.id = (
            SELECT MAX(tu2.id)
            FROM task_updates tu2
            WHERE tu2.task_id = tt.id
        )
    WHERE tt.team_id = ?
    AND tt.status = 'submitted'
    ORDER BY tt.updated_at DESC
");

$stmt->bind_param("i", $teamId);
$stmt->execute();

$stmt->bind_result(
    $taskId,
    $title,
    $description,
    $progress,
    $dueDate,
    $memberName,
    $updateNote,
    $updateDate
);

$tasks = [];

while ($stmt->fetch()) {
    $tasks[] = [
        "id" => $taskId,
        "title" => $title,
        "description" => $description,
        "progress" => $progress,
        "due_date" => $dueDate,
        "member" => $memberName,
        "note" => $updateNote,
        "update_date" => $updateDate
    ];
}

$stmt->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Review Tasks | TaskBloom</title>
    <link rel="stylesheet" href="review-tasks.css">
</head>

<body>

<div class="review-container">

    <header class="review-header">
        <div>
            <h1>Task Review Center ✨</h1>
            <p><?php echo htmlspecialchars($teamName); ?></p>
        </div>

        <a href="team-leader.php?team_id=<?php echo $teamId; ?>">
            ← Leader Dashboard
        </a>
    </header>

    <section class="review-welcome">
        <h2>Submitted for Review 🌸</h2>
        <p>Check your team's work before approving completion.</p>
    </section>

    <?php if ($message !== ""): ?>
        <div class="review-message">
            <?php echo htmlspecialchars($message); ?>
        </div>
    <?php endif; ?>

    <section class="review-list">

        <?php if (empty($tasks)): ?>

            <div class="review-empty">
                <h3>All caught up! 🌷</h3>
                <p>No tasks are waiting for your review.</p>
            </div>

        <?php else: ?>

            <?php foreach ($tasks as $task): ?>

                <article class="review-card">

                    <div class="review-card-top">
                        <span class="review-tag">Waiting for review</span>
                        <span class="review-task-id">
                            #<?php echo (int)$task["id"]; ?>
                        </span>
                    </div>

                    <h3>
                        <?php echo htmlspecialchars($task["title"]); ?>
                    </h3>

                    <p class="review-description">
                        <?php echo nl2br(htmlspecialchars($task["description"] ?? "")); ?>
                    </p>

                    <div class="review-meta">
                        <span>
                            Member:
                            <strong><?php echo htmlspecialchars($task["member"]); ?></strong>
                        </span>

                        <span>
                            Due:
                            <?php echo $task["due_date"]
                                ? htmlspecialchars($task["due_date"])
                                : "Not set"; ?>
                        </span>
                    </div>

                    <div class="review-progress">
                        Submitted progress:
                        <strong><?php echo (int)$task["progress"]; ?>%</strong>
                    </div>

                    <div class="review-note">
                        <h4>Member's Update Note 📝</h4>

                        <p>
                            <?php echo nl2br(htmlspecialchars($task["note"] ?? "No update note found.")); ?>
                        </p>

                        <?php if ($task["update_date"]): ?>
                            <small>
                                Submitted: <?php echo htmlspecialchars($task["update_date"]); ?>
                            </small>
                        <?php endif; ?>
                    </div>

                    <form method="POST" class="review-form">

                        <input type="hidden" name="csrf_token"
                               value="<?php echo htmlspecialchars($_SESSION["review_csrf"]); ?>">

                        <input type="hidden" name="team_id"
                               value="<?php echo $teamId; ?>">

                        <input type="hidden" name="task_id"
                               value="<?php echo (int)$task["id"]; ?>">

                        <label>Revision instructions (required if requesting revision)</label>

                        <textarea name="revision_note"
                                  placeholder="Explain what the member needs to improve..."></textarea>

                        <div class="review-actions">

                            <button type="submit"
                                    name="action"
                                    value="approve"
                                    class="approve-button">
                                ✓ Approve & Complete
                            </button>

                            <button type="submit"
                                    name="action"
                                    value="revision"
                                    class="revision-button">
                                ↻ Request Revision
                            </button>

                        </div>

                    </form>

                </article>

            <?php endforeach; ?>

        <?php endif; ?>

    </section>

</div>

</body>
</html>
