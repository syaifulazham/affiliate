// API Configuration
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api'
    : '/api';

// Check authentication
const accessToken = localStorage.getItem('accessToken');
if (!accessToken) {
    window.location.href = '/login';
}

// Current step tracker
let currentStep = 1;

// Step navigation
function nextStep(step) {
    if (validateCurrentStep()) {
        currentStep = step;
        updateStepDisplay();
    }
}

function prevStep(step) {
    currentStep = step;
    updateStepDisplay();
}

function updateStepDisplay() {
    // Update form steps
    document.querySelectorAll('.form-step').forEach(el => {
        el.classList.remove('active');
    });
    document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.add('active');

    // Update progress bar
    document.querySelectorAll('.progress-step').forEach(el => {
        const stepNum = parseInt(el.dataset.step);
        el.classList.remove('active', 'completed');
        
        if (stepNum === currentStep) {
            el.classList.add('active');
        } else if (stepNum < currentStep) {
            el.classList.add('completed');
        }
    });

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Validation functions
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
    return /^\+60\d{9,10}$/.test(phone);
}

function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const formGroup = field.closest('.form-group');
    formGroup.classList.add('error');
    
    let errorMsg = formGroup.querySelector('.error-message');
    if (!errorMsg) {
        errorMsg = document.createElement('div');
        errorMsg.className = 'error-message';
        formGroup.appendChild(errorMsg);
    }
    errorMsg.textContent = message;
}

function clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const formGroup = field.closest('.form-group');
    formGroup.classList.remove('error');
    
    const errorMsg = formGroup.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.remove();
    }
}

function clearAllErrors() {
    document.querySelectorAll('.form-group.error').forEach(group => {
        group.classList.remove('error');
    });
    document.querySelectorAll('.error-message').forEach(msg => {
        msg.remove();
    });
}

// Validate current step
function validateCurrentStep() {
    clearAllErrors();
    let isValid = true;

    if (currentStep === 1) {
        // Personal Information
        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const dateOfBirth = document.getElementById('dateOfBirth').value;
        const gender = document.getElementById('gender').value;

        if (!firstName) {
            showError('firstName', 'First name is required');
            isValid = false;
        }

        if (!lastName) {
            showError('lastName', 'Last name is required');
            isValid = false;
        }

        if (!phone) {
            showError('phone', 'Phone number is required');
            isValid = false;
        } else if (!validatePhone(phone)) {
            showError('phone', 'Invalid phone format. Use: +60XXXXXXXXX');
            isValid = false;
        }

        if (!dateOfBirth) {
            showError('dateOfBirth', 'Date of birth is required');
            isValid = false;
        }

        if (!gender) {
            showError('gender', 'Please select your gender');
            isValid = false;
        }
    } else if (currentStep === 2) {
        // Address
        const address1 = document.getElementById('address1').value.trim();
        const city = document.getElementById('city').value.trim();
        const postcode = document.getElementById('postcode').value.trim();
        const state = document.getElementById('state').value;

        if (!address1) {
            showError('address1', 'Address is required');
            isValid = false;
        }

        if (!city) {
            showError('city', 'City is required');
            isValid = false;
        }

        if (!postcode) {
            showError('postcode', 'Postcode is required');
            isValid = false;
        }

        if (!state) {
            showError('state', 'Please select a state');
            isValid = false;
        }
    } else if (currentStep === 3) {
        // ID Verification
        const identificationType = document.getElementById('identificationType').value;
        const identificationNo = document.getElementById('identificationNo').value.trim();

        if (!identificationType) {
            showError('identificationType', 'Please select ID type');
            isValid = false;
        }

        if (!identificationNo) {
            showError('identificationNo', 'ID number is required');
            isValid = false;
        }
    }

    return isValid;
}

// Format phone number
document.getElementById('phone').addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.startsWith('60')) {
        value = '+' + value;
    } else if (value.startsWith('0')) {
        value = '+6' + value;
    } else if (!value.startsWith('+')) {
        value = '+60' + value;
    }
    e.target.value = value;
});

// Form submission
document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateCurrentStep()) {
        return;
    }

    // Show loading
    document.getElementById('loadingOverlay').style.display = 'flex';

    try {
        const formData = {
            profile: {
                firstName: document.getElementById('firstName').value.trim(),
                lastName: document.getElementById('lastName').value.trim(),
                dateOfBirth: document.getElementById('dateOfBirth').value,
                gender: document.getElementById('gender').value,
                identificationType: document.getElementById('identificationType').value,
                identificationNo: document.getElementById('identificationNo').value.trim(),
                address1: document.getElementById('address1').value.trim(),
                address2: document.getElementById('address2').value.trim(),
                city: document.getElementById('city').value.trim(),
                postcode: document.getElementById('postcode').value.trim(),
                state: document.getElementById('state').value,
                country: 'Malaysia'
            },
            phone: document.getElementById('phone').value.trim(),
            banking: {
                bankName: document.getElementById('bankName').value,
                accountNumber: document.getElementById('accountNumber').value.trim(),
                accountHolderName: document.getElementById('accountHolderName').value.trim()
            }
        };

        const response = await fetch(`${API_URL}/user/complete-profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        // Hide loading
        document.getElementById('loadingOverlay').style.display = 'none';

        if (response.ok && result.success) {
            // Show success modal
            document.getElementById('successModal').style.display = 'flex';
        } else {
            alert(result.error?.message || 'An error occurred while saving your profile');
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('loadingOverlay').style.display = 'none';
        alert('An error occurred. Please try again.');
    }
});

// Real-time validation
document.getElementById('phone').addEventListener('blur', function() {
    if (this.value && !validatePhone(this.value)) {
        showError('phone', 'Invalid phone format. Use: +60XXXXXXXXX');
    } else {
        clearError('phone');
    }
});

// Load existing profile data if any
async function loadExistingProfile() {
    try {
        const response = await fetch(`${API_URL}/user/profile`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            if (data.success && data.data.profile) {
                const profile = data.data.profile;
                
                // Pre-fill form if data exists and is not default
                if (profile.firstName && profile.firstName !== 'User') {
                    document.getElementById('firstName').value = profile.firstName;
                    document.getElementById('lastName').value = profile.lastName;
                }
                
                if (profile.dateOfBirth) {
                    document.getElementById('dateOfBirth').value = profile.dateOfBirth.split('T')[0];
                }
                
                if (profile.gender) {
                    document.getElementById('gender').value = profile.gender;
                }
                
                if (profile.address1 && profile.address1 !== 'PENDING') {
                    document.getElementById('address1').value = profile.address1;
                }
                
                if (profile.address2) {
                    document.getElementById('address2').value = profile.address2;
                }
                
                if (profile.city && profile.city !== 'PENDING') {
                    document.getElementById('city').value = profile.city;
                }
                
                if (profile.postcode && profile.postcode !== '00000') {
                    document.getElementById('postcode').value = profile.postcode;
                }
                
                if (profile.state) {
                    document.getElementById('state').value = profile.state;
                }
                
                if (profile.identificationType) {
                    document.getElementById('identificationType').value = profile.identificationType;
                }
                
                if (profile.identificationNo && profile.identificationNo !== 'PENDING') {
                    document.getElementById('identificationNo').value = profile.identificationNo;
                }
            }

            // Load user phone if available
            if (data.data.user && data.data.user.phone && data.data.user.phone !== '+60000000000') {
                document.getElementById('phone').value = data.data.user.phone;
            }
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Load profile on page load
loadExistingProfile();

// Make functions global
window.nextStep = nextStep;
window.prevStep = prevStep;
