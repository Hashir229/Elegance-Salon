<?php

error_reporting(E_ALL);
ini_set('display_errors', 1);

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

$email = trim($data["email"] ?? "");
$otp = trim($data["otp"] ?? "");
$new_password = $data["new_password"] ?? "";

if ($email === "" || $otp === "" || $new_password === "") {
    echo json_encode(["success" => false, "message" => "All fields are required"]);
    exit;
}

$stmt = $conn->prepare("
    SELECT reset_otp, reset_otp_expiry 
    FROM users 
    WHERE email = ? 
    LIMIT 1
");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "Email not found"]);
    exit;
}

$user = $result->fetch_assoc();

if ($user["reset_otp"] !== $otp) {
    echo json_encode(["success" => false, "message" => "Invalid OTP"]);
    exit;
}

if (strtotime($user["reset_otp_expiry"]) < time()) {
    echo json_encode(["success" => false, "message" => "OTP expired"]);
    exit;
}

$hashed_password = password_hash($new_password, PASSWORD_DEFAULT);

$update = $conn->prepare("
    UPDATE users 
    SET password = ?, reset_otp = NULL, reset_otp_expiry = NULL 
    WHERE email = ?
");
$update->bind_param("ss", $hashed_password, $email);
$update->execute();

echo json_encode([
    "success" => true,
    "message" => "Password reset successfully"
]);

$conn->close();

?>