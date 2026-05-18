<?php

namespace App\Controllers;

use App\Utils\Database;
use Exception;
use PDO;

class CoursewareController
{
    private $db;
    private $uploadDir = __DIR__ . '/../../public/uploads/courseware/';

    public function __construct()
    {
        $this->db = Database::getConnection();
        if (!is_dir($this->uploadDir)) {
            mkdir($this->uploadDir, 0777, true);
        }
    }

    /**
     * Upload courseware (PDF or Video)
     */
    public function upload($data, $file)
    {
        try {
            if (!isset($file['tmp_name']) || $file['error'] !== UPLOAD_ERR_OK) {
                throw new Exception("No valid file uploaded.");
            }

            $subjectId = $data['subject_id'];
            $staffId = $data['staff_id'];
            $title = $data['title'];
            $type = $data['type']; // 'pdf' or 'video'

            // Verify staff is allocated to this subject
            $stmt = $this->db->prepare("SELECT id FROM subject_allocations WHERE staff_id = ? AND subject_id = ?");
            $stmt->execute([$staffId, $subjectId]);
            if (!$stmt->fetch()) {
                throw new Exception("Access Denied: You are not authorized to upload materials for this course.");
            }

            $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
            $fileName = "CW-" . time() . "-" . uniqid() . "." . $extension;
            $targetPath = $this->uploadDir . $fileName;

            if (move_uploaded_file($file['tmp_name'], $targetPath)) {
                $stmt = $this->db->prepare("INSERT INTO courseware (subject_id, staff_id, title, file_path, file_type) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$subjectId, $staffId, $title, $fileName, $type]);

                return ['status' => 'success', 'message' => 'Institutional Material Uploaded Successfully.'];
            } else {
                throw new Exception("Failed to move uploaded file to secure vault.");
            }

        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Get courseware for a specific subject
     */
    public function getBySubject($subjectId)
    {
        try {
            $stmt = $this->db->prepare("SELECT c.*, u.name as lecturer_name 
                                        FROM courseware c 
                                        JOIN users u ON c.staff_id = u.id 
                                        WHERE c.subject_id = ? 
                                        ORDER BY c.created_at DESC");
            $stmt->execute([$subjectId]);
            $materials = $stmt->fetchAll();

            // Format URLs
            foreach ($materials as &$m) {
                $m['file_url'] = "http://localhost:8000/uploads/courseware/" . $m['file_path'];
            }

            return ['status' => 'success', 'data' => $materials];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Delete material
     */
    public function delete($id, $staffId)
    {
        try {
            $stmt = $this->db->prepare("DELETE FROM courseware WHERE id = ? AND staff_id = ?");
            $stmt->execute([$id, $staffId]);
            return ['status' => 'success', 'message' => 'Material Revoked Successfully.'];
        } catch (Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }
}
