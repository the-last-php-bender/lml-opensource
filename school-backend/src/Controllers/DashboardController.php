<?php

namespace App\Controllers;

use App\Utils\Database;
use Exception;
use PDO;

class DashboardController
{
    private $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Get summary statistics for the admin/staff dashboard
     */
    public function getAdminStats()
    {
        try {
            $stats = [];
            
            // Total Students
            $stats['total_students'] = $this->db->query("SELECT COUNT(*) FROM students")->fetchColumn();
            
            // Total Subjects
            $stats['total_subjects'] = $this->db->query("SELECT COUNT(*) FROM subjects")->fetchColumn();
            
            // Recent Enrollments
            $stmt = $this->db->query("
                SELECT u.name, s.matric_no, s.department, u.created_at 
                FROM students s 
                JOIN users u ON s.user_id = u.id 
                ORDER BY u.created_at DESC 
                LIMIT 5
            ");
            $stats['recent_students'] = $stmt->fetchAll();

            return [
                'status' => 'success',
                'data' => $stats
            ];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Get personalized dashboard data for a student
     */
    public function getStudentData($studentId)
    {
        try {
            $data = [];
            
            // Student Profile & Payment Status
            $stmt = $this->db->prepare("
                SELECT s.*, u.name, u.email, u.profile_pix,
                (SELECT status FROM payments WHERE student_id = s.id ORDER BY created_at DESC LIMIT 1) as payment_status
                FROM students s
                JOIN users u ON s.user_id = u.id
                WHERE s.user_id = ?
            ");
            $stmt->execute([$studentId]);
            $data['profile'] = $stmt->fetch();

            // Academic Results Summary
            $stmt = $this->db->prepare("
                SELECT r.score, sub.name as subject_name, r.session
                FROM results r
                JOIN subjects sub ON r.subject_id = sub.id
                WHERE r.student_id = (SELECT id FROM students WHERE user_id = ? LIMIT 1)
                ORDER BY r.id DESC
                LIMIT 5
            ");
            $stmt->execute([$studentId]);
            $data['results'] = $stmt->fetchAll();

            return [
                'status' => 'success',
                'data' => $data
            ];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }
}
