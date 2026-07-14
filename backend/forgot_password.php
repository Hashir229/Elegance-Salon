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

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . "/PHPMailer/Exception.php";
require __DIR__ . "/PHPMailer/PHPMailer.php";
require __DIR__ . "/PHPMailer/SMTP.php";

$conn = new mysqli("localhost", "root", "", "elegance_salon");

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
$email = trim($data["email"] ?? "");

if ($email === "") {
    echo json_encode(["success" => false, "message" => "Email is required"]);
    exit;
}

$stmt = $conn->prepare("SELECT id, name FROM users WHERE email = ? LIMIT 1");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "Email not found"]);
    exit;
}

$user = $result->fetch_assoc();

$otp = rand(100000, 999999);
$expiry = date("Y-m-d H:i:s", strtotime("+10 minutes"));

$update = $conn->prepare("UPDATE users SET reset_otp = ?, reset_otp_expiry = ? WHERE email = ?");
$update->bind_param("sss", $otp, $expiry, $email);
$update->execute();

$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host = "smtp.gmail.com";
    $mail->SMTPAuth = true;
    $mail->Username = "elegancesalon123.pk@gmail.com";
    $mail->Password = "agyd tusx yvxf lrmb";
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;

    $mail->setFrom("elegancesalon123.pk@gmail.com", "Elegance Salon");
    $mail->addAddress($email, $user["name"]);

    $mail->isHTML(true);
    $mail->Subject = "Elegance Salon Password Reset OTP";

    $mail->Body = "
        <div style='font-family:Arial;padding:20px;background:#f7f3ee;'>
            <div style='max-width:500px;margin:auto;background:white;padding:25px;border-radius:14px;'>
                <h2 style='color:#b8860b;'>Elegance Salon</h2>
                <p>Hello <b>{$user["name"]}</b>,</p>
                <p>Your password reset OTP is:</p>
                <h1 style='letter-spacing:5px;color:#111;background:#f1e4c8;padding:15px;text-align:center;border-radius:10px;'>{$otp}</h1>
                <p>This OTP will expire in <b>10 minutes</b>.</p>
                <p>If you did not request this, please ignore this email.</p>
            </div>
        </div>
    ";

    $mail->send();

    echo json_encode([
        "success" => true,
        "message" => "OTP sent to your email"
    ]);
} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "message" => "Email could not be sent",
        "error" => $mail->ErrorInfo
    ]);
}

$conn->close();

?>