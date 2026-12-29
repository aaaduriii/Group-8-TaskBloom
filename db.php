
<?php

// Database Configuration

$host = "localhost";
$username = "root";
$password = "";
$database = "taskbloom_db";

// Create Database Connection

mysqli_report(MYSQLI_REPORT_OFF);

$conn = new mysqli(
    $host,
    $username,
    $password,
    $database
);

// Check Database Connection

if ($conn->connect_error) {

    die("Database connection failed.");

}

// Set Character Encoding

$conn->set_charset("utf8mb4");
