
<?php

session_start();

// Allow only logged-in Workers
if (!isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "worker") {

    header("Location: login.html");
    exit;
}

require_once "db.php";

$userId = (int) $_SESSION["user_id"];

$fullName = htmlspecialchars(
    $_SESSION["full_name"] ?? "Worker",
    ENT_QUOTES,
    "UTF-8"
);

// Fetch approved teams of the logged-in user
$teams = [];
$teamsError = false;

$stmt = $conn->prepare("
    SELECT
        t.id,
        t.team_name,
        t.organization_name,
        t.description,
        t.team_code,
        tm.role
    FROM teams t
    INNER JOIN team_members tm
        ON t.id = tm.team_id
    WHERE tm.user_id = ?
    AND tm.status = 'approved'
    ORDER BY t.created_at DESC
");

if ($stmt) {

    $stmt->bind_param("i", $userId);
    $stmt->execute();

    $stmt->bind_result(
        $teamId,
        $teamName,
        $organizationName,
        $description,
        $teamCode,
        $role
    );

    while ($stmt->fetch()) {

        $teams[] = [
            "id" => $teamId,
            "team_name" => $teamName,
            "organization_name" => $organizationName,
            "description" => $description,
            "team_code" => $teamCode,
            "role" => $role
        ];
    }

    $stmt->close();

} else {
    $teamsError = true;
}

?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>TeamConnect | TaskBloom</title>

    <link rel="stylesheet" href="teamconnect.css">
</head>

<body>

<div class="teamconnect-container">

    <!-- Header -->
    <header class="team-header">

        <div>
            <a href="worker.html" class="back-link">
                ← Back to Dashboard
            </a>

            <h1>TeamConnect <span>✦</span></h1>

            <p>
                Work together. Stay connected. Achieve more.
            </p>
        </div>

        <div class="user-profile">
            <span class="profile-icon">👤</span>

            <div>
                <strong><?php echo $fullName; ?></strong>
                <small>Worker Account</small>
            </div>
        </div>

    </header>


    <!-- Welcome Section -->
    <section class="team-welcome">

        <div>
            <span class="welcome-tag">YOUR PROFESSIONAL COMMUNITY</span>

            <h2>Better Together! 👋</h2>

            <p>
                Connect with your colleagues, manage team tasks
                and keep everyone updated.
            </p>
        </div>

        <div class="welcome-icon">
            🤝
        </div>

    </section>


    <!-- Main Options -->
    <section class="team-options">

        <!-- Create Team -->
        <div class="option-card create-card">

            <div class="option-icon">🚀</div>

            <h2>Create a Team</h2>

            <p>
                Start a new workspace, invite your colleagues
                and manage everyone's work.
            </p>

            <a href="create-team.php" class="team-button create-button">
                + Create New Team
            </a>

        </div>


        <!-- Join Team -->
        <div class="option-card join-card">

            <div class="option-icon">🔗</div>

            <h2>Join a Team</h2>

            <p>
                Already have an invitation code?
                Join your colleague's team.
            </p>

            <a href="join-team.php" class="team-button join-button">
                Join with Team Code →
            </a>

        </div>

    </section>


    <!-- My Teams -->
    <section class="my-teams">

        <div class="section-title">

            <div>
                <h2>My Teams 👥</h2>

                <p>
                    Your connected professional teams.
                </p>
            </div>

        </div>


        <?php if ($teamsError): ?>

            <div class="empty-team">
                <h3>Unable to load your teams.</h3>
                <p>Please try again later.</p>
            </div>

<?php elseif (count($teams) > 0): ?>

    <div class="team-list">

        <?php foreach ($teams as $team): ?>

            <div class="team-card">

                <div class="team-card-top">
                    <div class="team-card-icon">👥</div>

                    <span class="team-role">
                        <?php echo htmlspecialchars(
                            ucfirst($team["role"]),
                            ENT_QUOTES,
                            "UTF-8"
                        ); ?>
                    </span>
                </div>

                <h3>
                    <?php echo htmlspecialchars(
                        $team["team_name"],
                        ENT_QUOTES,
                        "UTF-8"
                    ); ?>
                </h3>

                <p class="team-organization">
                    <?php echo htmlspecialchars(
                        $team["organization_name"],
                        ENT_QUOTES,
                        "UTF-8"
                    ); ?>
                </p>

                <p>
                    <?php echo htmlspecialchars(
                        $team["description"] ?? "",
                        ENT_QUOTES,
                        "UTF-8"
                    ); ?>
                </p>

                <?php if ($team["role"] === "leader"): ?>

                    <div class="team-code">
                        Team Code:
                        <strong>
                            <?php echo htmlspecialchars(
                                $team["team_code"],
                                ENT_QUOTES,
                                "UTF-8"
                            ); ?>
                        </strong>
                    </div>

                    <a class="team-open-button"
                       href="team-leader.php?team_id=<?php echo (int)$team["id"]; ?>">
                        Open Leader Dashboard →
                    </a>

                <?php else: ?>

                    <a class="team-open-button"
                       href="team-member.php?team_id=<?php echo (int)$team["id"]; ?>">
                        Open Member Dashboard →
                    </a>

                <?php endif; ?>

                <a class="team-open-button"
                   href="team-chat.php?team_id=<?php echo (int)$team["id"]; ?>">
                    Open Team Chat 💬
                </a>

            </div>

        <?php endforeach; ?>

    </div>

<?php else: ?>

    <div class="empty-team">
        <div class="empty-icon">🌱</div>

        <h3>Your Team Journey Starts Here!</h3>

        <p>
            You haven't joined or created any team yet.
            Create your own team or join an existing one
            to start collaborating.
        </p>
    </div>

<?php endif; ?>

        

                

    </section>


    <!-- Footer -->
    <footer class="team-footer">
        Made for better teamwork 💙 | TaskBloom
    </footer>

</div>

</body>
</html>
