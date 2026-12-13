
// ========================================
// TASKFLOW - TASK MANAGEMENT APPLICATION
// ========================================

// STORAGE
const STORAGE_KEY = "taskflowTasks";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// HTML ELEMENTS
const modal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");
const taskTableBody = document.getElementById("taskTableBody");

const addTaskBtn = document.getElementById("addTaskBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");


// ========================================
// SAVE TASKS
// ========================================

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}


// ========================================
// OPEN MODAL
// ========================================

function openModal(task = null) {
    taskForm.reset();

    document.getElementById("taskId").value = task ? task.id : "";

    document.getElementById("modalTitle").textContent =
        task ? "Edit Task" : "Add New Task";

    if (task) {
        document.getElementById("taskTitle").value = task.title;
        document.getElementById("taskDescription").value = task.description;
        document.getElementById("taskDueDate").value = task.dueDate;
        document.getElementById("taskPriority").value = task.priority;
        document.getElementById("taskStatus").value = task.status;
    }

    modal.classList.add("show");
}


// ========================================
// CLOSE MODAL
// ========================================

function closeModal() {
    modal.classList.remove("show");
    taskForm.reset();
}


// MODAL EVENTS

addTaskBtn.addEventListener("click", () => openModal());

closeModalBtn.addEventListener("click", closeModal);

cancelBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
    if (event.target === modal) {
        closeModal();
    }
});


// ========================================
// ADD AND EDIT TASK
// ========================================

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const id = document.getElementById("taskId").value;

    const taskData = {
        id: id || String(Date.now()),
        title: document.getElementById("taskTitle").value.trim(),
        description: document.getElementById("taskDescription").value.trim(),
        dueDate: document.getElementById("taskDueDate").value,
        priority: document.getElementById("taskPriority").value,
        status: document.getElementById("taskStatus").value
    };

    if (!taskData.title || !taskData.dueDate) {
        alert("Please enter a task title and due date.");
        return;
    }

    if (id) {
        tasks = tasks.map(task =>
            task.id === id ? taskData : task
        );
    } else {
        tasks.unshift(taskData);
    }

    saveTasks();
    renderApp();
    closeModal();
});


// ========================================
// EDIT TASK
// ========================================

function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (task) {
        openModal(task);
    }
}


// ========================================
// DELETE TASK
// ========================================

function deleteTask(id) {
    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderApp();
}


// ========================================
// UPDATE TASK STATUS
// ========================================

function updateStatus(id, newStatus) {
    tasks = tasks.map(task =>
        task.id === id
            ? { ...task, status: newStatus }
            : task
    );

    saveTasks();
    renderApp();
}


// ========================================
// GENERATE 100 DEMO TASKS
// ========================================

function generate100Tasks() {

    const confirmed = confirm(
        "Generate 100 sample tasks? Existing tasks will be kept."
    );

    if (!confirmed) return;

    const titles = [
        "DSA Assignment",
        "Java Programming",
        "Python Practice",
        "Mathematics Revision",
        "Digital Wallet Project",
        "Portfolio Development",
        "HTML Practice",
        "CSS Design",
        "Database Assignment",
        "AI Project",
        "Computer Networks",
        "Software Engineering",
        "Lab Record Completion",
        "Technical Presentation",
        "Research Paper",
        "Mini Project",
        "Git Practice",
        "Web Development",
        "Internal Exam Preparation",
        "Project Documentation"
    ];

    const descriptions = [
        "Complete the assignment and review the concepts.",
        "Practise important questions and examples.",
        "Prepare documentation and check the final output.",
        "Revise topics and solve practice problems.",
        "Work on the project and test all features."
    ];

    const priorities = ["High", "Medium", "Low"];

    const statuses = ["Pending", "In Progress", "Completed"];

    const today = new Date();

    for (let i = 0; i < 100; i++) {

        const dueDate = new Date(today);

        dueDate.setDate(today.getDate() + (i % 30) - 5);

        tasks.push({
            id: "demo-" + Date.now() + "-" + i,
            title: titles[i % titles.length] + " " + (i + 1),
            description: descriptions[i % descriptions.length],
            dueDate: dueDate.toISOString().split("T")[0],
            priority: priorities[i % priorities.length],
            status: statuses[i % statuses.length]
        });
    }

    saveTasks();
    renderApp();

    alert("100 sample tasks added successfully!");
}


// GENERATE BUTTON

const generateBtn = document.createElement("button");

generateBtn.textContent = "＋ Generate 100 Demo Tasks";
generateBtn.className = "primary-btn";
generateBtn.style.marginLeft = "10px";

document.querySelector(".topbar").appendChild(generateBtn);

generateBtn.addEventListener("click", generate100Tasks);


// ========================================
// FORMAT DATE
// ========================================

function formatDate(dateString) {

    if (!dateString) return "No date";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// ========================================
// FILTER TASKS
// ========================================

function getFilteredTasks() {

    const search = searchInput.value.toLowerCase().trim();

    const selectedStatus = statusFilter.value;

    const selectedPriority = priorityFilter.value;

    return tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(search) ||
            task.description.toLowerCase().includes(search);

        const matchesStatus =
            selectedStatus === "all" ||
            task.status === selectedStatus;

        const matchesPriority =
            selectedPriority === "all" ||
            task.priority === selectedPriority;

        return matchesSearch && matchesStatus && matchesPriority;
    });
}


// ========================================
// DISPLAY TASKS
// ========================================

function renderTasks() {

    const filteredTasks = getFilteredTasks();

    taskTableBody.innerHTML = "";

    document.getElementById("taskCountLabel").textContent =
        `${filteredTasks.length} tasks`;

    document.getElementById("emptyState").classList.toggle(
        "show",
        filteredTasks.length === 0
    );

    filteredTasks.forEach(task => {

        const row = document.createElement("tr");

        const today = new Date();

        today.setHours(0, 0, 0, 0);

        const dueDate = new Date(task.dueDate + "T00:00:00");

        const isOverdue =
            dueDate < today && task.status !== "Completed";

        row.innerHTML = `
            <td>
                <span class="task-title">
                    ${escapeHTML(task.title)}
                </span>

                <span class="task-description">
                    ${escapeHTML(task.description || "No description")}
                </span>
            </td>

            <td class="${isOverdue ? "overdue" : ""}">
                ${formatDate(task.dueDate)}
                ${isOverdue ? "· Overdue" : ""}
            </td>

            <td>
                <span class="priority-badge priority-${task.priority}">
                    ${task.priority}
                </span>
            </td>

            <td>
                <select
                    class="status-select"
                    data-id="${task.id}"
                    aria-label="Change task status">

                    <option value="Pending"
                        ${task.status === "Pending" ? "selected" : ""}>
                        Pending
                    </option>

                    <option value="In Progress"
                        ${task.status === "In Progress" ? "selected" : ""}>
                        In Progress
                    </option>

                    <option value="Completed"
                        ${task.status === "Completed" ? "selected" : ""}>
                        Completed
                    </option>

                </select>
            </td>

            <td>
                <button class="action-btn edit-btn" data-id="${task.id}">
                    Edit
                </button>

                <button class="action-btn delete delete-btn" data-id="${task.id}">
                    Delete
                </button>
            </td>
        `;

        taskTableBody.appendChild(row);
    });
}


// ========================================
// ESCAPE HTML
// ========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// ========================================
// TASK STATUS DONUT CHART
// ========================================

function drawStatusChart() {

    const canvas = document.getElementById("statusChart");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, rect.width, rect.height);

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const progress = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const pending = tasks.filter(
        task => task.status === "Pending"
    ).length;

    const data = [
        {
            label: "Completed",
            value: completed,
            color: "#22c55e"
        },
        {
            label: "In Progress",
            value: progress,
            color: "#3b82f6"
        },
        {
            label: "Pending",
            value: pending,
            color: "#f59e0b"
        }
    ];

    const total = completed + progress + pending;

    const centerX = rect.width / 2;

    const centerY = 105;

    const radius = Math.min(75, rect.width * 0.23);

    const lineWidth = 22;

    let startAngle = -Math.PI / 2;

    // EMPTY CHART

    if (total === 0) {

        ctx.beginPath();

        ctx.arc(
            centerX,
            centerY,
            radius,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle = "#e2e8f0";

        ctx.lineWidth = lineWidth;

        ctx.stroke();

    } else {

        // DRAW CHART SECTIONS

        data.forEach(item => {

            if (item.value === 0) return;

            const angle = (item.value / total) * Math.PI * 2;

            ctx.beginPath();

            ctx.arc(
                centerX,
                centerY,
                radius,
                startAngle,
                startAngle + angle
            );

            ctx.strokeStyle = item.color;

            ctx.lineWidth = lineWidth;

            ctx.lineCap = "butt";

            ctx.stroke();

            startAngle += angle;
        });
    }

    // CENTER TOTAL

    ctx.fillStyle = "#1e293b";

    ctx.font = "bold 27px Arial";

    ctx.textAlign = "center";

    ctx.fillText(total, centerX, centerY + 8);

    ctx.fillStyle = "#64748b";

    ctx.font = "12px Arial";

    ctx.fillText("Total Tasks", centerX, centerY + 27);

    // CHART LEGEND

    const legendStartY = 210;

    data.forEach((item, index) => {

        const y = legendStartY + index * 18;

        ctx.fillStyle = item.color;

        ctx.fillRect(centerX - 90, y - 9, 9, 9);

        ctx.fillStyle = "#475569";

        ctx.font = "12px Arial";

        ctx.textAlign = "left";

        ctx.fillText(
            `${item.label}: ${item.value}`,
            centerX - 75,
            y
        );
    });
}


// ========================================
// TASK PRIORITY BAR CHART
// ========================================

function drawPriorityChart() {

    const canvas = document.getElementById("priorityChart");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, rect.width, rect.height);

    const data = [

        {
            label: "High",
            value: tasks.filter(
                task => task.priority === "High"
            ).length,
            color: "#ef4444"
        },

        {
            label: "Medium",
            value: tasks.filter(
                task => task.priority === "Medium"
            ).length,
            color: "#f59e0b"
        },

        {
            label: "Low",
            value: tasks.filter(
                task => task.priority === "Low"
            ).length,
            color: "#22c55e"
        }

    ];

    const maxValue = Math.max(
        ...data.map(item => item.value),
        1
    );

    const left = 65;

    const right = 25;

    const chartWidth = rect.width - left - right;

    data.forEach((item, index) => {

        const y = 45 + index * 70;

        const barWidth =
            (item.value / maxValue) * chartWidth;

        // LABEL

        ctx.fillStyle = "#475569";

        ctx.font = "13px Arial";

        ctx.textAlign = "left";

        ctx.fillText(item.label, 8, y + 17);

        // BACKGROUND BAR

        ctx.fillStyle = "#f1f5f9";

        ctx.fillRect(
            left,
            y,
            chartWidth,
            18
        );

        // COLOURED BAR

        ctx.fillStyle = item.color;

        if (barWidth > 0) {

            ctx.fillRect(
                left,
                y,
                barWidth,
                18
            );
        }

        // VALUE

        ctx.fillStyle = "#1e293b";

        ctx.font = "bold 13px Arial";

        ctx.fillText(
            item.value,
            Math.min(left + barWidth + 8, rect.width - 22),
            y + 15
        );
    });
}


// ========================================
// RENDER ALL CHARTS
// ========================================

function renderCharts() {

    drawStatusChart();

    drawPriorityChart();
}


// ========================================
// UPDATE DASHBOARD
// ========================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const inProgress = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const pending = tasks.filter(
        task => task.status === "Pending"
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    // UPDATE STATISTICS

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("progressTasks").textContent = inProgress;

    document.getElementById("pendingTasks").textContent = pending;

    // UPDATE COMPLETION PERCENTAGE

    document.getElementById("completionPercent").textContent =
        `${percentage}%`;

    document.getElementById("progressFill").style.width =
        `${percentage}%`;

    // UPDATE LEGENDS

    document.getElementById("completedLegend").textContent = completed;

    document.getElementById("progressLegend").textContent = inProgress;

    document.getElementById("pendingLegend").textContent = pending;

    // PRIORITY COUNTS

    const high = tasks.filter(
        task => task.priority === "High"
    ).length;

    const medium = tasks.filter(
        task => task.priority === "Medium"
    ).length;

    const low = tasks.filter(
        task => task.priority === "Low"
    ).length;

    document.getElementById("highCount").textContent = high;

    document.getElementById("mediumCount").textContent = medium;

    document.getElementById("lowCount").textContent = low;

    // PRIORITY PROGRESS BARS

    document.getElementById("highBar").style.width =
        `${total ? (high / total) * 100 : 0}%`;

    document.getElementById("mediumBar").style.width =
        `${total ? (medium / total) * 100 : 0}%`;

    document.getElementById("lowBar").style.width =
        `${total ? (low / total) * 100 : 0}%`;

    // UPDATE CHARTS

    renderCharts();
}


// ========================================
// RENDER APPLICATION
// ========================================

function renderApp() {

    updateDashboard();

    renderTasks();
}


// ========================================
// TABLE BUTTON EVENTS
// ========================================

taskTableBody.addEventListener("click", event => {

    const editButton = event.target.closest(".edit-btn");

    const deleteButton = event.target.closest(".delete-btn");

    if (editButton) {
        editTask(editButton.dataset.id);
    }

    if (deleteButton) {
        deleteTask(deleteButton.dataset.id);
    }
});


// ========================================
// STATUS CHANGE EVENT
// ========================================

taskTableBody.addEventListener("change", event => {

    if (event.target.classList.contains("status-select")) {

        updateStatus(
            event.target.dataset.id,
            event.target.value
        );
    }
});


// ========================================
// SEARCH AND FILTER EVENTS
// ========================================

searchInput.addEventListener("input", renderTasks);

statusFilter.addEventListener("change", renderTasks);

priorityFilter.addEventListener("change", renderTasks);


// ========================================
// RESPONSIVE CHART RESIZE
// ========================================

window.addEventListener("resize", () => {
    renderCharts();
});


// ========================================
// INITIALIZE APPLICATION
// ========================================

renderApp();
