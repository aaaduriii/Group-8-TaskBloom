



const loginForm =
    document.getElementById("loginForm");

const emailInput =
    document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const showPassword =
    document.getElementById("showPassword");

const loginBtn =
    document.getElementById("loginBtn");

const message =
    document.getElementById("message");




showPassword.addEventListener("change", function () {

    passwordInput.type = showPassword.checked

        ? "text"

        : "password";

});


// 3. Display messages

function showMessage(text, type) {

    message.textContent = text;

    message.classList.remove("success", "error");

    message.classList.add(type);

    message.style.display = "block";

    message.style.color = type === "success"

        ? "#166534"

        : "#be123c";

}


// 4. Login form submission

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();


    // Get login information

    const email =
        emailInput.value.trim().toLowerCase();

    const password =
        passwordInput.value;


    // Validate input

    if (!email || !password) {

        showMessage(
            "Please enter your email and password.",
            "error"
        );

        return;
    }


    // Prepare login data

    const loginData = {

        email: email,

        password: password

    };


    // Disable button during login

    loginBtn.disabled = true;

    const originalButtonText =
        loginBtn.textContent;

    loginBtn.textContent = "Logging in...";

    message.textContent = "";

    let loginSuccessful = false;


    try {

        // Send data to PHP

        const response = await fetch(

            "login.php",

            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                credentials: "same-origin",

                body: JSON.stringify(loginData)

            }

        );


        // Receive PHP response

        const result = await response.json();


        if (result.success) {

            // Temporary compatibility with dashboard

            const currentUser = {

                ...result.user,

                loginTime: new Date().toISOString()

            };


            localStorage.setItem(

                "currentUser",

                JSON.stringify(currentUser)

            );


            loginSuccessful = true;


            showMessage(

                result.message + " 🌷",

                "success"

            );


            // Open correct dashboard

            setTimeout(function () {
             window.location.href = result.redirect;
             }, 1000);


        } else {

            showMessage(

                result.message,

                "error"

            );

        }


    } catch (error) {

        console.error(error);

        showMessage(

            "Unable to connect to the server. Please try again.",

            "error"

        );


    } finally {

        if (!loginSuccessful) {

            loginBtn.disabled = false;

            loginBtn.textContent = originalButtonText;

        }

    }

});




loginBtn.disabled = false;
