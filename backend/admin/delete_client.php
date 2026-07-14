<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Handle preflight request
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

$id = $data["id"] ?? 0;

if (!$id) {
    echo json_encode([
        "success" => false,
        "message" => "ID missing"
    ]);
    exit;
}

// Check if user exists
$check = $conn->query("SELECT role FROM users WHERE id = $id");

if ($check->num_rows == 0) {
    echo json_encode([
        "success" => false,
        "message" => "User not found"
    ]);
    exit;
}

$user = $check->fetch_assoc();

// Prevent admin deletion
if ($user["role"] === "admin") {
    echo json_encode([
        "success" => false,
        "message" => "Admin cannot be deleted"
    ]);
    exit;
}

// Delete user
if ($conn->query("DELETE FROM users WHERE id = $id")) {
    echo json_encode([
        "success" => true,
        "message" => "Client deleted successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Delete failed"
    ]);
}

$conn->close();

?>