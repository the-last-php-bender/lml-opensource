<?php

namespace App\Middleware;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Exception;

class AuthMiddleware
{
    private $jwtSecret;

    public function __construct()
    {
        $this->jwtSecret = $_ENV['JWT_SECRET'] ?? 'default_secret';
    }

    /**
     * Authenticate the request using the Authorization header
     */
    public function authenticate()
    {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? '';

        if (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            $token = $matches[1];

            try {
                $decoded = JWT::decode($token, new Key($this->jwtSecret, 'HS256'));
                return (array) $decoded->data;
            } catch (Exception $e) {
                http_response_code(401);
                echo json_encode([
                    'status' => 'error',
                    'message' => 'Invalid or expired token: ' . $e->getMessage()
                ]);
                exit;
            }
        }

        http_response_code(401);
        echo json_encode([
            'status' => 'error',
            'message' => 'Authorization token not found'
        ]);
        exit;
    }
}
