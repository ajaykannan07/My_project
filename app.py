from flask import Flask, request, jsonify
from flask_cors import CORS
import json
from datetime import datetime
from functools import wraps
import jwt

app = Flask(__name__)
CORS(app)

# Configuration
SECRET_KEY = 'your-secret-key-change-this'
app.config['SECRET_KEY'] = SECRET_KEY

# In-memory storage (replace with database in production)
users = []
customers = []
workouts = []
foods = []
logs = []

# ============================================================
# JWT HELPERS
# ============================================================
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        
        try:
            token = token.split(' ')[1]  # Remove 'Bearer '
            data = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
            current_user_id = data['userId']
        except:
            return jsonify({'error': 'Invalid token'}), 401
        
        return f(current_user_id, *args, **kwargs)
    
    return decorated

# ============================================================
# AUTH ENDPOINTS
# ============================================================
@app.route('/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'Customer')
    
    # Validate
    if not all([name, email, password]):
        return jsonify({'error': 'Missing required fields'}), 400
    
    # Check if email exists
    if any(u['email'] == email for u in users):
        return jsonify({'error': 'Email already registered'}), 400
    
    # Create user
    user = {
        'id': len(users) + 1,
        'name': name,
        'email': email,
        'password': password,  # In production: hash this!
        'role': role,
        'createdAt': datetime.now().isoformat()
    }
    users.append(user)
    
    # Generate token
    token = jwt.encode({'userId': user['id']}, SECRET_KEY, algorithm='HS256')
    
    return jsonify({
        'message': 'Registration successful',
        'token': token,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'role': user['role']
        }
    }), 201

@app.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return jsonify({'error': 'Missing email or password'}), 400
    
    # Find user
    user = next((u for u in users if u['email'] == email), None)
    
    if not user or user['password'] != password:
        return jsonify({'error': 'Invalid email or password'}), 401
    
    # Generate token
    token = jwt.encode({'userId': user['id']}, SECRET_KEY, algorithm='HS256')
    
    return jsonify({
        'message': 'Login successful',
        'token': token,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'role': user['role']
        }
    }), 200

# ============================================================
# CUSTOMERS ENDPOINTS
# ============================================================
@app.route('/customers', methods=['GET'])
@token_required
def get_customers(current_user_id):
    return jsonify(customers), 200

@app.route('/customers', methods=['POST'])
@token_required
def add_customer(current_user_id):
    data = request.get_json()
    
    customer = {
        'id': len(customers) + 1,
        'name': data.get('name'),
        'age': data.get('age'),
        'gender': data.get('gender'),
        'height': data.get('height'),
        'weight': data.get('weight'),
        'goal': data.get('goal'),
        'activity': data.get('activity'),
        'email': data.get('email'),
        'phone': data.get('phone'),
        'notes': data.get('notes'),
        'createdAt': datetime.now().isoformat().split('T')[0]
    }
    
    customers.append(customer)
    
    return jsonify({
        'message': 'Customer added',
        'customer': customer
    }), 201

@app.route('/customers/<int:customer_id>', methods=['PUT'])
@token_required
def update_customer(current_user_id, customer_id):
    customer = next((c for c in customers if c['id'] == customer_id), None)
    
    if not customer:
        return jsonify({'error': 'Customer not found'}), 404
    
    data = request.get_json()
    customer.update(data)
    
    return jsonify({
        'message': 'Customer updated',
        'customer': customer
    }), 200

@app.route('/customers/<int:customer_id>', methods=['DELETE'])
@token_required
def delete_customer(current_user_id, customer_id):
    global customers
    customers = [c for c in customers if c['id'] != customer_id]
    
    return jsonify({'message': 'Customer deleted'}), 200

# ============================================================
# WORKOUTS ENDPOINTS
# ============================================================
@app.route('/workouts', methods=['GET'])
def get_workouts():
    return jsonify(workouts), 200

@app.route('/workouts', methods=['POST'])
@token_required
def add_workout(current_user_id):
    data = request.get_json()
    
    workout = {
        'id': len(workouts) + 1,
        'name': data.get('name'),
        'category': data.get('category'),
        'duration': data.get('duration'),
        'calories': data.get('calories'),
        'difficulty': data.get('difficulty'),
        'muscle': data.get('muscle'),
        'emoji': data.get('emoji')
    }
    
    workouts.append(workout)
    
    return jsonify({
        'message': 'Workout added',
        'workout': workout
    }), 201

# ============================================================
# WORKOUT LOGS ENDPOINTS
# ============================================================
@app.route('/logs', methods=['GET'])
@token_required
def get_logs(current_user_id):
    customer_id = request.args.get('customerId')
    
    if customer_id:
        filtered_logs = [l for l in logs if l['customerId'] == int(customer_id)]
        return jsonify(filtered_logs), 200
    
    return jsonify(logs), 200

@app.route('/logs', methods=['POST'])
@token_required
def add_log(current_user_id):
    data = request.get_json()
    
    log = {
        'id': len(logs) + 1,
        'customerId': data.get('customerId'),
        'workoutId': data.get('workoutId'),
        'date': data.get('date'),
        'sets': data.get('sets'),
        'reps': data.get('reps'),
        'duration': data.get('duration'),
        'calories': data.get('calories'),
        'notes': data.get('notes')
    }
    
    logs.append(log)
    
    return jsonify({
        'message': 'Workout logged',
        'log': log
    }), 201

# ============================================================
# FOODS ENDPOINTS
# ============================================================
@app.route('/foods', methods=['GET'])
def get_foods():
    return jsonify(foods), 200

@app.route('/foods', methods=['POST'])
@token_required
def add_food(current_user_id):
    data = request.get_json()
    
    food = {
        'id': len(foods) + 1,
        'name': data.get('name'),
        'emoji': data.get('emoji'),
        'category': data.get('category'),
        'serving': data.get('serving'),
        'calories': data.get('calories'),
        'protein': data.get('protein'),
        'carbs': data.get('carbs'),
        'fat': data.get('fat')
    }
    
    foods.append(food)
    
    return jsonify({
        'message': 'Food added',
        'food': food
    }), 201

# ============================================================
# WATER TRACKING
# ============================================================
water_data = {}

@app.route('/water/<int:customer_id>', methods=['GET'])
def get_water(customer_id):
    amount = water_data.get(customer_id, 0)
    return jsonify({
        'customerId': customer_id,
        'amount': amount
    }), 200

@app.route('/water/<int:customer_id>', methods=['POST'])
@token_required
def log_water(current_user_id, customer_id):
    data = request.get_json()
    amount = data.get('amount', 0)
    
    if customer_id not in water_data:
        water_data[customer_id] = 0
    
    water_data[customer_id] += amount
    
    return jsonify({
        'message': 'Water logged',
        'customerId': customer_id,
        'amount': water_data[customer_id]
    }), 200

# ============================================================
# ERROR HANDLING
# ============================================================
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def server_error(error):
    return jsonify({'error': 'Internal server error'}), 500

# ============================================================
# HEALTH CHECK
# ============================================================
@app.route('/', methods=['GET'])
def health():
    return jsonify({
        'message': '🚀 FitPulse Backend running on Flask',
        'status': 'online',
        'version': '1.0.0'
    }), 200

# ============================================================
# RUN SERVER
# ============================================================
if __name__ == '__main__':
    print('🚀 FitPulse Backend running on http://localhost:5000')
    print('📌 API Base URL: http://localhost:5000')
    print('📌 CORS enabled for frontend calls')
    app.run(debug=True, port=5000, host='localhost')
