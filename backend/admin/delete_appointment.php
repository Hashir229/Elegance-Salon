<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli(
    "localhost",
    "root",
    "",
    "elegance_salon"
);

$data = json_decode(
    file_get_contents("php://input"),
    true
);

$id = $data["id"] ?? 0;

if (!$id) {
    echo json_encode([
        "success" => false,
        "message" => "ID missing"
    ]);
    exit;
}

$stmt = $conn->prepare(
    "DELETE FROM appointments WHERE id=?"
);

$stmt->bind_param(
    "i",
    $id
);

$stmt->execute();

echo json_encode([
    "success" => true
]);

$stmt->close();
$conn->close();
?>