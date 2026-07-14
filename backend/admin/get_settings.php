<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

$conn = new mysqli("localhost", "root", "", "elegance_salon");

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

$result = $conn->query("SELECT * FROM salon_settings ORDER BY id ASC LIMIT 1");

$settings = $result->fetch_assoc();

echo json_encode([
    "success" => true,
    "settings" => $settings
]);

$conn->close();