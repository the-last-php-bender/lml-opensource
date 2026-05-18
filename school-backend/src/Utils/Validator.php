<?php
namespace App\Utils;

class Validator {
    public static function required($data, $fields) {
        $errors = [];
        foreach ($fields as $field) {
            if (!isset($data[$field]) || empty(trim($data[$field]))) {
                $errors[] = "{$field} is required";
            }
        }
        return $errors;
    }

    public static function email($email) {
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    public static function min($value, $min) {
        return strlen($value) >= $min;
    }

    public static function max($value, $max) {
        return strlen($value) <= $max;
    }
}