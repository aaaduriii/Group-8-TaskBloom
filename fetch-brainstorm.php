
<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

// Check login
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Please login first."
    ]);
    exit;
}

// Check category
if (($_SESSION["category"] ?? "") !== "personal") {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Access denied."
    ]);
    exit;
}

// Database connection
require_once __DIR__ . "/db.php";

$userId = (int) $_SESSION["user_id"];

// Fetch logged-in user's sessions
$sql = "SELECT session_title, main_idea, ideas_text
        FROM brainstorm_sessions
        WHERE user_id = ?";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database query failed."
    ]);
    exit;
}

$stmt->bind_param("i", $userId);
$stmt->execute();

$result = $stmt->get_result();

$sessions = [];

while ($row = $result->fetch_assoc()) {
    $sessions[] = $row;
}

echo json_encode([
    "success" => true,
    "sessions" => $sessions
]);

$stmt->close();
$conn->close();

?>
