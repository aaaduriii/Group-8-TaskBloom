
<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

// Check login
if (!isset($_SESSION["user_id"]) ||
    !isset($_SESSION["category"]) ||
    $_SESSION["category"] !== "personal") {

    echo json_encode([
        "success" => false,
        "message" => "Please login first."
    ]);
    exit();
}

// Allow only POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode([
        "success" => false,
        "message" => "Invalid request."
    ]);
    exit();
}

require_once "db.php";

// Read journal text
$data = json_decode(file_get_contents("php://input"), true);

$journalText = trim($data["journal_text"] ?? "");

if ($journalText === "") {
    echo json_encode([
        "success" => false,
        "message" => "Please write something first."
    ]);
    exit();
}

// Prepare response categories
$recommendations = [
    "positive" => [],
    "improvement" => [],
    "challenge" => []
];

// Get recommendation rules
$stmt = $conn->prepare(
    "SELECT trigger_keyword, recommendation_type, recommendation_text
     FROM journal_recommendations"
);

if (!$stmt || !$stmt->execute()) {
    echo json_encode([
        "success" => false,
        "message" => "Could not load recommendation rules."
    ]);
    exit();
}

$result = $stmt->get_result();

// Match keywords with journal text
$matchedKeywords = [];

while ($row = $result->fetch_assoc()) {

    $keyword = strtolower(trim($row["trigger_keyword"]));

    if (
        $keyword !== "" &&
        preg_match(
            '/(?<![a-z])' . preg_quote($keyword, '/') . '(?![a-z])/i',
            $journalText
        )
    ) {
        $type = $row["recommendation_type"];

        if (isset($recommendations[$type])) {

            $recommendations[$type][] = [
                "category" => $row["recommendation_type"],
                "text" => $row["recommendation_text"]
            ];

            $matchedKeywords[] = $keyword;
        }
    }
}

// Limit recommendations
foreach ($recommendations as $type => $items) {
    $recommendations[$type] = array_slice($items, 0, 3);
}

echo json_encode([
    "success" => true,
    "recommendations" => $recommendations,
    "matched_keywords" => array_values(array_unique($matchedKeywords))
]);

$stmt->close();
$conn->close();

?>
