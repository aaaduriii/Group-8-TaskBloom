
<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

// Check login
if (!isset($_SESSION["user_id"])) {
    echo json_encode([
        "success" => false,
        "message" => "Please login first."
    ]);
    exit();
}

// Check user category
if (!isset($_SESSION["category"]) || $_SESSION["category"] !== "personal") {
    echo json_encode([
        "success" => false,
        "message" => "Access denied."
    ]);
    exit();
}

// Connect database
require_once "db.php";

$userId = $_SESSION["user_id"];

// Get only this user's journal entries
$stmt = $conn->prepare(
    "SELECT id, title, entry_text, mood, entry_date
     FROM personal_journal
     WHERE user_id = ?
     ORDER BY entry_date DESC"
);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Could not prepare database query."
    ]);
    exit();
}

$stmt->bind_param("i", $userId);
$stmt->execute();

$result = $stmt->get_result();

$entries = [];

while ($row = $result->fetch_assoc()) {
    $entries[] = $row;
}

echo json_encode([
    "success" => true,
    "entries" => $entries
]);

$stmt->close();
$conn->close();

?>
