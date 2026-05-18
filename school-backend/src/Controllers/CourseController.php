<?php
namespace App\Controllers;

class CourseController extends BaseController {
    private $course;

    public function __construct() {
        $this->course = new class extends \App\Models\BaseModel {
            protected $table = 'courses';
        };
    }

    public function index() {
        $this->json($this->course->all());
    }

    public function show($request, $id) {
        $course = $this->course->find($id);
        if (!$course) {
            return $this->error('Course not found', 404);
        }
        $this->json($course);
    }

    public function store($request) {
        if ($this->course->create($request->getBody())) {
            $this->json(['message' => 'Course created'], 201);
        } else {
            $this->error('Failed to create course');
        }
    }

    public function update($request, $id) {
        if ($this->course->update($id, $request->getBody())) {
            $this->json(['message' => 'Course updated']);
        } else {
            $this->error('Failed to update course');
        }
    }
}