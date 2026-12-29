
<?php

// =====================================
// TASKBLOOM REGISTRATION BACKEND
// =====================================


// 1. Set response format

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


// 4. Receive registration data

$data = json_decode(
    file_get_contents("php://input"),
    true
);


if (!is_array($data)) {

    echo json_encode([
        "success" => false,
        "message" => "Invalid registration data."
    ]);

    exit;

}


// 5. Get user information

$fullName = trim($data["fullName"] ?? "");

$email = strtolower(
    trim($data["email"] ?? "")
);

$category = $data["category"] ?? "";

$profession = $data["profession"] ?? "";

$password = $data["password"] ?? "";

$confirmPassword = $data["confirmPassword"] ?? "";


// 6. Validate required fields

if (
    $fullName === "" ||
    $email === "" ||
    $category === "" ||
    $password === "" ||
    $confirmPassword === ""
) {

    echo json_encode([
        "success" => false,
        "message" => "Please fill in all required fields."
    ]);

    exit;

}


// 7. Validate name length

if (mb_strlen($fullName) > 100) {

    echo json_encode([
        "success" => false,
        "message" => "Name must not exceed 100 characters."
    ]);

    exit;

}


// 8. Validate email

if (
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 255
) {

    echo json_encode([
        "success" => false,
        "message" => "Please enter a valid email address."
    ]);

    exit;

}


// 9. Validate password length

if (
    strlen($password) < 8 ||
    strlen($password) > 72
) {

    echo json_encode([
        "success" => false,
        "message" => "Password must be between 8 and 72 bytes."
    ]);

    exit;

}


// 10. Check password confirmation

if ($password !== $confirmPassword) {

    echo json_encode([
        "success" => false,
        "message" => "Passwords do not match."
    ]);

    exit;

}


// 11. Validate user category

$allowedCategories = [
    "student",
    "personal",
    "worker"
];


if (!in_array($category, $allowedCategories, true)) {

    echo json_encode([
        "success" => false,
        "message" => "Please select a valid user category."
    ]);

    exit;

}


// 12. Validate worker profession

if ($category === "worker") {

    $allowedProfessions = [
        "doctor",
        "teacher",
        "employee",
        "freelancer",
        "other"
    ];


    if (!in_array(
        $profession,
        $allowedProfessions,
        true
    )) {

        echo json_encode([
            "success" => false,
            "message" => "Please select a valid profession."
        ]);

        exit;

    }

} else {

    $profession = null;

}


// 13. Check existing email

$check = $conn->prepare(

    "SELECT id FROM users WHERE email = ?"

);


if (!$check) {

    echo json_encode([
        "success" => false,
        "message" => "Unable to process registration."
    ]);

    exit;

}


$check->bind_param("s", $email);


if (!$check->execute()) {

    $check->close();

    echo json_encode([
        "success" => false,
        "message" => "Unable to check email."
    ]);

    exit;

}


$check->store_result();


if ($check->num_rows > 0) {

    $check->close();

    echo json_encode([
        "success" => false,
        "message" => "This email is already registered."
    ]);

    exit;

}


$check->close();


// 14. Hash user password

$passwordHash = password_hash(
    $password,
    PASSWORD_DEFAULT
);


// 15. Insert user into database

$sql = "INSERT INTO users
        (
            full_name,
            email,
            password_hash,
            category,
            profession
        )
        VALUES (?, ?, ?, ?, ?)";


$stmt = $conn->prepare($sql);


if (!$stmt) {

    echo json_encode([
        "success" => false,
        "message" => "Unable to prepare registration."
    ]);

    exit;

}


$stmt->bind_param(

    "sssss",

    $fullName,

    $email,

    $passwordHash,

    $category,

    $profession

);


// 16. Execute registration

if ($stmt->execute()) {

    echo json_encode([

        "success" => true,

        "message" => "Registration successful! Welcome to TaskBloom."

    ]);

} else {

    if ($stmt->errno === 1062) {

        echo json_encode([
            "success" => false,
            "message" => "This email is already registered."
        ]);

    } else {

        echo json_encode([
            "success" => false,
            "message" => "Registration failed. Please try again."
        ]);

    }

}


// 17. Close database connection

$stmt->close();

$conn->close();
