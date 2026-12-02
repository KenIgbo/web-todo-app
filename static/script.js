// Login
const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!email || !password) {
            alert("Both fields are required")
            return;
        }

        try {
            const response = await fetch("/login", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({email, password})
            });

            
            const data = await response.json();

            if (response.ok && data.status === "success") {

                // store user's first name
                sessionStorage.setItem("loggedInUser", data.name);

                alert(data.message);

                window.location.href = data.redirect;

            } else {
                alert(data.message || "Login failed.");
            }

        } catch (error) {
            console.error("Login error:", error);
        }
    });
}


// Display User's Name
document.addEventListener("DOMContentLoaded", () => {
  // Grab the name from session storage
  const userName = sessionStorage.getItem("loggedInUser") || "Guest";

  // Display it in your HTML element
  const nameElement = document.getElementById("user-name");

  if (nameElement) {
    nameElement.textContent = userName;
  }
});


// Register
const userForm = document.getElementById("user-form");

if (userForm) {
    userForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!name || !email || !password) {
            alert("all fields are required!");
            return;
        }

        if (password.length < 8) {
            alert("Passwords must be 8 characters or more");
            return;
        }

        try {
            const response = await fetch("/register", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({name: name, email: email, password: password})
            });

            const data = await response.json();

            if (response.ok && data.status === "success") {
                alert(data.message);

                window.location.href = data.redirect;

                userForm.reset();

            } else {
                alert(data.message || "Failed to create user.");
            }

        } catch (error) {
            console.error("Error creating user:", error);
        }
    });
}


// Show Password
const toggleBtn = document.getElementById("tog-btn");
const pwField = document.getElementById("password");

function showPassword() {
    if (pwField.type === 'text') {
        pwField.type = 'password'
        toggleBtn.innerText = "Show"
    } else {
        pwField.type = 'text'
        toggleBtn.innerText = "Hide"
    }
}

if (toggleBtn && pwField) {
    toggleBtn.addEventListener("click", showPassword)
}


// Load Dashboard
async function getTasks() {

    const tasksList = document.getElementById("tasks-list");

    if (!tasksList) {
        console.error("The tasks-list element was not found.");
        return;
    }

    try {
        const response = await fetch('/tasks');

        if (!response.ok) {
            throw new Error(`Failed to fetch tasks: ${response.status}`);
        }

        const tasks = await response.json();

        tasksList.innerHTML = "";

        for (let i = 0; i < tasks.length; i++) {
            const row = document.createElement("tr")

            row.innerHTML = `
                <td>${i+1}</td>
                <td>${tasks[i].title}</td>
                <td>${tasks[i].status}</td>

                <td>
                    <div>
                        <button onclick="updateStatus(${tasks[i].id})">Update</button>
                    </div>

                    <div>
                        <button onclick="renameTask(${tasks[i].id})">Rename</button>
                    </div>

                    <div>
                        <button onclick="deleteTask(${tasks[i].id})">Delete</button>
                    </div>
                </td>
            `;

            tasksList.appendChild(row);
        };

    } catch (error) {
        console.error("Error loading users:", error);
    }
}


// Add Task
const taskForm = document.getElementById("task-form");
if (taskForm) {
    taskForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        // let user_id;

        const title = document.getElementById("title").value.trim();

        if (!title) {
            alert("Field is required");
            return;
        }

        try {
            const response = await fetch("/dashboard", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({title: title})
            });

            const data = await response.json();

            if (response.ok && data.status === "success") {
                taskForm.reset();

                await getTasks();

                taskForm.style.display = "none";

                alert(data.message);
            } else {
                alert(data.message || "Failed to create task.");
            }

        } catch (error) {
            console.error("Error creating task:", error);
        }
    })
}


// Show Task Form
const showBtn = document.getElementById("show");
function displayForm() {
    if (taskForm.style.display === "none") {
        taskForm.style.display = "block";
    } else {
        taskForm.style.display = "none";
    }
}

if (showBtn) {
    showBtn.addEventListener("click", displayForm)
}


// Delete all tasks
const deleteAll = document.querySelector("#delete-all");
async function deleteTasks() {
    if (deleteAll) {
        const confirmed = confirm("All tasks will be deleted... this action cannot be undone!");

        if (!confirmed) return;

        try {

            const response = await fetch('/tasks', {
                method: "DELETE"
            });

            const data = await response.json();

            if (response.ok && data.status === "success") {
                await getTasks();

                alert(data.message);
            } else {
                alert(data.message);
            }

        } catch (error) {
            console.error("Error deleting tasks:", error);
        }
    }
}

if (deleteAll) {
    deleteAll.addEventListener("click", deleteTasks)
}


// Update Status
async function updateStatus(id) {
    try {
        const response = await fetch(`/tasks/${id}`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: ""
        });

        const data = await response.json();

        if (response.ok && data.status === "success") {
            await getTasks();

            alert(data.message);
        } else {
            alert("Something went wrong");
        }

    } catch (error) {
        console.error("Error updating status:", error);
    }
}


// Rename Task
async function renameTask(id) {
    const title = prompt("Enter new Title:");

    if (title.trim() === "") {
        alert("Title cannot be empty");

        return;
    }

    try {
        const response = await fetch(`/tasks/${id}`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({title: title})
        });

        const data = await response.json();

        if (response.ok && data.status === "success") {
            await getTasks();

            alert(data.message);
        } else {
            alert(data.message);
        }

    } catch (error) {
        console.error("Error renaming task:", error);
    }
}


// Delete Task
async function deleteTask(id) {
    try {
        const response = await fetch(`/tasks/${id}`, {
            method: "DELETE",
        });

        const data = await response.json();

        if (response.ok && data.status === "success") {
            await getTasks();

            alert(data.message);
        } else {
            alert("Something went wrong");
        }

    } catch (error) {
        console.error("Error deleting task:", error);
    }
}


// Logout
const logOutBtn = document.querySelector("#log-out")
async function logOut() {
    try {
        const response = await fetch('/logout', {
            method: "POST"
        });

        const data = await response.json();

        if (response.ok && data.status === "success") {

            window.location.href = data.redirect;

        } else {
            alert("Logout failed");
        }

    } catch (error) {
        console.error("Error logging out:", error);
    }
}

if (logOutBtn) {
    logOutBtn.addEventListener("click", logOut)
}

getTasks();