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

$appointment_id = intval($data["appointment_id"] ?? 0);
$client_id = intval($data["client_id"] ?? 0);

if ($appointment_id <= 0 || $client_id <= 0) {
    echo json_encode(["success" => false, "message" => "Appointment ID or Client ID missing"]);
    exit;
}

$stmt = $conn->prepare("
    UPDATE appointments
    SET status = 'Cancelled'
    WHERE id = ? AND client_id = ? AND status != 'Completed'
");

$stmt->bind_param("ii", $appointment_id, $client_id);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Appointment cancelled successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Cancel failed"
    ]);
}

$conn->close();

?>