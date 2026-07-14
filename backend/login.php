<?php

error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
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

$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

if ($email === "" || $password === "") {
    echo json_encode([
        "success" => false,
        "message" => "Email and password are required"
    ]);
    exit;
}

$stmt = $conn->prepare("
    SELECT id, name, email, password, role
    FROM users
    WHERE email = ?
    LIMIT 1
");

$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email or password"
    ]);
    exit;
}

$user = $result->fetch_assoc();

/*
|--------------------------------------------------------------------------
| Password Check
|--------------------------------------------------------------------------
| Supports both:
| 1. Hashed passwords using password_hash()
| 2. Plain text passwords like 123456
|--------------------------------------------------------------------------
*/

$password_ok = false;

if (password_verify($password, $user["password"])) {
    $password_ok = true;
}

if ($password === $user["password"]) {
    $password_ok = true;
}

if (!$password_ok) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email or password"
    ]);
    exit;
}

$stylist_id = null;

if ($user["role"] === "stylist") {
    $stylistStmt = $conn->prepare("
        SELECT id
        FROM stylists
        WHERE email = ?
        LIMIT 1
    ");
    $stylistStmt->bind_param("s", $user["email"]);
    $stylistStmt->execute();

    $stylistResult = $stylistStmt->get_result();

    if ($stylistResult->num_rows > 0) {
        $stylistRow = $stylistResult->fetch_assoc();
        $stylist_id = $stylistRow["id"];
    }
}

echo json_encode([
    "success" => true,
    "user" => [
        "id" => (int)$user["id"],
        "name" => $user["name"],
        "email" => $user["email"],
        "role" => $user["role"],
        "stylist_id" => $stylist_id ? (int)$stylist_id : null
    ]
]);

$stmt->close();
$conn->close();

?>