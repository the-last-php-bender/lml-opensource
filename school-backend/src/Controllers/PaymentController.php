<?php

namespace App\Controllers;

use App\Utils\Database;
use Exception;
use PDO;

class PaymentController
{
    private $db;
    private $merchantId;
    private $serviceTypeId;
    private $apiKey;

    public function __construct()
    {
        $this->db = Database::getConnection();
        $this->merchantId = $_ENV['REMITA_MERCHANT_ID'] ?? '';
        $this->serviceTypeId = $_ENV['REMITA_SERVICE_TYPE_ID'] ?? '';
        $this->apiKey = $_ENV['REMITA_API_KEY'] ?? '';
    }

    /**
     * Initiate a payment and generate Remita Hash
     */
    public function initiate($studentId, $amount)
    {
        try {
            // Security Check: Verify Student exists
            $check = $this->db->prepare("SELECT id FROM students WHERE id = ?");
            $check->execute([$studentId]);
            if (!$check->fetch()) {
                throw new Exception("Institutional Identity Mismatch: Student record not found for ID $studentId");
            }

            $orderId = 'SCH-' . time() . '-' . rand(1000, 9999);
            $hash = $this->generateHash($orderId, $amount);

            // Create a pending payment record
            $stmt = $this->db->prepare("INSERT INTO payments (student_id, rrr_number, amount, status) VALUES (?, ?, ?, 'pending')");
            $stmt->execute([
                $studentId,
                $orderId, // Using OrderID as a placeholder until RRR is returned
                $amount
            ]);

            return [
                'status' => 'success',
                'data' => [
                    'merchantId' => $this->merchantId,
                    'serviceTypeId' => $this->serviceTypeId,
                    'orderId' => $orderId,
                    'amount' => $amount,
                    'hash' => $hash
                ]
            ];

        } catch (Exception $e) {
            // SECURE LOGGING: Capture the real error in a private file
            $logMessage = "[" . date('Y-m-d H:i:s') . "] PAYMENT ERROR: " . $e->getMessage() . "\n";
            file_put_contents(__DIR__ . '/../../logs/payment_errors.log', $logMessage, FILE_APPEND);

            // OBFUSCATED RESPONSE: Send a safe, non-technical message to the UI
            return [
                'status' => 'error',
                'message' => 'Institutional Transaction Error: The payment gateway could not authorize this request. Please contact the Academic Registry for manual clearance.'
            ];
        }
    }

    /**
     * Generate Remita API Hash
     * SHA512(merchantId + serviceTypeId + orderId + amount + apiKey)
     */
    private function generateHash($orderId, $amount)
    {
        $concatString = $this->merchantId . $this->serviceTypeId . $orderId . $amount . $this->apiKey;
        return hash('sha512', $concatString);
    }
}
