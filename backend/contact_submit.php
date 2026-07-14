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

$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$phone = trim($data["phone"] ?? "");
$subject = trim($data["subject"] ?? "Contact Inquiry");
$message = trim($data["message"] ?? "");

if ($name === "" || $email === "" || $message === "") {
    echo json_encode(["success" => false, "message" => "Name, email and message are required"]);
    exit;
}

$stmt = $conn->prepare("
    INSERT INTO contact_messages (name, email, phone, subject, message)
    VALUES (?, ?, ?, ?, ?)
");
$stmt->bind_param("sssss", $name, $email, $phone, $subject, $message);

if (!$stmt->execute()) {
    echo json_encode(["success" => false, "message" => $stmt->error]);
    exit;
}

$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host = "smtp.gmail.com";
    $mail->SMTPAuth = true;
    $mail->Username = "elegancesalon123.pk@gmail.com";
    $mail->Password = "agyd tusx yvxf lrmb";
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;

    $mail->setFrom("elegancesalon123.pk@gmail.com", "Elegance Salon Website");
    $mail->addAddress("elegancesalon123.pk@gmail.com", "Elegance Salon");

    $mail->isHTML(true);
    $mail->Subject = "New Contact Message - " . $subject;

    $mail->Body = "
        <div style='font-family:Arial;background:#f7f3ee;padding:20px;'>
            <div style='max-width:600px;margin:auto;background:white;padding:25px;border-radius:14px;'>
                <h2 style='color:#b8860b;'>New Contact Message</h2>
                <p><b>Name:</b> {$name}</p>
                <p><b>Email:</b> {$email}</p>
                <p><b>Phone:</b> {$phone}</p>
                <p><b>Subject:</b> {$subject}</p>
                <hr>
                <p><b>Message:</b></p>
                <p>{$message}</p>
            </div>
        </div>
    ";

    $mail->send();

    echo json_encode([
        "success" => true,
        "message" => "Message sent successfully"
    ]);
} catch (Exception $e) {
    echo json_encode([
        "success" => true,
        "message" => "Message saved, but email could not be sent",
        "email_error" => $mail->ErrorInfo
    ]);
}

$conn->close();

?>