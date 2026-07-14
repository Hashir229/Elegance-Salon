<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli("localhost","root","","elegance_salon");

if($conn->connect_error){
    echo json_encode([
        "success"=>false,
        "message"=>"Database connection failed"
    ]);
    exit;
}

$data=json_decode(file_get_contents("php://input"),true);

$id=$data["id"] ?? 0;
$status=$data["status"] ?? "";

$stmt=$conn->prepare("
UPDATE reviews
SET status=?
WHERE id=?
");

$stmt->bind_param("si",$status,$id);

if($stmt->execute()){
    echo json_encode([
        "success"=>true
    ]);
}else{
    echo json_encode([
        "success"=>false,
        "message"=>"Update failed"
    ]);
}

$conn->close();