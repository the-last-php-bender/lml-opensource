<?php

namespace App\Controllers;

use App\Utils\Database;
use App\Utils\AuthMiddleware;
use Exception;
use PDO;

class ResultController
{
    private $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Get subjects allocated to the logged-in staff member
     */
    public function getAllocatedSubjects()
    {
        $user = AuthMiddleware::getAuthenticatedUser();
        if (!$user || $user['role'] !== 'staff') {
            // If admin, return all subjects
            if ($user && $user['role'] === 'admin') {
                $stmt = $this->db->query("SELECT id, name, code FROM subjects");
                return ['status' => 'success', 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
            }
            return ['status' => 'error', 'message' => 'Unauthorized access to subjects'];
        }

        $stmt = $this->db->prepare("
            SELECT s.id, s.name, s.code 
            FROM subjects s
            JOIN subject_allocations sa ON s.id = sa.subject_id
            WHERE sa.staff_id = ?
        ");
        $stmt->execute([$user['id']]);
        return ['status' => 'success', 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
    }

    /**
     * Fetch all students with their user details
     */
    public function getStudents()
    {
        $stmt = $this->db->query("
            SELECT s.id as student_id, u.name, s.matric_no, s.department, s.level 
            FROM students s 
            JOIN users u ON s.user_id = u.id 
            ORDER BY u.name ASC
        ");
        return [
            'status' => 'success',
            'data' => $stmt->fetchAll()
        ];
    }

    /**
     * Store results for multiple students (Semester-aware)
     */
    public function bulkStore($data)
    {
        try {
            $user = AuthMiddleware::getAuthenticatedUser();
            if (!$user || ($user['role'] !== 'staff' && $user['role'] !== 'admin')) {
                return ['status' => 'error', 'message' => 'Unauthorized'];
            }

            $subjectId = $data['subject_id'];

            // Security Check for Staff
            if ($user['role'] === 'staff') {
                $check = $this->db->prepare("SELECT id FROM subject_allocations WHERE staff_id = ? AND subject_id = ?");
                $check->execute([$user['id'], $subjectId]);
                if (!$check->fetch()) {
                    return ['status' => 'error', 'message' => 'Institutional Violation: You are not authorized to record scores for this subject code.'];
                }
            }

            $this->db->beginTransaction();

            $subjectId = $data['subject_id'];
            $session = $data['session'];
            $semester = $data['semester'] ?? '1';
            $results = $data['results'];

            $stmt = $this->db->prepare("
                INSERT INTO results (student_id, subject_id, score, session, semester) 
                VALUES (?, ?, ?, ?, ?) 
                ON DUPLICATE KEY UPDATE score = VALUES(score)
            ");

            foreach ($results as $result) {
                $stmt->execute([
                    $result['student_id'],
                    $subjectId,
                    $result['score'],
                    $session,
                    $semester
                ]);
            }

            $this->db->commit();
            return ['status' => 'success', 'message' => 'Academic records archived successfully.'];

        } catch (Exception $e) {
            $this->db->rollBack();
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Collate all results for a student and calculate GP
     */
    public function collateResults($studentId)
    {
        try {
            $stmt = $this->db->prepare("
                SELECT r.*, s.name as subject_name, s.code as subject_code
                FROM results r
                JOIN subjects s ON r.subject_id = s.id
                WHERE r.student_id = (SELECT id FROM students WHERE user_id = ? LIMIT 1)
                ORDER BY r.session DESC, r.semester DESC
            ");
            $stmt->execute([$studentId]);
            $results = $stmt->fetchAll(PDO::FETCH_ASSOC);

            $collated = [];
            foreach ($results as $res) {
                $score = $res['score'];
                $gp = 0;
                $grade = 'F';

                if ($score >= 70) { $gp = 5.0; $grade = 'A'; }
                elseif ($score >= 60) { $gp = 4.0; $grade = 'B'; }
                elseif ($score >= 50) { $gp = 3.0; $grade = 'C'; }
                elseif ($score >= 45) { $gp = 2.0; $grade = 'D'; }
                elseif ($score >= 40) { $gp = 1.0; $grade = 'E'; }

                $res['grade'] = $grade;
                $res['gp'] = number_format($gp, 2);
                $collated[] = $res;
            }

            return ['status' => 'success', 'data' => $collated];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }
}
