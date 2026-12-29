
<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

// Check login session
if (!isset($_SESSION["user_id"])) {
    echo json_encode([
        "success" => false,
        "message" => "Please login first."
    ]);
    exit();
}

// Allow only Personal Planner users
if (!isset($_SESSION["category"]) || $_SESSION["category"] !== "personal") {
    echo json_encode([
        "success" => false,
        "message" => "Access denied."
    ]);
    exit();
}

// Allow only POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode([
        "success" => false,
        "message" => "Invalid request method."
    ]);
    exit();
}

// Connect to database
require_once "db.php";

// Read JSON data
$data = json_decode(file_get_contents("php://input"), true);

$title = trim($data["title"] ?? "");
$entryText = trim($data["entry_text"] ?? "");
$mood = $data["mood"] ?? "neutral";

// Validate fields
$allowedMoods = [
    "happy",
    "calm",
    "neutral",
    "sad",
    "stressed",
    "excited",
    "tired",
    "grateful"
];

if ($title === "" || $entryText === "") {
    echo json_encode([
        "success" => false,
        "message" => "Title and journal entry are required."
    ]);
    exit();
}

if (!in_array($mood, $allowedMoods, true)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid mood selected."
    ]);
    exit();
}

// Save journal entry
$userId = $_SESSION["user_id"];

$stmt = $conn->prepare(
    "INSERT INTO personal_journal (user_id, title, entry_text, mood)
     VALUES (?, ?, ?, ?)"
);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Database query could not be prepared."
    ]);
    exit();
}

$stmt->bind_param("isss", $userId, $title, $entryText, $mood);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Journal entry saved successfully."
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Could not save journal entry."
    ]);
}

$stmt->close();
$conn->close();

?>
