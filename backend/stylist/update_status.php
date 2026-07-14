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

$appointment_id = intval($data["appointment_id"] ?? 0);
$status = trim($data["status"] ?? "");

$allowed = ["Approved", "Completed"];

if ($appointment_id <= 0 || !in_array($status, $allowed)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid request"
    ]);
    exit;
}

$stmt = $conn->prepare("
    UPDATE appointments
    SET status = ?
    WHERE id = ?
");

$stmt->bind_param("si", $status, $appointment_id);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Status updated successfully"
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to update status"
    ]);

}

$conn->close();

?>