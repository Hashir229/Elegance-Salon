<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

$conn = new mysqli("localhost", "root", "", "elegance_salon");

$data = json_decode(file_get_contents("php://input"), true);
$id = $data["id"] ?? "";

$stmt = $conn->prepare("DELETE FROM staff WHERE id=?");
$stmt->bind_param("i", $id);

echo json_encode(["success" => $stmt->execute()]);
?>