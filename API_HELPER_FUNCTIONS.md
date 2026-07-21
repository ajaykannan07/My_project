# FitPulse - API Helper Functions

## JavaScript Utilities for API Integration

```javascript
// ============================================================
// API HELPER FUNCTIONS
// ============================================================

const API_BASE = 'http://localhost:5000';
let authToken = localStorage.getItem('authToken');

// Generic API call function
async function apiCall(endpoint, method = 'GET', body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await response.json();

    if (response.status === 401) {
      // Token expired or invalid
      handleUnauthorized();
      throw new Error('Session expired. Please log in again.');
    }

    if (!response.ok) {
      throw new Error(data.error || 'API request failed');
    }

    return { success: true, data };
  } catch (error) {
    console.error(`API Error [${method} ${endpoint}]:`, error);
    return { success: false, error: error.message };
  }
}

function handleUnauthorized() {
  authToken = null;
  localStorage.removeItem('authToken');
  doLogout();
  showToast('⚠️', 'Session Expired', 'Please log in again');
}

// ============================================================
// AUTH FUNCTIONS
// ============================================================

async function registerUser(name, email, password, role = 'Customer') {
  const result = await apiCall('/auth/register', 'POST', {
    name,
    email,
    password,
    role
  });

  if (result.success) {
    authToken = result.data.token;
    localStorage.setItem('authToken', authToken);
    return result.data.user;
  } else {
    throw new Error(result.error);
  }
}

async function loginUser(email, password) {
  const result = await apiCall('/auth/login', 'POST', {
    email,
    password
  });

  if (result.success) {
    authToken = result.data.token;
    localStorage.setItem('authToken', authToken);
    return result.data.user;
  } else {
    throw new Error(result.error);
  }
}

// ============================================================
// CUSTOMER FUNCTIONS
// ============================================================

async function fetchAllCustomers() {
  const result = await apiCall('/customers');
  return result.success ? result.data : [];
}

async function addCustomer(customerData) {
  const result = await apiCall('/customers', 'POST', customerData);
  if (result.success) {
    return result.data.customer;
  } else {
    throw new Error(result.error);
  }
}

async function updateCustomer(customerId, customerData) {
  const result = await apiCall(`/customers/${customerId}`, 'PUT', customerData);
  if (result.success) {
    return result.data.customer;
  } else {
    throw new Error(result.error);
  }
}

async function deleteCustomer(customerId) {
  const result = await apiCall(`/customers/${customerId}`, 'DELETE');
  if (!result.success) {
    throw new Error(result.error);
  }
}

// ============================================================
// WORKOUT FUNCTIONS
// ============================================================

async function fetchAllWorkouts() {
  const result = await apiCall('/workouts');
  return result.success ? result.data : [];
}

async function addWorkout(workoutData) {
  const result = await apiCall('/workouts', 'POST', workoutData);
  if (result.success) {
    return result.data.workout;
  } else {
    throw new Error(result.error);
  }
}

// ============================================================
// WORKOUT LOG FUNCTIONS
// ============================================================

async function fetchWorkoutLogs(customerId = null) {
  const endpoint = customerId ? `/logs?customerId=${customerId}` : '/logs';
  const result = await apiCall(endpoint);
  return result.success ? result.data : [];
}

async function logWorkout(logData) {
  const result = await apiCall('/logs', 'POST', logData);
  if (result.success) {
    return result.data.log;
  } else {
    throw new Error(result.error);
  }
}

// ============================================================
// FOOD FUNCTIONS
// ============================================================

async function fetchAllFoods() {
  const result = await apiCall('/foods');
  return result.success ? result.data : [];
}

async function addFood(foodData) {
  const result = await apiCall('/foods', 'POST', foodData);
  if (result.success) {
    return result.data.food;
  } else {
    throw new Error(result.error);
  }
}

// ============================================================
// WATER TRACKING FUNCTIONS
// ============================================================

async function getWaterIntake(customerId) {
  const result = await apiCall(`/water/${customerId}`);
  if (result.success) {
    return result.data.amount;
  }
  return 0;
}

async function logWater(customerId, amount) {
  const result = await apiCall(`/water/${customerId}`, 'POST', { amount });
  if (result.success) {
    return result.data;
  } else {
    throw new Error(result.error);
  }
}

// ============================================================
// LOADING INDICATOR
// ============================================================

function showLoadingSpinner() {
  const spinner = document.createElement('div');
  spinner.id = 'loadingSpinner';
  spinner.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(0,0,0,0.8);
    padding: 2rem;
    border-radius: 12px;
    z-index: 9999;
    text-align: center;
    color: white;
  `;
  spinner.innerHTML = '<div style="font-size:24px;margin-bottom:1rem;">⏳</div><div>Loading...</div>';
  document.body.appendChild(spinner);
}

function hideLoadingSpinner() {
  const spinner = document.getElementById('loadingSpinner');
  if (spinner) spinner.remove();
}

// ============================================================
// USAGE IN YOUR APP
// ============================================================

/* Example: Using these functions in your forms */

// In doLogin():
async function doLogin() {
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass = document.getElementById('loginPass').value;

  if (!email || !pass) {
    showAuthMsg('loginError', 'Please enter your email and password.');
    return;
  }

  showLoadingSpinner();

  try {
    const user = await loginUser(email, pass);
    hideLoadingSpinner();
    loginSuccess(user);
  } catch (error) {
    hideLoadingSpinner();
    showAuthMsg('loginError', error.message);
  }
}

// In saveCustomer():
async function saveCustomer() {
  const name = document.getElementById('cName').value.trim();
  if (!name) {
    showToast('⚠️', 'Error', 'Please enter first name');
    return;
  }

  const customerData = {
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

  showLoadingSpinner();

  try {
    let result;
    if (editingCustomerId) {
      result = await updateCustomer(editingCustomerId, customerData);
      const idx = state.customers.findIndex(c => c.id === editingCustomerId);
      if (idx !== -1) state.customers[idx] = result;
      showToast('✅', 'Updated!', `${customerData.name} has been updated.`);
      editingCustomerId = null;
    } else {
      result = await addCustomer(customerData);
      state.customers.push(result);
      showToast('✅', 'Customer Added!', `${customerData.name} has been registered.`);
    }

    saveState();
    closeModal('addCustomerModal');
    renderCustomerGrid();
    renderDashboard();
    populateSelects();
    hideLoadingSpinner();
  } catch (error) {
    hideLoadingSpinner();
    showToast('⚠️', 'Error', error.message);
  }
}

// In init():
async function init() {
  showLoadingSpinner();

  try {
    state.customers = await fetchAllCustomers();
    state.workouts = await fetchAllWorkouts();
    state.foods = await fetchAllFoods();
    state.workoutLogs = await fetchWorkoutLogs();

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

    hideLoadingSpinner();
  } catch (error) {
    hideLoadingSpinner();
    showToast('⚠️', 'Error', 'Failed to load data: ' + error.message);
  }
}
```

---

## Converting Existing Functions

### Pattern 1: localStorage → API GET
```javascript
// BEFORE (localStorage):
const customers = LS.get(KEY_CUSTOMERS, []);

// AFTER (API):
const customers = await fetchAllCustomers();
```

### Pattern 2: localStorage → API POST
```javascript
// BEFORE (localStorage):
state.customers.push(newCustomer);
LS.set(KEY_CUSTOMERS, state.customers);

// AFTER (API):
const newCustomer = await addCustomer(customerData);
state.customers.push(newCustomer);
```

### Pattern 3: localStorage → API PUT
```javascript
// BEFORE (localStorage):
const idx = state.customers.findIndex(c => c.id === id);
state.customers[idx] = updatedData;
LS.set(KEY_CUSTOMERS, state.customers);

// AFTER (API):
const updated = await updateCustomer(id, updatedData);
const idx = state.customers.findIndex(c => c.id === id);
state.customers[idx] = updated;
```

### Pattern 4: localStorage → API DELETE
```javascript
// BEFORE (localStorage):
state.customers = state.customers.filter(c => c.id !== id);
LS.set(KEY_CUSTOMERS, state.customers);

// AFTER (API):
await deleteCustomer(id);
state.customers = state.customers.filter(c => c.id !== id);
```

---

## Best Practices

1. **Always use try-catch** when calling async functions
2. **Show loading indicators** during API calls
3. **Handle 401 errors** (session expired)
4. **Fallback to localStorage** if API temporarily unavailable
5. **Validate data** before sending to API
6. **Log errors** for debugging
7. **Use meaningful error messages** in UI
