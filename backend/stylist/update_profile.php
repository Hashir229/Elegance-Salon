<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

$conn = new mysqli("localhost", "root", "", "elegance_salon");

if ($conn->connect_error) {
    echo json_encode([
        "success" => false,
        "message" => "Database connection failed"
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$id = intval($data["id"] ?? 0);
$name = trim($data["name"] ?? "");
$phone = trim($data["phone"] ?? "");
$specialty = trim($data["specialty"] ?? "");
$experience = intval($data["experience"] ?? 0);
$gender = trim($data["gender"] ?? "");
$bio = trim($data["bio"] ?? "");
$address = trim($data["address"] ?? "");
$status = trim($data["status"] ?? "Active");

if ($id <= 0 || $name === "") {
    echo json_encode([
        "success" => false,
        "message" => "Stylist ID and name are required"
    ]);
    exit;
}

$stmt = $conn->prepare("
    UPDATE stylists
    SET 
        name = ?,
        phone = ?,
        specialty = ?,
        experience = ?,
        gender = ?,
        bio = ?,
        address = ?,
        status = ?
    WHERE id = ?
");

$stmt->bind_param(
    "sssissssi",
    $name,
    $phone,
    $specialty,
    $experience,
    $gender,
    $bio,
    $address,
    $status,
    $id
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Profile updated successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Profile update failed"
    ]);
}

$conn->close();

?>