<?php

namespace App\Controllers;

use App\Utils\Database;
use Firebase\JWT\JWT;
use PDO;

class AuthController
{
    private $db;
    private $jwtSecret;

    public function __construct()
    {
        // Get the PDO connection from the Singleton
        $this->db = Database::getConnection();
        $this->jwtSecret = $_ENV['JWT_SECRET'] ?? 'default_secret';
    }

    /**
     * Login user and return JWT
     */
    public function login($email, $password)
    {
        $stmt = $this->db->prepare("SELECT u.*, s.id as student_id 
                                    FROM users u 
                                    LEFT JOIN students s ON u.id = s.user_id 
                                    WHERE u.email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            $staffId = ($user['role'] === 'staff') ? $user['id'] : null;
            
            $payload = [
                'iss' => 'school-management-system',
                'aud' => 'school-management-system',
                'iat' => time(),
                'exp' => time() + (60 * 60 * 24), // 24 hours
                'data' => [
                    'id' => $user['id'],
                    'name' => $user['name'],
                    'email' => $user['email'],
                    'role' => $user['role'],
                    'student_id' => $user['student_id'],
                    'staff_id' => $staffId
                ]
            ];

            $jwt = JWT::encode($payload, $this->jwtSecret, 'HS256');

            return [
                'status' => 'success',
                'message' => 'Login successful',
                'token' => $jwt,
                'user' => [
                    'id' => $user['id'],
                    'name' => $user['name'],
                    'email' => $user['email'],
                    'role' => $user['role'],
                    'student_id' => $user['student_id'],
                    'staff_id' => $staffId
                ]
            ];
        }

        return [
            'status' => 'error',
            'message' => 'Invalid email or password'
        ];
    }

    /**
     * Change user password
     */
    public function changePassword($userId, $oldPassword, $newPassword)
    {
        try {
            // Fetch user
            $stmt = $this->db->prepare("SELECT password FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();

            if (!$user || !password_verify($oldPassword, $user['password'])) {
                return [
                    'status' => 'error',
                    'message' => 'Current password is incorrect.'
                ];
            }

            // Update password
            $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
            $stmt = $this->db->prepare("UPDATE users SET password = ? WHERE id = ?");
            $stmt->execute([$hashedPassword, $userId]);

            return [
                'status' => 'success',
                'message' => 'Password updated successfully.'
            ];
        } catch (\Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Update user profile (password and profile picture)
     */
    public function updateProfile($userId, $data, $files)
    {
        try {
            // 0. Verify Current Password
            $stmt = $this->db->prepare("SELECT password FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $userRecord = $stmt->fetch();

            if (!$userRecord || !password_verify($data['old_password'] ?? '', $userRecord['password'])) {
                return [
                    'status' => 'error',
                    'message' => 'Institutional security check failed: Current password is incorrect.'
                ];
            }

            $updates = [];
            $params = [];

            // 1. Handle Password Update
            if (!empty($data['new_password'])) {
                $hashedPassword = password_hash($data['new_password'], PASSWORD_DEFAULT);
                $updates[] = "password = ?";
                $params[] = $hashedPassword;
            }

            // 2. Handle Profile Picture Update
            if (isset($files['profile_pix']) && $files['profile_pix']['error'] === UPLOAD_ERR_OK) {
                $uploadDir = __DIR__ . '/../../uploads/';
                $sanitizedName = time() . '_' . preg_replace("/[^a-zA-Z0-9.]/", "_", $files['profile_pix']['name']);
                $targetFile = $uploadDir . $sanitizedName;

                if (move_uploaded_file($files['profile_pix']['tmp_name'], $targetFile)) {
                    $updates[] = "profile_pix = ?";
                    $params[] = $sanitizedName;
                }
            }

            if (empty($updates)) {
                return ['status' => 'error', 'message' => 'No changes provided.'];
            }

            $params[] = $userId;
            $sql = "UPDATE users SET " . implode(", ", $updates) . " WHERE id = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);

            // Fetch updated user data
            $stmt = $this->db->prepare("SELECT id, name, email, role, profile_pix FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();

            return [
                'status' => 'success',
                'message' => 'Profile updated successfully.',
                'user' => $user
            ];
        } catch (\Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }
}
