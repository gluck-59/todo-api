# To-Do List REST API

Простой REST API для управления списком задач на чистом PHP с MySQL базой данных и Bootstrap интерфейсом.

## Функционал

- **CRUD операции** для задач
- **Валидация данных** на сервере
- **MySQL база данных**
- **Bootstrap интерфейс** для управления задачами
- **RESTful API** с правильными HTTP методами

## API Эндпоинты

| Метод | Эндпоинт | Описание |
|-------|----------|----------|
| GET | `/tasks` | Получить все задачи |
| GET | `/tasks/{id}` | Получить задачу по ID |
| POST | `/tasks` | Создать новую задачу |
| PUT | `/tasks/{id}` | Обновить задачу |
| DELETE | `/tasks/{id}` | Удалить задачу |

## Поля задачи

- `title` (string, required) - Название задачи (макс. 255 символов)
- `description` (string, optional) - Описание задачи (макс. 1000 символов)
- `status` (enum, optional) - Статус: `pending`, `in_progress`, `completed`

## Установка

### 1. Клонирование репозитория

```bash
git clone https://github.com/yourusername/todo-api.git
cd todo-api
```

### 2. Настройка базы данных

Создайте базу данных MySQL и импортируйте структуру:

```bash
mysql -u root -p < setup_database.sql
```

Или выполните SQL команды вручную:

```sql
CREATE DATABASE todo_api;
USE todo_api;

CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 3. Настройка конфигурации

Отредактируйте файл `config.php` для подключения к вашей базе данных:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'todo_api');
define('DB_USER', 'root');
define('DB_PASS', '');
```

### 4. Настройка веб-сервера

#### Apache
Убедитесь, что включен модуль `mod_rewrite` и `.htaccess` файлы обрабатываются.

#### Nginx
Добавьте в конфигурацию:

```nginx
location / {
    try_files $uri $uri/ /api.php?$query_string;
}
```

### 5. Размещение на веб-сервере

Разместите файлы проекта в корневой директории веб-сервера или создайте виртуальный хост.

## Использование

### Веб-интерфейс

Откройте `http://yourdomain.com/` в браузере для доступа к веб-интерфейсу.

### API примеры

#### Создание задачи
```bash
curl -X POST http://yourdomain.com/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Новая задача",
    "description": "Описание задачи",
    "status": "pending"
  }'
```

#### Получение всех задач
```bash
curl http://yourdomain.com/tasks
```

#### Получение задачи по ID
```bash
curl http://yourdomain.com/tasks/1
```

#### Обновление задачи
```bash
curl -X PUT http://yourdomain.com/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Обновленное название",
    "description": "Обновленное описание",
    "status": "completed"
  }'
```

#### Удаление задачи
```bash
curl -X DELETE http://yourdomain.com/tasks/1
```

## Структура проекта

```
restapi/
├── api.php              # Основной API роутер
├── config.php           # Конфигурация приложения
├── database.php         # Класс для работы с базой данных
├── Task.php             # Модель задачи
├── index.html           # Веб-интерфейс
├── app.js               # JavaScript для веб-интерфейса
├── setup_database.sql   # SQL скрипт для создания БД
├── .htaccess            # Настройки URL rewriting
└── README.md            # Документация
```

## Валидация

API включает валидацию данных:

- `title` обязателен и не может быть пустым
- `title` максимум 255 символов
- `description` максимум 1000 символов
- `status` должен быть одним из: `pending`, `in_progress`, `completed`

## Ответы API

### Успешные ответы
- `200 OK` - Успешное выполнение операции
- `201 Created` - Задача успешно создана

### Ошибки
- `400 Bad Request` - Ошибка валидации данных
- `404 Not Found` - Задача не найдена
- `405 Method Not Allowed` - Неподдерживаемый HTTP метод
- `500 Internal Server Error` - Внутренняя ошибка сервера

## Технологии

- **PHP 7.4+** - Backend
- **MySQL 5.7+** - База данных
- **Bootstrap 5** - Frontend UI
- **Vanilla JavaScript** - Frontend логика

## Требования

- PHP 7.4 или выше с расширениями:
  - PDO
  - PDO_MySQL
- MySQL 5.7 или выше
- Веб-сервер (Apache/Nginx)

## Лицензия

MIT License
