(() => {
  const api = window.expenseApi,
    tbody = document.querySelector("#transactions-tbody"),
    wrapper = document.querySelector("#transactions-table-wrapper"),
    empty = document.querySelector("#empty-state");
  const search = document.querySelector("#search-input"),
    sort = document.querySelector("#sort-select"),
    chips = [...document.querySelectorAll(".filter-chip")];
  const count = document.querySelector("#visible-count"),
    total = document.querySelector("#visible-total"),
    toast = document.querySelector("#delete-toast"),
    toastText = document.querySelector("#delete-toast-msg");
  let expenses = [],
    category = new URLSearchParams(location.search).get("category") || "all";
  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });
  const date = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
  const error = (text) => {
    wrapper.hidden = true;
    empty.hidden = false;
    empty.querySelector("h2").textContent = text;
    empty.querySelector("p").textContent = "Please refresh the page.";
    empty.querySelector("button").hidden = true;
  };
  function render() {
    const q = search.value.trim().toLowerCase();
    const rows = expenses
      .filter(
        (e) =>
          (category === "all" || e.category_name === category) &&
          `${e.title} ${e.category_name || ""}`.toLowerCase().includes(q),
      )
      .sort((a, b) =>
        sort.value === "amount-desc"
          ? Number(b.amount) - Number(a.amount)
          : sort.value === "amount-asc"
            ? Number(a.amount) - Number(b.amount)
            : b.date.localeCompare(a.date),
      );
    tbody.replaceChildren(
      ...rows.map((e) => {
        const tr = document.createElement("tr");
        tr.dataset.id = e.id;
        const vals = [
          date.format(new Date(`${e.date}T12:00:00Z`)),
          e.title,
          e.category_name || "—",
          money.format(Number(e.amount)),
        ];
        vals.forEach((v, i) => {
          const td = document.createElement("td");
          td.textContent = v;
          if (i === 3) td.className = "transaction-amount";
          tr.append(td);
        });
        const actions = document.createElement("td");
        actions.className = "transaction-actions";
        const edit = document.createElement("a");
        edit.href = `add-expense.html?mode=edit&expense=${e.id}`;
        edit.textContent = "Edit";
        const del = document.createElement("button");
        del.type = "button";
        del.dataset.action = "delete";
        del.textContent = "Delete";
        actions.append(edit, del);
        tr.append(actions);
        return tr;
      }),
    );
    count.textContent = `${rows.length} ${rows.length === 1 ? "expense" : "expenses"}`;
    total.textContent = money.format(
      rows.reduce((s, e) => s + Number(e.amount), 0),
    );
    wrapper.hidden = !rows.length;
    empty.hidden = !!rows.length;
    empty.querySelector("h2").textContent = expenses.length
      ? "No expenses match your filters"
      : "No expenses yet";
    empty.querySelector("p").textContent = expenses.length
      ? "Try a different keyword or reset your category filter."
      : "Add an expense to get started.";
    empty.querySelector("button").hidden = !expenses.length;
  }
  async function load() {
    try {
      const [items, categories] = await Promise.all([
        api.allExpenses(),
        api.categories(),
      ]);
      expenses = items;
      chips.splice(1).forEach((b) => b.remove());
      for (const c of categories) {
        if (chips.some((x) => x.dataset.category === c.name)) continue;
        const b = document.createElement("button");
        b.className = "filter-chip";
        b.type = "button";
        b.dataset.category = c.name;
        b.setAttribute("aria-pressed", "false");
        b.textContent = c.name;
        document.querySelector("#category-filters").append(b);
        chips.push(b);
      }
      chips.forEach((b) => {
        b.classList.toggle("is-active", b.dataset.category === category);
        b.setAttribute("aria-pressed", String(b.dataset.category === category));
      });
      render();
    } catch (e) {
      error(e.message);
    }
  }
  search.addEventListener("input", render);
  sort.addEventListener("change", render);
  document.querySelector("#category-filters").addEventListener("click", (e) => {
    const b = e.target.closest(".filter-chip");
    if (!b) return;
    category = b.dataset.category;
    chips.forEach((c) => {
      c.classList.toggle("is-active", c === b);
      c.setAttribute("aria-pressed", String(c === b));
    });
    render();
  });
  document.querySelector("#clear-filters-btn").addEventListener("click", () => {
    search.value = "";
    sort.value = "date-desc";
    category = "all";
    chips[0]?.click();
  });
  document
    .querySelector("#empty-reset-btn")
    .addEventListener("click", () =>
      document.querySelector("#clear-filters-btn").click(),
    );
  tbody.addEventListener("click", async (e) => {
    const b = e.target.closest('[data-action="delete"]');
    if (!b) return;
    b.disabled = true;
    try {
      await api.deleteExpense(b.closest("tr").dataset.id);
      toastText.textContent = "Expense deleted.";
      toast.hidden = false;
      await load();
    } catch (err) {
      toastText.textContent = err.message;
      toast.hidden = false;
      b.disabled = false;
    }
  });
  load();
})();
