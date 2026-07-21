// ============================================================
// KEY MODIFICATIONS FOR FITPULSE.HTML TO USE BACKEND
// ============================================================

// 1. ADD API BASE URL AT THE TOP (after opening <script> tag)
// ============================================================
const API_BASE = 'http://localhost:5000'; // Change to your backend URL
let authToken = localStorage.getItem('authToken'); // Persist JWT token

// 2. REPLACE AUTH FUNCTIONS
// ============================================================
async function doLogin() {
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass = document.getElementById('loginPass').value;
  
  if (!email || !pass) {
    showAuthMsg('loginError', 'Please enter your email and password.');
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass })
    });

    const data = await response.json();

    if (!response.ok) {
      showAuthMsg('loginError', data.error || 'Login failed');
      return;
    }

    // Save token and login
    authToken = data.token;
    localStorage.setItem('authToken', authToken);
    loginSuccess(data.user);
  } catch (error) {
    showAuthMsg('loginError', 'Connection error: ' + error.message);
  }
}

async function doRegister() {
  const first = document.getElementById('regFirst').value.trim();
  const last = document.getElementById('regLast').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const role = document.getElementById('regRole').value;
  const pass = document.getElementById('regPass').value;
  const pass2 = document.getElementById('regPass2').value;

  if (!first || !last || !email || !pass || !pass2) {
    showAuthMsg('registerError', 'Please fill in all fields.');
    return;
  }
  
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showAuthMsg('registerError', 'Please enter a valid email address.');
    return;
  }
  
  if (pass.length < 6) {
    showAuthMsg('registerError', 'Password must be at least 6 characters.');
    return;
  }
  
  if (pass !== pass2) {
    showAuthMsg('registerError', 'Passwords do not match.');
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: first + ' ' + last,
        email,
        password: pass,
        role
      })
    });

    const data = await response.json();

    if (!response.ok) {
      showAuthMsg('registerError', data.error || 'Registration failed');
      return;
    }

    // Save token and auto-login
    authToken = data.token;
    localStorage.setItem('authToken', authToken);
    showToast('✅', 'Account Created!', `Welcome ${first}!`);
    loginSuccess(data.user);
  } catch (error) {
    showAuthMsg('registerError', 'Connection error: ' + error.message);
  }
}

function doLogout() {
  authToken = null;
  localStorage.removeItem('authToken');
  LS.remove(KEY_SESSION);
  state.currentUser = null;
  document.getElementById('mainApp').classList.remove('active');
  document.getElementById('authPages').style.display = 'block';
  document.getElementById('loginPass').value = '';
  showAuthPage('loginPage');
  showToast('👋', 'Logged Out', 'See you next time!');
}

// 3. REPLACE SAVE CUSTOMER (API Call)
// ============================================================
async function saveCustomer() {
  const name = document.getElementById('cName').value.trim();
  if (!name) {
    showToast('⚠️', 'Error', 'Please enter first name');
    return;
  }

  const data = {
    name: name + ' ' + document.getElementById('cLastName').value.trim(),
    age: parseInt(document.getElementById('cAge').value) || 25,
    gender: document.getElementById('cGender').value || 'Male',
    height: parseFloat(document.getElementById('cHeight').value) || 170,
    weight: parseFloat(document.getElementById('cWeight').value) || 70,
    goal: document.getElementById('cGoal').value,
    activity: document.getElementById('cActivity').value,
    email: document.getElementById('cEmail').value,
    phone: document.getElementById('cPhone').value,
    notes: document.getElementById('cNotes').value
  };

  try {
    let url = `${API_BASE}/customers`;
    let method = 'POST';

    if (editingCustomerId) {
      url += `/${editingCustomerId}`;
      method = 'PUT';
    }

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
      showToast('⚠️', 'Error', result.error || 'Failed to save');
      return;
    }

    if (editingCustomerId) {
      const idx = state.customers.findIndex(c => c.id === editingCustomerId);
      if (idx !== -1) state.customers[idx] = result.customer;
      showToast('✅', 'Updated!', `${data.name} has been updated.`);
      editingCustomerId = null;
    } else {
      state.customers.push(result.customer);
      showToast('✅', 'Customer Added!', `${data.name} has been registered.`);
    }

    saveState();
    closeModal('addCustomerModal');
    renderCustomerGrid();
    renderDashboard();
    populateSelects();
  } catch (error) {
    showToast('⚠️', 'Error', 'Connection error: ' + error.message);
  }
}

// 4. REPLACE LOAD CUSTOMERS (API Call)
// ============================================================
async function loadCustomers() {
  try {
    const response = await fetch(`${API_BASE}/customers`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    if (!response.ok) throw new Error('Failed to load customers');

    const data = await response.json();
    state.customers = data;
    saveState();
  } catch (error) {
    console.error('Error loading customers:', error);
    // Fall back to localStorage if API fails
    state.customers = LS.get(KEY_CUSTOMERS, []);
  }
}

// 5. REPLACE SAVE WORKOUT (API Call)
// ============================================================
async function saveWorkout() {
  const name = document.getElementById('wName').value.trim();
  if (!name) {
    showToast('⚠️', 'Error', 'Enter workout name');
    return;
  }

  const data = {
    name,
    category: document.getElementById('wCat').value,
    duration: parseInt(document.getElementById('wDur').value) || 30,
    calories: parseInt(document.getElementById('wCal').value) || 200,
    difficulty: document.getElementById('wDiff').value,
    muscle: document.getElementById('wMuscle').value || 'Full Body',
    emoji: document.getElementById('wEmoji').value || '💪'
  };

  try {
    const response = await fetch(`${API_BASE}/workouts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) throw new Error('Failed to save workout');

    const result = await response.json();
    state.workouts.push(result.workout);
    saveState();
    closeModal('addWorkoutModal');
    renderWorkouts(workoutFilter);
    populateSelects();
    showToast('✅', 'Workout Added!', `${name} added to library.`);
  } catch (error) {
    showToast('⚠️', 'Error', error.message);
  }
}

// 6. REPLACE SAVE WORKOUT LOG (API Call)
// ============================================================
async function saveWorkoutLog() {
  const custId = parseInt(document.getElementById('logCust').value);
  const wId = parseInt(document.getElementById('logWorkout').value);

  if (!custId || !wId) {
    showToast('⚠️', 'Error', 'Select customer and workout');
    return;
  }

  const data = {
    customerId: custId,
    workoutId: wId,
    date: document.getElementById('logDate').value || new Date().toISOString().split('T')[0],
    sets: parseInt(document.getElementById('logSets').value) || 0,
    reps: parseInt(document.getElementById('logReps').value) || 0,
    duration: parseInt(document.getElementById('logDur').value) || 30,
    calories: parseInt(document.getElementById('logCal').value) || 200,
    notes: document.getElementById('logNotes').value
  };

  try {
    const response = await fetch(`${API_BASE}/logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) throw new Error('Failed to log workout');

    const result = await response.json();
    state.workoutLogs.push(result.log);
    saveState();
    closeModal('logWorkoutModal');
    renderWorkoutLog();
    showToast('✅', 'Session Logged!', 'Workout session recorded.');
  } catch (error) {
    showToast('⚠️', 'Error', error.message);
  }
}

// 7. INIT FUNCTION WITH API CALLS
// ============================================================
async function init() {
  try {
    // Load all data from API
    await loadCustomers();
    // Load workouts, foods, etc. similarly
    
    state.workouts = LS.get(KEY_WORKOUTS, seedWorkouts);
    state.foods = LS.get(KEY_FOODS, seedFoods);
    state.workoutLogs = LS.get(KEY_LOGS, seedLogs);
    state.reminders = LS.get(KEY_REMINDERS, seedReminders);
    state.calendarEvents = LS.get(KEY_CALENDAR, {});
    state.waterIntake = LS.get(KEY_WATER, 1600);

    renderDashboard();
    renderCustomerGrid();
    renderWorkouts('all');
    renderFoodList('all', '');
    renderMealPlan();
    renderCalendar();
    renderWorkoutLog();
    renderWater();
    renderAchievements();
    renderReminders();
    renderAnalytics();
    populateSelects();
    renderMacros();
    renderCharts();
    showRegisteredAccounts();
  } catch (error) {
    console.error('Error initializing app:', error);
    showToast('⚠️', 'Error', 'Failed to load data');
  }
}

// 8. BOOT FUNCTION WITH TOKEN CHECK
// ============================================================
(function boot() {
  // Apply saved theme
  const savedTheme = LS.get(KEY_THEME, 'dark');
  if (savedTheme === 'light') {
    isDark = false;
    document.documentElement.setAttribute('data-theme', 'light');
    document.getElementById('themeBtn').textContent = '☀️';
  }

  // Check for stored token
  authToken = localStorage.getItem('authToken');
  if (authToken) {
    // Token exists - verify it's still valid
    try {
      // You can add a verify endpoint to check token validity
      document.getElementById('authPages').style.display = 'none';
      // Auto-load user info from token or API
      init();
      document.getElementById('mainApp').classList.add('active');
    } catch (error) {
      localStorage.removeItem('authToken');
      document.getElementById('authPages').style.display = 'block';
      showAuthPage('loginPage');
    }
  } else {
    // No token - show login
    document.getElementById('authPages').style.display = 'block';
    showAuthPage('loginPage');
  }
})();
