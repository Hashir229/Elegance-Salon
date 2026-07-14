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

$id = $data["id"] ?? "";
$name = $data["name"] ?? "";
$email = $data["email"] ?? "";
$phone = $data["phone"] ?? "";
$role = $data["role"] ?? "";
$salary = $data["salary"] ?? 0;
$status = $data["status"] ?? "Active";

if ($id == "") {
    echo json_encode(["success" => false, "message" => "ID missing"]);
    exit;
}

$stmt = $conn->prepare("UPDATE staff SET name=?, email=?, phone=?, role=?, salary=?, status=? WHERE id=?");
$stmt->bind_param("ssssisi", $name, $email, $phone, $role, $salary, $status, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Staff updated successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update staff"]);
}
?>