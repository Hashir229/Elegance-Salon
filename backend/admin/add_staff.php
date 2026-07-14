<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

$conn = new mysqli("localhost", "root", "", "elegance_salon");

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$name = $data["name"] ?? "";
$email = $data["email"] ?? "";
$phone = $data["phone"] ?? "";
$role = $data["role"] ?? "";
$salary = $data["salary"] ?? 0;
$status = $data["status"] ?? "Active";

$stmt = $conn->prepare("INSERT INTO staff (name, email, phone, role, salary, status) VALUES (?, ?, ?, ?, ?, ?)");
$stmt->bind_param("ssssis", $name, $email, $phone, $role, $salary, $status);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Staff added successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to add staff"]);
}
?>