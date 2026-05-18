<?php
/**
 * Remita Webhook / Callback Handler
 */

require_once __DIR__ . '/../config/db.php';

use App\Utils\Database;

$db = Database::getConnection();

// Get the callback data (Remita usually sends GET params for simple callbacks or POST for notifications)
$orderId = $_GET['orderID'] ?? $_POST['orderID'] ?? null;
$rrr = $_GET['RRR'] ?? $_POST['RRR'] ?? null;
$status = $_GET['status'] ?? $_POST['status'] ?? null;

if ($orderId && ($status === '00' || $status === 'success')) {
    try {
        $stmt = $db->prepare("UPDATE payments SET status = 'success', rrr_number = ? WHERE rrr_number = ?");
        $stmt->execute([$rrr, $orderId]);
        
        echo json_encode(['status' => 'success', 'message' => 'Payment recorded']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
} else {
    echo json_encode(['status' => 'ignored', 'message' => 'Invalid status or missing data']);
}
