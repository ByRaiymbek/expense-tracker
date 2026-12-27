import { categories as model } from '../models/index.js';
import { fail } from '../middleware/http.js';

export async function list(req, res) {
  const { search = '' } = req.query;
  if (typeof search !== 'string' || search.length > 100) {
    return fail(res, 400, 'Expected one search term of at most 100 characters');
  }
  const items = await model.findAll();
  const term = search.trim().toLowerCase();
  return res.json(items.filter(item => item.name.toLowerCase().includes(term)));
}

export async function getOne(req, res) {
  const item = await model.findById(req.recordId);
  if (!item) return fail(res, 404, 'Category not found');
  return res.json(item);
}

export async function create(req, res) {
  const item = await model.create(req.input);
  return res.location('/api/categories/' + item.id).status(201).json(item);
}

export async function update(req, res) {
  const item = await model.update(req.recordId, req.input);
  if (!item) return fail(res, 404, 'Category not found');
  return res.json(item);
}

export async function remove(req, res) {
  const removed = await model.remove(req.recordId);
  if (!removed) return fail(res, 404, 'Category not found');
  return res.status(204).end();
}
