// API Configuration
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api'
    : '/api';

// Form Elements
const registerForm = document.getElementById('registerForm');
const loadingOverlay = document.getElementById('loadingOverlay');
const successMessage = document.getElementById('successMessage');

// Get referral code from URL parameter
const urlParams = new URLSearchParams(window.location.search);
const refCode = urlParams.get('ref');
if (refCode) {
    const referralInput = document.getElementById('referralCode');
    if (referralInput) {
        referralInput.value = refCode.toUpperCase();
        referralInput.readOnly = true; // Make it read-only when coming from URL
        referralInput.style.backgroundColor = '#f3f4f6'; // Visual indicator
    }
}

// Password validation
function validatePassword(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    
    if (password.length < minLength) {
        return 'Password must be at least 8 characters long';
    }
    if (!hasUpperCase || !hasLowerCase) {
        return 'Password must contain both uppercase and lowercase letters';
    }
    if (!hasNumber) {
        return 'Password must contain at least one number';
    }
    return null;
}

// Email validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Phone validation (Malaysia format)
function validatePhone(phone) {
    const re = /^(\+?6?01)[0-46-9]-*[0-9]{7,8}$/;
    return re.test(phone.replace(/\s/g, ''));
}

// Show error
function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const formGroup = field.closest('.form-group');
    formGroup.classList.add('error');
    
    // Remove existing error message
    const existingError = formGroup.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorDiv = document.createElement('span');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    field.parentNode.insertBefore(errorDiv, field.nextSibling);
}

// Clear error
function clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const formGroup = field.closest('.form-group');
    formGroup.classList.remove('error');
    
    const errorMsg = formGroup.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.remove();
    }
}

// Clear all errors
function clearAllErrors() {
    document.querySelectorAll('.form-group.error').forEach(group => {
        group.classList.remove('error');
    });
    document.querySelectorAll('.error-message').forEach(msg => {
        msg.remove();
    });
}

// Form validation - simplified
function validateForm(formData) {
    clearAllErrors();
    let isValid = true;

    // Email validation
    if (!validateEmail(formData.email)) {
        showError('email', 'Please enter a valid email address');
        isValid = false;
    }

    // Password validation
    const passwordError = validatePassword(formData.password);
    if (passwordError) {
        showError('password', passwordError);
        isValid = false;
    }

    // Confirm password
    if (formData.password !== formData.confirmPassword) {
        showError('confirmPassword', 'Passwords do not match');
        isValid = false;
    }

    // Terms acceptance
    if (!formData.terms) {
        alert('You must accept the Terms & Conditions to continue');
        isValid = false;
    }

    return isValid;
}

// Handle form submission
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Get form data - simplified!
    const formData = {
        email: document.getElementById('email').value.trim().toLowerCase(),
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        referralCode: document.getElementById('referralCode').value.trim() || undefined,
        terms: document.getElementById('terms').checked,
        marketing: document.getElementById('marketing') ? document.getElementById('marketing').checked : false
    };

    // Validate form
    if (!validateForm(formData)) {
        return;
    }

    // Show loading
    loadingOverlay.style.display = 'flex';

    try {
        // Make API call to register - simplified payload
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: formData.email,
                password: formData.password,
                referralCode: formData.referralCode,
                marketingConsent: formData.marketing
            })
        });

        const result = await response.json();

        if (response.ok && result.success) {
            // Show success message
            loadingOverlay.style.display = 'none';
            successMessage.style.display = 'flex';

            // Redirect to login after 3 seconds
            setTimeout(() => {
                window.location.href = '/login';
            }, 3000);
        } else {
            // Handle error
            loadingOverlay.style.display = 'none';
            
            if (result.error && result.error.message) {
                alert(`Registration failed: ${result.error.message}`);
            } else {
                alert('Registration failed. Please try again.');
            }
        }
    } catch (error) {
        console.error('Registration error:', error);
        loadingOverlay.style.display = 'none';
        alert('An error occurred during registration. Please try again later.');
    }
});

// Real-time validation
document.getElementById('email').addEventListener('blur', function() {
    if (this.value && !validateEmail(this.value)) {
        showError('email', 'Please enter a valid email address');
    } else {
        clearError('email');
    }
});

document.getElementById('password').addEventListener('blur', function() {
    const error = validatePassword(this.value);
    if (error) {
        showError('password', error);
    } else {
        clearError('password');
    }
});

document.getElementById('confirmPassword').addEventListener('blur', function() {
    const password = document.getElementById('password').value;
    if (this.value && this.value !== password) {
        showError('confirmPassword', 'Passwords do not match');
    } else {
        clearError('confirmPassword');
    }
});

// OAuth button handlers
document.querySelector('.btn-google').addEventListener('click', () => {
    // Include referral code in OAuth URL if present
    const referralCode = document.getElementById('referralCode').value.trim();
    const oauthUrl = referralCode 
        ? `${API_URL}/auth/google?ref=${encodeURIComponent(referralCode)}`
        : `${API_URL}/auth/google`;
    window.location.href = oauthUrl;
});

document.querySelector('.btn-facebook').addEventListener('click', () => {
    // Include referral code in OAuth URL if present
    const referralCode = document.getElementById('referralCode').value.trim();
    const oauthUrl = referralCode 
        ? `${API_URL}/auth/facebook?ref=${encodeURIComponent(referralCode)}`
        : `${API_URL}/auth/facebook`;
    window.location.href = oauthUrl;
});
