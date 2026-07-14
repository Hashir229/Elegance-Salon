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
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
$stylist_id = intval($data["stylist_id"] ?? 0);

if ($stylist_id <= 0) {
    echo json_encode(["success" => false, "message" => "Stylist ID missing"]);
    exit;
}

$total = $conn->query("SELECT COUNT(*) AS total FROM appointments WHERE stylist_id = $stylist_id")->fetch_assoc()["total"];

$pending = $conn->query("SELECT COUNT(*) AS total FROM appointments WHERE stylist_id = $stylist_id AND status='Pending'")->fetch_assoc()["total"];

$approved = $conn->query("SELECT COUNT(*) AS total FROM appointments WHERE stylist_id = $stylist_id AND status='Approved'")->fetch_assoc()["total"];

$completed = $conn->query("SELECT COUNT(*) AS total FROM appointments WHERE stylist_id = $stylist_id AND status='Completed'")->fetch_assoc()["total"];

echo json_encode([
    "success" => true,
    "totalAppointments" => (int)$total,
    "pendingAppointments" => (int)$pending,
    "approvedAppointments" => (int)$approved,
    "completedAppointments" => (int)$completed
]);

$conn->close();

?>