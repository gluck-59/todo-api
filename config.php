<?php
define('DB_HOST', 'localhost');
define('DB_NAME', 'todo_api');
define('DB_USER', 'todo_api');
define('DB_PASS', 'todo_api');

define('BASE_URL', 'http://localhost/restapi');

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>
