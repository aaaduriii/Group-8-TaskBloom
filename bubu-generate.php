
<?php

session_start();
header("Content-Type: application/json; charset=utf-8");

// Check cURL
if (!function_exists("curl_init")) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "PHP cURL extension is not enabled."
    ]);
    exit;
}

// Check login
if (!isset($_SESSION["user_id"]) ||
    !isset($_SESSION["category"]) ||
    $_SESSION["category"] !== "personal") {

    http_response_code(403);
    echo json_encode([
        "success" => false,
        "message" => "Access denied."
    ]);
    exit;
}

// POST only
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Invalid request."
    ]);
    exit;
}

// Load API key
require_once dirname(__DIR__, 3) . "/taskbloom-secrets.php";

if (!defined("GEMINI_API_KEY")) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "API key was not loaded."
    ]);
    exit;
}

// Read topic
$input = json_decode(file_get_contents("php://input"), true);
$topic = trim($input["topic"] ?? "");

if ($topic === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Please enter a topic."
    ]);
    exit;
}

if (strlen($topic) > 2000) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Topic is too long."
    ]);
    exit;
}

// Prepare prompt
$prompt = "You are Bubu, a creative brainstorming assistant.

Respond in English only.

The user's topic is: " . $topic . "

Generate exactly 5 unique, practical, creative and relevant ideas.
Number each idea from 1 to 5.
Explain each idea in 2 short sentences.
Stay directly focused on the user's topic.
Do not give greetings, introductions, or generic motivational messages.
Return the 5 ideas only.";

$requestData = [
    "contents" => [
        [
            "parts" => [
                ["text" => $prompt]
            ]
        ]
    ],
    "generationConfig" => [
        "temperature" => 0.7,
        "maxOutputTokens" => 500
    ]
];

$apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

// Automatic retry: maximum 3 attempts
$maxAttempts = 3;
$response = false;
$httpCode = 0;
$curlError = "";

for ($attempt = 1; $attempt <= $maxAttempts; $attempt++) {

    $ch = curl_init($apiUrl);

    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            "Content-Type: application/json",
            "x-goog-api-key: " . GEMINI_API_KEY
        ],
        CURLOPT_POSTFIELDS => json_encode($requestData),
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 30
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);

    curl_close($ch);

    // Success
    if ($response !== false && $httpCode === 200) {
        break;
    }

    // Retry only temporary errors
    $temporaryError = (
        $response === false ||
        in_array($httpCode, [429, 500, 502, 503, 504], true)
    );

    if (!$temporaryError || $attempt === $maxAttempts) {
        break;
    }

    // Wait before retrying
    sleep($attempt);
}

// Connection error
if ($response === false) {
    http_response_code(503);
    echo json_encode([
        "success" => false,
        "message" => "Connection failed after 3 attempts. Please try again."
    ]);
    exit;
}

// Decode response
$result = json_decode($response, true);

// API error
if ($httpCode !== 200) {

    http_response_code(502);

    $apiMessage = $result["error"]["message"]
        ?? "Gemini API request failed.";

    echo json_encode([
        "success" => false,
        "message" => "Gemini API error (HTTP " . $httpCode . "): " . $apiMessage
    ]);

    exit;
}

// Extract generated ideas
$generatedText =
    $result["candidates"][0]["content"]["parts"][0]["text"] ?? "";

if ($generatedText === "") {
    http_response_code(502);
    echo json_encode([
        "success" => false,
        "message" => "Gemini returned no ideas. Please try again."
    ]);
    exit;
}

// Success response
echo json_encode([
    "success" => true,
    "ideas" => $generatedText
]);

?>
