const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, 'data', 'db.json');

async function readDB() {
  try {
    const raw = await fs.promises.readFile(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { transactions: [] };
  }
}

async function writeDB(db) {
  await fs.promises.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.promises.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

app.get('/api/transactions', async (req, res) => {
  const db = await readDB();
  res.json(db.transactions || []);
});

app.post('/api/transactions', async (req, res) => {
  const { amount, description, type, date } = req.body;
  if (typeof amount !== 'number') return res.status(400).json({ error: 'amount (number) is required' });
  const db = await readDB();
  const id = Date.now().toString();
  const tx = { id, amount, description: description || '', type: type || 'expense', date: date || new Date().toISOString() };
  db.transactions = db.transactions || [];
  db.transactions.push(tx);
  await writeDB(db);
  res.status(201).json(tx);
});

app.put('/api/transactions/:id', async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const db = await readDB();
  db.transactions = db.transactions || [];
  const idx = db.transactions.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  db.transactions[idx] = { ...db.transactions[idx], ...updates };
  await writeDB(db);
  res.json(db.transactions[idx]);
});

app.delete('/api/transactions/:id', async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  db.transactions = db.transactions || [];
  const before = db.transactions.length;
  db.transactions = db.transactions.filter(t => t.id !== id);
  if (db.transactions.length === before) return res.status(404).json({ error: 'not found' });
  await writeDB(db);
  res.status(204).end();
});

app.get('/api/summary', async (req, res) => {
  const db = await readDB();
  const txs = db.transactions || [];
  const summary = txs.reduce((acc, t) => {
    if (t.type === 'income') acc.income += Number(t.amount);
    else acc.expenses += Number(t.amount);
    return acc;
  }, { income: 0, expenses: 0 });
  summary.balance = summary.income - summary.expenses;
  res.json(summary);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`JSON backend running on http://localhost:${PORT}`);
});
