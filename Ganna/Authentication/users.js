
const searchInput = document.getElementById("searchInput");
const usersTableBody = document.getElementById("usersTableBody");

const totalUsers = document.getElementById("totalUsers");
const activeUsers = document.getElementById("activeUsers");
const adminCount = document.getElementById("adminCount");

// Demo admin account
const admin = {
    fullName: "Admin User",
    username: "admin",
    email: "admin@smartpark.com",
    role: "Admin",
    status: "Active"
};

// Load registered users
function getUsers() {
    return JSON.parse(localStorage.getItem("smartParkUsers")) || [];
}

// Display users
function displayUsers() {

    const users = getUsers();

    usersTableBody.innerHTML = "";

    const allUsers = [admin, ...users];

    allUsers.forEach(function (user) {

        const row = document.createElement("tr");

        const isAdmin = user.role === "Admin";

        row.innerHTML = `
            <td>${escapeHTML(user.fullName)}</td>
            <td>${escapeHTML(user.username)}</td>
            <td>${escapeHTML(user.email)}</td>
            <td>${escapeHTML(user.role)}</td>
            <td>
                <span class="status active">
                    ${escapeHTML(user.status)}
                </span>
            </td>
            <td>
                ${
                    isAdmin
                    ? '<button class="delete-btn" disabled>Protected</button>'
                    : '<button class="delete-btn">Delete</button>'
                }
            </td>
        `;

        usersTableBody.appendChild(row);

    });

    updateStatistics();
    searchUsers();
}

// Prevent HTML injection in displayed text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

// Update statistics
function updateStatistics() {

    const users = getUsers();

    totalUsers.textContent = users.length + 1;

    activeUsers.textContent =
        users.filter(user => user.status === "Active").length + 1;

    adminCount.textContent = 1;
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

// Delete users
usersTableBody.addEventListener("click", function (event) {

    if (!event.target.classList.contains("delete-btn")) {
        return;
    }

    if (event.target.disabled) {
        return;
    }

    const row = event.target.closest("tr");
    const username = row.cells[1].textContent;

    const confirmDelete = confirm(
        "Are you sure you want to delete " + username + "?"
    );

    if (!confirmDelete) {
        return;
    }

    const updatedUsers = getUsers().filter(
        user => user.username.toLowerCase() !== username.toLowerCase()
    );

    localStorage.setItem(
        "smartParkUsers",
        JSON.stringify(updatedUsers)
    );

    displayUsers();
});

// Initial display
displayUsers();
