/* =====================================================
   TaskFlow – script.js
   One file used by all three pages. Each section only
   runs if its HTML elements exist on the current page.
   ===================================================== */

/* ---------- 1. STORAGE HELPERS ----------
   localStorage only stores text, so we convert objects
   to text with JSON.stringify() and back with JSON.parse(). */
const TASKS_KEY = "taskflow_tasks";
const USER_KEY = "taskflow_user";       // the demo account
const SESSION_KEY = "taskflow_session"; // who is logged in

function loadData(key, fallback) {
  const text = localStorage.getItem(key);
  return text ? JSON.parse(text) : fallback;
}
function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ---------- 2. NAVBAR (login state) ---------- */
function updateNavbar() {
  const navLinks = document.getElementById("nav-links");
  const session = loadData(SESSION_KEY, null);
  if (!session) return; // not logged in: keep Login / Register links

  // Logged in: replace Login/Register with greeting + Logout
  navLinks.innerHTML =
    '<li><a href="index.html">Home</a></li>' +
    '<li><span class="nav-user"></span></li>' +
    '<li><a href="#" id="logout-link">Logout</a></li>';
  navLinks.querySelector(".nav-user").textContent = "Hi, " + session.name; // textContent is safe

  document.getElementById("logout-link").addEventListener("click", function (e) {
    e.preventDefault();                       // stop the "#" jump
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html";
  });
}

/* ---------- 3. TASK DASHBOARD (index.html) ---------- */
const taskForm = document.getElementById("task-form");

if (taskForm) {
  const taskList = document.getElementById("task-list");
  const errorBox = document.getElementById("task-error");
  let currentFilter = "all";

  // Sample tasks shown the first time the site is opened
  const sampleTasks = [
    { id: 1, title: "Finish HTML assignment", description: "Complete the semantic HTML pages for the lab file.", priority: "High", dueDate: "2026-12-10", completed: false },
    { id: 2, title: "Revise CSS Flexbox", description: "Practise flexbox and grid layouts for the exam.", priority: "Medium", dueDate: "2026-12-11", completed: false },
    { id: 3, title: "Submit practical file", description: "Print and submit the Web Development practical file.", priority: "Low", dueDate: "2026-12-05", completed: true }
  ];

  // Read tasks from localStorage (or use samples if empty)
  let tasks = loadData(TASKS_KEY, null);
  if (tasks === null) {
    tasks = sampleTasks;
    saveData(TASKS_KEY, tasks);
  }

  // Draw all task cards + update counters
  function renderTasks() {
    taskList.innerHTML = "";

    // filter() keeps only the tasks that match the chosen filter
    const visible = tasks.filter(function (task) {
      if (currentFilter === "pending") return !task.completed;
      if (currentFilter === "completed") return task.completed;
      return true;
    });

    if (visible.length === 0) {
      taskList.innerHTML = '<p class="empty-text">No tasks here yet. Add one above!</p>';
    }

    visible.forEach(function (task) {
      // Build the card with DOM methods (safe and easy to explain)
      const card = document.createElement("article");
      card.className = "task" + (task.completed ? " done" : "");

      const title = document.createElement("h4");
      title.textContent = task.title;

      const desc = document.createElement("p");
      desc.textContent = task.description || "No description.";

      const meta = document.createElement("div");
      meta.className = "task-meta";
      const badge = document.createElement("span");
      badge.className = "badge " + task.priority;
      badge.textContent = task.priority + " priority";
      const due = document.createElement("span");
      due.textContent = "Due: " + task.dueDate;
      meta.append(badge, due);

      const actions = document.createElement("div");
      actions.className = "task-actions";
      const doneBtn = document.createElement("button");
      doneBtn.className = "btn-done";
      doneBtn.textContent = task.completed ? "Mark Pending" : "Mark Complete";
      doneBtn.addEventListener("click", function () { toggleTask(task.id); });
      const delBtn = document.createElement("button");
      delBtn.className = "btn-delete";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", function () { deleteTask(task.id); });
      actions.append(doneBtn, delBtn);

      card.append(title, desc, meta, actions);
      taskList.appendChild(card);
    });

    updateCounts();
  }

  // Update Total / Pending / Completed numbers
  function updateCounts() {
    const completed = tasks.filter(function (t) { return t.completed; }).length;
    document.getElementById("count-total").textContent = tasks.length;
    document.getElementById("count-completed").textContent = completed;
    document.getElementById("count-pending").textContent = tasks.length - completed;
  }

  // Add a new task (form submit)
  taskForm.addEventListener("submit", function (e) {
    e.preventDefault(); // stop the page from reloading

    const title = document.getElementById("task-title").value.trim();
    const description = document.getElementById("task-desc").value.trim();
    const priority = document.getElementById("task-priority").value;
    const dueDate = document.getElementById("task-date").value;

    // Validation
    if (title === "") { errorBox.textContent = "Please enter a task title."; return; }
    if (title.length < 3) { errorBox.textContent = "Title must be at least 3 characters."; return; }
    if (dueDate === "") { errorBox.textContent = "Please choose a due date."; return; }
    errorBox.textContent = "";

    tasks.push({ id: Date.now(), title, description, priority, dueDate, completed: false });
    saveData(TASKS_KEY, tasks);
    taskForm.reset();
    document.getElementById("task-priority").value = "Medium";
    renderTasks();
  });

  // Mark complete / pending
  function toggleTask(id) {
    tasks.forEach(function (task) {
      if (task.id === id) task.completed = !task.completed;
    });
    saveData(TASKS_KEY, tasks);
    renderTasks();
  }

  // Delete a task (keep everything except that id)
  function deleteTask(id) {
    if (!confirm("Delete this task?")) return;
    tasks = tasks.filter(function (task) { return task.id !== id; });
    saveData(TASKS_KEY, tasks);
    renderTasks();
  }

  // Filter buttons
  document.querySelectorAll(".filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      currentFilter = btn.dataset.filter; // reads data-filter="..."
      document.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      renderTasks();
    });
  });

  renderTasks(); // first draw when page loads
}

/* ---------- 4. REGISTRATION (register.html) ---------- */
const registerForm = document.getElementById("register-form");

if (registerForm) {
  const msg = document.getElementById("register-message");

  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("reg-name").value.trim();
    const email = document.getElementById("reg-email").value.trim().toLowerCase();
    const password = document.getElementById("reg-password").value;
    const confirm = document.getElementById("reg-confirm").value;

    msg.className = "message error"; // assume error; change on success

    if (name === "" || email === "" || password === "" || confirm === "") {
      msg.textContent = "Please fill in all fields."; return;
    }
    if (name.length < 3) { msg.textContent = "Name must be at least 3 characters."; return; }
    // Simple email pattern: text @ text . text
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.textContent = "Please enter a valid email address."; return;
    }
    if (password.length < 6) { msg.textContent = "Password must be at least 6 characters."; return; }
    if (password !== confirm) { msg.textContent = "Passwords do not match."; return; }

    // Save the demo account (demo only: real sites never store plain passwords)
    saveData(USER_KEY, { name: name, email: email, password: password });

    msg.className = "message success";
    msg.textContent = "Account created! Redirecting to login...";
    setTimeout(function () { window.location.href = "login.html"; }, 1500);
  });
}

/* ---------- 5. LOGIN (login.html) ---------- */
const loginForm = document.getElementById("login-form");

if (loginForm) {
  const msg = document.getElementById("login-message");

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    msg.className = "message error";

    if (email === "" || password === "") {
      msg.textContent = "Please enter both email and password."; return;
    }

    const user = loadData(USER_KEY, null);
    if (user === null) {
      msg.textContent = "No account found. Please register first."; return;
    }
    if (email !== user.email || password !== user.password) {
      msg.textContent = "Incorrect email or password."; return;
    }

    // Success: remember who is logged in, then go to dashboard
    saveData(SESSION_KEY, { name: user.name, email: user.email });
    msg.className = "message success";
    msg.textContent = "Login successful! Redirecting to your dashboard...";
    setTimeout(function () { window.location.href = "index.html#dashboard"; }, 1200);
  });
}

/* ---------- 6. RUN ON EVERY PAGE ---------- */
updateNavbar();
