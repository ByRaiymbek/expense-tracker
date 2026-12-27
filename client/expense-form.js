(() => {
  const api = window.expenseApi,
    form = document.querySelector("#expense-form"),
    radiosBox = document.querySelector(".expense-category-grid"),
    params = new URLSearchParams(location.search),
    edit = params.get("mode") === "edit",
    id = params.get("expense");
  const amount = document.querySelector("#amount-input"),
    title = document.querySelector("#description-input"),
    date = document.querySelector("#date-input"),
    save = document.querySelector("#save-btn"),
    error = document.querySelector("#record-error"),
    success = document.querySelector("#success-banner");
  let categories = [];
  function showError(message) {
    error.textContent = message;
    error.hidden = false;
  }
  function pick(id) {
    radiosBox
      .querySelectorAll("input")
      .forEach((r) => (r.checked = String(r.value) === String(id)));
  }
  async function init() {
    save.disabled = true;
    try {
      categories = [
        { id: "", name: "Uncategorized" },
        ...(await api.categories()),
      ];
      radiosBox.replaceChildren(
        ...categories.map((c) => {
          const label = document.createElement("label");
          label.className = "expense-category-option";
          const r = document.createElement("input");
          r.type = "radio";
          r.name = "category";
          r.value = c.id;
          const span = document.createElement("span");
          span.textContent = c.name;
          label.append(r, span);
          return label;
        }),
      );
      if (edit) {
        const e = await api.expense(id);
        amount.value = Number(e.amount).toFixed(2);
        title.value = e.title;
        date.value = e.date;
        pick(e.category_id ?? "");
        document.querySelector("#form-header-title").textContent =
          "Edit Expense";
        document.querySelector("#page-heading").textContent =
          "Update expense details";
        save.textContent = "Save Changes";
      } else {
        date.value = new Date().toISOString().slice(0, 10);
        pick(categories[1]?.id ?? "");
      }
      save.disabled = false;
    } catch (e) {
      showError(e.message);
    }
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    success.hidden = true;
    error.hidden = true;
    const selected = radiosBox.querySelector("input:checked");
    if (!form.reportValidity() || !selected) return;
    save.disabled = true;
    try {
      const body = {
        title: title.value.trim(),
        amount: Number(amount.value),
        date: date.value,
        categoryId: selected.value ? Number(selected.value) : null,
      };
      if (edit) await api.updateExpense(id, body);
      else await api.createExpense(body);
      document.querySelector("#success-title").textContent = edit
        ? "Expense updated"
        : "Expense saved";
      document.querySelector("#success-summary").textContent =
        `${body.title} · $${body.amount.toFixed(2)}`;
      success.hidden = false;
      setTimeout(() => (location.href = "transactions.html"), 650);
    } catch (err) {
      showError(err.message);
    } finally {
      save.disabled = !success.hidden;
    }
  });
  const addMode = document.querySelector("#mode-add-btn");
  const editMode = document.querySelector("#mode-edit-btn");
  addMode.setAttribute("aria-pressed", String(!edit));
  editMode.setAttribute("aria-pressed", String(edit));
  addMode.onclick = () => (location.href = "add-expense.html");
  editMode.onclick = () => (location.href = "transactions.html");
  init();
})();
