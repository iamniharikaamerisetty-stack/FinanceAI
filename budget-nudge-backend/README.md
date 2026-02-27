# Budget Nudge JSON Backend

Simple Express backend that stores data in a local JSON file (`data/db.json`).

Setup

```bash
npm install
npm start
```

Endpoints

- `GET /api/transactions` — list transactions
- `POST /api/transactions` — create transaction (JSON body: `amount` (number), `description`, `type` ('income'|'expense'), `date`)
- `PUT /api/transactions/:id` — update transaction
- `DELETE /api/transactions/:id` — delete transaction
- `GET /api/summary` — returns `{ income, expenses, balance }`

Example curl

```bash
curl -X POST http://localhost:4000/api/transactions -H "Content-Type: application/json" -d '{"amount":1000,"description":"Salary","type":"income"}'
curl http://localhost:4000/api/transactions
curl http://localhost:4000/api/summary
```

Notes

- This is a simple file-backed prototype for local development. For production use a real database.
