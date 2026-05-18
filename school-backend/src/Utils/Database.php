<?php

namespace App\Utils;

use PDO;
use PDOException;

class Database
{
    private static $instance = null;
    private $pdo;

    /**
     * Private constructor to prevent direct instantiation.
     */
    private function __construct(array $config)
    {
        $dsn = "mysql:host={$config['host']};dbname={$config['database']};charset={$config['charset']}";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        try {
            $this->pdo = new PDO($dsn, $config['username'], $config['password'], $options);
            
            // Set timezone
            date_default_timezone_set($config['timezone']);
            $this->pdo->exec("SET time_zone = '" . date('P') . "'");

        } catch (PDOException $e) {
            throw new PDOException($e->getMessage(), (int)$e->getCode());
        }
    }

    /**
     * Get the singleton instance of the database connection.
     *
     * @param array|null $config Configuration array (only needed for first call)
     * @return PDO
     */
    public static function getConnection(array $config = null): PDO
    {
        if (self::$instance === null) {
            if ($config === null) {
                throw new \Exception("Database configuration required for initialization.");
            }
            self::$instance = new self($config);
        }
        return self::$instance->pdo;
    }
}
