(() => {
  const api = window.expenseApi;
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const body = document.querySelector(".recent-transactions tbody");
  const categoryList = document.querySelector(".category-breakdown");
  const categoryMessage = document.querySelector(".category-panel .panel-heading p");
  const recentMessage = document.querySelector(".recent-heading p");

  function renderCategoryBreakdown(expenses, categories, monthTotal) {
    const totals = new Map(categories.map(category => [category.name, 0]));
    expenses.forEach(expense => {
      if (expense.category_name) {
        totals.set(expense.category_name, (totals.get(expense.category_name) || 0) + Number(expense.amount));
      }
    });

    const rows = [...totals]
      .filter(([, total]) => total > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([name, total]) => {
        const item = document.createElement("li");
        item.className = "category-breakdown-item";
        const line = document.createElement("div");
        line.className = "category-line";
        const label = document.createElement("span");
        label.className = "category-name";
        label.textContent = name;
        const amount = document.createElement("span");
        amount.className = "category-amount";
        amount.textContent = money.format(total);
        line.append(label, amount);
        const track = document.createElement("div");
        track.className = "category-track";
        const fill = document.createElement("span");
        fill.className = "category-fill";
        fill.style.width = `${monthTotal ? 100 * total / monthTotal : 0}%`;
        track.append(fill);
        item.append(line, track);
        return item;
      });

    categoryList.replaceChildren(...rows);
    categoryMessage.textContent = rows.length ? "This month, by category" : "No expenses this month";
  }

  function renderRecentExpenses(expenses) {
    const latest = [...expenses]
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
      .slice(0, 5);

    body.replaceChildren(...latest.map(expense => {
      const row = document.createElement("tr");
      [
        new Date(`${expense.date}T12:00:00Z`).toLocaleDateString("en-US", {
          month: "short", day: "2-digit", year: "numeric", timeZone: "UTC",
        }),
        expense.title,
        expense.category_name || "—",
        money.format(Number(expense.amount)),
      ].forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      });
      const actions = document.createElement("td");
      const edit = document.createElement("a");
      edit.href = `add-expense.html?mode=edit&expense=${expense.id}`;
      edit.textContent = "Edit";
      actions.append(edit);
      row.append(actions);
      return row;
    }));

    recentMessage.textContent = latest.length ? `${expenses.length} saved expenses` : "No expenses yet";
    document.querySelector(".recent-heading .text-link").textContent = `View all ${expenses.length} transactions →`;
  }

  async function load() {
    try {
      const [expenses, categories] = await Promise.all([api.allExpenses(), api.categories()]);
      const now = new Date();
      const month = now.toISOString().slice(0, 7);
      const currentMonthExpenses = expenses.filter(expense => expense.date.slice(0, 7) === month);
      const total = currentMonthExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
      const cards = [...document.querySelectorAll(".summary-card")];

      document.querySelector("#dashboard-title").textContent = `${now.toLocaleString("en-US", {
        month: "long", year: "numeric", timeZone: "UTC",
      })} overview`;
      cards[0].querySelector(".summary-amount").textContent = money.format(total);
      cards[0].querySelector(".summary-caption").textContent = `${currentMonthExpenses.length} expenses this month`;
      cards[1].querySelector("h2").textContent = "Monthly budget unavailable";
      cards[1].querySelector(".summary-amount").textContent = "—";
      cards[1].querySelector(".summary-caption").textContent = "The API does not store a budget.";
      cards[2].querySelector(".summary-amount").textContent = money.format(total / Math.max(1, now.getUTCDate()));
      cards[2].querySelector(".summary-caption").textContent = "Daily average this month";

      renderCategoryBreakdown(currentMonthExpenses, categories, total);
      renderRecentExpenses(expenses);
      document.querySelector(".budget-status").textContent = "Live API data";
    } catch {
      document.querySelector(".budget-status").textContent = "API connection error";
      document.querySelector("#dashboard-title").textContent = "Dashboard unavailable";
      document.querySelector(".summary-card .summary-amount").textContent = "—";
      document.querySelector(".summary-card .summary-caption").textContent = "Could not load expenses from the API.";
      categoryMessage.textContent = "Could not load categories";
      categoryList.replaceChildren();
      recentMessage.textContent = "Could not load expenses";
      body.replaceChildren();
    }
  }

  load();
})();
