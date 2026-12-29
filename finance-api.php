
<?php
session_start();

header("Content-Type: application/json");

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
$action = $_POST["action"] ?? $_GET["action"] ?? "";

function respond($success, $message = "", $data = []) {

    echo json_encode(array_merge(
        [
            "success" => $success,
            "message" => $message
        ],
        $data,
        [
            "data" => $data
        ]
    ));

    exit;
}
function validAmount($amount) {
    return is_numeric($amount) && (float)$amount > 0;
}

function validDate($date) {
    if (!is_string($date) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        return false;
    }

    $parts = explode("-", $date);
    return checkdate((int)$parts[1], (int)$parts[2], (int)$parts[0]);
}

try {

    // LOAD ALL MONEY TRACKER DATA
    if ($action === "load") {

        $month = date("Y-m");

        $stmt = $conn->prepare("
            SELECT id, transaction_type, title, category,
                   amount, transaction_date, note
            FROM money_transactions
            WHERE user_id = ?
            ORDER BY transaction_date DESC, id DESC
        ");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $transactions = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();

        $stmt = $conn->prepare("
            SELECT COALESCE(SUM(amount), 0) AS total
            FROM money_transactions
            WHERE user_id = ?
            AND transaction_type = 'income'
            AND DATE_FORMAT(transaction_date, '%Y-%m') = ?
        ");
        $stmt->bind_param("is", $userId, $month);
        $stmt->execute();
        $income = (float)$stmt->get_result()->fetch_assoc()["total"];
        $stmt->close();

        $stmt = $conn->prepare("
            SELECT COALESCE(SUM(amount), 0) AS total
            FROM money_transactions
            WHERE user_id = ?
            AND transaction_type = 'expense'
            AND DATE_FORMAT(transaction_date, '%Y-%m') = ?
        ");
        $stmt->bind_param("is", $userId, $month);
        $stmt->execute();
        $expenses = (float)$stmt->get_result()->fetch_assoc()["total"];
        $stmt->close();

        $stmt = $conn->prepare("
            SELECT COALESCE(SUM(budget_amount), 0) AS total
            FROM money_budgets
            WHERE user_id = ? AND month = ?
            AND category = 'Overall'
        ");
        $stmt->bind_param("is", $userId, $month);
        $stmt->execute();
        $budget = (float)$stmt->get_result()->fetch_assoc()["total"];
        $stmt->close();

        $stmt = $conn->prepare("
            SELECT id, bill_name, amount, due_date, is_paid
            FROM money_bills
            WHERE user_id = ?
            ORDER BY is_paid ASC, due_date ASC
        ");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $bills = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();

        $stmt = $conn->prepare("
            SELECT id, goal_name, target_amount, saved_amount
            FROM money_savings_goals
            WHERE user_id = ?
            ORDER BY id DESC
        ");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $goals = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();

        $stmt = $conn->prepare("
            SELECT category, SUM(amount) AS total
            FROM money_transactions
            WHERE user_id = ?
            AND transaction_type = 'expense'
            AND DATE_FORMAT(transaction_date, '%Y-%m') = ?
            GROUP BY category
            ORDER BY total DESC
        ");
        $stmt->bind_param("is", $userId, $month);
        $stmt->execute();
        $breakdown = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();

        // LOAD WISHLIST
        $stmt = $conn->prepare("
            SELECT id, item_name, target_price, saved_amount,
                   priority, expected_date, note, status
            FROM money_wishlist
            WHERE user_id = ?
            ORDER BY
                CASE status WHEN 'saving' THEN 0 ELSE 1 END,
                id DESC
        ");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $wishlist = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();

        respond(true, "Data loaded", [
            "income" => $income,
            "expenses" => $expenses,
            "budget" => $budget,
            "remaining" => $budget - $expenses,
            "transactions" => $transactions,
            "bills" => $bills,
            "goals" => $goals,
            "breakdown" => $breakdown,
            "wishlist" => $wishlist
        ]);
    }


    // ADD TRANSACTION
    if ($action === "add_transaction") {

        $type = $_POST["type"] ?? "";
        $title = trim($_POST["title"] ?? "");
        $category = trim($_POST["category"] ?? "");
        $amount = $_POST["amount"] ?? "";
        $date = $_POST["date"] ?? "";
        $note = trim($_POST["note"] ?? "");

        if (
            !in_array($type, ["expense", "income"], true) ||
            $title === "" ||
            $category === "" ||
            !validAmount($amount) ||
            !validDate($date)
        ) {
            respond(false, "Please enter valid transaction details.");
        }

        $amount = (float)$amount;

        $stmt = $conn->prepare("
            INSERT INTO money_transactions
            (user_id, transaction_type, title, category, amount, transaction_date, note)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->bind_param("isssdss", $userId, $type, $title, $category, $amount, $date, $note);
        $stmt->execute();
        $stmt->close();

        respond(true, "Transaction added successfully.");
    }


    // DELETE TRANSACTION
    if ($action === "delete_transaction") {

        $id = (int)($_POST["id"] ?? 0);

        $stmt = $conn->prepare("
            DELETE FROM money_transactions
            WHERE id = ? AND user_id = ?
        ");
        $stmt->bind_param("ii", $id, $userId);
        $stmt->execute();
        $stmt->close();

        respond(true, "Transaction deleted.");
    }


    // SAVE MONTHLY BUDGET
    if ($action === "save_budget") {

        $amount = $_POST["amount"] ?? "";
        $month = date("Y-m");

        if (!validAmount($amount)) {
            respond(false, "Enter a valid budget amount.");
        }

        $amount = (float)$amount;

        $stmt = $conn->prepare("
            INSERT INTO money_budgets
            (user_id, month, category, budget_amount)
            VALUES (?, ?, 'Overall', ?)
            ON DUPLICATE KEY UPDATE budget_amount = VALUES(budget_amount)
        ");
        $stmt->bind_param("isd", $userId, $month, $amount);
        $stmt->execute();
        $stmt->close();

        respond(true, "Monthly budget saved.");
    }



    // ADD BILL
if ($action === "add_bill") {

    $name = trim($_POST["bill_name"] ?? "");
    $amount = $_POST["amount"] ?? "";
    $date = $_POST["due_date"] ?? "";

    if ($name === "" || !validAmount($amount) || !validDate($date)) {
        respond(false, "Enter valid bill details.");
    }

    $amount = (float)$amount;

    $stmt = $conn->prepare("
        INSERT INTO money_bills
        (user_id, bill_name, amount, due_date)
        VALUES (?, ?, ?, ?)
    ");

    $stmt->bind_param("isds", $userId, $name, $amount, $date);
    $stmt->execute();
    $stmt->close();

    respond(true, "Bill added successfully.");
}


    // MARK BILL AS PAID / UNPAID
    if ($action === "toggle_bill") {

        $id = (int)($_POST["id"] ?? 0);

        $stmt = $conn->prepare("
            UPDATE money_bills
            SET is_paid = IF(is_paid = 1, 0, 1)
            WHERE id = ? AND user_id = ?
        ");
        $stmt->bind_param("ii", $id, $userId);
        $stmt->execute();
        $stmt->close();

        respond(true, "Bill status updated.");
    }


    // DELETE BILL
    if ($action === "delete_bill") {

        $id = (int)($_POST["id"] ?? 0);

        $stmt = $conn->prepare("
            DELETE FROM money_bills
            WHERE id = ? AND user_id = ?
        ");
        $stmt->bind_param("ii", $id, $userId);
        $stmt->execute();
        $stmt->close();

        respond(true, "Bill deleted.");
    }

// LOAD MONTHLY FIXED BILLS
if ($action === "load_fixed_bills") {

    $month = date("Y-m");

    $fixedBills = [
        ["electricity", "Electricity Bill"],
        ["wifi", "WiFi Bill"],
        ["garbage", "Garbage Collection Bill"],
        ["home_cleaner", "Home Cleaner Bill"]
    ];

    $dueDate = $month . "-05";

    $stmt = $conn->prepare("
        INSERT IGNORE INTO money_fixed_bill_payments
        (user_id, bill_key, bill_name, bill_month, due_date)
        VALUES (?, ?, ?, ?, ?)
    ");

    foreach ($fixedBills as $bill) {

        $key = $bill[0];
        $name = $bill[1];

        $stmt->bind_param(
            "issss",
            $userId,
            $key,
            $name,
            $month,
            $dueDate
        );

        $stmt->execute();
    }

    $stmt->close();

    $stmt = $conn->prepare("
        SELECT id, bill_key, bill_name, amount,
               bill_month, due_date, is_paid, paid_at
        FROM money_fixed_bill_payments
        WHERE user_id = ? AND bill_month = ?
        ORDER BY id ASC
    ");

    $stmt->bind_param("is", $userId, $month);
    $stmt->execute();

    $fixedBills = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    $stmt->close();

    respond(true, "Fixed bills loaded.", [
        "fixed_bills" => $fixedBills
    ]);
}


// TOGGLE MONTHLY FIXED BILL
if ($action === "toggle_fixed_bill") {

    $id = (int)($_POST["id"] ?? 0);

    if ($id <= 0) {
        respond(false, "Invalid bill.");
    }

    $stmt = $conn->prepare("
        UPDATE money_fixed_bill_payments
        SET
            is_paid = IF(is_paid = 1, 0, 1),
            paid_at = IF(is_paid = 1, NULL, NOW())
        WHERE id = ? AND user_id = ?
    ");

    $stmt->bind_param("ii", $id, $userId);
    $stmt->execute();

    $updated = $stmt->affected_rows;

    $stmt->close();

    if ($updated < 0) {
        respond(false, "Could not update bill status.");
    }

    respond(true, "Fixed bill status updated.");
}
    // ADD SAVINGS GOAL
    if ($action === "add_goal") {

        $name = trim($_POST["name"] ?? "");
        $target = $_POST["target"] ?? "";
        $saved = $_POST["saved"] ?? 0;

        if (
            $name === "" ||
            !validAmount($target) ||
            !is_numeric($saved) ||
            (float)$saved < 0 ||
            (float)$saved > (float)$target
        ) {
            respond(false, "Enter valid savings goal details.");
        }

        $target = (float)$target;
        $saved = (float)$saved;

        $stmt = $conn->prepare("
            INSERT INTO money_savings_goals
            (user_id, goal_name, target_amount, saved_amount)
            VALUES (?, ?, ?, ?)
        ");
        $stmt->bind_param("isdd", $userId, $name, $target, $saved);
        $stmt->execute();
        $stmt->close();

        respond(true, "Savings goal created.");
    }


    // UPDATE SAVED AMOUNT
    if ($action === "update_goal") {

        $id = (int)($_POST["id"] ?? 0);
        $saved = $_POST["saved"] ?? "";

        if (!is_numeric($saved) || (float)$saved < 0) {
            respond(false, "Enter a valid saved amount.");
        }

        $saved = (float)$saved;

        $stmt = $conn->prepare("
            UPDATE money_savings_goals
            SET saved_amount = ?
            WHERE id = ? AND user_id = ?
            AND ? <= target_amount
        ");
        $stmt->bind_param("diid", $saved, $id, $userId, $saved);
        $stmt->execute();
        $updated = $stmt->affected_rows;
        $stmt->close();

        respond($updated >= 0, "Savings update processed.");
    }


    // DELETE SAVINGS GOAL
    if ($action === "delete_goal") {

        $id = (int)($_POST["id"] ?? 0);

        $stmt = $conn->prepare("
            DELETE FROM money_savings_goals
            WHERE id = ? AND user_id = ?
        ");
        $stmt->bind_param("ii", $id, $userId);
        $stmt->execute();
        $stmt->close();

        respond(true, "Savings goal deleted.");
    }


    // ADD WISHLIST ITEM
    if ($action === "add_wishlist") {

        $name = trim($_POST["name"] ?? "");
        $target = $_POST["target"] ?? "";
        $saved = $_POST["saved"] ?? 0;
        $priority = $_POST["priority"] ?? "Want";
        $date = trim($_POST["date"] ?? "");
        $note = trim($_POST["note"] ?? "");

        if (
            $name === "" ||
            !validAmount($target) ||
            !is_numeric($saved) ||
            (float)$saved < 0 ||
            (float)$saved > (float)$target ||
            !in_array($priority, ["Must Have", "Want", "Someday"], true) ||
            ($date !== "" && !validDate($date))
        ) {
            respond(false, "Enter valid wishlist details.");
        }

        $target = (float)$target;
        $saved = (float)$saved;
        $date = ($date === "") ? null : $date;

        $stmt = $conn->prepare("
            INSERT INTO money_wishlist
            (user_id, item_name, target_price, saved_amount, priority, expected_date, note)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->bind_param(
            "isddsss",
            $userId, $name, $target, $saved, $priority, $date, $note
        );
        $stmt->execute();
        $stmt->close();

        respond(true, "Wishlist item added.");
    }


    // UPDATE WISHLIST SAVINGS
    if ($action === "update_wishlist_saving") {

        $id = (int)($_POST["id"] ?? 0);
        $saved = $_POST["saved"] ?? "";

        if (!is_numeric($saved) || (float)$saved < 0) {
            respond(false, "Enter a valid saved amount.");
        }

        $saved = (float)$saved;

        $stmt = $conn->prepare("
            UPDATE money_wishlist
            SET saved_amount = ?
            WHERE id = ? AND user_id = ?
            AND status = 'saving'
            AND ? <= target_price
        ");
        $stmt->bind_param("diid", $saved, $id, $userId, $saved);
        $stmt->execute();
        $stmt->close();

        respond(true, "Wishlist savings update processed.");
    }


    // MARK WISHLIST ITEM AS PURCHASED
    if ($action === "mark_wishlist_purchased") {

        $id = (int)($_POST["id"] ?? 0);

        $stmt = $conn->prepare("
            UPDATE money_wishlist
            SET status = 'purchased'
            WHERE id = ? AND user_id = ?
        ");
        $stmt->bind_param("ii", $id, $userId);
        $stmt->execute();
        $stmt->close();

        respond(true, "Item marked as purchased.");
    }


    // DELETE WISHLIST ITEM
    if ($action === "delete_wishlist") {

        $id = (int)($_POST["id"] ?? 0);

        $stmt = $conn->prepare("
            DELETE FROM money_wishlist
            WHERE id = ? AND user_id = ?
        ");
        $stmt->bind_param("ii", $id, $userId);
        $stmt->execute();
        $stmt->close();

        respond(true, "Wishlist item deleted.");
    }


    respond(false, "Invalid action.");

} catch (Throwable $error) {

    http_response_code(500);
    respond(false, "Something went wrong. Please try again.");
}
