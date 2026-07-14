<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

$conn = new mysqli(
    "localhost",
    "root",
    "",
    "elegance_salon"
);

$result = $conn->query("
SELECT *
FROM services
ORDER BY service_name ASC
");

$services = [];

while($row = $result->fetch_assoc()){
    $services[] = $row;
}

echo json_encode([
    "success" => true,
    "services" => $services
]);

$conn->close();

?>