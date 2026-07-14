<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

$conn = new mysqli("localhost", "root", "", "elegance_salon");

if ($conn->connect_error) {
    die(json_encode([
        "success" => false,
        "message" => "Database connection failed"
    ]));
}

$result = $conn->query("
SELECT
id,
name,
email,
phone,
role,
created_at
FROM users
WHERE role = 'client'
ORDER BY id DESC
");

$clients = [];

while($row = $result->fetch_assoc()){
    $clients[] = $row;
}

echo json_encode([
    "success" => true,
    "clients" => $clients
]);

$conn->close();