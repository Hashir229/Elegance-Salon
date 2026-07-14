<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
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

$sql = "SELECT * FROM inventory ORDER BY id DESC";
$result = $conn->query($sql);

$inventory = [];

while ($row = $result->fetch_assoc()) {
    $inventory[] = $row;
}

echo json_encode([
    "success" => true,
    "inventory" => $inventory
]);

$conn->close();

?>