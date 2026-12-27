# Expense Tracker API

Use Node.js 24 and an empty PostgreSQL development database. From server/, run npm ci. Copy .env.example to .env and set DATABASE_URL to your own connection string. Never commit .env. Run npm run db:init, then npm start or npm run dev. PORT defaults to 3000. The server serves the existing client at /.

Run npm test for isolated failure tests. These mock database and provider errors and need no live database. Import Expenses.postman_collection.json into Postman and run the whole collection in order. Set baseUrl to http://localhost:3000 without a trailing slash, or use your own local port. Use a test database. The runner creates a unique category and expense, saves their IDs, updates both and removes them. It needs internet access for one real exchange rate lookup.

| Method | URL | Input | Success |
| --- | --- | --- | --- |
| GET | /api/categories | optional search | 200 array |
| GET | /api/categories/:id | positive ID | 200 object |
| POST | /api/categories | name | 201 object + Location |
| PUT | /api/categories/:id | name | 200 object |
| DELETE | /api/categories/:id | positive ID | 204 empty |
| GET | /api/expenses | page (default 1), limit (default 10, max 100) | 200 data, total, page, limit |
| GET | /api/expenses/:id | positive ID | 200 object |
| POST | /api/expenses | title, amount, optional date and categoryId | 201 object + Location |
| PUT | /api/expenses/:id | title, amount, date, categoryId | 200 object |
| DELETE | /api/expenses/:id | positive ID | 204 empty |
| GET | /api/external/rate | target KZT (default), EUR or GBP | 200 base, target, rate |

Use Content-Type application/json. Name is 1–100 characters. Title is 1–200 characters. Amount is a positive JSON number up to 9999999999.99 with at most two decimal places. The existing PostgreSQL model returns numeric amounts as strings. Use YYYY-MM-DD dates. On create, omitted date defaults to the database's current date. Use categoryId with a valid integer or null. The model returns category_id and category_name. Deleting a category leaves its expenses uncategorized.

Example expense body

    {"title":"Lunch","amount":12.50,"date":"2026-12-20","categoryId":null}

Errors have a single message field, for example {"message":"Expense not found"}. Invalid IDs, invalid bodies and missing category references return 400. Missing records and unknown routes return 404. Duplicate names return 409. Unexpected errors return 500. An unavailable provider, an invalid provider response or a five-second timeout returns 502.

Rates by [ExchangeRate-API](https://www.exchangerate-api.com/). The base is USD. No user or expense data is sent to the provider.
