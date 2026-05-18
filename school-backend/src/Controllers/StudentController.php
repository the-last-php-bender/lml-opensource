<?php

namespace App\Controllers;

use App\Utils\Database;
use App\Utils\Mailer;
use App\Utils\EmailTemplates;
use Exception;
use PDO;

class StudentController
{
    private $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Register a new student
     */
    public function register($data, $files)
    {
        try {
            $this->db->beginTransaction();

            // 1. Handle File Upload
            $profilePix = 'default_avatar.png';
            if (isset($files['profile_pix']) && $files['profile_pix']['error'] === UPLOAD_ERR_OK) {
                $uploadDir = __DIR__ . '/../../uploads/';
                $fileExtension = pathinfo($files['profile_pix']['name'], PATHINFO_EXTENSION);
                $sanitizedName = time() . '_' . preg_replace("/[^a-zA-Z0-9.]/", "_", $files['profile_pix']['name']);
                $targetFile = $uploadDir . $sanitizedName;

                if (move_uploaded_file($files['profile_pix']['tmp_name'], $targetFile)) {
                    $profilePix = $sanitizedName;
                }
            }

            // 3. Generate Matric Number based on year
            $currentYear = (int)date('Y');
            $currentMonth = (int)date('n');
            $academicYear = ($currentMonth >= 9) ? $currentYear : $currentYear - 1;
            
            // Calculate Base Enrollment Year based on the level they are joining at
            $providedLevel = (int)($data['level'] ?? 100);
            $enrollmentYear = $academicYear - ($providedLevel / 100 - 1);
            
            $matricYear = ($providedLevel == 200) ? '2025' : '2026'; // Placeholder logic
            $matricNo = 'SCH-' . $matricYear . '-' . str_pad(rand(0, 9999), 4, '0', STR_PAD_LEFT);

            // 4. Create User Record
            $rawPassword = substr(str_shuffle('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 8);
            $hashedPassword = password_hash($rawPassword, PASSWORD_DEFAULT);
            $stmt = $this->db->prepare("INSERT INTO users (name, email, password, role, profile_pix) VALUES (?, ?, ?, 'student', ?)");
            $stmt->execute([
                $data['name'],
                $data['email'],
                $hashedPassword,
                $profilePix
            ]);
            $userId = $this->db->lastInsertId();

            // 5. Create Student Record with Enrollment Year
            $stmt = $this->db->prepare("INSERT INTO students (user_id, matric_no, department, level, enrollment_year) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([
                $userId,
                $matricNo,
                $data['department'],
                $providedLevel,
                $enrollmentYear
            ]);

            $this->db->commit();

            // 6. Send Institutional Welcome Email
            $mailer = new Mailer();
            $emailBody = EmailTemplates::getStudentWelcome($data['name'], $matricNo, $rawPassword);
            $mailer->send($data['email'], 'Official Admission Notice - SIWES Academy', $emailBody);

            return [
                'status' => 'success',
                'message' => 'Student registered successfully',
                'data' => [
                    'id' => $userId,
                    'matric_no' => $matricNo,
                    'name' => $data['name'],
                    'generated_password' => $rawPassword
                ]
            ];

        } catch (Exception $e) {
            $this->db->rollBack();
            return [
                'status' => 'error',
                'message' => 'Registration failed: ' . $e->getMessage()
            ];
        }
    }

    /**
     * Helper to calculate level based on enrollment year
     */
    private function calculateDynamicLevel($enrollmentYear)
    {
        $currentYear = (int)date('Y');
        $currentMonth = (int)date('n');
        
        // Academic year starts in September (Month 9)
        $academicYear = ($currentMonth >= 9) ? $currentYear : $currentYear - 1;
        
        $diff = $academicYear - $enrollmentYear;
        $level = ($diff * 100) + 100;
        
        return min(max($level, 100), 400); // Cap between 100L and 400L
    }

    /**
     * Get all students from the registry with calculated levels
     */
    public function getAllStudents()
    {
        try {
            $stmt = $this->db->query("
                SELECT u.name, s.* FROM students s
                JOIN users u ON s.user_id = u.id
                ORDER BY u.name ASC
            ");
            $students = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            foreach ($students as &$s) {
                $s['level'] = $this->calculateDynamicLevel($s['enrollment_year']);
            }

            return [
                'status' => 'success',
                'data' => $students
            ];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Bulk Register Students via CSV
     */
    public function bulkRegister($file)
    {
        if (!$file || $file['error'] !== UPLOAD_ERR_OK) {
            return ['status' => 'error', 'message' => 'No valid CSV file uploaded'];
        }

        $handle = fopen($file['tmp_name'], 'r');
        fgetcsv($handle); // Skip header row
        
        $count = 0;
        $errors = [];

        while (($row = fgetcsv($handle)) !== FALSE) {
            if (count($row) < 4) continue;

            $tempPass = 'SIWES' . rand(1000, 9999) . '@';
            $studentData = [
                'name' => trim($row[0]),
                'email' => trim($row[1]),
                'password' => $tempPass,
                'department' => trim($row[2]),
                'level' => trim($row[3])
            ];

            $result = $this->register($studentData, null);
            
            if ($result['status'] === 'success') {
                $count++;
                // In a real app, send mail here. For now, log it.
                error_log("ENROLLMENT: Account created for " . $studentData['email'] . " with password: " . $tempPass);
            } else {
                $errors[] = $studentData['email'] . ": " . $result['message'];
            }
        }
        fclose($handle);

        return [
            'status' => 'success',
            'message' => "Successfully enrolled $count students.",
            'errors' => $errors
        ];
    }

    public function updateLevel($studentId, $newLevel)
    {
        try {
            $stmt = $this->db->prepare("UPDATE students SET level = ? WHERE id = ?");
            $stmt->execute([$newLevel, $studentId]);

            return [
                'status' => 'success',
                'message' => "Student successfully advanced to $newLevel level."
            ];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Get available courses for a student based on level, department and semester
     */
    public function getAvailableCourses($studentId, $semester)
    {
        try {
            // 1. Get student info
            $stmt = $this->db->prepare("SELECT department, enrollment_year FROM students WHERE id = ?");
            $stmt->execute([$studentId]);
            $student = $stmt->fetch();
            if (!$student) return ['status' => 'error', 'message' => 'Student not found.'];

            $currentLevel = $this->calculateDynamicLevel($student['enrollment_year']);

            // 2. Fetch subjects matching criteria
            // Find department ID first
            $stmt = $this->db->prepare("SELECT id FROM departments WHERE name = ? OR code = ?");
            $stmt->execute([$student['department'], $student['department']]);
            $dept = $stmt->fetch();
            $deptId = $dept['id'] ?? 0;

            $stmt = $this->db->prepare("
                SELECT s.* FROM subjects s
                JOIN subject_departments sd ON s.id = sd.subject_id
                WHERE s.level = ? AND s.semester = ? AND sd.department_id = ?
            ");
            $stmt->execute([$currentLevel, $semester, $deptId]);
            
            return [
                'status' => 'success',
                'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)
            ];
        } catch (Exception $e) { return ['status' => 'error', 'message' => $e->getMessage()]; }
    }

    /**
     * Register selected courses for the current session
     */
    public function registerCourses($studentId, $subjectIds, $session, $semester)
    {
        try {
            $this->db->beginTransaction();
            $stmt = $this->db->prepare("INSERT INTO student_registrations (student_id, subject_id, session, semester) VALUES (?, ?, ?, ?)");
            foreach ($subjectIds as $subjectId) {
                $stmt->execute([$studentId, $subjectId, $session, $semester]);
            }
            $this->db->commit();
            return ['status' => 'success', 'message' => 'Courses registered successfully for the session.'];
        } catch (Exception $e) {
            $this->db->rollBack();
            return ['status' => 'error', 'message' => 'Registration conflict: One or more courses already registered.'];
        }
    }
}
