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

if ($email === "" || $otp === "") {
    echo json_encode(["success" => false, "message" => "Email and OTP are required"]);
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

echo json_encode([
    "success" => true,
    "message" => "OTP verified successfully"
]);

$conn->close();

?>