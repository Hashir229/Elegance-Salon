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
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

$user_id = intval($_POST["user_id"] ?? 0);
$name = trim($_POST["name"] ?? "");
$phone = trim($_POST["phone"] ?? "");
$address = trim($_POST["address"] ?? "");

if ($user_id <= 0 || $name === "") {
    echo json_encode(["success" => false, "message" => "User ID and name are required"]);
    exit;
}

$imagePath = null;

if (isset($_FILES["profile_image"]) && $_FILES["profile_image"]["error"] === 0) {
    $uploadDir = "../uploads/receptionists/";

    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $ext = pathinfo($_FILES["profile_image"]["name"], PATHINFO_EXTENSION);
    $fileName = "receptionist_" . $user_id . "_" . time() . "." . $ext;
    $targetPath = $uploadDir . $fileName;

    if (move_uploaded_file($_FILES["profile_image"]["tmp_name"], $targetPath)) {
        $imagePath = "uploads/receptionists/" . $fileName;
    }
}

if ($imagePath) {
    $stmt = $conn->prepare("
        UPDATE users
        SET name = ?, phone = ?, address = ?, profile_image = ?
        WHERE id = ? AND role = 'receptionist'
    ");
    $stmt->bind_param("ssssi", $name, $phone, $address, $imagePath, $user_id);
} else {
    $stmt = $conn->prepare("
        UPDATE users
        SET name = ?, phone = ?, address = ?
        WHERE id = ? AND role = 'receptionist'
    ");
    $stmt->bind_param("sssi", $name, $phone, $address, $user_id);
}

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Profile updated successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Profile update failed"]);
}

$conn->close();

?>