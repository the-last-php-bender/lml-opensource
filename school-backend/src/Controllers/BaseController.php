<?php
namespace App\Controllers;

class BaseController {
    protected function json($data, $status = 200) {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($data);
    }

    protected function error($message, $status = 400) {
        $this->json(['error' => $message], $status);
    }
}