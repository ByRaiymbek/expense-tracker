# Expense Tracker

Track spending in USD, organize expenses by category and compare monthly totals.

**Team** — Yeerasile Dawule, Dias Temur and Raiymbek Maksatov.

## Start locally

Use Node.js 24. From the repository root:

```sh
cd server
npm ci
npm run dev
```

Open http://localhost:3000. Set PORT to change the port. Use `npm start` without file watching. Run `npm test` for local tests. The [Postman guide](postman/USAGE.md) covers full API checks.

The default model keeps expenses and categories in arrays. No database or .env file is required. A fresh process starts with the General category and no expenses. Restarting, including a watch restart, clears all changes.

For optional persistent storage only, set STORAGE=postgres and DATABASE_URL in server/.env, then run `npm run db:init` against your own empty development database before starting. Never commit connection details or include them in screenshots.

## Structure

- `../client/` contains the HTML, styles and browser scripts that call fetch.
- `src/` contains app.js for Express setup and server.js for the HTTP listener.
- `src/routes/` maps HTTP methods and paths to middleware and controllers.
- `src/middleware/` validates input, logs response times and formats errors.
- `src/controllers/` calls models and sends HTTP responses.
- `src/models/` contains the array store and optional PostgreSQL adapters.
- `test/` covers the array store, mocked PostgreSQL queries and upstream failures.
- `postman/` contains the collection and runner guide.
- `screenshots/` contains earlier HTTP checks using a PostgreSQL-compatible test store.

## HTTP API

Send JSON bodies with Content-Type: application/json. Positive integer IDs are required. Errors return a single message field.

| Method | URL | Input | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | /api/categories | optional search | 200 array | 400, 500 |
| GET | /api/categories/:id | positive ID | 200 object | 400, 404, 500 |
| POST | /api/categories | name | 201 object + Location | 400, 409, 500 |
| PUT | /api/categories/:id | name | 200 object | 400, 404, 409, 500 |
| DELETE | /api/categories/:id | positive ID | 204 empty | 400, 404, 500 |
| GET | /api/expenses | page (default 1), limit (default 10, max 100) | 200 data, total, page, limit | 400, 500 |
| GET | /api/expenses/:id | positive ID | 200 object | 400, 404, 500 |
| POST | /api/expenses | title, amount, optional date and categoryId | 201 object + Location | 400, 500 |
| PUT | /api/expenses/:id | title, amount, date, categoryId | 200 object | 400, 404, 500 |
| DELETE | /api/expenses/:id | positive ID | 204 empty | 400, 404, 500 |
| GET | /api/external/rate | target KZT (default), EUR or GBP | 200 base, target, rate | 400, 502, 500 |

Use Content-Type application/json. Name is 1–100 characters. Title is 1–200 characters. Amount is a positive JSON number up to 9999999999.99 with at most two decimal places. Both models return amounts as decimal strings. Use YYYY-MM-DD dates. On create, omitted date defaults to today (UTC for arrays, database date for PostgreSQL). Use categoryId with a valid integer or null. The model returns category_id and category_name. Deleting a category leaves its expenses uncategorized.

Example expense body

    {"title":"Lunch","amount":12.50,"date":"2026-12-20","categoryId":null}

Errors have a single message field, for example {"message":"Expense not found"}. Invalid IDs, invalid bodies and missing category references return 400. Missing records and unknown routes return 404. Duplicate names return 409. Unexpected errors return 500. An unavailable provider, an invalid provider response or a five-second timeout returns 502.

Rates by [ExchangeRate-API](https://www.exchangerate-api.com/). The base is USD. No user or expense data is sent to the provider.

## Example

On a fresh default server:

```sh
curl -i http://localhost:3000/api/categories/1
```

HTTP 200 with the following JSON body:

```json
{"id":1,"name":"General"}
```

Try `/api/expenses/abc` for 400 and `/api/expenses/999999` for 404 on a fresh instance. The terminal logs method, path, status and elapsed milliseconds.

## Write API verification

PGlite • in-memory PostgreSQL • pool.query adapter. Browser fetch requests to the local Express app. Click a status to see the request and response. IDs belong to this run. GET after PUT checks the updated values. GET after DELETE confirms removal. A 400 response is expected for invalid input.

| Request | HTTP result |
|---|---|
| POST /api/categories | [201](screenshots/01-POST-201.png) |
| PUT /api/categories/1 | [200](screenshots/02-PUT-200.png) |
| POST /api/categories | [400](screenshots/03-POST-400.png) |
| GET /api/categories/1 | [200](screenshots/04-GET-200.png) |
| POST /api/expenses | [201](screenshots/05-POST-201.png) |
| PUT /api/expenses/1 | [200](screenshots/06-PUT-200.png) |
| POST /api/expenses | [400](screenshots/07-POST-400.png) |
| GET /api/expenses/1 | [200](screenshots/08-GET-200.png) |
| DELETE /api/expenses/1 | [204](screenshots/09-DELETE-204.png) |
| GET /api/expenses/1 | [404](screenshots/10-GET-404.png) |
| DELETE /api/categories/1 | [204](screenshots/11-DELETE-204.png) |
| GET /api/categories/1 | [404](screenshots/12-GET-404.png) |
