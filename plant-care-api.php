
<?php
session_start();
header("Content-Type: application/json; charset=UTF-8");

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "personal"
) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Unauthorized"]);
    exit;
}

require_once "db.php";

$userId = (int) $_SESSION["user_id"];
$action = $_GET["action"] ?? $_POST["action"] ?? "";

function respond($data) {
    echo json_encode($data);
    exit;
}

// 1. Load all plants
if ($action === "catalogue") {
    $result = $conn->query(
        "SELECT id, plant_name, category, watering_advice,
                sunlight_advice, care_advice, watering_frequency
         FROM plant_library
         ORDER BY plant_name ASC"
    );

    $plants = [];

    while ($row = $result->fetch_assoc()) {
        $plants[] = $row;
    }

    respond(["success" => true, "plants" => $plants]);
}

// 2. Load user's selected plants
if ($action === "my_plants") {
    $stmt = $conn->prepare(
        "SELECT up.id AS user_plant_id, up.quantity,
                pl.plant_name, pl.category,
                pl.watering_advice, pl.sunlight_advice,
                pl.care_advice, pl.watering_frequency
         FROM user_plants up
         JOIN plant_library pl ON up.plant_id = pl.id
         WHERE up.user_id = ?
         ORDER BY pl.plant_name"
    );

    $stmt->bind_param("i", $userId);
    $stmt->execute();

    $result = $stmt->get_result();
    $plants = [];

    while ($row = $result->fetch_assoc()) {
        $plants[] = $row;
    }

    respond(["success" => true, "plants" => $plants]);
}

// 3. Add a plant or increase its quantity
if ($action === "add_plant") {
    $plantId = (int) ($_POST["plant_id"] ?? 0);
    $quantity = (int) ($_POST["quantity"] ?? 1);

    if ($plantId <= 0 || $quantity <= 0) {
        respond(["success" => false, "message" => "Invalid plant or quantity"]);
    }

    $check = $conn->prepare(
        "SELECT id FROM plant_library WHERE id = ?"
    );
    $check->bind_param("i", $plantId);
    $check->execute();

    if (!$check->get_result()->num_rows) {
        respond(["success" => false, "message" => "Plant not found"]);
    }

    $checkUser = $conn->prepare(
        "SELECT id FROM user_plants WHERE user_id = ? AND plant_id = ?"
    );
    $checkUser->bind_param("ii", $userId, $plantId);
    $checkUser->execute();

    $existing = $checkUser->get_result()->fetch_assoc();

    if ($existing) {
        $update = $conn->prepare(
            "UPDATE user_plants
             SET quantity = quantity + ?
             WHERE id = ? AND user_id = ?"
        );

        $update->bind_param("iii", $quantity, $existing["id"], $userId);
        $update->execute();
    } else {
        $insert = $conn->prepare(
            "INSERT INTO user_plants (user_id, plant_id, quantity)
             VALUES (?, ?, ?)"
        );

        $insert->bind_param("iii", $userId, $plantId, $quantity);
        $insert->execute();
    }

    respond(["success" => true, "message" => "Plant added"]);
}

// 4. Remove a plant from user's garden
if ($action === "remove_plant") {
    $userPlantId = (int) ($_POST["user_plant_id"] ?? 0);

    $stmt = $conn->prepare(
        "DELETE FROM user_plants WHERE id = ? AND user_id = ?"
    );

    $stmt->bind_param("ii", $userPlantId, $userId);
    $stmt->execute();

    respond(["success" => true, "message" => "Plant removed"]);
}

// 5. Load care logs for a selected date
if ($action === "care_logs") {
    $date = $_GET["date"] ?? "";

    $dateObject = DateTime::createFromFormat("Y-m-d", $date);

    if (!$dateObject || $dateObject->format("Y-m-d") !== $date) {
        respond(["success" => false, "message" => "Invalid date"]);
    }

    $stmt = $conn->prepare(
        "SELECT up.id AS user_plant_id, pl.plant_name,
                pl.watering_advice, pl.sunlight_advice,
                pl.care_advice, pl.watering_frequency,
                COALESCE(l.watered, 0) AS watered,
                COALESCE(l.sunlight, 0) AS sunlight,
                COALESCE(l.checked_care, 0) AS checked_care
         FROM user_plants up
         JOIN plant_library pl ON up.plant_id = pl.id
         LEFT JOIN plant_care_logs l
            ON l.user_plant_id = up.id AND l.care_date = ?
         WHERE up.user_id = ?
         ORDER BY pl.plant_name"
    );

    $stmt->bind_param("si", $date, $userId);
    $stmt->execute();

    $result = $stmt->get_result();
    $logs = [];

    while ($row = $result->fetch_assoc()) {
        $logs[] = $row;
    }

    respond(["success" => true, "logs" => $logs]);
}

// 6. Save one daily care checkbox
if ($action === "save_care") {
    $userPlantId = (int) ($_POST["user_plant_id"] ?? 0);
    $date = $_POST["date"] ?? "";
    $field = $_POST["field"] ?? "";
    $value = (int) ($_POST["value"] ?? 0);

    $allowedFields = ["watered", "sunlight", "checked_care"];

    $dateObject = DateTime::createFromFormat("Y-m-d", $date);

    if (
        $userPlantId <= 0 ||
        !$dateObject ||
        $dateObject->format("Y-m-d") !== $date ||
        !in_array($field, $allowedFields, true) ||
        !in_array($value, [0, 1], true)
    ) {
        respond(["success" => false, "message" => "Invalid care data"]);
    }

    $ownership = $conn->prepare(
        "SELECT id FROM user_plants WHERE id = ? AND user_id = ?"
    );

    $ownership->bind_param("ii", $userPlantId, $userId);
    $ownership->execute();

    if (!$ownership->get_result()->num_rows) {
        respond(["success" => false, "message" => "Plant not found"]);
    }

    $sql = "INSERT INTO plant_care_logs
            (user_plant_id, care_date, `$field`)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE `$field` = VALUES(`$field`)";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("isi", $userPlantId, $date, $value);
    $stmt->execute();

    respond(["success" => true, "message" => "Care saved"]);
}

respond(["success" => false, "message" => "Unknown action"]);
