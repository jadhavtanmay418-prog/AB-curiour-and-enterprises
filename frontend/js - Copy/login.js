const API_URL = "http://127.0.0.1:5000";

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");


// =========================
// ADMIN LOGIN
// =========================

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();


    const username =
        document.getElementById("username")
            .value.trim();

    const password =
        document.getElementById("password")
            .value;


    if (!username || !password) {

        message.textContent =
            "Username aur password enter karo.";

        return;
    }


    try {

        message.textContent =
            "Logging in...";


        const response = await fetch(
            `${API_URL}/login`,
            {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({

                    username: username,

                    password: password

                })

            }
        );


        const data =
            await response.json();


        // =========================
        // LOGIN SUCCESS
        // =========================

        if (response.ok) {

            localStorage.setItem(
                "admin_id",
                data.admin_id
            );

            localStorage.setItem(
                "username",
                data.username
            );


            message.textContent =
                "Login successful!";


            setTimeout(function () {

                window.location.href =
                    "dashboard.html";

            }, 500);


        } else {

            message.textContent =
                data.message ||
                "Invalid username or password.";

        }


    } catch (error) {

        console.error(
            "Login Error:",
            error
        );


        message.textContent =
            "Backend se connection nahi ho raha.";

    }

});