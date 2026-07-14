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

$name = $data["name"] ?? "";
$email = $data["email"] ?? "";
$phone = $data["phone"] ?? "";
$password = $data["password"] ?? "";
$role = "client";

if (!$name || !$email || !$password) {
    echo json_encode([
        "success" => false,
        "message" => "All fields are required"
    ]);
    exit;
}

$check = $conn->query("SELECT id FROM users WHERE email='$email'");

if ($check->num_rows > 0) {
    echo json_encode([
        "success" => false,
        "message" => "Email already exists"
    ]);
    exit;
}

$sql = "INSERT INTO users (name,email,phone,password,role)
        VALUES ('$name','$email','$phone','$password','$role')";

if ($conn->query($sql)) {

    $id = $conn->insert_id;

    echo json_encode([
        "success" => true,
        "client" => [
            "id" => $id,
            "name" => $name,
            "email" => $email,
            "phone" => $phone,
            "role" => "client"
        ]
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to add client"
    ]);
}

$conn->close();

?>