// server.js - FitPulse Backend (Node.js + Express)
// Install: npm install express cors dotenv bcryptjs jsonwebtoken

const express = require('express');
const cors = require('cors');
require('dotenv').config();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================================
// MIDDLEWARE
// ============================================================
app.use(cors());
app.use(express.json());

const path = require('path');

// Serve static files from the root directory
app.use(express.static(__dirname));

// Route to serve fitpulse.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'fitpulse.html'));
});

// Simple in-memory storage (use MongoDB/PostgreSQL in production)
let users = [];
let customers = [
  {id:1,name:'Arjun Kumar',age:28,gender:'Male',height:178,weight:82,goal:'Weight Loss',activity:'Moderate',email:'arjun@email.com',phone:'+91 9876543210',notes:'No knee issues',photo:null,createdAt:'2025-01-15',userId:1},
  {id:2,name:'Priya Sharma',age:24,gender:'Female',height:162,weight:58,goal:'Muscle Gain',activity:'Active',email:'priya@email.com',phone:'+91 9876543211',notes:'Vegetarian',photo:null,createdAt:'2025-01-20',userId:1},
  {id:3,name:'Ramesh Patel',age:35,gender:'Male',height:170,weight:90,goal:'Weight Loss',activity:'Light',email:'ramesh@email.com',phone:'+91 9876543212',notes:'Diabetic - low sugar diet',photo:null,createdAt:'2025-02-01',userId:1},
  {id:4,name:'Kavya Nair',age:22,gender:'Female',height:165,weight:55,goal:'Endurance',activity:'Very Active',email:'kavya@email.com',phone:'+91 9876543213',notes:'Marathon training',photo:null,createdAt:'2025-02-10',userId:1},
  {id:5,name:'Mohammed Ali',age:30,gender:'Male',height:175,weight:75,goal:'Muscle Gain',activity:'Active',email:'ali@email.com',phone:'+91 9876543214',notes:'',photo:null,createdAt:'2025-02-15',userId:1},
  {id:6,name:'Sunita Devi',age:40,gender:'Female',height:155,weight:68,goal:'Maintenance',activity:'Moderate',email:'sunita@email.com',phone:'+91 9876543215',notes:'Postnatal recovery',photo:null,createdAt:'2025-03-01',userId:1}
];
let workouts = [
  {id:1,name:'Running',category:'Cardio',duration:30,calories:350,difficulty:'Beginner',muscle:'Legs, Core',emoji:'🏃'},
  {id:2,name:'Bench Press',category:'Strength',duration:45,calories:280,difficulty:'Intermediate',muscle:'Chest, Triceps',emoji:'🏋️'},
  {id:3,name:'Tabata HIIT',category:'HIIT',duration:20,calories:450,difficulty:'Advanced',muscle:'Full Body',emoji:'⚡'},
  {id:4,name:'Sun Salutation',category:'Yoga',duration:40,calories:180,difficulty:'Beginner',muscle:'Full Body',emoji:'🧘'},
  {id:5,name:'Pull-Ups',category:'Calisthenics',duration:25,calories:220,difficulty:'Intermediate',muscle:'Back, Biceps',emoji:'💪'},
  {id:6,name:'Box Jumps',category:'CrossFit',duration:35,calories:380,difficulty:'Advanced',muscle:'Legs, Glutes',emoji:'📦'},
  {id:7,name:'Deadlift',category:'Strength',duration:50,calories:320,difficulty:'Advanced',muscle:'Back, Hamstrings',emoji:'🔩'},
  {id:8,name:'Cycling',category:'Cardio',duration:45,calories:400,difficulty:'Beginner',muscle:'Legs',emoji:'🚴'},
  {id:9,name:'Yoga Flow',category:'Yoga',duration:60,calories:200,difficulty:'Beginner',muscle:'Full Body, Spine',emoji:'🌿'},
  {id:10,name:'Burpees',category:'HIIT',duration:15,calories:300,difficulty:'Intermediate',muscle:'Full Body',emoji:'🔥'},
  {id:11,name:'Pigeon Pose',category:'Flexibility',duration:20,calories:100,difficulty:'Beginner',muscle:'Hips, Glutes',emoji:'🤸'},
  {id:12,name:'Shoulder Press',category:'Strength',duration:40,calories:250,difficulty:'Intermediate',muscle:'Shoulders, Triceps',emoji:'🙌'}
];
let foods = [
  {id:1,name:'Oatmeal',emoji:'🥣',category:'Breakfast',serving:'100g',calories:389,protein:17,carbs:66,fat:7},
  {id:2,name:'Scrambled Eggs',emoji:'🍳',category:'Breakfast',serving:'2 eggs',calories:182,protein:12,carbs:2,fat:14},
  {id:3,name:'Grilled Chicken',emoji:'🍗',category:'Lunch',serving:'150g',calories:231,protein:43,carbs:0,fat:5},
  {id:4,name:'Brown Rice',emoji:'🍚',category:'Lunch',serving:'100g',calories:216,protein:5,carbs:45,fat:2},
  {id:5,name:'Salmon',emoji:'🐟',category:'Dinner',serving:'150g',calories:280,protein:39,carbs:0,fat:14},
  {id:6,name:'Broccoli',emoji:'🥦',category:'Dinner',serving:'100g',calories:55,protein:4,carbs:11,fat:1},
  {id:7,name:'Banana',emoji:'🍌',category:'Snacks',serving:'1 medium',calories:89,protein:1,carbs:23,fat:0},
  {id:8,name:'Almonds',emoji:'🥜',category:'Snacks',serving:'30g',calories:174,protein:6,carbs:6,fat:15},
  {id:9,name:'Protein Shake',emoji:'🥤',category:'Pre-Workout',serving:'1 scoop',calories:130,protein:25,carbs:5,fat:2},
  {id:10,name:'Greek Yogurt',emoji:'🥛',category:'Post-Workout',serving:'200g',calories:190,protein:17,carbs:24,fat:5},
  {id:11,name:'Sweet Potato',emoji:'🍠',category:'Lunch',serving:'150g',calories:172,protein:3,carbs:40,fat:0},
  {id:12,name:'Cottage Cheese',emoji:'🧀',category:'Snacks',serving:'100g',calories:98,protein:11,carbs:3,fat:4},
  {id:13,name:'Whole Wheat Bread',emoji:'🍞',category:'Breakfast',serving:'2 slices',calories:160,protein:7,carbs:30,fat:2},
  {id:14,name:'Lentil Soup',emoji:'🍲',category:'Dinner',serving:'250ml',calories:210,protein:15,carbs:30,fat:3},
  {id:15,name:'Energy Bar',emoji:'🍫',category:'Pre-Workout',serving:'1 bar',calories:200,protein:8,carbs:30,fat:7}
];
let workoutLogs = [
  {id:1,customerId:1,workoutId:1,date:'2025-04-01',sets:3,reps:null,duration:30,calories:350,notes:'Great run!',userId:1},
  {id:2,customerId:2,workoutId:2,date:'2025-04-01',sets:4,reps:10,duration:45,calories:280,notes:'',userId:1},
  {id:3,customerId:3,workoutId:8,date:'2025-03-31',sets:1,reps:null,duration:45,calories:400,notes:'',userId:1},
  {id:4,customerId:1,workoutId:3,date:'2025-03-30',sets:4,reps:null,duration:20,calories:450,notes:'Intense!',userId:1},
  {id:5,customerId:4,workoutId:1,date:'2025-04-01',sets:1,reps:null,duration:60,calories:700,notes:'Marathon prep',userId:1}
];
let water = {};

// Pre-populate with default user trainer@fitpulse.com / password123
(async () => {
  const hashedPassword = await bcrypt.hash('password123', 10);
  users.push({
    id: 1,
    name: 'FitPulse Trainer',
    email: 'trainer@fitpulse.com',
    password: hashedPassword,
    role: 'Fitness Trainer',
    createdAt: new Date()
  });
})();

// ============================================================
// HELPERS
// ============================================================
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-me';

function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

// Middleware to check authentication
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  
  const decoded = verifyToken(token);
  if (!decoded) return res.status(401).json({ error: 'Invalid token' });
  
  req.userId = decoded.userId;
  next();
};

// Middleware to restrict access to Admins and Fitness Trainers
const trainerOnly = (req, res, next) => {
  const user = users.find(u => u.id === req.userId);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  
  if (user.role !== 'Admin' && user.role !== 'Fitness Trainer') {
    return res.status(403).json({ error: 'Forbidden: Admin or Fitness Trainer role required' });
  }
  next();
};

// ============================================================
// AUTH ENDPOINTS
// ============================================================
app.post('/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: Date.now(),
    name,
    email,
    password: hashedPassword,
    role: role || 'Customer',
    createdAt: new Date()
  };
  
  users.push(newUser);
  const token = generateToken(newUser.id);
  
  res.json({
    message: 'Registration successful',
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
  });
});

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });
  
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return res.status(401).json({ error: 'Invalid email or password' });
  
  const token = generateToken(user.id);
  res.json({
    message: 'Login successful',
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

// ============================================================
// CUSTOMERS ENDPOINTS
// ============================================================
app.get('/customers', authMiddleware, (req, res) => {
  res.json(customers);
});

app.post('/customers', authMiddleware, trainerOnly, (req, res) => {
  const { name, age, gender, height, weight, goal, activity, email, phone, notes } = req.body;
  
  const newCustomer = {
    id: Date.now(),
    name, age, gender, height, weight, goal, activity, email, phone, notes,
    createdAt: new Date().toISOString().split('T')[0],
    userId: req.userId
  };
  
  customers.push(newCustomer);
  res.json({ message: 'Customer added', customer: newCustomer });
});

app.put('/customers/:id', authMiddleware, trainerOnly, (req, res) => {
  const customer = customers.find(c => c.id == req.params.id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  
  Object.assign(customer, req.body);
  res.json({ message: 'Customer updated', customer });
});

app.delete('/customers/:id', authMiddleware, trainerOnly, (req, res) => {
  const index = customers.findIndex(c => c.id == req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Customer not found' });
  
  customers.splice(index, 1);
  res.json({ message: 'Customer deleted' });
});

// ============================================================
// WORKOUTS ENDPOINTS
// ============================================================
app.get('/workouts', (req, res) => {
  res.json(workouts);
});

app.post('/workouts', authMiddleware, trainerOnly, (req, res) => {
  const { name, category, duration, calories, difficulty, muscle, emoji } = req.body;
  
  const newWorkout = {
    id: Date.now(),
    name, category, duration, calories, difficulty, muscle, emoji,
    userId: req.userId
  };
  
  workouts.push(newWorkout);
  res.json({ message: 'Workout added', workout: newWorkout });
});

// ============================================================
// WORKOUT LOGS ENDPOINTS
// ============================================================
app.get('/logs', authMiddleware, (req, res) => {
  const customerId = req.query.customerId;
  const logs = customerId 
    ? workoutLogs.filter(l => l.customerId == customerId)
    : workoutLogs;
  res.json(logs);
});

app.post('/logs', authMiddleware, trainerOnly, (req, res) => {
  const { customerId, workoutId, date, sets, reps, duration, calories, notes } = req.body;
  
  const newLog = {
    id: Date.now(),
    customerId, workoutId, date, sets, reps, duration, calories, notes,
    userId: req.userId
  };
  
  workoutLogs.push(newLog);
  res.json({ message: 'Workout logged', log: newLog });
});

// ============================================================
// FOODS ENDPOINTS
// ============================================================
app.get('/foods', (req, res) => {
  res.json(foods);
});

app.post('/foods', authMiddleware, (req, res) => {
  const { name, emoji, category, serving, calories, protein, carbs, fat } = req.body;
  
  const newFood = {
    id: Date.now(),
    name, emoji, category, serving, calories, protein, carbs, fat,
    userId: req.userId
  };
  
  foods.push(newFood);
  res.json({ message: 'Food added', food: newFood });
});

// ============================================================
// WATER TRACKING
// ============================================================
app.get('/water/:customerId', (req, res) => {
  const waterData = water[req.params.customerId] || 0;
  res.json({ customerId: req.params.customerId, amount: waterData });
});

app.post('/water/:customerId', authMiddleware, (req, res) => {
  const { amount } = req.body;
  water[req.params.customerId] = (water[req.params.customerId] || 0) + amount;
  
  res.json({
    message: 'Water logged',
    customerId: req.params.customerId,
    amount: water[req.params.customerId]
  });
});

// ============================================================
// ERROR HANDLING
// ============================================================
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, () => {
  console.log(`🚀 FitPulse Backend running on http://localhost:${PORT}`);
  console.log('📌 API Base URL: http://localhost:5000');
  console.log('📌 CORS enabled for frontend calls');
});
