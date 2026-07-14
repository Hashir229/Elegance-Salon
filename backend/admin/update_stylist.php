<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli("localhost","root","","elegance_salon");

$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"] ?? 0;
$name = $data["name"] ?? "";
$phone = $data["phone"] ?? "";
$specialty = $data["specialty"] ?? "";

if(!$id || !$name){
    echo json_encode([
        "success"=>false,
        "message"=>"Missing fields"
    ]);
    exit;
}

$stmt = $conn->prepare(
"UPDATE stylists
 SET name=?, phone=?, specialty=?
 WHERE id=?"
);

$stmt->bind_param(
"sssi",
$name,
$phone,
$specialty,
$id
);

$stmt->execute();

echo json_encode([
    "success"=>true
]);

$stmt->close();
$conn->close();
?>