// Function to display messages to the user
const showMessage = (elementId, message, type) => {
    const el = document.getElementById(elementId);
    el.textContent = message;
    el.className = `message-box ${type}`;
    el.style.display = 'block';
};

// --- SIGNUP LOGIC ---
const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(signupForm);
        const data = Object.fromEntries(formData.entries());

        try {
            // CORRECTED URL: Use a relative path
            const res = await fetch('/api/v1/users/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await res.json();
            if (result.status === 'success') {
                localStorage.setItem('verificationEmail', data.email);
                window.location.href = '/verifyOtp.html';
            } else {
                showMessage('signup-message', result.message, 'error');
            }
        } catch (err) {
            showMessage('signup-message', 'An unknown error occurred. Please try again.', 'error');
        }
    });
}

// --- OTP VERIFICATION LOGIC ---
const otpForm = document.getElementById('otp-form');
if (otpForm) {
    const emailInput = document.getElementById('email');
    const email = localStorage.getItem('verificationEmail');
    if(emailInput && email) {
        emailInput.value = email;
    }

    otpForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(otpForm);
        const data = Object.fromEntries(formData.entries());

        try {
            // CORRECTED URL: Use a relative path
            const res = await fetch('/api/v1/users/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await res.json();
            if (result.status === 'success') {
                localStorage.removeItem('verificationEmail');
                showMessage('otp-message', 'Success! Redirecting to login...', 'success');
                setTimeout(() => { window.location.href = '/login.html'; }, 2000);
            } else {
                showMessage('otp-message', result.message, 'error');
            }
        } catch (err) {
            showMessage('otp-message', 'An unknown error occurred. Please try again.', 'error');
        }
    });
}

// --- LOGIN LOGIC ---
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(loginForm);
        const data = Object.fromEntries(formData.entries());

        try {
            // CORRECTED URL: Use a relative path
            const res = await fetch('/api/v1/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await res.json();
            if (result.status === 'success') {
                window.location.href = '/userDashboard.html';
            } else {
                showMessage('login-message', result.message, 'error');
            }
        } catch (err) {
            showMessage('login-message', 'An unknown error occurred. Please try again.', 'error');
        }
    });
}

// --- FEEDBACK LOGIC ---
const feedbackForm = document.getElementById('feedback-form');
if (feedbackForm) {
    feedbackForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const feedbackText = document.getElementById('feedbackText').value;

        try {
            // CORRECTED URL: Use a relative path
            const res = await fetch('/api/v1/users/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ feedbackText })
            });

            const result = await res.json();
            if (result.status === 'success') {
                window.location.href = '/thankyou.html';
            } else {
                showMessage('feedback-message', result.message, 'error');
            }
        } catch (err) {
            showMessage('feedback-message', 'An unknown error occurred. Please try again.', 'error');
        }
    });
}

// --- FORGOT PASSWORD LOGIC ---
const forgotPasswordForm = document.getElementById('forgot-password-form');
if (forgotPasswordForm) {
    forgotPasswordForm.addEventListener('submit', async e => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        try {
            const res = await fetch('/api/v1/users/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const result = await res.json();
            // Always show success message for security reasons
            showMessage('message-box', 'If a user with that email exists, a reset link has been sent.', 'success');
        } catch (err) {
            showMessage('message-box', 'An error occurred. Please try again.', 'error');
        }
    });
}

// --- RESET PASSWORD LOGIC ---
const resetPasswordForm = document.getElementById('reset-password-form');
if (resetPasswordForm) {
    resetPasswordForm.addEventListener('submit', async e => {
        e.preventDefault();
        const password = document.getElementById('password').value;
        const passwordConfirm = document.getElementById('passwordConfirm').value;

        // Get token from the URL
        const token = new URLSearchParams(window.location.search).get('token');
        if (!token) {
            return showMessage('message-box', 'No reset token found in URL.', 'error');
        }
        
        try {
            const res = await fetch(`/api/v1/users/reset-password/${token}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password, passwordConfirm })
            });
            const result = await res.json();
            if (result.status === 'success') {
                showMessage('message-box', 'Password successfully reset! Redirecting to login...', 'success');
                setTimeout(() => { window.location.href = '/login.html' }, 2000);
            } else {
                showMessage('message-box', result.message, 'error');
            }
        } catch (err) {
            showMessage('message-box', 'An error occurred. Please try again.', 'error');
        }
    });
}