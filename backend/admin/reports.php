<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

$conn = new mysqli("localhost", "root", "", "elegance_salon");

if ($conn->connect_error) {
    echo json_encode([
        "success" => false,
        "message" => "Database connection failed"
    ]);
    exit;
}

$from = $_GET["from"] ?? "";
$to = $_GET["to"] ?? "";

$paymentDateFilter = "";
$appointmentDateFilter = "";

if ($from != "" && $to != "") {
    $paymentDateFilter = " AND DATE(created_at) BETWEEN '$from' AND '$to' ";
    $appointmentDateFilter = " WHERE appointment_date BETWEEN '$from' AND '$to' ";
}

$totalRevenue = 0;
$totalAppointments = 0;
$totalPayments = 0;
$lowStock = 0;
$revenueChart = [];
$appointmentStatusChart = [];

$result = $conn->query("
SELECT IFNULL(SUM(amount),0) AS total
FROM payments
WHERE payment_status='Paid' $paymentDateFilter
");

if ($row = $result->fetch_assoc()) {
    $totalRevenue = $row["total"];
}

$result = $conn->query("
SELECT COUNT(*) AS total
FROM appointments
$appointmentDateFilter
");

if ($row = $result->fetch_assoc()) {
    $totalAppointments = $row["total"];
}

$result = $conn->query("
SELECT COUNT(*) AS total
FROM payments
WHERE 1=1 $paymentDateFilter
");

if ($row = $result->fetch_assoc()) {
    $totalPayments = $row["total"];
}

$result = $conn->query("
SELECT COUNT(*) AS total
FROM inventory
WHERE quantity <= threshold_quantity
");

if ($row = $result->fetch_assoc()) {
    $lowStock = $row["total"];
}

$chartResult = $conn->query("
SELECT
    DATE(created_at) AS date,
    SUM(amount) AS revenue
FROM payments
WHERE payment_status='Paid' $paymentDateFilter
GROUP BY DATE(created_at)
ORDER BY DATE(created_at) ASC
");

while ($row = $chartResult->fetch_assoc()) {
    $revenueChart[] = [
        "date" => $row["date"],
        "revenue" => (float)$row["revenue"]
    ];
}

$statusResult = $conn->query("
SELECT 
    status,
    COUNT(*) AS total
FROM appointments
$appointmentDateFilter
GROUP BY status
");

while ($row = $statusResult->fetch_assoc()) {
    $appointmentStatusChart[] = [
        "status" => $row["status"],
        "total" => (int)$row["total"]
    ];
}

echo json_encode([
    "success" => true,
    "summary" => [
        "revenue" => $totalRevenue,
        "appointments" => $totalAppointments,
        "payments" => $totalPayments,
        "lowStock" => $lowStock
    ],
    "revenueChart" => $revenueChart,
    "appointmentStatusChart" => $appointmentStatusChart
]);

$conn->close();