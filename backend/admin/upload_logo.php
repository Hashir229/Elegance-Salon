<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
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

if (!isset($_FILES["salon_logo"])) {
    echo json_encode([
        "success" => false,
        "message" => "Logo image missing"
    ]);
    exit;
}

$uploadDir = "../uploads/settings/";

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

$ext = pathinfo($_FILES["salon_logo"]["name"], PATHINFO_EXTENSION);
$fileName = "salon_logo_" . time() . "." . $ext;
$targetPath = $uploadDir . $fileName;

if (move_uploaded_file($_FILES["salon_logo"]["tmp_name"], $targetPath)) {
    $imagePath = "uploads/settings/" . $fileName;

    $stmt = $conn->prepare("
        UPDATE salon_settings
        SET salon_logo = ?
        WHERE id = 1
    ");

    $stmt->bind_param("s", $imagePath);

    if ($stmt->execute()) {
        echo json_encode([
            "success" => true,
            "message" => "Logo uploaded successfully",
            "salon_logo" => $imagePath
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Database update failed"
        ]);
    }
} else {
    echo json_encode([
        "success" => false,
        "message" => "Logo upload failed"
    ]);
}

$conn->close();

?>