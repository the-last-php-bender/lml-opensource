<?php
/**
 * Database Configuration
 * Returns an array of database settings.
 */

return [
    'host'     => $_ENV['DB_HOST'] ?? 'localhost',
    'database' => $_ENV['DB_NAME'] ?? 'school_management_system',
    'username' => $_ENV['DB_USER'] ?? 'root',
    'password' => $_ENV['DB_PASS'] ?? '',
    'charset'  => $_ENV['DB_CHARSET'] ?? 'utf8mb4',
    'timezone' => $_ENV['TIMEZONE'] ?? 'Africa/Lagos',
];
