// API Configuration
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api'
    : '/api';

// Check authentication
const accessToken = localStorage.getItem('accessToken');
if (!accessToken) {
    window.location.href = '/login';
}

// Decode JWT to get user info
function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
}

// Get user data from token
const userData = parseJwt(accessToken);
if (userData) {
    document.getElementById('userName').textContent = userData.email.split('@')[0];
}

// Load dashboard data
async function loadDashboard() {
    try {
        // In a real app, this would fetch from API
        // For now, we'll use mock data and show the referral code
        
        // Try to get user profile
        const response = await fetch(`${API_URL}/user/profile`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            if (data.success) {
                const profile = data.data.profile;
                const referralCode = data.data.referralCode;
                
                // Update user name
                if (profile && profile.firstName !== 'User') {
                    document.getElementById('userName').textContent = `${profile.firstName} ${profile.lastName}`;
                }
                
                // Update referral code
                if (referralCode) {
                    document.getElementById('referralCode').textContent = referralCode;
                    const baseUrl = window.location.origin;
                    document.getElementById('referralLink').value = `${baseUrl}/register?ref=${referralCode}`;
                }
                
                // Check if profile is incomplete
                if (profile && profile.identificationNo === 'PENDING') {
                    document.getElementById('profileIncompleteBanner').style.display = 'flex';
                }
            }
        } else {
            // If API not available, show static referral code
            // In production, this would redirect to login
            console.log('Profile API not available yet');
        }
        
        // Load stats (mock data for now)
        loadStats();
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
        // Show static content
        loadStats();
    }
}

// Load statistics
function loadStats() {
    // Mock data - in production, this would come from API
    const stats = {
        totalEarnings: 0,
        totalReferrals: 0,
        conversionRate: 0,
        totalClicks: 0
    };
    
    document.getElementById('totalEarnings').textContent = `RM ${stats.totalEarnings.toFixed(2)}`;
    document.getElementById('totalReferrals').textContent = stats.totalReferrals;
    document.getElementById('conversionRate').textContent = `${stats.conversionRate}%`;
    document.getElementById('totalClicks').textContent = stats.totalClicks;
}

// Copy referral code
document.getElementById('copyCodeBtn').addEventListener('click', function() {
    const code = document.getElementById('referralCode').textContent;
    navigator.clipboard.writeText(code).then(() => {
        this.textContent = '✓ Copied!';
        setTimeout(() => {
            this.textContent = '📋 Copy';
        }, 2000);
    });
});

// Copy referral link
document.getElementById('copyLinkBtn').addEventListener('click', function() {
    const link = document.getElementById('referralLink');
    link.select();
    navigator.clipboard.writeText(link.value).then(() => {
        this.textContent = '✓ Copied!';
        setTimeout(() => {
            this.textContent = '📋 Copy';
        }, 2000);
    });
});

// Share buttons
document.querySelector('.share-btn.whatsapp').addEventListener('click', function() {
    const link = document.getElementById('referralLink').value;
    const text = `Join our insurance affiliate program and start earning! Use my referral link: ${link}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
});

document.querySelector('.share-btn.facebook').addEventListener('click', function() {
    const link = document.getElementById('referralLink').value;
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
    window.open(facebookUrl, '_blank');
});

document.querySelector('.share-btn.twitter').addEventListener('click', function() {
    const link = document.getElementById('referralLink').value;
    const text = 'Join our insurance affiliate program and start earning!';
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`;
    window.open(twitterUrl, '_blank');
});

document.querySelector('.share-btn.email').addEventListener('click', function() {
    const link = document.getElementById('referralLink').value;
    const subject = 'Join Our Insurance Affiliate Program';
    const body = `Hi,\n\nI wanted to share this opportunity with you!\n\nJoin our insurance affiliate program and start earning commissions by referring customers.\n\nUse my referral link to sign up: ${link}\n\nBest regards`;
    const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', function() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
    }
});

// Load dashboard on page load
loadDashboard();
