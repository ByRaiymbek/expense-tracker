(() => {
  const api = window.expenseApi,
    grid = document.querySelector("#categories-grid"),
    form = document.querySelector("#category-form"),
    name = document.querySelector("#category-name-input"),
    feedback = document.querySelector("#category-feedback"),
    toggle = document.querySelector("#toggle-category-form"),
    submit = document.querySelector("#save-category");
  let categories = [],
    editing = null;
  function card(c) {
    const a = document.createElement("article");
    a.className = "category-card";
    a.dataset.id = c.id;
    const h = document.createElement("h2");
    h.textContent = c.name;
    const link = document.createElement("a");
    link.href = `transactions.html?category=${encodeURIComponent(c.name)}`;
    link.textContent = "View expenses";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Edit";
    edit.dataset.edit = "1";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.onclick = async () => {
      if (
        !confirm(
          "Delete this category? Expenses will be kept as uncategorized.",
        )
      )
        return;
      remove.disabled = true;
      try {
        await api.deleteCategory(c.id);
        if (editing === c.id) form.hidden = true;
        feedback.textContent = "Category deleted.";
        await load();
      } catch (err) {
        feedback.textContent = err.message;
        remove.disabled = false;
      }
      feedback.hidden = false;
    };
    a.append(h, link, edit, remove);
    return a;
  }
  function render() {
    grid.replaceChildren(...categories.map(card));
  }
  async function load() {
    grid.textContent = "Loading categories…";
    try {
      categories = await api.categories();
      render();
      if (!categories.length) grid.textContent = "No categories yet.";
    } catch (e) {
      grid.textContent = e.message;
    }
  }
  toggle.addEventListener("click", () => {
    editing = null;
    document.querySelector("#category-form-title").textContent = "New category";
    form.reset();
    form.hidden = false;
    submit.textContent = "Create";
    name.focus();
  });
  document
    .querySelector("#cancel-category-edit")
    .addEventListener("click", () => (form.hidden = true));
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-edit]");
    if (!b) return;
    const c = categories.find(
      (x) => String(x.id) === b.closest("[data-id]").dataset.id,
    );
    editing = c.id;
    document.querySelector("#category-form-title").textContent =
      "Edit category";
    name.value = c.name;
    form.hidden = false;
    submit.textContent = "Save Changes";
    name.focus();
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    feedback.hidden = true;
    if (!name.value.trim()) {
      name.focus();
      return;
    }
    submit.disabled = true;
    try {
      const payload = { name: name.value.trim() };
      if (editing !== null) await api.updateCategory(editing, payload);
      else await api.createCategory(payload);
      form.hidden = true;
      feedback.textContent =
        editing !== null ? "Category updated." : "Category created.";
      feedback.hidden = false;
      await load();
    } catch (err) {
      feedback.textContent = err.message;
      feedback.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });
  load();
})();
