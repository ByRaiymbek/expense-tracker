# Expense Tracker API

Express 5 API for expenses, categories and USD exchange rates. The browser client uses the API. Create a category before entering your first expense.

## Run with PostgreSQL

1. From server/ using Node.js 24, run npm ci.
2. Create a PostgreSQL test database. Create server/.env locally and set DATABASE_URL to your own test database connection string. Keep credentials out of Git and screenshots.
3. Run npm run db:init to apply schema.sql, then npm start. Use npm run dev for watch mode.
4. Check GET /api/categories. The separate npm test suite checks REST endpoints and error handling using mocked database queries. A Postman collection is available under postman/.

## Endpoints and request bodies

**Categories** — BASE is /api/categories. POST {"name":"Food"} and PUT {"name":"Meals"} at the returned ID. The trimmed name must contain 1–100 characters. A blank name returns 400. Deleting a category clears its reference on associated expenses.

**Expenses** — BASE is /api/expenses. GET /api/expenses?page=1&limit=10 returns a page of records. Example POST using the category ID from the first step:

    {"title":"Lunch","amount":12.5,"date":"2026-04-10","categoryId":1}

The trimmed title must contain 1–200 characters. Amount must be a positive JSON number below 10 billion with at most two decimal places. POST defaults to the database date and no category. PUT requires all fields including a valid YYYY-MM-DD date and an existing category ID or null. Responses use category_id and category_name.

For PUT send the full body with amount 15.75. POST with amount -1 should return 400. Delete the test expense before the category.

**Exchange rates** — GET /api/external/rate?target=KZT returns a USD conversion rate. EUR and GBP are also supported. An unavailable provider returns 502.

**Test scope** — The screenshots use the project schema and SQL with an isolated PGlite database substituted for pool.query in a temporary test process. They verify HTTP handlers and SQL behavior. Neon connectivity and the dashboard were not tested.

## HTTP reference

Use http://localhost:3000 unless you set PORT. Send JSON with Content-Type: application/json. Substitute the collection path below for BASE and the ID returned by POST for :id.

| Request | Success | Result |
|---|---|---|
| GET BASE | 200 | List records |
| GET BASE/:id | 200 | One record |
| POST BASE | 201 | Created record with ID |
| PUT BASE/:id | 200 | Updated record |
| DELETE BASE/:id | 204 | No response body |

Invalid input or malformed IDs return 400. A missing record returns 404. A duplicate category name returns 409. Error responses contain a message field. Unexpected server errors return 500.

In src/routes, each route selects the validation middleware and controller. Middleware checks the request body before writes. Controllers call the model in src/models and send the HTTP response. To repeat the checks, use a fresh test instance and follow the linked requests in order with the IDs returned by your own server.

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
