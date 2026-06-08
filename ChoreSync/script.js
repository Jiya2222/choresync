// Motivation Tip
const tips = [
  "Stay focused!",
  "One task at a time.",
  "You're doing great!",
  "Keep pushing forward."
];
document.getElementById("motivation-tip").textContent =
  tips[Math.floor(Math.random() * tips.length)];

// Welcome animation
const welcome = document.getElementById("welcomeMsg");
if (welcome) {
  welcome.style.opacity = 0;
  setTimeout(() => {
    welcome.style.transition = "opacity 1s ease";
    welcome.style.opacity = 1;
  }, 200);
}

// Dark mode toggle
const toggle = document.getElementById("theme-toggle");
toggle?.addEventListener("change", () => {
  document.body.classList.toggle("dark", toggle.checked);
  localStorage.setItem("theme", toggle.checked ? "dark" : "light");
});
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  if (toggle) toggle.checked = true;
}

// Logout
function logout() {
  localStorage.removeItem("taskUser");
  window.location.href = "login.html";
}

// Load user and tasks
const currentUser = localStorage.getItem("taskUser");
let tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser}`)) || [];

// Save tasks
function saveTasks() {
  localStorage.setItem(`tasks_${currentUser}`, JSON.stringify(tasks));
}

// Add Task
function addTask() {
  const title = document.getElementById("taskTitle").value.trim();
  const deadline = document.getElementById("taskDeadline").value;
  const category = document.getElementById("taskCategory").value;
  if (!title) return alert("Enter a task title");

  tasks.push({ title, deadline, done: false, category, alerted: false });
  saveTasks();
  document.getElementById("taskTitle").value = "";
  document.getElementById("taskDeadline").value = "";
  document.getElementById("taskCategory").value = "";
  renderTasks();
  showToast("Task Added!");
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.className = "toast show";
  setTimeout(() => {
    toast.className = "toast";
  }, 2500);
}

function getCountdown(deadline) {
  const now = new Date();
  const timeLeft = new Date(deadline) - now;
  if (timeLeft <= 0) return "⏳ Past deadline";
  const hours = Math.floor(timeLeft / 3600000);
  const mins = Math.floor((timeLeft % 3600000) / 60000);
  return `⏳ ${hours}h ${mins}m left`;
}

function toggleDone(index) {
  tasks[index].done = !tasks[index].done;
  saveTasks();
  renderTasks();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

let currentEditIndex = -1;

// Function to edit task
function editTask(index, event) {
  // Prevent the event from propagating (don't let it trigger other handlers like the checkbox)
  event.stopPropagation(); 

  // Get the current task to be edited
  const currentTask = tasks[index];

  // Prompt for new values
  const newTitle = prompt("Edit title:", currentTask.title);
  const newDeadline = prompt("Edit deadline (YYYY-MM-DD):", currentTask.deadline);
  const newPriority = prompt("Edit priority:", currentTask.priority);

  // Update task if user entered new values
  if (newTitle !== null && newTitle.trim() !== "") {
    tasks[index].title = newTitle.trim();
  }
  if (newDeadline !== null && newDeadline.trim() !== "") {
    tasks[index].deadline = newDeadline.trim();
  }
  if (newPriority !== null && newPriority.trim() !== "") {
    tasks[index].priority = newPriority.trim();
  }

  // Save updated tasks to localStorage
  saveTasks();

  // Re-render tasks to reflect updated task data
  renderTasks();
}

// Function to toggle task completion status
function toggleTaskCompletion(index) {
  tasks[index].completed = !tasks[index].completed;  // Toggle completion status
  saveTasks();  // Save changes to localStorage
  renderTasks();  // Re-render tasks to reflect completion status
}

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Function to render tasks in the UI
function renderTasks() {
  const taskList = document.getElementById("task-list");
  taskList.innerHTML = ''; // Clear existing tasks

  tasks.forEach((task, index) => {
    const taskItem = document.createElement("div");
    taskItem.className = 'task-item';

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.id = `taskCheckbox-${index}`;
    checkbox.onchange = () => toggleTaskCompletion(index);

    const taskTitle = document.createElement("span");
    taskTitle.className = 'task-title';
    taskTitle.textContent = task.title;

    const buttons = document.createElement("div");
    buttons.className = 'task-buttons';
    buttons.innerHTML = `
      <button onclick="editTask(${index}, event)">Edit</button>
      <button onclick="deleteTask(${index})">Delete</button>
    `;

    taskItem.appendChild(checkbox);
    taskItem.appendChild(taskTitle);
    taskItem.appendChild(buttons);
    taskList.appendChild(taskItem);
  });
}

function saveTasks() {
  localStorage.setItem(`tasks_${currentUser}`, JSON.stringify(tasks));
}


document.getElementById("searchInput").addEventListener("input", function () {
  searchText = this.value.toLowerCase();
  renderTasks();
});

function renderTasks() {
  tasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  const filtered = tasks.filter(task => {
    const matchesFilter = currentFilter === 'all' ||
      (currentFilter === 'completed' && task.done) ||
      (currentFilter === 'pending' && !task.done);
    const matchesSearch = task.title.toLowerCase().includes(searchText);
    return matchesFilter && matchesSearch;
  });

  filtered.forEach((task, i) => {
    const deadlineDiff = new Date(task.deadline) - new Date();
    let urgencyClass = "";
    if (deadlineDiff <= 3600000) {
      urgencyClass = "urgent"; // < 1 hour
    } else if (deadlineDiff <= 86400000) {
      urgencyClass = "soon"; // < 24 hours
    } else {
      urgencyClass = "later"; // > 24 hours
    }

    const div = document.createElement("div");
    div.className = `task ${urgencyClass} ${task.done ? "done" : ""}`;
    div.innerHTML = `
      <input type="checkbox" onchange="toggleDone(${i})" ${task.done ? "checked" : ""}>
      <span style="text-decoration: ${task.done ? "line-through" : "none"}; color: ${task.done ? "green" : "#333"};">
        <strong>${task.title}</strong> ${task.category ? `<em>(${task.category})</em>` : ""}
      </span>
      ${task.deadline ? `<p>${getCountdown(task.deadline)}</p>` : ""}
      <button onclick="editTask(${i})">✏️ Edit</button>
      <button onclick="deleteTask(${i})">🗑 Delete</button>
    `;
    list.appendChild(div);
  });

  const counter = document.getElementById("taskCounter");
  counter.textContent = `📝 Showing ${filtered.length} of ${tasks.length} task${tasks.length !== 1 ? 's' : ''}`;
}

function exportTasks() {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "tasktally_tasks.json";
  link.click();
  function renderTasks() {
    const list = document.getElementById("taskList");
    list.innerHTML = ""; // Clear current list
  
    tasks.forEach((task, index) => {
      const div = document.createElement("div");
      div.className = "task";
      div.innerHTML = `
        <input type="checkbox" onchange="toggleDone(${index})" ${task.done ? "checked" : ""}>
        <span style="text-decoration: ${task.done ? 'line-through' : 'none'}">${task.title}</span>
        <br>
        <small>${getCountdown(task.deadline)}</small>
        <br>
        <span class="priority ${task.priority.toLowerCase()}">${task.priority}</span>
        <div class="task-buttons">
          <button onclick="editTask(${index})">Edit</button>
          <button onclick="deleteTask(${index})">Delete</button>
        </div>
      `;
      list.appendChild(div);
    });
  
    // Update task counters
    const taskCounter = document.getElementById("taskCounter");
    const remainingTaskCounter = document.getElementById("remainingTaskCounter");
    const remainingTasks = tasks.filter(task => !task.done).length;
  
    taskCounter.textContent = `Total tasks: ${tasks.length}`;
    remainingTaskCounter.textContent = `Remaining tasks: ${remainingTasks}`;
  }
  
}

function checkDeadlines() {
  const now = new Date();
  tasks.forEach(task => {
    const diff = new Date(task.deadline) - now;
    if (diff > 0 && diff <= 3600000 && !task.alerted) {
      showToast(`⚠️ 1 hour left for: ${task.title}`);
      task.alerted = true;
    }
  });
  saveTasks();
}

window.onload = () => {
  renderTasks();
  setInterval(checkDeadlines, 60000);
};
