<?php

require_once "mail_config.php";

$sent = sendEmail(
    "elegancesalon123.pk@gmail.com",
    "PHPMailer Test",
    "
    <h2>Congratulations 🎉</h2>

    <p>Your PHPMailer is working successfully.</p>

    <p><b>Elegance Salon Management System</b></p>
    "
);

if ($sent) {
    echo "Email Sent Successfully";
} else {
    echo "Email Sending Failed";
}