// Main JavaScript for Pocket India Fullstack Website
// Handles authentication, API calls, and UI interactions

// API Base URL (empty for same-origin)
const API_BASE = '';

// Authentication Helper Functions
async function apiCall(path, options = {}) {
  const headers = options.headers || {};
  headers['Content-Type'] = 'application/json';
  
  const token = localStorage.getItem('access_token');
  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }
  
  options.headers = headers;
  const url = API_BASE + '/api/' + path;
  
  try {
    const res = await fetch(url, options);
    
    if (res.status === 401) {
      // Unauthorized - clear token and redirect
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login.html';
      return null;
    }
    
    const data = await res.json();
    
    if (!res.ok) {
      throw new Error(data.error || 'API error');
    }
    
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Register User
async function registerUser(username, email, password) {
  return apiCall('auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password })
  });
}

// Login User
async function loginUser(username, password) {
  const data = await apiCall('auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  
  if (data && data.access_token) {
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('user', JSON.stringify(data.user));
  }
  
  return data;
}

// Get User Profile
async function getProfile() {
  return apiCall('auth/profile');
}

// Logout User
function logout() {
  apiCall('auth/logout', { method: 'POST' }).catch(() => {});
  localStorage.removeItem('access_token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

// Check if user is authenticated
function isAuthenticated() {
  return localStorage.getItem('access_token') !== null;
}

// Get current user from localStorage
function getCurrentUser() {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
}

// Get States List
async function getStates() {
  return apiCall('states');
}

// Get State Details
async function getState(slug) {
  return apiCall(`state/${slug}`);
}

// Get State JSON Data
async function getStateJSON(slug) {
  return apiCall(`state-json/${slug}`);
}

// Submit Contact Form
async function submitContact(name, email, subject, message) {
  return apiCall('contact', {
    method: 'POST',
    body: JSON.stringify({ name, email, subject, message })
  });
}

// Get All Contacts (Admin only)
async function getContacts() {
  return apiCall('contacts');
}

// UI Helper Functions
function showError(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = message;
    element.style.display = 'block';
  }
}

function hideError(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = '';
    element.style.display = 'none';
  }
}

function showSuccess(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = message;
    element.classList.add('alert', 'alert-success');
    element.style.display = 'block';
  }
}

// Initialize page based on authentication status
function initializePage() {
  const user = getCurrentUser();
  
  if (user) {
    // Update UI for authenticated user
    const userElements = document.querySelectorAll('.user-name');
    userElements.forEach(el => {
      el.textContent = user.username;
    });
    
    // Show/hide elements based on auth status
    document.querySelectorAll('.auth-only').forEach(el => {
      el.style.display = 'block';
    });
    
    document.querySelectorAll('.guest-only').forEach(el => {
      el.style.display = 'none';
    });
    
    // Show admin elements if user is admin
    if (user.is_admin) {
      document.querySelectorAll('.admin-only').forEach(el => {
        el.style.display = 'block';
      });
    }
  } else {
    // Show guest UI
    document.querySelectorAll('.auth-only').forEach(el => {
      el.style.display = 'none';
    });
    
    document.querySelectorAll('.guest-only').forEach(el => {
      el.style.display = 'block';
    });
  }
}

// Search functionality for states
function initializeSearch() {
  const searchInput = document.querySelector('.search-row input');
  const searchButton = document.querySelector('.search-row button');
  
  if (searchButton && searchInput) {
    searchButton.addEventListener('click', function() {
      const searchTerm = searchInput.value.toLowerCase();
      const stateCards = document.querySelectorAll('.state-card');
      
      stateCards.forEach(card => {
        const stateName = card.textContent.toLowerCase();
        const col = card.closest('.col');
        
        if (stateName.includes(searchTerm)) {
          col.style.display = 'block';
        } else {
          col.style.display = 'none';
        }
      });
    });
    
    // Search on Enter key
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        searchButton.click();
      }
    });
    
    // Clear search
    searchInput.addEventListener('input', function(e) {
      if (e.target.value === '') {
        document.querySelectorAll('.state-card').forEach(card => {
          card.closest('.col').style.display = 'block';
        });
      }
    });
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  initializePage();
  initializeSearch();
});

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    registerUser,
    loginUser,
    getProfile,
    logout,
    isAuthenticated,
    getCurrentUser,
    getStates,
    getState,
    getStateJSON,
    submitContact,
    getContacts,
    showError,
    hideError,
    showSuccess
  };
}
