<?php

// Get the .env file path
$envPath = __DIR__ . '/../.env';

// Check if .env file exists
if (!is_readable($envPath)) {
    throw new RuntimeException('.env file is missing or unreadable');
}

// Load environment variables
$env = parse_ini_file($envPath, false, INI_SCANNER_RAW);

if ($env === false) {
    throw new RuntimeException('Unable to load .env file');
}

// Fetch database configuration
$host = $env['DB_HOST'];
$port = $env['DB_PORT'];
$dbname = $env['DB_NAME'];
$username = $env['DB_USERNAME'];
$password = $env['DB_PASSWORD'];
$charset = $env['DB_CHARSET'];

// Create database connection string
$dsn = "mysql:host=$host;port=$port;dbname=$dbname;charset=$charset";

// Create PDO connection
$pdo = new PDO(
    $dsn,
    $username,
    $password,
    [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false
    ]
);