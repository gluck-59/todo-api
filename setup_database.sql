CREATE DATABASE IF NOT EXISTS todo_api;
USE todo_api;

CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO tasks (title, description, status) VALUES
('Изучить PHP', 'Пройти курс по PHP', 'in_progress'),
('Создать REST API', 'Разработать REST API для управления задачами', 'completed'),
('Настроить MySQL', 'Установить и настроить базу данных MySQL', 'completed'),
('Изучить Bootstrap', 'Изучить основы Bootstrap', 'pending'),
('Загрузить на GitHub', 'Загрузить проект на GitHub', 'pending');
