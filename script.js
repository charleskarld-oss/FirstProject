document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const taskCount = document.getElementById('task-count');
    const clearBtn = document.getElementById('clear-completed');
    const dateElement = document.getElementById('current-date');

    // Set current date
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    dateElement.textContent = new Date().toLocaleDateString('en-US', options);

    // Initialize todos from localStorage
    let todos = JSON.parse(localStorage.getItem('todos')) || [];

    // Render initial todos
    renderTodos();

    // Event Listeners
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text !== '') {
            addTodo(text);
            todoInput.value = '';
        }
    });

    clearBtn.addEventListener('click', clearCompleted);

    function addTodo(text) {
        const todo = {
            id: Date.now().toString(),
            text,
            completed: false
        };
        todos.push(todo);
        saveTodos();
        renderTodos();
    }

    function toggleTodo(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveTodos();
        renderTodos();
    }

    function deleteTodo(id) {
        const todoElement = document.getElementById(`todo-${id}`);
        todoElement.style.animation = 'slideOut 0.3s ease forwards';
        
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }, 300);
    }

    function clearCompleted() {
        const completedElements = document.querySelectorAll('.todo-item.completed');
        completedElements.forEach(el => {
            el.style.animation = 'slideOut 0.3s ease forwards';
        });

        setTimeout(() => {
            todos = todos.filter(todo => !todo.completed);
            saveTodos();
            renderTodos();
        }, 300);
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function renderTodos() {
        todoList.innerHTML = '';
        
        if (todos.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `
                <i class="ph ph-check-circle"></i>
                <p>All caught up!</p>
            `;
            todoList.appendChild(emptyState);
        } else {
            todos.forEach(todo => {
                const li = document.createElement('li');
                li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                li.id = `todo-${todo.id}`;
                li.innerHTML = `
                    <input type="checkbox" class="checkbox" ${todo.completed ? 'checked' : ''}>
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                    <button class="delete-btn" aria-label="Delete todo">
                        <i class="ph ph-trash"></i>
                    </button>
                `;

                // Add event listeners for the specific elements
                const checkbox = li.querySelector('.checkbox');
                checkbox.addEventListener('change', () => toggleTodo(todo.id));

                const deleteBtn = li.querySelector('.delete-btn');
                deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

                todoList.appendChild(li);
            });
        }

        updateStats();
    }

    function updateStats() {
        const uncompletedCount = todos.filter(t => !t.completed).length;
        taskCount.textContent = `${uncompletedCount} task${uncompletedCount !== 1 ? 's' : ''} left`;
        
        const hasCompleted = todos.some(t => t.completed);
        clearBtn.style.opacity = hasCompleted ? '1' : '0.5';
        clearBtn.style.pointerEvents = hasCompleted ? 'auto' : 'none';
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
