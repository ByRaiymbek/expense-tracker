import app from './app.js';
import { pool } from './db.js';

const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => console.log('Listening on port', server.address().port));

function shutdown() {
  server.close(() => pool.end());
}
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
