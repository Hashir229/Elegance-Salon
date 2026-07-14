<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli("localhost","root","","elegance_salon");
$data = json_decode(file_get_contents("php://input"), true);

$id = intval($data["id"] ?? 0);
$status = $data["status"] ?? "Read";

$stmt = $conn->prepare("UPDATE contact_messages SET status=? WHERE id=?");
$stmt->bind_param("si", $status, $id);

echo json_encode(["success" => $stmt->execute()]);
$conn->close();