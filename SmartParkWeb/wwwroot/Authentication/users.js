
const searchInput = document.getElementById("searchInput");
const usersTableBody = document.getElementById("usersTableBody");

const totalUsers = document.getElementById("totalUsers");
const activeUsers = document.getElementById("activeUsers");
const adminCount = document.getElementById("adminCount");

const token = sessionStorage.getItem("smartParkToken");
const currentUser = JSON.parse(
    sessionStorage.getItem("smartParkUser") || "null"
);

// Check Admin access
if (!token || !currentUser || currentUser.role.toLowerCase() !== "admin") {
    alert("Access denied. Admin login required.");
    window.location.href = "login.html";
}

// Store users from backend
let users = [];

// Load registered users from backend
async function getUsers() {
    try {
        const response = await fetch("/api/auth/users", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.status === 401 || response.status === 403) {
            alert("Your session is invalid or expired.");
            sessionStorage.clear();
            window.location.href = "login.html";
            return false;
        }

        if (!response.ok) {
            throw new Error("Failed to load users.");
        }

        users = await response.json();
        return true;

    } catch (error) {
        console.error(error);
        alert("Cannot load users from server.");
        return false;
    }
}

// Display users
function displayUsers() {
    usersTableBody.innerHTML = "";

    users.forEach(function (user) {
        const row = document.createElement("tr");

        row.dataset.id = user.id;

        const values = [
            user.fullName,
            user.username,
            user.email,
            user.role
        ];

        values.forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Status
        const statusCell = document.createElement("td");
        const statusSpan = document.createElement("span");

        statusSpan.className =
            user.status === "Active" ? "status active" : "status";

        statusSpan.textContent = user.status;
        statusCell.appendChild(statusSpan);
        row.appendChild(statusCell);

        // Actions
        const actionCell = document.createElement("td");

        if (user.role === "Admin") {
            const protectedButton = document.createElement("button");
            protectedButton.className = "delete-btn";
            protectedButton.textContent = "Protected";
            protectedButton.disabled = true;

            actionCell.appendChild(protectedButton);
        } else {
            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";

            actionCell.appendChild(deleteButton);
        }

        row.appendChild(actionCell);
        usersTableBody.appendChild(row);
    });

    updateStatistics();
    searchUsers();
}

// Update statistics
function updateStatistics() {
    totalUsers.textContent = users.length;

    activeUsers.textContent = users.filter(
        user => user.status === "Active"
    ).length;

    adminCount.textContent = users.filter(
        user => user.role === "Admin"
    ).length;
}

// Search users
function searchUsers() {
    const searchValue = searchInput.value.toLowerCase().trim();

    const rows = usersTableBody.querySelectorAll("tr");

    rows.forEach(function (row) {
        const userData = row.textContent.toLowerCase();

        row.style.display = userData.includes(searchValue)
            ? ""
            : "none";
    });
}

searchInput.addEventListener("input", searchUsers);

// Delete users from backend
usersTableBody.addEventListener("click", async function (event) {
    if (!event.target.classList.contains("delete-btn")) {
        return;
    }

    if (event.target.disabled) {
        return;
    }

    const row = event.target.closest("tr");
    const userId = row.dataset.id;
    const username = row.cells[1].textContent;

    const confirmDelete = confirm(
        "Are you sure you want to delete " + username + "?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(
            "/api/auth/users/" + encodeURIComponent(userId),
            {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            const result = await response.json().catch(() => ({}));
            alert(result.message || "Failed to delete user.");
            return;
        }

        alert("User deleted successfully!");

        await loadUsers();

    } catch (error) {
        console.error(error);
        alert("Cannot connect to the server.");
    }
});

// Load and display users
async function loadUsers() {
    const success = await getUsers();

    if (success) {
        displayUsers();
    }
}

// Initial display
loadUsers();
