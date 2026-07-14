<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

$conn = new mysqli("localhost", "root", "", "elegance_salon");

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$salon_name = $data["salon_name"] ?? "";
$contact_email = $data["contact_email"] ?? "";
$phone = $data["phone"] ?? "";
$address = $data["address"] ?? "";
$currency = $data["currency"] ?? "PKR";
$opening_time = $data["opening_time"] ?? "09:00:00";
$closing_time = $data["closing_time"] ?? "21:00:00";

$stmt = $conn->prepare("
UPDATE salon_settings 
SET salon_name=?, contact_email=?, phone=?, address=?, currency=?, opening_time=?, closing_time=?
WHERE id=1
");

$stmt->bind_param(
    "sssssss",
    $salon_name,
    $contact_email,
    $phone,
    $address,
    $currency,
    $opening_time,
    $closing_time
);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Settings updated successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update settings"]);
}

$conn->close();