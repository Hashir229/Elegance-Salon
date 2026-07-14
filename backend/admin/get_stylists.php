<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

$conn = new mysqli("localhost","root","","elegance_salon");

$result = $conn->query("
SELECT *
FROM stylists
ORDER BY id DESC
");

$stylists = [];

while($row = $result->fetch_assoc()){
    $stylists[] = $row;
}

echo json_encode([
    "success" => true,
    "stylists" => $stylists
]);
?>