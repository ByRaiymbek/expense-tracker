(() => {
  async function request(path, options = {}) {
    let response;
    try {
      response = await fetch(`/api${path}`, {
        ...options,
        headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
      });
    } catch {
      throw new Error("Cannot reach the server. Check your connection and try again.");
    }
    if (!response.ok) {
      let message = `Server error (${response.status}).`;
      try { message = (await response.json()).message || message; } catch {}
      throw new Error(message);
    }
    if (response.status === 204) return null;
    return response.json();
  }
  async function allExpenses() {
    const first = await request("/expenses?page=1&limit=100");
    const pages = Math.ceil(first.total / first.limit);
    const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => request(`/expenses?page=${i + 2}&limit=100`)));
    return [first, ...rest].flatMap(page => page.data);
  }
  window.expenseApi = {
    request,
    allExpenses,
    categories: () => request("/categories"),
    expense: id => request(`/expenses/${encodeURIComponent(id)}`),
    createExpense: data => request("/expenses", { method: "POST", body: JSON.stringify(data) }),
    updateExpense: (id, data) => request(`/expenses/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(data) }),
    deleteExpense: id => request(`/expenses/${encodeURIComponent(id)}`, { method: "DELETE" }),
    deleteCategory: id => request("/categories/" + encodeURIComponent(id), { method: "DELETE" }),
    createCategory: data => request("/categories", { method: "POST", body: JSON.stringify(data) }),
    updateCategory: (id, data) => request(`/categories/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(data) }),
  };
})();
