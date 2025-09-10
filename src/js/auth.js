const signupDiv = document.getElementById("signup");
const loginDiv = document.getElementById("login");

const signupText = document.getElementById("signup-text");
const loginText = document.getElementById("login-text");

// Default: show signup form
signupDiv.classList.remove("hidden");
loginDiv.classList.add("hidden");
signupText.classList.remove("hidden");
loginText.classList.add("hidden");

// Toggle functions
function showSignUp() {
    signupDiv.classList.remove("hidden");
    loginDiv.classList.add("hidden");
    signupText.classList.remove("hidden");
    loginText.classList.add("hidden");
}

function showLogin() {
    signupDiv.classList.add("hidden");
    loginDiv.classList.remove("hidden");
    signupText.classList.add("hidden");
    loginText.classList.remove("hidden");
}

// Run after DOM is ready
document.addEventListener("DOMContentLoaded", () => {
    const signupForm = document.getElementById("signup-form");
    const loginForm = document.getElementById("login-form");

    // Handle Signup
    signupForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const username = document.getElementById("signup-username").value.trim();
        const email = document.getElementById("signup-email").value.trim();
        const password = document.getElementById("signup-password").value.trim();

        if (username === "" || email === "" || password === "") {
            alert("Please fill in all fields.");
            return;
        }

        // Save credentials in localStorage
        const user = { username, email, password };
        localStorage.setItem("user", JSON.stringify(user));

        alert("Signup successful! You can now log in.");
        signupForm.reset();

        // Switch to login form
        showLogin();
    });

    // Handle Login
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value.trim();

        const storedUser = JSON.parse(localStorage.getItem("user"));

        if (!storedUser) {
            alert("No account found. Please sign up first.");
            return;
        }

        if (email === storedUser.email && password === storedUser.password) {
            alert(`Welcome back, ${storedUser.username}!`);

            // ✅ Mark user as logged in
            localStorage.setItem("loggedIn", "true");

            window.location.href = "./src/home.html"; // Redirect to home page
        } else {
            alert("Invalid email or password.");
        }
    });
});
