import { expenses as model } from '../models/index.js';
import { fail } from '../middleware/http.js';

export async function list(req, res) {
  return res.json(await model.findAll(req.pagination));
}

export async function getOne(req, res) {
  const item = await model.findById(req.recordId);
  if (!item) return fail(res, 404, 'Expense not found');
  return res.json(item);
}

export async function create(req, res) {
  const item = await model.create(req.input);
  return res.location('/api/expenses/' + item.id).status(201).json(item);
}

export async function update(req, res) {
  const item = await model.update(req.recordId, req.input);
  if (!item) return fail(res, 404, 'Expense not found');
  return res.json(item);
}

export async function remove(req, res) {
  const removed = await model.remove(req.recordId);
  if (!removed) return fail(res, 404, 'Expense not found');
  return res.status(204).end();
}
