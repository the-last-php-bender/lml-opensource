<?php
namespace App\Controllers;

class AttendanceController extends BaseController {
    private $attendance;

    public function __construct() {
        $this->attendance = new class extends \App\Models\BaseModel {
            protected $table = 'attendance';
        };
    }

    public function index() {
        $this->json($this->attendance->all());
    }

    public function mark($request) {
        $data = $request->getBody();
        if ($this->attendance->create($data)) {
            $this->json(['message' => 'Attendance marked'], 201);
        } else {
            $this->error('Failed to mark attendance');
        }
    }

    public function report($request, $studentId) {
        $this->json(['student_id' => $studentId, 'attendance' => $this->attendance->all()]);
    }
}