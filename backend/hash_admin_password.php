<?php

header("Content-Type: application/json");

$conn = new mysqli("localhost", "root", "", "elegance_salon");

if ($conn->connect_error) {
    echo json_encode([
        "success" => false,
        "message" => "Database connection failed"
    ]);
    exit;
}

$email = "admin@elegance.com";
$newPassword = "admin123";

$hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);

$stmt = $conn->prepare("UPDATE users SET password = ? WHERE email = ?");
$stmt->bind_param("ss", $hashedPassword, $email);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Admin password hashed successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Password update failed"
    ]);
}

$conn->close();

?>