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
$client_id = intval($data["client_id"] ?? 0);

if ($client_id <= 0) {
    echo json_encode(["success" => false, "message" => "Client ID missing"]);
    exit;
}

$total = $conn->query("SELECT COUNT(*) AS total FROM appointments WHERE client_id = $client_id")->fetch_assoc()["total"];

$pending = $conn->query("SELECT COUNT(*) AS total FROM appointments WHERE client_id = $client_id AND status='Pending'")->fetch_assoc()["total"];

$completed = $conn->query("SELECT COUNT(*) AS total FROM appointments WHERE client_id = $client_id AND status='Completed'")->fetch_assoc()["total"];

$spent = $conn->query("
    SELECT COALESCE(SUM(amount), 0) AS total
    FROM payments
    WHERE payment_status = 'Paid'
    AND appointment_id IN (
        SELECT id FROM appointments WHERE client_id = $client_id
    )
")->fetch_assoc()["total"];

$recent = [];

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
    LIMIT 5
");

$stmt->bind_param("i", $client_id);
$stmt->execute();
$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {
    $recent[] = $row;
}

echo json_encode([
    "success" => true,
    "totalAppointments" => (int)$total,
    "pendingAppointments" => (int)$pending,
    "completedAppointments" => (int)$completed,
    "totalSpent" => (float)$spent,
    "recentAppointments" => $recent
]);

$conn->close();

?>