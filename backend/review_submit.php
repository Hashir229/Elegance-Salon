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
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$rating = intval($data["rating"] ?? 5);
$review = trim($data["review"] ?? "");

if ($name === "" || $review === "") {
    echo json_encode(["success" => false, "message" => "Name and review are required"]);
    exit;
}

$stmt = $conn->prepare("
    INSERT INTO reviews (name, email, rating, review)
    VALUES (?, ?, ?, ?)
");

$stmt->bind_param("ssis", $name, $email, $rating, $review);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Review submitted successfully"]);
} else {
    echo json_encode(["success" => false, "message" => $stmt->error]);
}

$conn->close();

?>