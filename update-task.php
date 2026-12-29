<?php
session_start();
require_once "db.php";

if (!isset($_SESSION["user_id"]) || $_SESSION["category"] !== "worker") {
    header("Location: login.html");
    exit;
}

$userId = (int)$_SESSION["user_id"];
$taskId = (int)($_GET["task_id"] ?? $_POST["task_id"] ?? 0);

if ($taskId <= 0) {
    die("Invalid task.");
}

// Verify that this task belongs to the logged-in member
$stmt = $conn->prepare("
    SELECT tt.team_id, tt.title, tt.description,
           tt.status, tt.progress_percent, t.team_name
    FROM team_tasks tt
    INNER JOIN teams t ON tt.team_id = t.id
    INNER JOIN team_members tm ON tm.team_id = t.id
    WHERE tt.id = ?
    AND tt.assigned_to = ?
    AND tm.user_id = ?
    AND tm.status = 'approved'
");

$stmt->bind_param("iii", $taskId, $userId, $userId);
$stmt->execute();

$stmt->bind_result(
    $teamId,
    $taskTitle,
    $taskDescription,
    $currentStatus,
    $currentProgress,
    $teamName
);

if (!$stmt->fetch()) {
    $stmt->close();
    die("Task not found or access denied.");
}
$stmt->close();

$message = "";
$success = false;

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $status = $_POST["status"] ?? "";
    $progress = filter_var(
        $_POST["progress"] ?? null,
        FILTER_VALIDATE_INT
    );
    $note = trim($_POST["update_note"] ?? "");

    $allowedStatuses = [
        "pending",
        "in_progress",
        "blocked",
        "submitted"
    ];

    if (!in_array($status, $allowedStatuses, true)) {
        $message = "Please select a valid status.";
    } elseif ($progress === false || $progress < 0 || $progress > 100) {
        $message = "Progress must be between 0 and 100.";
    } elseif ($note === "") {
        $message = "Please write a short task update.";
    } else {

        $conn->begin_transaction();

        try {

            // Save update history
            $insert = $conn->prepare("
                INSERT INTO task_updates
                (task_id, user_id, status, progress_percent, update_note)
                VALUES (?, ?, ?, ?, ?)
            ");

            $insert->bind_param(
                "iisis",
                $taskId,
                $userId,
                $status,
                $progress,
                $note
            );

            if (!$insert->execute()) {
                throw new Exception("Could not save update.");
            }

            $insert->close();

            // Update current task status and progress
            $update = $conn->prepare("
                UPDATE team_tasks
                SET status = ?, progress_percent = ?
                WHERE id = ? AND assigned_to = ?
            ");

            $update->bind_param(
                "siii",
                $status,
                $progress,
                $taskId,
                $userId
            );

            if (!$update->execute()) {
                throw new Exception("Could not update task.");
            }

            $update->close();

            $conn->commit();

            header("Location: team-member.php?team_id=" . $teamId);
            exit;

        } catch (Exception $e) {

            $conn->rollback();
            $message = "Update failed. Please try again.";
        }
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Update Task | TaskBloom</title>

    <link rel="stylesheet" href="update-task.css">
</head>

<body>

<div class="update-container">

    <a class="back-link"
       href="team-member.php?team_id=<?php echo (int)$teamId; ?>">
        ← Back to My Tasks
    </a>

    <div class="update-card">

        <h1>Update Your Task</h1>

        <p class="team-name">
            <?php echo htmlspecialchars($teamName); ?>
        </p>

        <div class="task-information">

            <h2>
                <?php echo htmlspecialchars($taskTitle); ?>
            </h2>

            <p>
                <?php echo nl2br(htmlspecialchars($taskDescription ?? "")); ?>
            </p>

            <p class="current-progress">
                Current Progress: <?php echo (int)$currentProgress; ?>%
            </p>

        </div>

        <?php if ($message !== ""): ?>
            <div class="error-message">
                <?php echo htmlspecialchars($message); ?>
            </div>
        <?php endif; ?>

        <form method="POST">

            <input type="hidden"
                   name="task_id"
                   value="<?php echo $taskId; ?>">

            <label>Task Status</label>

            <select name="status" required>

                <option value="pending"
                    <?php echo $currentStatus === "pending" ? "selected" : ""; ?>>
                    To Do
                </option>

                <option value="in_progress"
                    <?php echo $currentStatus === "in_progress" ? "selected" : ""; ?>>
                    In Progress
                </option>

                <option value="blocked"
                    <?php echo $currentStatus === "blocked" ? "selected" : ""; ?>>
                    Blocked
                </option>

                <option value="submitted"
                    <?php echo $currentStatus === "submitted" ? "selected" : ""; ?>>
                    Submitted for Review
                </option>

            </select>

            <label>Progress Percentage</label>

            <input type="number"
                   name="progress"
                   min="0"
                   max="100"
                   value="<?php echo (int)$currentProgress; ?>"
                   required>

            <label>Work Update / Note</label>

            <textarea name="update_note"
                      placeholder="Describe what you have completed, what you are working on, or any problem you are facing..."
                      required></textarea>

            <button type="submit">
                Submit Update
            </button>

        </form>

    </div>

</div>

</body>
</html>