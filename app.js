const API_BASE = './api.php';
let currentEditId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    
    document.getElementById('taskForm').addEventListener('submit', handleSubmit);
    document.getElementById('updateBtn').addEventListener('click', handleUpdate);
    document.getElementById('cancelBtn').addEventListener('click', handleCancel);
    document.getElementById('refreshBtn').addEventListener('click', loadTasks);
});

async function loadTasks() {
    try {
        const response = await fetch(`${API_BASE}/tasks`);
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (error) {
        console.error('Error loading tasks:', error);
        showError('Ошибка загрузки задач.');
    }
}

function renderTasks(tasks) {
    const tasksList = document.getElementById('tasksList');
    
    if (tasks.length === 0) {
        tasksList.innerHTML = '<p class="text-center text-muted">Задач не найдено</p>';
        return;
    }

    // это не лучший способ формирования страницы, просто демонстрация "а я еще и вышивать умею"©
    const tasksHtml = tasks.map(task => `
        <div class="card mb-3">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                    <div class="flex-grow-1">
                        <h6 class="card-title">${escapeHtml(task.title)}</h6>
                        ${task.description ? `<p class="card-text text-muted">${escapeHtml(task.description)}</p>` : ''}
                        <div class="d-flex align-items-center gap-2">
                            <span class="badge bg-${getStatusColor(task.status)}">${getStatusText(task.status)}</span>
                            <small class="text-muted">
                                <i class="bi bi-clock"></i> ${formatDate(task.created_at)}
                            </small>
                        </div>
                    </div>
                    <div class="btn-group" role="group">
                        <button class="btn btn-sm btn-outline-primary" onclick="editTask(${task.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
    
    tasksList.innerHTML = tasksHtml;
}

async function handleSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const status = document.getElementById('status').value;
    
    if (!title) {
        document.getElementById('title').classList.add('is-invalid');
        return;
    }
    
    document.getElementById('title').classList.remove('is-invalid');
    
    try {
        const response = await fetch(`${API_BASE}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title, description, status })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('Задача успешно создана');
            resetForm();
            loadTasks();
        } else {
            showError(result.errors ? result.errors.join(', ') : result.message);
        }
    } catch (error) {
        console.error('Error creating task:', error);
        showError('Ошибка создания задачи');
    }
}

async function handleUpdate() {
    if (!currentEditId) return;
    
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const status = document.getElementById('status').value;
    
    if (!title) {
        document.getElementById('title').classList.add('is-invalid');
        return;
    }
    
    document.getElementById('title').classList.remove('is-invalid');
    
    try {
        const response = await fetch(`${API_BASE}/tasks/${currentEditId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title, description, status })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('Задача успешно обновлена');
            resetForm();
            loadTasks();
        } else {
            showError(result.errors ? result.errors.join(', ') : result.message);
        }
    } catch (error) {
        console.error('Error updating task:', error);
        showError('Ошибка обновления задачи');
    }
}

async function editTask(id) {
    try {
        const response = await fetch(`${API_BASE}/tasks/${id}`);
        const task = await response.json();
        
        if (response.ok) {
            currentEditId = id;
            document.getElementById('title').value = task.title;
            document.getElementById('description').value = task.description || '';
            document.getElementById('status').value = task.status;
            
            document.querySelector('button[type="submit"]').classList.add('d-none');
            document.getElementById('updateBtn').classList.remove('d-none');
            document.getElementById('cancelBtn').classList.remove('d-none');
            
            document.getElementById('title').focus();
        } else {
            showError('Задача не найдена');
        }
    } catch (error) {
        console.error('Error loading task:', error);
        showError('Ошибка загрузки задачи');
    }
}

async function deleteTask(id) {
    if (!confirm('Вы уверены, что хотите удалить эту задачу?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/tasks/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('Задача успешно удалена');
            loadTasks();
        } else {
            showError(result.message);
        }
    } catch (error) {
        console.error('Error deleting task:', error);
        showError('Ошибка удаления задачи');
    }
}

function handleCancel() {
    resetForm();
}

function resetForm() {
    document.getElementById('taskForm').reset();
    currentEditId = null;
    
    document.querySelector('button[type="submit"]').classList.remove('d-none');
    document.getElementById('updateBtn').classList.add('d-none');
    document.getElementById('cancelBtn').classList.add('d-none');
    
    document.getElementById('title').classList.remove('is-invalid');
}

function getStatusColor(status) {
    const colors = {
        'pending': 'secondary',
        'in_progress': 'primary',
        'completed': 'success'
    };
    return colors[status] || 'secondary';
}

function getStatusText(status) {
    const texts = {
        'pending': 'В ожидании',
        'in_progress': 'В процессе',
        'completed': 'Завершено'
    };
    return texts[status] || status;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showSuccess(message) {
    showToast(message, 'success');
}

function showError(message) {
    showToast(message, 'danger');
}

function showToast(message, type) {
    const toastHtml = `
        <div class="toast align-items-center text-white bg-${type} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    const toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    toastContainer.innerHTML = toastHtml;
    
    document.body.appendChild(toastContainer);
    
    const toast = new bootstrap.Toast(toastContainer.querySelector('.toast'));
    toast.show();
    
    setTimeout(() => {
        toastContainer.remove();
    }, 5000);
}
