
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value.toLowerCase();

    if (username === "" || password === "") {
        alert("Please enter your username and password.");
        return;
    }

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            alert(result.message || "Invalid username or password.");
            return;
        }

        const user = result.user;

        if (user.role.toLowerCase() !== role) {
            alert("The selected role does not match your account.");
            return;
        }

        // Save user information and session token
        sessionStorage.setItem(
            "smartParkUser",
            JSON.stringify(user)
        );

        sessionStorage.setItem(
            "smartParkToken",
            result.token
        );

        if (user.role.toLowerCase() === "admin") {
            alert("Welcome Admin!");
            window.location.href = "users.html";
        }
        else if (user.role.toLowerCase() === "client") {
            alert("Welcome " + user.fullName + "!");
            window.location.href = "../index.html";
        }

    } catch (error) {
        console.error("Login error:", error);
        alert("Cannot connect to the server. Please try again.");
    }
});
