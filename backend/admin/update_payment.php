<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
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

$data = json_decode(file_get_contents("php://input"), true);

$id = intval($data["id"] ?? 0);
$appointment_id = intval($data["appointment_id"] ?? 0);
$amount = floatval($data["amount"] ?? 0);
$payment_method = trim($data["payment_method"] ?? "");
$payment_status = trim($data["payment_status"] ?? "Pending");

$allowed_methods = ["Cash", "Card", "JazzCash", "EasyPaisa", "Bank Transfer"];
$allowed_status = ["Paid", "Pending", "Refunded", "Failed"];

if ($id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "ID missing"
    ]);
    exit;
}

if ($appointment_id <= 0 || $amount <= 0 || $payment_method === "") {
    echo json_encode([
        "success" => false,
        "message" => "Appointment ID, amount and payment method are required"
    ]);
    exit;
}

if (!in_array($payment_method, $allowed_methods)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid payment method"
    ]);
    exit;
}

if (!in_array($payment_status, $allowed_status)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid payment status"
    ]);
    exit;
}

$stmt = $conn->prepare(
    "UPDATE payments 
     SET appointment_id = ?, amount = ?, payment_method = ?, payment_status = ?
     WHERE id = ?"
);

$stmt->bind_param("idssi", $appointment_id, $amount, $payment_method, $payment_status, $id);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Payment updated successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to update payment"
    ]);
}

$conn->close();

?>