import './style.css';

type Filter = 'all' | 'pending' | 'completed';

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

const STORAGE_KEY = 'todo-list-typescript:tasks';

const taskForm = document.querySelector<HTMLFormElement>('#task-form');
const taskInput = document.querySelector<HTMLInputElement>('#task-input');
const taskList = document.querySelector<HTMLUListElement>('#task-list');
const taskCount = document.querySelector<HTMLSpanElement>('#task-count');
const clearCompletedButton = document.querySelector<HTMLButtonElement>('#clear-completed');
const filterButtons = document.querySelectorAll<HTMLButtonElement>('.filter-button');

let tasks: Task[] = loadTasks();
let currentFilter: Filter = 'all';

function loadTasks(): Task[] {
  const storedTasks = localStorage.getItem(STORAGE_KEY);

  if (!storedTasks) {
    return [];
  }

  try {
    return JSON.parse(storedTasks) as Task[];
  } catch {
    return [];
  }
}

function saveTasks(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTask(title: string): Task {
  return {
    id: crypto.randomUUID(),
    title,
    completed: false,
  };
}

function getFilteredTasks(): Task[] {
  if (currentFilter === 'pending') {
    return tasks.filter((task) => !task.completed);
  }

  if (currentFilter === 'completed') {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

function updateSummary(): void {
  if (!taskCount || !clearCompletedButton) return;

  const total = tasks.length;
  const pending = tasks.filter((task) => !task.completed).length;

  taskCount.textContent = `${pending} pendente${pending === 1 ? '' : 's'} de ${total}`;
  clearCompletedButton.disabled = !tasks.some((task) => task.completed);
}

function renderTasks(): void {
  if (!taskList) return;

  const filteredTasks = getFilteredTasks();
  taskList.innerHTML = '';

  if (filteredTasks.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'empty-state';
    emptyItem.textContent = 'Nenhuma tarefa encontrada.';
    taskList.appendChild(emptyItem);
    updateSummary();
    return;
  }

  filteredTasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task-item ${task.completed ? 'completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Marcar ${task.title} como concluída`);
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const title = document.createElement('span');
    title.textContent = task.title;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = 'Excluir';
    deleteButton.addEventListener('click', () => deleteTask(task.id));

    item.append(checkbox, title, deleteButton);
    taskList.appendChild(item);
  });

  updateSummary();
}

function addTask(title: string): void {
  tasks = [createTask(title), ...tasks];
  saveTasks();
  renderTasks();
}

function toggleTask(id: string): void {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id: string): void {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function clearCompletedTasks(): void {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

taskForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = taskInput?.value.trim();

  if (!title) return;

  addTask(title);
  taskForm.reset();
  taskInput?.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter as Filter;

    filterButtons.forEach((filterButton) => filterButton.classList.remove('active'));
    button.classList.add('active');

    renderTasks();
  });
});

clearCompletedButton?.addEventListener('click', clearCompletedTasks);

renderTasks();
