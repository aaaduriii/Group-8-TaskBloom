
<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

// 1. Check login session
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Please login first."
    ]);

    exit;
}

// 2. Allow only Personal users
if (($_SESSION["category"] ?? "") !== "personal") {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Access denied."
    ]);

    exit;
}

// 3. Allow only POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Invalid request method."
    ]);

    exit;
}

// 4. Connect database
require_once __DIR__ . "/db.php";

// 5. Receive JSON data
$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid data."
    ]);

    exit;
}

// 6. Get form information
$title = trim($data["session_title"] ?? "");
$mainIdea = trim($data["main_idea"] ?? "");
$ideasText = trim($data["ideas_text"] ?? "");

// 7. Validate input
if ($title === "" || $mainIdea === "") {
    echo json_encode([
        "success" => false,
        "message" => "Session title and main idea are required."
    ]);

    exit;
}

if (strlen($title) > 150) {
    echo json_encode([
        "success" => false,
        "message" => "Session title is too long."
    ]);

    exit;
}

// 8. Get logged-in user ID
$userId = (int) $_SESSION["user_id"];

// 9. Save brainstorming session
$sql = "INSERT INTO brainstorm_sessions
        (user_id, session_title, main_idea, ideas_text)
        VALUES (?, ?, ?, ?)";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database query failed."
    ]);

    exit;
}

$stmt->bind_param(
    "isss",
    $userId,
    $title,
    $mainIdea,
    $ideasText
);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Brainstorming session saved successfully! 🌸",
        "session_id" => $stmt->insert_id
    ]);

} else {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to save brainstorming session."
    ]);

}

$stmt->close();
$conn->close();

?>
