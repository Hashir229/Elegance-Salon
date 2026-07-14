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

$product_name = trim($data["product_name"] ?? "");
$quantity = intval($data["quantity"] ?? 0);
$threshold_quantity = intval($data["threshold_quantity"] ?? 0);

if ($product_name === "") {
    echo json_encode([
        "success" => false,
        "message" => "Product name is required"
    ]);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO inventory (product_name, quantity, threshold_quantity)
     VALUES (?, ?, ?)"
);

$stmt->bind_param("sii", $product_name, $quantity, $threshold_quantity);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Inventory item added successfully",
        "item" => [
            "id" => $conn->insert_id,
            "product_name" => $product_name,
            "quantity" => $quantity,
            "threshold_quantity" => $threshold_quantity,
            "created_at" => date("Y-m-d H:i:s")
        ]
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to add inventory item"
    ]);
}

$conn->close();

?>