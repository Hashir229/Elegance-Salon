<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli("localhost","root","","elegance_salon");
$data = json_decode(file_get_contents("php://input"), true);

$id = intval($data["id"] ?? 0);

$stmt = $conn->prepare("DELETE FROM contact_messages WHERE id=?");
$stmt->bind_param("i", $id);

echo json_encode(["success" => $stmt->execute()]);
$conn->close();