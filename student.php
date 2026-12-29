<?php
session_start();

// Check whether the user is logged in
if (!isset($_SESSION["user_id"])) {
    header("Location: login.html");
    exit;
}

// Check whether the user is a student
if ($_SESSION["category"] !== "student") {
    header("Location: login.html");
    exit;
}
?>