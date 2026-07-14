<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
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

$data = json_decode(file_get_contents("php://input"), true);

$id = intval($data["id"] ?? 0);
$product_name = trim($data["product_name"] ?? "");
$quantity = intval($data["quantity"] ?? 0);
$threshold_quantity = intval($data["threshold_quantity"] ?? 0);

if ($id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "ID missing"
    ]);
    exit;
}

if ($product_name === "") {
    echo json_encode([
        "success" => false,
        "message" => "Product name is required"
    ]);
    exit;
}

$stmt = $conn->prepare(
    "UPDATE inventory 
     SET product_name = ?, quantity = ?, threshold_quantity = ?
     WHERE id = ?"
);

$stmt->bind_param("siii", $product_name, $quantity, $threshold_quantity, $id);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Inventory item updated successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to update inventory item"
    ]);
}

$conn->close();

?>