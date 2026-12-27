import { query } from '../db.js';

const SELECT = `
  SELECT e.id, e.title, e.amount, e.date::text AS date,
         e.category_id, c.name AS category_name
  FROM expenses e
  LEFT JOIN categories c ON c.id = e.category_id`;

const toPositiveInt = (value, fallback) => {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : fallback;
};

export async function findAll({ page, limit } = {}) {
  const p = toPositiveInt(page, 1);
  const l = Math.min(toPositiveInt(limit, 10), 100);

  const [list, count] = await Promise.all([
    query(`${SELECT} ORDER BY e.date DESC, e.id DESC LIMIT $1 OFFSET $2`, [l, (p - 1) * l]),
    query('SELECT COUNT(*)::int AS total FROM expenses'),
  ]);

  return { data: list.rows, total: count.rows[0].total, page: p, limit: l };
}

export async function findById(id) {
  const { rows } = await query(`${SELECT} WHERE e.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function create({ title, amount, date, categoryId }) {
  const { rows } = await query(
    `INSERT INTO expenses (title, amount, date, category_id)
     VALUES ($1, $2, COALESCE($3, CURRENT_DATE), $4)
     RETURNING id`,
    [title, amount, date ?? null, categoryId ?? null]
  );
  return findById(rows[0].id);
}

// Full update (PUT): all fields are required, categoryId may be null
export async function update(id, { title, amount, date, categoryId }) {
  const { rowCount } = await query(
    `UPDATE expenses
     SET title = $1, amount = $2, date = $3, category_id = $4
     WHERE id = $5`,
    [title, amount, date, categoryId ?? null, id]
  );
  return rowCount ? findById(id) : null;
}

export async function remove(id) {
  const { rowCount } = await query('DELETE FROM expenses WHERE id = $1', [id]);
  return rowCount > 0;
}
