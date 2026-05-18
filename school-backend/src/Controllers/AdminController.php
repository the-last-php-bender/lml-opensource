<?php

namespace App\Controllers;

use App\Utils\Mailer;
use App\Utils\EmailTemplates;
use App\Utils\Database;
use Exception;
use PDO;

class AdminController
{
    private $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Create a new staff member with auto-generated credentials
     */
    public function createStaff($data)
    {
        try {
            // Generate password from name: mixture of first/last name + random key
            $nameParts = explode(' ', trim($data['name']));
            $firstName = $nameParts[0] ?? 'Staff';
            $lastName = $nameParts[1] ?? '';
            $rawPassword = strtolower($firstName) . ucfirst(strtolower($lastName)) . rand(100, 999);
            $hashedPassword = password_hash($rawPassword, PASSWORD_DEFAULT);
            
            $stmt = $this->db->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'staff')");
            $stmt->execute([
                $data['name'],
                $data['email'],
                $hashedPassword
            ]);

            // Send Faculty Welcome Email
            $mailer = new Mailer();
            $emailBody = EmailTemplates::getFacultyWelcome($data['name'], $data['email'], $rawPassword);
            $mailer->send($data['email'], 'Academic Faculty Authorization - SIWES Academy', $emailBody);

            return [
                'status' => 'success',
                'message' => 'Staff member authorized.',
                'data' => [
                    'generated_password' => $rawPassword
                ]
            ];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Allocate a subject to a staff member
     */
    public function allocateSubject($data)
    {
        try {
            // Check for existing allocation
            $check = $this->db->prepare("SELECT id FROM subject_allocations WHERE staff_id = ? AND subject_id = ? AND session = ? AND semester = ?");
            $check->execute([
                $data['staff_id'],
                $data['subject_id'],
                $data['session'],
                $data['semester']
            ]);

            if ($check->fetch()) {
                return [
                    'status' => 'error',
                    'message' => 'Conflict: This subject is already allocated to the staff member for this period.'
                ];
            }

            $stmt = $this->db->prepare("INSERT INTO subject_allocations (staff_id, subject_id, session, semester) VALUES (?, ?, ?, ?)");
            $stmt->execute([
                $data['staff_id'],
                $data['subject_id'],
                $data['session'],
                $data['semester']
            ]);

            return [
                'status' => 'success',
                'message' => 'Subject successfully allocated to staff member.'
            ];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Create a new academic department
     */
    public function createDepartment($data)
    {
        try {
            $stmt = $this->db->prepare("INSERT INTO departments (name, code) VALUES (?, ?)");
            $stmt->execute([$data['name'], $data['code']]);
            return ['status' => 'success', 'message' => 'Department created successfully.'];
        } catch (Exception $e) { return ['status' => 'error', 'message' => $e->getMessage()]; }
    }

    /**
     * Get all departments
     */
    public function getAllDepartments()
    {
        try {
            $stmt = $this->db->query("SELECT * FROM departments ORDER BY name ASC");
            return ['status' => 'success', 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
        } catch (Exception $e) { return ['status' => 'error', 'message' => $e->getMessage()]; }
    }

    /**
     * Create a new academic subject with level, semester and departments
     */
    public function createSubject($data)
    {
        try {
            $this->db->beginTransaction();
            
            // 1. Insert Subject
            $stmt = $this->db->prepare("INSERT INTO subjects (name, code, level, semester, units) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([
                $data['name'],
                $data['code'],
                $data['level'] ?? 100,
                $data['semester'] ?? 1,
                $data['units'] ?? 2
            ]);
            $subjectId = $this->db->lastInsertId();

            // 2. Link Departments
            if (!empty($data['department_ids'])) {
                $stmt = $this->db->prepare("INSERT INTO subject_departments (subject_id, department_id) VALUES (?, ?)");
                foreach ($data['department_ids'] as $deptId) {
                    $stmt->execute([$subjectId, $deptId]);
                }
            }

            $this->db->commit();
            return [
                'status' => 'success',
                'message' => 'New academic subject registered and linked to departments.'
            ];
        } catch (Exception $e) {
            $this->db->rollBack();
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Get all subjects in the institutional registry
     */
    public function getAllSubjects()
    {
        try {
            $stmt = $this->db->query("SELECT * FROM subjects ORDER BY code ASC");
            return ['status' => 'success', 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Get all staff members
     */
    public function getAllStaff()
    {
        try {
            $stmt = $this->db->query("SELECT id, name, email FROM users WHERE role = 'staff'");
            return ['status' => 'success', 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }
}
