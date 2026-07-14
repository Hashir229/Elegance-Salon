<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require_once "../mail_config.php";

$data = json_decode(file_get_contents("php://input"), true);

$to = $data["email"] ?? "";

if ($to == "") {
    echo json_encode([
        "success" => false,
        "message" => "Email is required"
    ]);
    exit;
}

$sent = sendEmail(
    $to,
    "Elegance Salon Test Email",
    "
    <h2>Elegance Salon Email Test</h2>
    <p>Your salon email system is working successfully.</p>
    <p><b>Elegance Salon Management System</b></p>
    "
);

if ($sent) {
    echo json_encode([
        "success" => true,
        "message" => "Test email sent successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to send email"
    ]);
}