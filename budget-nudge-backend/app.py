from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

DB_PATH = 'data/db.json'

def ensure_db():
    os.makedirs('data', exist_ok=True)
    if not os.path.exists(DB_PATH):
        with open(DB_PATH, 'w') as f:
            json.dump({"transactions": []}, f)

def read_db():
    ensure_db()
    with open(DB_PATH, 'r') as f:
        return json.load(f)

def write_db(db):
    ensure_db()
    with open(DB_PATH, 'w') as f:
        json.dump(db, f, indent=2)

@app.route('/api/transactions', methods=['GET'])
def get_transactions():
    db = read_db()
    return jsonify(db.get('transactions', []))

@app.route('/api/transactions', methods=['POST'])
def create_transaction():
    data = request.json
    
    if 'amount' not in data or not isinstance(data['amount'], (int, float)):
        return jsonify({"error": "amount (number) is required"}), 400
    
    db = read_db()
    tx_id = str(int(datetime.now().timestamp() * 1000))
    tx = {
        "id": tx_id,
        "amount": data['amount'],
        "description": data.get('description', ''),
        "type": data.get('type', 'expense'),
        "date": data.get('date', datetime.now().isoformat())
    }
    
    db.setdefault('transactions', []).append(tx)
    write_db(db)
    
    return jsonify(tx), 201

@app.route('/api/transactions/<id>', methods=['PUT'])
def update_transaction(id):
    data = request.json
    db = read_db()
    txs = db.get('transactions', [])
    
    for i, tx in enumerate(txs):
        if tx['id'] == id:
            txs[i].update(data)
            write_db(db)
            return jsonify(txs[i])
    
    return jsonify({"error": "not found"}), 404

@app.route('/api/transactions/<id>', methods=['DELETE'])
def delete_transaction(id):
    db = read_db()
    txs = db.get('transactions', [])
    
    original_len = len(txs)
    db['transactions'] = [t for t in txs if t['id'] != id]
    
    if len(db['transactions']) == original_len:
        return jsonify({"error": "not found"}), 404
    
    write_db(db)
    return '', 204

@app.route('/api/summary', methods=['GET'])
def get_summary():
    db = read_db()
    txs = db.get('transactions', [])
    
    income = sum(t['amount'] for t in txs if t.get('type') == 'income')
    expenses = sum(t['amount'] for t in txs if t.get('type') != 'income')
    
    return jsonify({
        "income": income,
        "expenses": expenses,
        "balance": income - expenses
    })

if __name__ == '__main__':
    print("Flask backend running on http://localhost:4000")
    app.run(debug=False, host='127.0.0.1', port=4000)
