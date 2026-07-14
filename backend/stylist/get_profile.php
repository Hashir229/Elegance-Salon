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
$stylist_id = intval($data["stylist_id"] ?? 0);

if ($stylist_id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Stylist ID missing"
    ]);
    exit;
}

$stmt = $conn->prepare("
    SELECT 
        id, name, email, phone, specialty, image, experience,
        gender, bio, address, status, created_at
    FROM stylists
    WHERE id = ?
");

$stmt->bind_param("i", $stylist_id);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode([
        "success" => false,
        "message" => "Stylist not found"
    ]);
    exit;
}

$profile = $result->fetch_assoc();

echo json_encode([
    "success" => true,
    "profile" => $profile
]);

$conn->close();

?>