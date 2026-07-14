<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Agar direct browser se open kiya jaye (GET request), toh script yahin rok den
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        "success" => false,
        "message" => "Only POST requests are allowed"
    ]);
    exit;
}

$conn = new mysqli("localhost", "root", "", "elegance_salon");

if ($conn->connect_error) {
    die(json_encode([
        "success" => false,
        "message" => "Database connection failed"
    ]));
}

$data = json_decode(file_get_contents("php://input"), true);

// Agar JSON parse nahi hua ya empty hai
if (empty($data)) {
    echo json_encode([
        "success" => false,
        "message" => "No data provided"
    ]);
    exit;
}

$id = isset($data["id"]) ? $data["id"] : "";
$name = $data["name"] ?? "";
$email = $data["email"] ?? "";
$phone = $data["phone"] ?? "";

// Strict empty check
if ($id === "" || $name === "" || $email === "") {
    echo json_encode([
        "success" => false,
        "message" => "Missing fields"
    ]);
    exit;
}

$stmt = $conn->prepare(
    "UPDATE users SET name=?, email=?, phone=? WHERE id=?"
);

$stmt->bind_param(
    "sssi",
    $name,
    $email,
    $phone,
    $id
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to update database"
    ]);
}

$stmt->close();
$conn->close();
?>