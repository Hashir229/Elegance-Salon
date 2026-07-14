<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

$conn = new mysqli("localhost","root","","elegance_salon");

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
    a.stylist_id,
    u.name AS client_name,
    s.name AS stylist_name,
    a.service_name,
    a.appointment_date,
    a.appointment_time,
    a.status,
    a.created_at
FROM appointments a
LEFT JOIN users u ON a.client_id = u.id
LEFT JOIN stylists s ON a.stylist_id = s.id
ORDER BY a.id DESC
";

$result = $conn->query($sql);

$appointments = [];

while($row = $result->fetch_assoc()){
    $appointments[] = $row;
}

echo json_encode([
    "success" => true,
    "appointments" => $appointments
]);

$conn->close();
?>