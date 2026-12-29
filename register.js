


// 1. Select HTML elements

const registerForm =
    document.getElementById("registerForm");

const fullNameInput =
    document.getElementById("fullName");

const emailInput =
    document.getElementById("email");

const categoryInput =
    document.getElementById("category");

const professionGroup =
    document.getElementById("professionGroup");

const professionInput =
    document.getElementById("profession");

const passwordInput =
    document.getElementById("password");

const confirmPasswordInput =
    document.getElementById("confirmPassword");

const showPassword =
    document.getElementById("showPassword");

const registerBtn =
    document.getElementById("registerBtn");
    registerBtn.disabled = false;
const message =
    document.getElementById("message");



function updateProfession() {

    if (categoryInput.value === "worker") {

        professionGroup.hidden = false;

        professionGroup.style.display = "block";

        professionInput.required = true;

    } else {

        professionGroup.hidden = true;

        professionGroup.style.display = "none";

        professionInput.required = false;

        professionInput.value = "";

    }

}


categoryInput.addEventListener(

    "change",

    updateProfession

);


updateProfession();



showPassword.addEventListener("change", function () {

    const inputType = showPassword.checked

        ? "text"

        : "password";


    passwordInput.type = inputType;

    confirmPasswordInput.type = inputType;

});



function showMessage(text, type) {

    message.textContent = text;

    message.classList.remove(
        "success",
        "error"
    );

    message.classList.add(type);

    message.style.display = "block";

    message.style.color = type === "success"

        ? "#166534"

        : "#be123c";

}




registerForm.addEventListener(

    "submit",

    async function (event) {

        event.preventDefault();


        // Collect registration information

        const fullName =
            fullNameInput.value.trim();

        const email =
            emailInput.value.trim().toLowerCase();

        const category =
            categoryInput.value;

        const profession = category === "worker"

            ? professionInput.value

            : "";

        const password =
            passwordInput.value;

        const confirmPassword =
            confirmPasswordInput.value;


        // Validate required fields

        if (
            !fullName ||
            !email ||
            !category ||
            !password ||
            !confirmPassword
        ) {

            showMessage(

                "Please fill in all required fields.",

                "error"

            );

            return;

        }


        // Validate profession

        if (
            category === "worker" &&
            !profession
        ) {

            showMessage(

                "Please select your profession.",

                "error"

            );

            return;

        }


        // Validate password length

        if (password.length < 8) {

            showMessage(

                "Password must contain at least 8 characters.",

                "error"

            );

            return;

        }


        // Check password confirmation

        if (password !== confirmPassword) {

            showMessage(

                "Passwords do not match.",

                "error"

            );

            return;

        }


        // Create registration data

        const userData = {

            fullName: fullName,

            email: email,

            category: category,

            profession: profession,

            password: password,

            confirmPassword: confirmPassword

        };


        // Disable button during registration

        registerBtn.disabled = true;

        const originalButtonText =
            registerBtn.textContent;

        registerBtn.textContent =
            "Creating Account...";


        message.textContent = "";


        let registrationSuccessful = false;


        try {

            // Send data to PHP backend

            const response = await fetch(

                "register.php",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify(userData)

                }

            );


            // Read PHP response

            const result = await response.json();


            if (result.success) {

                registrationSuccessful = true;

                showMessage(

                    result.message + " 🌷",

                    "success"

                );


                registerForm.reset();

                updateProfession();


                // Redirect to login page

                setTimeout(function () {

                    window.location.href =
                        "login.html";

                }, 1500);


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

            if (!registrationSuccessful) {

                registerBtn.disabled = false;

                registerBtn.textContent =
                    originalButtonText;

            }

        }

    }

);
