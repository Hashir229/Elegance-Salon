<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli(
    "localhost",
    "root",
    "",
    "elegance_salon"
);

if ($conn->connect_error) {
    echo json_encode([
        "success" => false,
        "message" => "Database connection failed"
    ]);
    exit;
}

$data = json_decode(
    file_get_contents("php://input"),
    true
);

$client_id = $data["client_id"] ?? 0;
$stylist_id = $data["stylist_id"] ?? 0;
$service_name = $data["service_name"] ?? "";
$appointment_date = $data["appointment_date"] ?? "";
$appointment_time = $data["appointment_time"] ?? "";
$status = $data["status"] ?? "Pending";

if (
    !$client_id ||
    !$stylist_id ||
    !$service_name ||
    !$appointment_date ||
    !$appointment_time
) {
    echo json_encode([
        "success" => false,
        "message" => "Missing fields"
    ]);
    exit;
}

$stmt = $conn->prepare("
INSERT INTO appointments
(
    client_id,
    stylist_id,
    service_name,
    appointment_date,
    appointment_time,
    status
)
VALUES
(
    ?, ?, ?, ?, ?, ?
)
");

$stmt->bind_param(
    "iissss",
    $client_id,
    $stylist_id,
    $service_name,
    $appointment_date,
    $appointment_time,
    $status
);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "appointment_id" => $conn->insert_id
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => $stmt->error
    ]);

}

$stmt->close();
$conn->close();

?>