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
        p.id,
        p.amount,
        p.payment_method,
        p.payment_status,
        p.created_at AS payment_date,
        a.service_name,
        a.appointment_date
    FROM payments p
    INNER JOIN appointments a ON p.appointment_id = a.id
    WHERE a.client_id = ?
    ORDER BY p.id DESC
");

$stmt->bind_param("i", $client_id);
$stmt->execute();

$result = $stmt->get_result();
$payments = [];

while ($row = $result->fetch_assoc()) {
    $payments[] = $row;
}

echo json_encode([
    "success" => true,
    "payments" => $payments
]);

$conn->close();

?>