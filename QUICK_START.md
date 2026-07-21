# FitPulse Backend Integration - Quick Start Guide

## 📋 Setup Steps

### Step 1: Set Up Backend Server (Node.js + Express)

#### 1a. Create a folder for the backend
```bash
mkdir fitpulse-backend
cd fitpulse-backend
```

#### 1b. Copy the provided files
- Copy `server.js` to the backend folder
- Copy `package.json` to the backend folder
- Copy `.env` to the backend folder

#### 1c. Install dependencies
```bash
npm install
```

#### 1d. Start the server
```bash
npm run dev
# or: npm start
```

You should see:
```
🚀 FitPulse Backend running on http://localhost:5000
📌 API Base URL: http://localhost:5000
📌 CORS enabled for frontend calls
```

---

### Step 2: Update Frontend Code

#### 2a. Update API Base URL
In `fitpulse.html`, add at the start of the `<script>` section:
```javascript
const API_BASE = 'http://localhost:5000'; // Your backend URL
let authToken = localStorage.getItem('authToken');
```

#### 2b. Replace Key Functions
Copy the functions from `API_MODIFICATIONS.js` and replace them in your HTML:
- `doLogin()`
- `doRegister()`
- `doLogout()`
- `saveCustomer()`
- `saveWorkout()`
- `saveWorkoutLog()`
- And others that make API calls

#### 2c. Update Init Function
Modify the `init()` function to load data from API instead of localStorage:
```javascript
async function init() {
  try {
    await loadCustomers();
    await loadWorkouts();
    await loadFoods();
    // ... render functions
  } catch (error) {
    showToast('⚠️', 'Error', 'Failed to load data');
  }
}
```

---

## 🔌 API Endpoints Reference

### Authentication
```
POST /auth/register
  Body: { name, email, password, role }
  Response: { message, token, user }

POST /auth/login
  Body: { email, password }
  Response: { message, token, user }
```

### Customers
```
GET /customers
  Headers: { Authorization: "Bearer <token>" }
  Response: [{ id, name, age, gender, height, weight, goal, ... }]

POST /customers
  Headers: { Authorization: "Bearer <token>" }
  Body: { name, age, gender, height, weight, goal, activity, email, phone, notes }
  Response: { message, customer }

PUT /customers/:id
  Headers: { Authorization: "Bearer <token>" }
  Body: { fields to update }
  Response: { message, customer }

DELETE /customers/:id
  Headers: { Authorization: "Bearer <token>" }
  Response: { message }
```

### Workouts
```
GET /workouts
  Response: [{ id, name, category, duration, calories, ... }]

POST /workouts
  Headers: { Authorization: "Bearer <token>" }
  Body: { name, category, duration, calories, difficulty, muscle, emoji }
  Response: { message, workout }
```

### Workout Logs
```
GET /logs?customerId=123
  Headers: { Authorization: "Bearer <token>" }
  Response: [{ id, customerId, workoutId, date, sets, reps, ... }]

POST /logs
  Headers: { Authorization: "Bearer <token>" }
  Body: { customerId, workoutId, date, sets, reps, duration, calories, notes }
  Response: { message, log }
```

### Foods
```
GET /foods
  Response: [{ id, name, emoji, category, serving, calories, protein, carbs, fat }]

POST /foods
  Headers: { Authorization: "Bearer <token>" }
  Body: { name, emoji, category, serving, calories, protein, carbs, fat }
  Response: { message, food }
```

### Water Tracking
```
GET /water/:customerId
  Response: { customerId, amount }

POST /water/:customerId
  Headers: { Authorization: "Bearer <token>" }
  Body: { amount }
  Response: { customerId, amount }
```

---

## 🔐 Authentication Flow

1. **User Registers**
   - Frontend sends: `POST /auth/register` with name, email, password, role
   - Backend hashes password with bcrypt
   - Backend returns JWT token

2. **Token Storage**
   - Frontend stores token in `localStorage`
   - Token included in all requests: `Authorization: Bearer <token>`

3. **Token Usage**
   - Every API call includes the token
   - Backend verifies token validity
   - If invalid, return 401 error (redirect to login)

---

## 🚀 Deployment

### Option 1: Heroku
```bash
heroku login
heroku create your-app-name
git push heroku main
```

### Option 2: DigitalOcean / AWS / Google Cloud
1. Create VM instance
2. Install Node.js
3. Clone repository
4. `npm install`
5. Set environment variables
6. `npm start`
7. Use PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start server.js
   pm2 startup
   pm2 save
   ```

### Option 3: Docker
```dockerfile
FROM node:18
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

---

## 🗄️ Database Setup (Production)

### Option 1: MongoDB
```javascript
// Install: npm install mongoose
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI);

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: String,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
```

### Option 2: PostgreSQL
```javascript
// Install: npm install pg
const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

const query = `
  CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`;
```

---

## 🔧 Troubleshooting

### CORS Error
Add to server.js:
```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

### Token Expired
Implement token refresh:
```javascript
app.post('/auth/refresh', (req, res) => {
  const newToken = generateToken(req.userId);
  res.json({ token: newToken });
});
```

### 404 Errors
Check:
- Server is running on correct port
- API Base URL matches in frontend
- All endpoints are defined in server.js

---

## 📚 Next Steps

1. ✅ Get basic API working
2. ✅ Connect frontend to API
3. 📦 Set up database (MongoDB/PostgreSQL)
4. 🔐 Add email verification
5. 📧 Implement password reset
6. 🔔 Add push notifications
7. 📊 Add analytics
8. 🚀 Deploy to production

---

## 📞 Support Resources

- [Express.js Documentation](https://expressjs.com/)
- [JWT Documentation](https://jwt.io/)
- [CORS Documentation](https://enable-cors.org/)
- [bcryptjs Documentation](https://github.com/dcodeIO/bcrypt.js)
