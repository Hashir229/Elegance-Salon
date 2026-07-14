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

$clients = $conn->query("SELECT COUNT(*) AS total FROM users WHERE role='client'")->fetch_assoc()["total"];

$appointments = $conn->query("SELECT COUNT(*) AS total FROM appointments")->fetch_assoc()["total"];

$lowStock = $conn->query("
    SELECT COUNT(*) AS total 
    FROM inventory 
    WHERE quantity <= threshold_quantity
")->fetch_assoc()["total"];

$revenue = $conn->query("
    SELECT IFNULL(SUM(amount),0) AS total 
    FROM payments 
    WHERE payment_status='Paid'
")->fetch_assoc()["total"];

$weeklyAppointments = [];
$weeklyResult = $conn->query("
    SELECT 
        DAYNAME(appointment_date) AS day,
        COUNT(*) AS total
    FROM appointments
    GROUP BY DAYNAME(appointment_date), WEEKDAY(appointment_date)
    ORDER BY WEEKDAY(appointment_date)
");

while ($row = $weeklyResult->fetch_assoc()) {
    $weeklyAppointments[] = [
        "day" => substr($row["day"], 0, 3),
        "total" => (int)$row["total"]
    ];
}

$monthlyRevenue = [];
$monthlyResult = $conn->query("
    SELECT 
        DATE_FORMAT(created_at, '%b') AS month,
        SUM(amount) AS revenue
    FROM payments
    WHERE payment_status='Paid'
    GROUP BY MONTH(created_at), DATE_FORMAT(created_at, '%b')
    ORDER BY MONTH(created_at)
");

while ($row = $monthlyResult->fetch_assoc()) {
    $monthlyRevenue[] = [
        "month" => $row["month"],
        "revenue" => (float)$row["revenue"]
    ];
}

$popularServices = [];
$popularResult = $conn->query("
    SELECT 
        service_name,
        COUNT(*) AS total
    FROM appointments
    GROUP BY service_name
    ORDER BY total DESC
    LIMIT 5
");

while ($row = $popularResult->fetch_assoc()) {
    $popularServices[] = [
        "name" => $row["service_name"],
        "value" => (int)$row["total"]
    ];
}

echo json_encode([
    "success" => true,
    "todayAppointments" => $appointments,
    "totalClients" => $clients,
    "lowStockItems" => $lowStock,
    "revenue" => $revenue,
    "weeklyAppointments" => $weeklyAppointments,
    "monthlyRevenue" => $monthlyRevenue,
    "popularServices" => $popularServices
]);

$conn->close();
?>