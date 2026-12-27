const categoryRows = [{ id: 1, name: "General" }];
const expenseRows = [];
let nextCategory = 2;
let nextExpense = 1;

function conflict(message, status) {
  throw Object.assign(new Error(message), { publicMessage: message, status });
}

function checkName(name, exceptId) {
  if (categoryRows.some((c) => c.name === name && c.id !== exceptId)) {
    conflict("Record already exists", 409);
  }
}

export const categories = {
  findAll: () => categoryRows.slice(),
  findById: (id) => categoryRows.find((c) => c.id === id) ?? null,
  create({ name }) {
    checkName(name);
    const row = { id: nextCategory++, name };
    categoryRows.push(row);
    return row;
  },
  update(id, { name }) {
    const row = categories.findById(id);
    if (!row) return null;
    checkName(name, id);
    row.name = name;
    return row;
  },
  remove(id) {
    const i = categoryRows.findIndex((c) => c.id === id);
    if (i < 0) return false;
    categoryRows.splice(i, 1);
    for (const row of expenseRows) {
      if (row.category_id === id) row.category_id = null;
    }
    return true;
  },
};

function fields({ title, amount, date, categoryId }) {
  if (categoryId != null && !categories.findById(categoryId)) {
    conflict("Referenced record does not exist", 400);
  }
  return {
    title,
    amount: amount.toFixed(2),
    date: date ?? new Date().toISOString().slice(0, 10),
    category_id: categoryId ?? null,
  };
}

function present(row) {
  return {
    ...row,
    category_name: categories.findById(row.category_id)?.name ?? null,
  };
}

export const expenses = {
  findAll({ page = 1, limit = 10 } = {}) {
    const start = (page - 1) * limit;
    const sorted = expenseRows
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const data = sorted.slice(start, start + limit).map(present);
    return { data, total: expenseRows.length, page, limit };
  },
  findById(id) {
    const row = expenseRows.find((e) => e.id === id);
    return row ? present(row) : null;
  },
  create(input) {
    const row = { ...fields(input), id: nextExpense++ };
    expenseRows.push(row);
    return present(row);
  },
  update(id, input) {
    const row = expenseRows.find((e) => e.id === id);
    if (!row) return null;
    Object.assign(row, fields(input));
    return present(row);
  },
  remove(id) {
    const i = expenseRows.findIndex((e) => e.id === id);
    if (i < 0) return false;
    expenseRows.splice(i, 1);
    return true;
  },
};
