import { fileURLToPath } from 'node:url';
import express from 'express';
import expenseRoutes from './routes/expenseRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import externalRoutes from './routes/externalRoutes.js';
import { logger, notFound, handleError } from './middleware/http.js';

const app = express();
app.disable('x-powered-by');
app.use(logger);
app.use(express.json());
app.use('/api/expenses', expenseRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/external', externalRoutes);
app.use(express.static(fileURLToPath(new URL('../../client/', import.meta.url)), { redirect: false }));
app.use(notFound);
app.use(handleError);
export default app;
