# FitPulse Backend Integration Guide

## Option 1: Node.js + Express (Recommended for Quick Setup)

### Installation
```bash
npm init -y
npm install express cors dotenv bcryptjs jsonwebtoken mongoose body-parser
npm install --save-dev nodemon
```

### Backend URL
- Replace `localhost:5000` with your actual backend URL

### Authentication Flow
1. User registers → Password hashed with bcrypt → Stored in DB
2. User logs in → Password verified → JWT token returned
3. Token stored in localStorage → Sent with every request
4. Backend validates token on protected routes

---

## API Endpoints Needed

### Authentication
- `POST /auth/register` - Create new account
- `POST /auth/login` - Login user
- `POST /auth/logout` - Logout

### Customers
- `GET /customers` - Get all customers
- `POST /customers` - Add new customer
- `PUT /customers/:id` - Update customer
- `DELETE /customers/:id` - Delete customer

### Workouts
- `GET /workouts` - Get all workouts
- `POST /workouts` - Add workout
- `PUT /workouts/:id` - Update workout
- `DELETE /workouts/:id` - Delete workout

### Workout Logs
- `GET /logs` - Get workout logs
- `POST /logs` - Log workout session
- `GET /logs/:customerId` - Get customer's logs

### Foods
- `GET /foods` - Get food database
- `POST /foods` - Add food item

### Water Tracking
- `GET /water/:customerId` - Get water intake
- `POST /water/:customerId` - Log water

---

## Connection Code Changes

See `fitpulse_backend_modified.html` for the complete modified version with:
- API calls instead of localStorage
- JWT token management
- Error handling
- Loading states

