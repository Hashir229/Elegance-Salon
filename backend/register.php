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
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$phone = trim($data["phone"] ?? "");
$password = $data["password"] ?? "";
$role = $data["role"] ?? "client";
$setup_key = $data["setup_key"] ?? "";

$ADMIN_SETUP_KEY = "elegance_admin_2026";

if ($name === "" || $email === "" || $password === "") {
    echo json_encode(["success" => false, "message" => "Name, email and password are required"]);
    exit;
}

if (!in_array($role, ["client", "stylist", "admin"])) {
    echo json_encode(["success" => false, "message" => "Invalid role"]);
    exit;
}

if ($role === "admin" && $setup_key !== $ADMIN_SETUP_KEY) {
    echo json_encode(["success" => false, "message" => "Invalid admin setup key"]);
    exit;
}

if ($role === "admin") {
    $adminCheck = $conn->query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");

    if ($adminCheck && $adminCheck->num_rows > 0) {
        echo json_encode(["success" => false, "message" => "Admin already exists"]);
        exit;
    }
}

$check = $conn->prepare("SELECT id FROM users WHERE email = ?");
$check->bind_param("s", $email);
$check->execute();
$result = $check->get_result();

if ($result->num_rows > 0) {
    echo json_encode(["success" => false, "message" => "Email already exists"]);
    exit;
}

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare("
    INSERT INTO users (name, email, phone, password, role)
    VALUES (?, ?, ?, ?, ?)
");

$stmt->bind_param("sssss", $name, $email, $phone, $hashedPassword, $role);

if ($stmt->execute()) {
    $newUserId = $stmt->insert_id;

    if ($role === "stylist") {
        $stylistStmt = $conn->prepare("
            INSERT INTO stylists (name, email, phone, specialty)
            VALUES (?, ?, ?, 'General')
        ");

        $stylistStmt->bind_param("sss", $name, $email, $phone);

        if (!$stylistStmt->execute()) {
            echo json_encode([
                "success" => false,
                "message" => $stylistStmt->error
            ]);
            exit;
        }
    }

    echo json_encode([
        "success" => true,
        "message" => "Account created successfully",
        "user" => [
            "id" => $newUserId,
            "name" => $name,
            "email" => $email,
            "role" => $role
        ]
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => $stmt->error
    ]);
}

$conn->close();

?>