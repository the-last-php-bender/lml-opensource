<?php
return [
    'app' => [
        'name' => 'School Management System',
        'env' => 'local',
        'debug' => true,
        'url' => 'http://localhost:8000',
        'timezone' => 'Africa/Lagos'
    ],
    'database' => [
        'connection' => 'mysql',
        'host' => '127.0.0.1',
        'port' => 3306,
        'database' => 'school_management',
        'username' => 'root',
        'password' => '',
        'charset' => 'utf8mb4',
        'collation' => 'utf8mb4_unicode_ci'
    ],
    'jwt' => [
        'secret' => 'your-jwt-secret-key-here',
        'expiration' => 3600,
        'refresh_expiration' => 604800
    ],
    'cors' => [
        'allowed_origins' => ['http://localhost:5173', 'http://localhost:3000'],
        'allowed_methods' => ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        'allowed_headers' => ['Content-Type', 'Authorization']
    ],
    'upload' => [
        'max_size' => 10485760,
        'allowed_types' => ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx'],
        'upload_path' => 'public/uploads/'
    ]
];