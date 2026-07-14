<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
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

$sql = "
SELECT 
    a.id,
    a.service_name,
    a.appointment_date,
    a.appointment_time,
    c.name AS client_name,
    s.name AS stylist_name,
    sv.price AS service_price
FROM appointments a
LEFT JOIN users c ON a.client_id = c.id
LEFT JOIN stylists s ON a.stylist_id = s.id
LEFT JOIN services sv ON a.service_name = sv.service_name
ORDER BY a.id DESC
";

$result = $conn->query($sql);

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