<?php
/**
 * Database Connection Configuration & CORS Headers
 * School Management System
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

// Handle preflight 'OPTIONS' requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit;
}

require_once __DIR__ . '/../vendor/autoload.php';

use App\Utils\DotEnv;
use App\Utils\Database;

// 1. Load Environment Variables
DotEnv::load(__DIR__ . '/../.env');

// 2. Load Database Configuration
$config = require __DIR__ . '/database.php';

// 3. Initialize OOP Database Connection
try {
    $pdo = Database::getConnection($config);
} catch (\Exception $e) {
    die("Database connection failed: " . $e->getMessage());
}
