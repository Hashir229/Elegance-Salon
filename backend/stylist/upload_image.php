<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") exit();

$conn = new mysqli("localhost", "root", "", "elegance_salon");

$id = intval($_POST["id"] ?? 0);

if ($id <= 0 || !isset($_FILES["image"])) {
    echo json_encode(["success" => false, "message" => "Image or ID missing"]);
    exit;
}

$uploadDir = "../uploads/stylists/";

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

$ext = pathinfo($_FILES["image"]["name"], PATHINFO_EXTENSION);
$fileName = "stylist_" . $id . "_" . time() . "." . $ext;
$targetPath = $uploadDir . $fileName;

if (move_uploaded_file($_FILES["image"]["tmp_name"], $targetPath)) {
    $stmt = $conn->prepare("UPDATE stylists SET image=? WHERE id=?");
    $stmt->bind_param("si", $fileName, $id);
    $stmt->execute();

    echo json_encode([
        "success" => true,
        "message" => "Image uploaded",
        "image" => $fileName
    ]);
} else {
    echo json_encode(["success" => false, "message" => "Upload failed"]);
}
?>