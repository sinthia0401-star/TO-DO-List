// ===============================
// COLORFUL TO-DO LIST APP
// Same idea as a basic to-do list, with a nicer look:
// tick-mark checkboxes, a progress bar, and filters.
// ===============================

// 1. Grab the HTML elements we need
const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const taskList = document.getElementById("taskList");
const counterText = document.getElementById("counterText");
const progressBar = document.getElementById("progressBar");
const filterButtons = document.querySelectorAll(".filter-btn");

// A few accent colors, one gets assigned to each new task so the list looks lively
const ACCENT_COLORS = ["#a78bfa", "#ec4899", "#4facfe", "#43e97b", "#fb923c", "#f472b6"];

// 2. Load any tasks saved from last time (or start empty)
let tasks = loadTasks();

// 3. Track which filter is currently selected: "all", "active", or "completed"
let currentFilter = "all";

// 4. Draw the list as soon as the page loads
renderTasks();

// 5. Wire up the "Add" button and the Enter key
addButton.addEventListener("click", addTask);
taskInput.addEventListener("keyup", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

// 6. Wire up the filter tabs (All / Active / Completed)
filterButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    filterButtons.forEach(function (b) { b.classList.remove("active"); });
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// ---------- FUNCTIONS ----------

// Adds a new task to the list
function addTask() {
  const text = taskInput.value.trim();
  if (text === "") {
    return;
  }

  const color = ACCENT_COLORS[Math.floor(Math.random() * ACCENT_COLORS.length)];
  tasks.push({ text: text, done: false, color: color });

  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
}

// Flips a task between done / not done
function toggleTask(index) {
  tasks[index].done = !tasks[index].done;
  saveTasks();
  renderTasks();
}

// Removes a task, with a small fade-out animation first
function deleteTask(index, listItemEl) {
  listItemEl.classList.add("removing");
  setTimeout(function () {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
  }, 220); // matches the CSS animation duration
}

// Works out which tasks should currently be visible based on the active filter
function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter(function (t) { return !t.done; });
  }
  if (currentFilter === "completed") {
    return tasks.filter(function (t) { return t.done; });
  }
  return tasks;
}

// Draws the task list, the progress bar, and the counter text
function renderTasks() {
  taskList.innerHTML = "";

  const visibleTasks = getVisibleTasks();

  if (visibleTasks.length === 0) {
    const note = document.createElement("p");
    note.className = "empty-note";
    note.textContent = tasks.length === 0
      ? "Nothing here yet — add your first task!"
      : "No tasks in this view.";
    taskList.appendChild(note);
  }

  visibleTasks.forEach(function (task) {
    // Find this task's real index in the full tasks array (needed for toggle/delete)
    const realIndex = tasks.indexOf(task);

    const li = document.createElement("li");
    li.className = "task" + (task.done ? " done" : "");
    li.style.setProperty("--accent", task.color);

    // The round tick-mark checkbox
    const check = document.createElement("div");
    check.className = "check" + (task.done ? " checked" : "");
    check.innerHTML = '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    check.addEventListener("click", function () {
      toggleTask(realIndex);
    });

    // The task text (click it to toggle too)
    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text;
    span.addEventListener("click", function () {
      toggleTask(realIndex);
    });

    // The delete ("x") button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "deleteBtn";
    deleteBtn.textContent = "✕";
    deleteBtn.addEventListener("click", function () {
      deleteTask(realIndex, li);
    });

    li.appendChild(check);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });

  updateProgress();
}

// Updates the "X of Y tasks done" text and the progress bar width
function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(function (t) { return t.done; }).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  counterText.textContent = `${done} of ${total} tasks done`;
  progressBar.style.width = percent + "%";
}

// Saves tasks to the browser's localStorage so they survive a refresh
function saveTasks() {
  localStorage.setItem("myColorfulTodoTasks", JSON.stringify(tasks));
}

// Loads tasks from localStorage (or returns an empty list if none saved yet)
function loadTasks() {
  const saved = localStorage.getItem("myColorfulTodoTasks");
  return saved ? JSON.parse(saved) : [];
}
