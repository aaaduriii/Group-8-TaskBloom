
<?php

// 1. Start PHP session

session_start();

header("Content-Type: application/json; charset=utf-8");


// 2. Allow only POST requests

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Invalid request method."
    ]);

    exit;
}


// 3. Connect to database

require_once __DIR__ . "/db.php";


// 4. Receive login data

$data = json_decode(
    file_get_contents("php://input"),
    true
);

if (!is_array($data)) {

    echo json_encode([
        "success" => false,
        "message" => "Invalid login data."
    ]);

    exit;
}


// 5. Get email and password

$email = $data["email"] ?? "";

$password = $data["password"] ?? "";

if (!is_string($email) || !is_string($password)) {

    echo json_encode([
        "success" => false,
        "message" => "Invalid login information."
    ]);

    exit;
}

$email = strtolower(trim($email));


// 6. Validate input

if ($email === "" || $password === "") {

    echo json_encode([
        "success" => false,
        "message" => "Please enter your email and password."
    ]);

    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {

    echo json_encode([
        "success" => false,
        "message" => "Please enter a valid email address."
    ]);

    exit;
}


// 7. Search user in database

$sql = "SELECT
            id,
            full_name,
            email,
            password_hash,
            category,
            profession
        FROM users
        WHERE email = ?
        LIMIT 1";

$stmt = $conn->prepare($sql);

if (!$stmt) {

    echo json_encode([
        "success" => false,
        "message" => "Unable to process login."
    ]);

    exit;
}

$stmt->bind_param("s", $email);

if (!$stmt->execute()) {

    echo json_encode([
        "success" => false,
        "message" => "Unable to process login."
    ]);

    exit;
}

$stmt->store_result();


// 8. Check registered account

if ($stmt->num_rows === 0) {

    echo json_encode([
        "success" => false,
        "message" => "Incorrect email or password."
    ]);

    $stmt->close();

    exit;
}


// 9. Get user information

$stmt->bind_result(

    $id,
    $fullName,
    $userEmail,
    $passwordHash,
    $category,
    $profession

);

$stmt->fetch();


// 10. Verify password

if (!password_verify($password, $passwordHash)) {

    echo json_encode([
        "success" => false,
        "message" => "Incorrect email or password."
    ]);

    $stmt->close();

    exit;
}


// 11. Determine dashboard

$dashboards = [

    "student" => "student.html",

    "personal" => "personal.php",

    "worker" => "worker.html"

];

if (!isset($dashboards[$category])) {

    echo json_encode([
        "success" => false,
        "message" => "Invalid account category."
    ]);

    exit;
}


// 12. Regenerate session ID

session_regenerate_id(true);


// 13. Save user session

$_SESSION = [];

$_SESSION["user_id"] = $id;

$_SESSION["full_name"] = $fullName;

$_SESSION["email"] = $userEmail;

$_SESSION["category"] = $category;

$_SESSION["profession"] = $profession;


// 14. Return login response

echo json_encode([

    "success" => true,

    "message" => "Login successful! Welcome back.",

    "redirect" => $dashboards[$category],

    "user" => [

        "id" => (int) $id,

        "fullName" => $fullName,

        "email" => $userEmail,

        "category" => $category,

        "profession" => $profession

    ]

]);


// 15. Close database connection

$stmt->close();

$conn->close();
