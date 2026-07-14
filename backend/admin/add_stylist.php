<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli("localhost","root","","elegance_salon");

$data = json_decode(file_get_contents("php://input"), true);

$name = $data["name"] ?? "";
$phone = $data["phone"] ?? "";
$specialty = $data["specialty"] ?? "";

if(!$name){
    echo json_encode([
        "success"=>false,
        "message"=>"Name required"
    ]);
    exit;
}

$stmt = $conn->prepare(
"INSERT INTO stylists(name,phone,specialty)
 VALUES(?,?,?)"
);

$stmt->bind_param(
"sss",
$name,
$phone,
$specialty
);

$stmt->execute();

$id = $conn->insert_id;

echo json_encode([
    "success"=>true,
    "stylist"=>[
        "id"=>$id,
        "name"=>$name,
        "phone"=>$phone,
        "specialty"=>$specialty,
        "created_at"=>date("Y-m-d H:i:s")
    ]
]);