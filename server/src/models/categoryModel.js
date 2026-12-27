import { query } from '../db.js';

export async function findAll() {
  const { rows } = await query('SELECT id, name FROM categories ORDER BY id');
  return rows;
}

export async function findById(id) {
  const { rows } = await query('SELECT id, name FROM categories WHERE id = $1', [id]);
  return rows[0] ?? null;
}

export async function create({ name }) {
  const { rows } = await query(
    'INSERT INTO categories (name) VALUES ($1) RETURNING id, name',
    [name]
  );
  return rows[0];
}

export async function update(id, { name }) {
  const { rows } = await query(
    'UPDATE categories SET name = $1 WHERE id = $2 RETURNING id, name',
    [name, id]
  );
  return rows[0] ?? null;
}

export async function remove(id) {
  const { rowCount } = await query('DELETE FROM categories WHERE id = $1', [id]);
  return rowCount > 0;
}
