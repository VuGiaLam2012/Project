import {
    getAuth,
    signInWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";

const emailElement = document.getElementById("email");
const passElement = document.getElementById("password");

// lấy error
const emailErrorElement = document.getElementById("email-error");
const passErrorElement = document.getElementById("password-error");
const loginbutton = document.getElementById("login_btn");

function validate(email, password) {
    let isValid = true;
    let email_regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    emailErrorElement.textContent = "";
    passErrorElement.textContent = "";

    if (!email_regex.test(email)) {
        emailErrorElement.textContent = "(*) Invalid email format.";
        isValid = false;
    }

    if (password.length < 6) {
        passErrorElement.textContent = "(*) Password must be at least 6 characters.";
        isValid = false;
    }

    return isValid;
}

function handleLogin(event) {
    event.preventDefault();

    let email = emailElement.value.trim();
    let password = passElement.value.trim();

    if (validate(email, password)) {
        const auth = getAuth(); // ✅ FIXED

        signInWithEmailAndPassword(auth, email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                console.log("Login successful:", user);
                window.location.href = "movie-list.html";
            })
            .catch((error) => {
                console.error("Error during login:", error.code);
                passErrorElement.textContent = "(*) " + error.message;
            });
    }
}

loginbutton.addEventListener("click", handleLogin);

const provider = new GoogleAuthProvider();

// 🔥 Login Google
document.getElementById("googleLogin").addEventListener("click", async () => {
    try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;

        alert("Xin chào " + user.displayName);
        console.log(user);

    } catch (error) {
        console.error(error);
    }
});
