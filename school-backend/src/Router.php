<?php

namespace App;

class Router {
    private $routes = [];
    private $prefix = '';

    public function group($prefix, $callback) {
        $this->prefix = $prefix;
        $callback($this);
        $this->prefix = '';
    }

    public function get($path, $handler) {
        $this->routes[] = ['GET', $this->prefix . $path, $handler];
    }

    public function post($path, $handler) {
        $this->routes[] = ['POST', $this->prefix . $path, $handler];
    }

    public function put($path, $handler) {
        $this->routes[] = ['PUT', $this->prefix . $path, $handler];
    }

    public function delete($path, $handler) {
        $this->routes[] = ['DELETE', $this->prefix . $path, $handler];
    }

    public function dispatch($method, $uri) {
        $uri = parse_url($uri, PHP_URL_PATH);
        foreach ($this->routes as $route) {
            if ($route[0] === $method && $route[1] === $uri) {
                return $this->callHandler($route[2]);
            }
        }
        http_response_code(404);
        echo json_encode(['error' => 'Route not found']);
    }

    private function callHandler($handler) {
        if (is_callable($handler)) {
            return $handler();
        }
        if (is_array($handler)) {
            $controller = new $handler[0]();
            return call_user_func([$controller, $handler[1]]);
        }
    }
}