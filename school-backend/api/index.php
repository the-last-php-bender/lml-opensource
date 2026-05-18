<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

// Diagnostic Trace: Log every single hit to the server
$trace = "[" . date('Y-m-d H:i:s') . "] REQUEST: " . $_SERVER['REQUEST_METHOD'] . " " . $_SERVER['REQUEST_URI'] . "\n";
file_put_contents(__DIR__ . '/../logs/access.log', $trace, FILE_APPEND);

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit;
}

require_once __DIR__ . '/../config/db.php';

use App\Controllers\AuthController;
use App\Controllers\StudentController;
use App\Controllers\ResultController;
use App\Controllers\PaymentController;
use App\Controllers\PaystackController;
use App\Controllers\CoursewareController;
use App\Controllers\AIController;
use App\Controllers\DashboardController;
use App\Controllers\AdminController;

// Robust Request Parsing
$request = $_SERVER['REQUEST_URI'];
$request = explode('?', $request)[0]; // Remove query string

// Strip /api if it exists at the start (for port 8000) or use a relative path
// This handles: /api/login AND /practice/.../api/login
if (strpos($request, '/api') !== false) {
    $request = substr($request, strpos($request, '/api') + 4);
}
if (empty($request)) $request = '/';

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

try {
    switch ($request) {
        case '/login':
            if ($method === 'POST') echo json_encode((new AuthController())->login($input['email'] ?? '', $input['password'] ?? ''));
            break;

        case '/auth/change-password':
            if ($method === 'POST') echo json_encode((new AuthController())->changePassword($input['user_id'] ?? 0, $input['old_password'] ?? '', $input['new_password'] ?? ''));
            break;

        case '/auth/update-profile':
            if ($method === 'POST') echo json_encode((new AuthController())->updateProfile($input['user_id'] ?? 0, $input, $_FILES ?? []));
            break;

        case '/register-student':
            if ($method === 'POST') echo json_encode((new StudentController())->register($input, $_FILES['profile_pix'] ?? null));
            break;

        case '/students':
            if ($method === 'GET') echo json_encode((new StudentController())->getAllStudents());
            break;

        case '/students/update-level':
            if ($method === 'POST') echo json_encode((new StudentController())->updateLevel($input['student_id'], $input['new_level']));
            break;

        case '/students/bulk-enroll':
            if ($method === 'POST') echo json_encode((new StudentController())->bulkRegister($_FILES['csv_file'] ?? null));
            break;

        case '/admin/create-staff':
            if ($method === 'POST') echo json_encode((new AdminController())->createStaff($input));
            break;

        case '/admin/allocate-subject':
            if ($method === 'POST') echo json_encode((new AdminController())->allocateSubject($input));
            break;

        case '/admin/staff':
            if ($method === 'GET') echo json_encode((new AdminController())->getAllStaff());
            break;

        case '/admin/departments':
            if ($method === 'POST') echo json_encode((new AdminController())->createDepartment($input));
            if ($method === 'GET') echo json_encode((new AdminController())->getAllDepartments());
            break;

        case '/subjects':
            if ($method === 'GET') echo json_encode((new AdminController())->getAllSubjects());
            break;

        case '/subjects/create':
            if ($method === 'POST') echo json_encode((new AdminController())->createSubject($input));
            break;

        case '/student/available-courses':
            if ($method === 'GET') echo json_encode((new StudentController())->getAvailableCourses($_GET['student_id'], $_GET['semester']));
            break;

        case '/student/register-courses':
            if ($method === 'POST') echo json_encode((new StudentController())->registerCourses($input['student_id'], $input['subject_ids'], $input['session'], $input['semester']));
            break;

        case '/results/bulk-store':
            if ($method === 'POST') echo json_encode((new ResultController())->bulkStore($input));
            break;

        case '/subjects/allocated':
            if ($method === 'GET') echo json_encode((new ResultController())->getAllocatedSubjects());
            break;

        case (preg_match('/^\/results\/collate\/(\d+)/', $request, $matches) ? true : false):
            preg_match('/^\/results\/collate\/(\d+)/', $request, $matches);
            if ($method === 'GET') echo json_encode((new ResultController())->collateResults($matches[1]));
            break;

        case '/payments/initiate':
            if ($method === 'POST') echo json_encode((new PaymentController())->initiate($input['student_id'], $input['amount']));
            break;

        case '/payments/paystack/init':
            if ($method === 'POST') echo json_encode((new PaystackController())->initialize($input['student_id'], $input['email'], $input['amount']));
            break;

        case '/payments/paystack/verify':
            if ($method === 'POST') echo json_encode((new PaystackController())->verify($input['reference']));
            break;

        case '/courseware/upload':
            if ($method === 'POST') echo json_encode((new CoursewareController())->upload($_POST, $_FILES['file'] ?? null));
            break;

        case (preg_match('/^\/courseware\/subject\/(\d+)/', $request, $matches) ? true : false):
            preg_match('/^\/courseware\/subject\/(\d+)/', $request, $matches);
            if ($method === 'GET') echo json_encode((new CoursewareController())->getBySubject($matches[1]));
            break;

        case '/courseware/delete':
            if ($method === 'POST') echo json_encode((new CoursewareController())->delete($input['id'], $input['staff_id']));
            break;

        case '/ai/chat':
            if ($method === 'POST') echo json_encode((new AIController())->chat($input['prompt'] ?? '', $input['context'] ?? []));
            break;

        case '/dashboard/admin':
            if ($method === 'GET') echo json_encode((new DashboardController())->getAdminStats());
            break;

        case (preg_match('/^\/dashboard\/student\/(\d+)/', $request, $matches) ? true : false):
            preg_match('/^\/dashboard\/student\/(\d+)/', $request, $matches);
            if ($method === 'GET') echo json_encode((new DashboardController())->getStudentData($matches[1]));
            break;

        default:
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Endpoint not found: ' . $request]);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
