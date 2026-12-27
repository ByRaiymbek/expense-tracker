import app from './app.js';
import { usePostgres } from './models/index.js';
const pool = usePostgres ? (await import('./db.js')).pool : null;
console.log('Storage:', usePostgres ? 'PostgreSQL' : 'memory (resets on restart)');

const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => console.log('Listening on port', server.address().port));

function shutdown() {
  server.close(() => pool?.end());
}
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
