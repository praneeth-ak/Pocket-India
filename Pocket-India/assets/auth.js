// Simple auth helper for frontend
const API_BASE = ''; // same-origin combined frontend + backend

async function apiAuth(path, options = {}){
  const headers = options.headers || {};
  headers['Content-Type'] = 'application/json';
  const token = localStorage.getItem('access_token');
  if (token) headers['Authorization'] = 'Bearer ' + token;
  options.headers = headers;

  const base = API_BASE ? API_BASE.replace(/\/+$/,'') : '';
  const url = base + '/api/' + path;
  const res = await fetch(url, options);
  if (res.status === 401) {
    // Not authorized - redirect to login
    localStorage.removeItem('access_token');
    window.location.href = '/login.html';
    return;
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'API error');
  return data;
}

// Register user
async function registerUser(username, email, password){
  return apiAuth('auth/register', {method:'POST', body: JSON.stringify({username, email, password})});
}

// Login user
async function loginUser(username, password){
  const data = await apiAuth('auth/login', {method:'POST', body: JSON.stringify({username, password})});
  if (data && data.access_token){
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('user', JSON.stringify(data.user));
  }
  return data;
}

// Get profile using token
async function getProfile(){
  return apiAuth('auth/profile');
}

// Logout
function logout(){
  apiAuth('auth/logout', { method: 'POST' }).catch(()=>{});
  localStorage.removeItem('access_token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}
