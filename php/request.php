<?php
// Service request handler for contact.html. Returns JSON. Sends mail to the MTIS inbox.
header('Content-Type: application/json; charset=utf-8');

const TO = 'inquiry@mapletechitstudio.tech';
const FROM = 'inquiry@mapletechitstudio.tech'; // must be an address on your own domain so mail is delivered

function out($ok, $error = null, $code = 200) {
    http_response_code($code);
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error]);
    exit;
}
function clean($v, $max = 2000) {
    $v = is_string($v) ? trim($v) : '';
    return mb_substr($v, 0, $max);
}
function one_line($v) { return preg_replace('/[\r\n]+/', ' ', $v); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(false, 'Method not allowed', 405);

// Honeypot: bots fill this hidden field. Pretend success.
if (!empty($_POST['website'])) out(true);

$name = one_line(clean($_POST['name'] ?? '', 120));
$email = one_line(clean($_POST['email'] ?? '', 200));
$phone = one_line(clean($_POST['phone'] ?? '', 40));
$cat = clean($_POST['category'] ?? '', 20);
$details = clean($_POST['details'] ?? '', 5000);
$when = one_line(clean($_POST['when'] ?? '', 200));

$cats = [
    'pc' => 'Refurbished PC inquiry', 'repair' => 'Computer repair', 'upgrade' => 'Hardware upgrade',
    'home-it' => 'Home IT support', 'other' => 'Other',
];

if (mb_strlen($name) < 2) out(false, 'Please enter your name.', 422);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) out(false, 'Please enter a valid email address.', 422);
if (!isset($cats[$cat])) out(false, 'Please choose a service category.', 422);
if (mb_strlen($details) < 10) out(false, 'Please describe your request.', 422);

$subject = 'MTIS website request: ' . $cats[$cat];
$body = "Name: $name\nEmail: $email\nPhone: " . ($phone ?: '-') . "\nCategory: {$cats[$cat]}\nPreferred time: " . ($when ?: '-') . "\n\n$details\n";
$headers = "From: Maple Tech Website <" . FROM . ">\r\nReply-To: $name <$email>\r\nContent-Type: text/plain; charset=UTF-8\r\n";

if (mail(TO, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers)) out(true);
out(false, 'Mail could not be sent.', 500);
