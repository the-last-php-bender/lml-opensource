<?php
namespace App\Controllers;

class GradeController extends BaseController {
    private $grade;

    public function __construct() {
        $this->grade = new class extends \App\Models\BaseModel {
            protected $table = 'grades';
        };
    }

    public function index() {
        $this->json($this->grade->all());
    }

    public function submit($request) {
        $data = $request->getBody();
        if ($this->grade->create($data)) {
            $this->json(['message' => 'Grade submitted'], 201);
        } else {
            $this->error('Failed to submit grade');
        }
    }

    public function report($request, $studentId) {
        $this->json(['student_id' => $studentId, 'grades' => $this->grade->all()]);
    }
}