<?php

namespace App\Controllers;

use App\Utils\Database;
use Exception;
use PDO;

class PaystackController
{
    private $db;
    private $secretKey;

    public function __construct()
    {
        $this->db = Database::getConnection();
        $this->secretKey = $_ENV['PAYSTACK_SECRET_KEY'] ?? '';
    }

    /**
     * Initialize a transaction and return the authorization URL
     */
    public function initialize($studentId, $email, $amount)
    {
        try {
            // Security Check 1: Verify Student exists
            $check = $this->db->prepare("SELECT id FROM students WHERE id = ?");
            $check->execute([$studentId]);
            if (!$check->fetch()) {
                throw new Exception("Institutional Identity Mismatch: Student record not found.");
            }

            // Security Check 2: Prevent Duplicate Payment
            $paidCheck = $this->db->prepare("SELECT id FROM payments WHERE student_id = ? AND status = 'success'");
            $paidCheck->execute([$studentId]);
            if ($paidCheck->fetch()) {
                throw new Exception("Institutional Clearance Already Granted: You have already completed this payment.");
            }

            $url = "https://api.paystack.co/transaction/initialize";
            $fields = [
                'email' => $email,
                'amount' => $amount * 100, // Paystack uses Kobo
                'metadata' => [
                    'student_id' => $studentId,
                    'custom_fields' => [
                        [
                            'display_name' => "Student ID",
                            'variable_name' => "student_id",
                            'value' => $studentId
                        ]
                    ]
                ]
            ];

            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $url);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($fields));
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                "Authorization: Bearer " . $this->secretKey,
                "Cache-Control: no-cache",
                "Content-Type: application/json"
            ]);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

            $result = curl_exec($ch);
            curl_close($ch);

            $response = json_decode($result, true);

            if ($response['status']) {
                // Log pending payment
                $stmt = $this->db->prepare("INSERT INTO payments (student_id, rrr_number, amount, status) VALUES (?, ?, ?, 'pending')");
                $stmt->execute([$studentId, $response['data']['reference'], $amount]);

                return ['status' => 'success', 'data' => $response['data']];
            } else {
                throw new Exception($response['message']);
            }

        } catch (Exception $e) {
            $logMessage = "[" . date('Y-m-d H:i:s') . "] PAYSTACK ERROR: " . $e->getMessage() . "\n";
            file_put_contents(__DIR__ . '/../../logs/payment_errors.log', $logMessage, FILE_APPEND);
            return [
                'status' => 'error',
                'message' => 'Institutional Transaction Error: Paystack gateway could not initialize. Please verify secret keys.'
            ];
        }
    }

    /**
     * Verify payment status
     */
    public function verify($reference)
    {
        try {
            $url = "https://api.paystack.co/transaction/verify/" . rawurlencode($reference);

            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $url);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                "Authorization: Bearer " . $this->secretKey,
                "Cache-Control: no-cache",
            ]);
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

            $request = curl_exec($ch);
            curl_close($ch);

            $result = json_decode($request, true);

            if ($result['status'] && $result['data']['status'] === 'success') {
                // FINAL SECURITY CHECK: Ensure student isn't already cleared
                $ref = $result['data']['reference'];
                $paidCheck = $this->db->prepare("SELECT p.id, p.status FROM payments p 
                                                JOIN payments p2 ON p.student_id = p2.student_id 
                                                WHERE p2.rrr_number = ? AND p.status = 'success'");
                $paidCheck->execute([$ref]);
                if ($paidCheck->fetch()) {
                    return ['status' => 'error', 'message' => 'Institutional integrity alert: Clearance already recorded.'];
                }

                // Update payment status
                $stmt = $this->db->prepare("UPDATE payments SET status = 'success' WHERE rrr_number = ?");
                $stmt->execute([$reference]);

                return ['status' => 'success', 'message' => 'Payment authorized by Paystack.'];
            }

            return ['status' => 'error', 'message' => 'Payment verification failed.'];

        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }
}
