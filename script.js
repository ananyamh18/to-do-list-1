

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");
const submitButton = document.getElementById("submitButton");

const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressPercentage = document.getElementById("progressPercentage");
const progressFill = document.getElementById("progressFill");

const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");

const currentDate = document.getElementById("currentDate");
const themeToggle = document.getElementById("themeToggle");

const taskSummary = document.getElementById("taskSummary");
const clearCompleted = document.getElementById("clearCompleted");




let tasks = JSON.parse(localStorage.getItem("dailyTasks")) || [];

let currentFilter = "all";
let editingTaskId = null;




function displayCurrentDate() {
    const today = new Date();

    currentDate.textContent = today.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

displayCurrentDate();




function saveTasks() {
    localStorage.setItem("dailyTasks", JSON.stringify(tasks));
}




taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();
    const priority = taskPriority.value;
    const date = taskDate.value;

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    if (editingTaskId !== null) {

        const task = tasks.find(function (item) {
            return item.id === editingTaskId;
        });

        if (task) {
            task.text = taskText;
            task.priority = priority;
            task.date = date;
        }

        editingTaskId = null;
        submitButton.textContent = "Add Task";

    } else {

        const newTask = {
            id: Date.now(),
            text: taskText,
            priority: priority,
            date: date,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    renderTasks();
    updateDashboard();

    taskForm.reset();
});




function renderTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(function (task) {

        const matchesSearch = task.text
            .toLowerCase()
            .includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(function (task) {

        // Main task container
        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        // Task details container
        const taskDetails = document.createElement("div");
        taskDetails.className = "task-details";

        // Completion checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function () {
            toggleTask(task.id);
        });

        // Task information
        const information = document.createElement("div");

        const taskTitle = document.createElement("h3");
        taskTitle.textContent = task.text;

        const taskDateText = document.createElement("p");

        if (task.date) {
            taskDateText.textContent = "Due: " + task.date;
        } else {
            taskDateText.textContent = "No due date";
        }

        const priorityLabel = document.createElement("span");
        priorityLabel.className = "priority " + task.priority.toLowerCase();
        priorityLabel.textContent = task.priority;

        information.appendChild(taskTitle);
        information.appendChild(taskDateText);
        information.appendChild(priorityLabel);

        taskDetails.appendChild(checkbox);
        taskDetails.appendChild(information);

        // Task action buttons
        const taskActions = document.createElement("div");
        taskActions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteTask(task.id);
        });

        taskActions.appendChild(editButton);
        taskActions.appendChild(deleteButton);

        // Add everything to the task container
        taskItem.appendChild(taskDetails);
        taskItem.appendChild(taskActions);

        taskList.appendChild(taskItem);
    });

    updateDashboard();
}


// =====================================
// 7. EDIT TASK
// =====================================

function editTask(id) {

    const task = tasks.find(function (item) {
        return item.id === id;
    });

    if (!task) return;

    taskInput.value = task.text;
    taskPriority.value = task.priority;
    taskDate.value = task.date;

    editingTaskId = id;

    submitButton.textContent = "Update Task";

    taskInput.focus();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// =====================================
// 8. DELETE TASK
// =====================================

function deleteTask(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmation) return;

    tasks = tasks.filter(function (task) {
        return task.id !== id;
    });

    if (editingTaskId === id) {
        editingTaskId = null;
        taskForm.reset();
        submitButton.textContent = "Add Task";
    }

    saveTasks();
    renderTasks();
}


// =====================================
// 9. MARK TASK AS COMPLETED
// =====================================

function toggleTask(id) {

    const task = tasks.find(function (item) {
        return item.id === id;
    });

    if (!task) return;

    task.completed = !task.completed;

    saveTasks();
    renderTasks();
}


// =====================================
// 10. SEARCH TASKS
// =====================================

searchInput.addEventListener("input", function () {
    renderTasks();
});


// =====================================
// 11. FILTER TASKS
// =====================================

filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        filterButtons.forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();
    });
});


// =====================================
// 12. UPDATE DASHBOARD
// =====================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    let percentage = 0;

    if (total > 0) {
        percentage = Math.round((completed / total) * 100);
    }

    progressPercentage.textContent = percentage + "%";
    progressFill.style.width = percentage + "%";

    taskSummary.textContent =
        `${completed} of ${total} tasks completed`;
}


// =====================================
// 13. CLEAR COMPLETED TASKS
// =====================================

clearCompleted.addEventListener("click", function () {

    const completedCount = tasks.filter(function (task) {
        return task.completed;
    }).length;

    if (completedCount === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmation = confirm(
        "Are you sure you want to clear all completed tasks?"
    );

    if (!confirmation) return;

    tasks = tasks.filter(function (task) {
        return !task.completed;
    });

    saveTasks();
    renderTasks();
});


// =====================================
// 14. LIGHT AND DARK MODE
// =====================================

let darkMode = localStorage.getItem("darkMode") === "true";

function applyTheme() {

    document.body.classList.toggle("dark-mode", darkMode);

    themeToggle.textContent = darkMode
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
}

themeToggle.addEventListener("click", function () {

    darkMode = !darkMode;

    localStorage.setItem("darkMode", darkMode);

    applyTheme();
});

applyTheme();


// =====================================
// 15. INITIALIZE APPLICATION
// =====================================

renderTasks();
updateDashboard();