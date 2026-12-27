import { fail } from './http.js';

function positive(value) {
  return typeof value === 'string' && /^[1-9]\d*$/.test(value) && Number(value) <= 2147483647;
}

export function checkId(req, res, next) {
  if (!positive(req.params.id)) return fail(res, 400, 'Invalid id');
  req.recordId = Number(req.params.id);
  next();
}

export function pagination(req, res, next) {
  const { page = '1', limit = '10' } = req.query;
  if (!positive(page) || !positive(limit) || Number(limit) > 100) {
    return fail(res, 400, 'Expected a positive page and a limit from 1 to 100');
  }
  req.pagination = { page: Number(page), limit: Number(limit) };
  next();
}

function validText(value, max) {
  return typeof value === 'string' && value.trim().length > 0 &&
    value.trim().length <= max && !value.includes('\0');
}

export function categoryBody(req, res, next) {
  if (!validText(req.body?.name, 100)) return fail(res, 400, 'Name must contain 1 to 100 characters');
  req.input = { name: req.body.name.trim() };
  next();
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function expenseBody(req, res, next) {
  const { title, amount, date, categoryId } = req.body ?? {};
  if (!validText(title, 200)) return fail(res, 400, 'Title must contain 1 to 200 characters');
  if (!Number.isFinite(amount) || amount <= 0 || amount >= 1e10 || !/^\d+(\.\d{1,2})?$/.test(String(amount))) {
    return fail(res, 400, 'Amount must be positive with at most two decimal places');
  }
  if ((date !== undefined || req.method === 'PUT') && !validDate(date)) {
    return fail(res, 400, 'Expected a valid date in YYYY-MM-DD format');
  }
  if (req.method === 'PUT' && categoryId === undefined) return fail(res, 400, 'Include categoryId or null');
  if (categoryId != null && (!Number.isInteger(categoryId) || categoryId < 1 || categoryId > 2147483647)) {
    return fail(res, 400, 'Invalid categoryId');
  }
  req.input = { title: title.trim(), amount, date, categoryId };
  next();
}
