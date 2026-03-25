<?php
require_once 'config.php';
require_once 'Task.php';

$database = new Database();
$db = $database->getConnection();

$task = new Task($db);

$request_method = $_SERVER['REQUEST_METHOD'];
$request_uri = $_SERVER['REQUEST_URI'];
$uri_parts = explode('/', trim($request_uri, '/'));

function sendResponse($status_code, $data) {
    http_response_code($status_code);
    echo json_encode($data);
    exit();
}

function validateTaskData($data) {
    $errors = [];
    
    if (!isset($data['title']) || empty(trim($data['title']))) {
        $errors[] = "Title is required and cannot be empty";
    }
    
    if (isset($data['title']) && strlen($data['title']) > 255) {
        $errors[] = "Title cannot be longer than 255 characters";
    }
    
    if (isset($data['description']) && strlen($data['description']) > 1000) {
        $errors[] = "Description cannot be longer than 1000 characters";
    }
    
    if (isset($data['status']) && !in_array($data['status'], ['pending', 'in_progress', 'completed'])) {
        $errors[] = "Status must be one of: pending, in_progress, completed";
    }
    
    return $errors;
}

/**
 * существуют разные подходы к обработке запросов API
 * здесь сначла смотрим request method, на основе этого делаем остальное
 * это больше относится к религии, я приму предпочтения из конкретного проекта
 */
try {
    switch ($request_method) {
        case 'GET':
            if (isset($uri_parts[1]) && $uri_parts[1] == 'tasks') {
                if (isset($uri_parts[2]) && is_numeric($uri_parts[2])) {
                    $task->id = $uri_parts[2];
                    if ($task->readOne()) {
                        sendResponse(200, [
                            'id' => $task->id,
                            'title' => $task->title,
                            'description' => $task->description,
                            'status' => $task->status,
                            'created_at' => $task->created_at,
                            'updated_at' => $task->updated_at
                        ]);
                    } else {
                        sendResponse(404, ['message' => 'Task not found']);
                    }
                } else {
                    $stmt = $task->read();
                    $tasks_arr = [];
                    
                    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                        $tasks_arr[] = $row;
                    }
                    
                    sendResponse(200, $tasks_arr);
                }
            }
            break;

        case 'POST':
            if (isset($uri_parts[1]) && $uri_parts[1] == 'tasks') {
                $data = json_decode(file_get_contents("php://input"), true);
                
                $validation_errors = validateTaskData($data);
                if (!empty($validation_errors)) {
                    sendResponse(400, ['errors' => $validation_errors]);
                }
                
                $task->title = $data['title'];
                $task->description = isset($data['description']) ? $data['description'] : '';
                $task->status = isset($data['status']) ? $data['status'] : 'pending';
                
                if ($task->create()) {
                    sendResponse(201, [
                        'message' => 'Task created successfully',
                        'task' => [
                            'title' => $task->title,
                            'description' => $task->description,
                            'status' => $task->status
                        ]
                    ]);
                } else {
                    sendResponse(500, ['message' => 'Failed to create task']);
                }
            }
            break;

        case 'PUT':
            if (isset($uri_parts[1]) && $uri_parts[1] == 'tasks' && isset($uri_parts[2]) && is_numeric($uri_parts[2])) {
                $task->id = $uri_parts[2];
                
                if (!$task->readOne()) {
                    sendResponse(404, ['message' => 'Task not found']);
                }
                
                $data = json_decode(file_get_contents("php://input"), true);
                
                $validation_errors = validateTaskData($data);
                if (!empty($validation_errors)) {
                    sendResponse(400, ['errors' => $validation_errors]);
                }
                
                $task->title = $data['title'];
                $task->description = isset($data['description']) ? $data['description'] : '';
                $task->status = isset($data['status']) ? $data['status'] : 'pending';
                
                if ($task->update()) {
                    sendResponse(200, [
                        'message' => 'Task updated successfully',
                        'task' => [
                            'id' => $task->id,
                            'title' => $task->title,
                            'description' => $task->description,
                            'status' => $task->status
                        ]
                    ]);
                } else {
                    sendResponse(500, ['message' => 'Failed to update task']);
                }
            }
            break;

        case 'DELETE':
            if (isset($uri_parts[1]) && $uri_parts[1] == 'tasks' && isset($uri_parts[2]) && is_numeric($uri_parts[2])) {
                $task->id = $uri_parts[2];
                
                if (!$task->readOne()) {
                    sendResponse(404, ['message' => 'Task not found']);
                }
                
                if ($task->delete()) {
                    sendResponse(200, ['message' => 'Task deleted successfully']);
                } else {
                    sendResponse(500, ['message' => 'Failed to delete task']);
                }
            }
            break;

        default:
            sendResponse(405, ['message' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    sendResponse(500, ['message' => 'Internal server error', 'error' => $e->getMessage()]);
}
?>
