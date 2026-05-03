import { getAuth, createUserWithEmailAndPassword }
    from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";


let emailElement = document.getElementById('email');
let passwordElement = document.getElementById('password');
let rewritePasswordElement = document.getElementById('Rewrite-password');
let signupBtn = document.getElementById('sign_up_btn');

let emailError = document.getElementById('email-error');
let passwordError = document.getElementById('password-error');
let rewritePasswordError = document.getElementById('Rewrite_password-error');


const email_regex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

function registerValidate(email, password, confirmPassword) {
    let isValid = true;
    emailError.textContent = "";
    passwordError.textContent = "";
    rewritePasswordError.textContent = "";

    // Email empty
    if (!email) {
        emailError.textContent = "(*) Email is required.";
        isValid = false;
    }

    // Email format
    if (!email_regex.test(email)) {
        emailError.textContent = "(*) Invalid email format.";
        isValid = false;
    }

    // Password length
    if (password.length < 8) {
        passwordError.textContent = "(*) Password must be at least 8 characters.";
        isValid = false;
    }

    // Confirm password
    if (password !== confirmPassword || confirmPassword === "") {
        rewritePasswordError.textContent = "(*) Passwords do not match.";
        isValid = false;
    }

    return isValid;
}


function handleRegister(event) {
    event.preventDefault();

    let email = emailElement.value.trim();
    let password = passwordElement.value.trim();
    let password1 = rewritePasswordElement.value.trim();

    if (registerValidate(email, password, password1) === true) {
        const auth = getAuth();
        createUserWithEmailAndPassword(auth, email, password)
            .then((userCredential) => {
                // Signed in 
                const user = userCredential.user;
                console.log("Sign up successful:", user);
                window.location.href = "sign_in.html"
                // ...
            })
            .catch((error) => {
                const errorCode = error.code;
                const errorMessage = error.message; 
                console.error("Error during sign up:", errorCode, errorMessage);
                passwordError.textContent = "(*)" + errorMessage;
            });
    }
}

signupBtn.addEventListener("click", handleRegister);