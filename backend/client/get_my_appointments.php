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

$data = json_decode(file_get_contents("php://input"), true);
$client_id = intval($data["client_id"] ?? 0);

if ($client_id <= 0) {
    echo json_encode(["success" => false, "message" => "Client ID missing"]);
    exit;
}

$stmt = $conn->prepare("
    SELECT 
        a.id,
        a.service_name,
        a.appointment_date,
        a.appointment_time,
        a.status,
        s.name AS stylist_name
    FROM appointments a
    LEFT JOIN stylists s ON a.stylist_id = s.id
    WHERE a.client_id = ?
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
");

$stmt->bind_param("i", $client_id);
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

?>