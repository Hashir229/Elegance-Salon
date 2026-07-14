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
        a.id,
        u.name AS client_name,
        a.service_name,
        a.appointment_date,
        a.appointment_time,
        a.status
    FROM appointments a
    INNER JOIN users u ON a.client_id = u.id
    WHERE a.stylist_id = ?
    ORDER BY a.appointment_date ASC, a.appointment_time ASC
");

$stmt->bind_param("i", $stylist_id);
$stmt->execute();

$result = $stmt->get_result();

$appointments = [];

while ($row = $result->fetch_assoc()) {
    $appointments[] = $row;
}

echo json_encode([
    "success" => true,
    "appointments" => $appointments
]);

$conn->close();
