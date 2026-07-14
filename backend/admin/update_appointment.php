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

$id = intval($data["id"] ?? 0);
$stylist_id = intval($data["stylist_id"] ?? 0);
$service_name = trim($data["service_name"] ?? "");
$appointment_date = trim($data["appointment_date"] ?? "");
$appointment_time = trim($data["appointment_time"] ?? "");
$status = trim($data["status"] ?? "");

if ($id <= 0 || $service_name === "" || $appointment_date === "" || $appointment_time === "" || $status === "") {
    echo json_encode(["success" => false, "message" => "Missing fields"]);
    exit;
}

if ($stylist_id <= 0) {
    $stylist_id = null;
}

$stmt = $conn->prepare("
    UPDATE appointments
    SET stylist_id = ?, service_name = ?, appointment_date = ?, appointment_time = ?, status = ?
    WHERE id = ?
");

$stmt->bind_param(
    "issssi",
    $stylist_id,
    $service_name,
    $appointment_date,
    $appointment_time,
    $status,
    $id
);

if ($stmt->execute()) {

    $client_name = "";
    $client_email = "";
    $stylist_name = "Any Available Stylist";

    $infoStmt = $conn->prepare("
        SELECT u.name AS client_name, u.email AS client_email, s.name AS stylist_name
        FROM appointments a
        LEFT JOIN users u ON a.client_id = u.id
        LEFT JOIN stylists s ON a.stylist_id = s.id
        WHERE a.id = ?
        LIMIT 1
    ");
    $infoStmt->bind_param("i", $id);
    $infoStmt->execute();
    $infoResult = $infoStmt->get_result();

    if ($infoResult->num_rows > 0) {
        $row = $infoResult->fetch_assoc();
        $client_name = $row["client_name"] ?? "";
        $client_email = $row["client_email"] ?? "";
        $stylist_name = $row["stylist_name"] ?: "Any Available Stylist";
    }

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
            $mail->Subject = "Appointment Status Updated - Elegance Salon";

            $mail->Body = "
                <div style='font-family:Arial;background:#f7f3ee;padding:20px;'>
                    <div style='max-width:600px;margin:auto;background:white;padding:25px;border-radius:14px;'>
                        <h2 style='color:#b8860b;'>Elegance Salon</h2>
                        <p>Hello <b>{$client_name}</b>,</p>
                        <p>Your appointment has been updated.</p>

                        <div style='background:#f8f1df;padding:15px;border-radius:10px;margin:20px 0;'>
                            <p><b>Reference ID:</b> EL-{$id}</p>
                            <p><b>Service:</b> {$service_name}</p>
                            <p><b>Stylist:</b> {$stylist_name}</p>
                            <p><b>Date:</b> {$appointment_date}</p>
                            <p><b>Time:</b> {$appointment_time}</p>
                            <p><b>Status:</b> {$status}</p>
                        </div>

                        <p>Thank you for choosing Elegance Salon.</p>
                    </div>
                </div>
            ";

            $mail->send();
        } catch (Exception $e) {}
    }

    echo json_encode(["success" => true, "message" => "Appointment updated successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Appointment update failed"]);
}

$conn->close();

?>