<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . "/../PHPMailer/Exception.php";
require __DIR__ . "/../PHPMailer/PHPMailer.php";
require __DIR__ . "/../PHPMailer/SMTP.php";

$conn = new mysqli("localhost", "root", "", "elegance_salon");

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$client_id = intval($data["client_id"] ?? 0);
$stylist_id = intval($data["stylist_id"] ?? 0);
$service_name = trim($data["service_name"] ?? "");
$appointment_date = trim($data["appointment_date"] ?? "");
$appointment_time = trim($data["appointment_time"] ?? "");

if ($client_id <= 0 || $service_name === "" || $appointment_date === "" || $appointment_time === "") {
    echo json_encode(["success" => false, "message" => "All fields are required"]);
    exit;
}

$today = date("Y-m-d");

if ($appointment_date < $today) {
    echo json_encode([
        "success" => false,
        "message" => "Past dates are not allowed"
    ]);
    exit;
}

if ($stylist_id <= 0) {
    $stylist_id = null;
}
$client_name = "";
$client_email = "";
$stylist_name = "Any Available Stylist";

$clientStmt = $conn->prepare("SELECT name, email FROM users WHERE id = ? LIMIT 1");
$clientStmt->bind_param("i", $client_id);
$clientStmt->execute();
$clientResult = $clientStmt->get_result();

if ($clientResult->num_rows > 0) {
    $client = $clientResult->fetch_assoc();
    $client_name = $client["name"];
    $client_email = $client["email"];
}

if ($stylist_id !== null) {
    $stylistStmt = $conn->prepare("SELECT name FROM stylists WHERE id = ? LIMIT 1");
    $stylistStmt->bind_param("i", $stylist_id);
    $stylistStmt->execute();
    $stylistResult = $stylistStmt->get_result();

    if ($stylistResult->num_rows > 0) {
        $stylist = $stylistResult->fetch_assoc();
        $stylist_name = $stylist["name"];
    }
}
$check = $conn->prepare("
    SELECT id 
    FROM appointments 
    WHERE appointment_date = ? 
    AND appointment_time = ?
    AND status != 'Cancelled'
    LIMIT 1
");

$check->bind_param("ss", $appointment_date, $appointment_time);
$check->execute();
$result = $check->get_result();

if ($result->num_rows > 0) {
    echo json_encode([
        "success" => false,
        "message" => "This time slot is already booked"
    ]);
    exit;
}

$stmt = $conn->prepare("
    INSERT INTO appointments 
    (client_id, stylist_id, service_name, appointment_date, appointment_time, status)
    VALUES (?, ?, ?, ?, ?, 'Pending')
");

$stmt->bind_param(
    "iisss",
    $client_id,
    $stylist_id,
    $service_name,
    $appointment_date,
    $appointment_time
);

if ($stmt->execute()) {
    $appointment_id = $stmt->insert_id;

    if ($client_email !== "") {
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
            $mail->addAddress($client_email, $client_name);

            $mail->isHTML(true);
            $mail->Subject = "Appointment Booking Confirmation - Elegance Salon";

            $mail->Body = "
                <div style='font-family:Arial;background:#f7f3ee;padding:20px;'>
                    <div style='max-width:600px;margin:auto;background:white;padding:25px;border-radius:14px;'>
                        <h2 style='color:#b8860b;'>Elegance Salon</h2>
                        <p>Hello <b>{$client_name}</b>,</p>
                        <p>Your appointment request has been received successfully.</p>

                        <div style='background:#f8f1df;padding:15px;border-radius:10px;margin:20px 0;'>
                            <p><b>Reference ID:</b> EL-{$appointment_id}</p>
                            <p><b>Service:</b> {$service_name}</p>
                            <p><b>Stylist:</b> {$stylist_name}</p>
                            <p><b>Date:</b> {$appointment_date}</p>
                            <p><b>Time:</b> {$appointment_time}</p>
                            <p><b>Status:</b> Pending</p>
                        </div>

                        <p>Our team will review and confirm your appointment soon.</p>
                        <p>Thank you for choosing Elegance Salon.</p>
                    </div>
                </div>
            ";

            $mail->send();
        } catch (Exception $e) {
            // Email fail ho bhi jaye to appointment booking successful rahegi
        }
    }

    echo json_encode([
        "success" => true,
        "message" => "Appointment booked successfully",
        "appointment_id" => $appointment_id
    ]);
}
 else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to book appointment"
    ]);
}

$conn->close();

?>