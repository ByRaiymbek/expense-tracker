(function () {
  const expenseData = window.expenseTrackerData;
  if (!expenseData || !Array.isArray(expenseData.categories)) {
    throw new Error("The shared category preview data is unavailable.");
  }

  const categories = expenseData.categories.map((category) => ({ ...category }));
  const grid = document.querySelector("#categories-grid");
  const toggleButton = document.querySelector("#toggle-category-form");
  const form = document.querySelector("#category-form");
  const formTitle = document.querySelector("#category-form-title");
  const nameInput = document.querySelector("#category-name-input");
  const budgetInput = document.querySelector("#category-budget-input");
  const nameError = document.querySelector("#category-name-error");
  const budgetError = document.querySelector("#category-budget-error");
  const duplicateError = document.querySelector("#category-duplicate-error");
  const cancelButton = document.querySelector("#cancel-category-edit");
  const submitButton = document.querySelector("#save-category");
  const feedback = document.querySelector("#category-feedback");

  if (
    !grid ||
    !toggleButton ||
    !form ||
    !formTitle ||
    !nameInput ||
    !budgetInput ||
    !nameError ||
    !budgetError ||
    !duplicateError ||
    !cancelButton ||
    !submitButton ||
    !feedback
  ) {
    throw new Error("The categories page is missing a required control.");
  }

  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });
  const icons = {
    cart: '<path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 1.9-1.4L21 9H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    coffee: '<path d="M4 8h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 10h2a2 2 0 1 1 0 4h-2M7 4v2M11 4v2M15 4v2"/>',
    home: '<path d="m3 11 9-7 9 7M5 10v10h14V10M9 20v-6h6v6"/>',
    bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
    transit: '<path d="M5 17V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v11M5 13h14M8 7h8M7 21l2-4m8 4-2-4"/><circle cx="8" cy="15.5" r=".7"/><circle cx="16" cy="15.5" r=".7"/>',
    health: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
    label: '<path d="M20 13 13 20 4 11V4h7z"/><circle cx="8" cy="8" r="1"/>',
  };
  let editingCategoryId = null;

  function createIcon(name) {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = icons[name] || icons.label;
    return icon;
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    return element;
  }

  function budgetStatus(category) {
    const percent = (category.spent / category.budget) * 100;
    if (percent > 100) {
      return { label: "Over budget", className: "is-over-budget" };
    }
    if (percent >= 85) {
      return {
        label: `${Math.round(percent)}% of budget`,
        className: "is-near-budget",
      };
    }
    return { label: "On track", className: "is-on-track" };
  }

  function createCategoryCard(category) {
    const card = createElement("article", "category-card");
    card.dataset.categoryId = category.id;
    card.style.setProperty("--category-accent", category.accent);

    const header = createElement("header", "category-card-header");
    const identity = createElement("div", "category-identity");
    const iconBox = createElement("span", "category-icon-box");
    iconBox.append(createIcon(category.icon));

    const identityText = createElement("div", "category-identity-text");
    identityText.append(
      createElement("h2", "", category.name),
      createElement(
        "p",
        "",
        `${category.expenseCount} ${
          category.expenseCount === 1 ? "expense" : "expenses"
        } in Dec`,
      ),
    );
    identity.append(iconBox, identityText);

    const status = budgetStatus(category);
    card.classList.add(status.className);
    const statusBadge = createElement(
      "span",
      `category-status ${status.className}`,
      status.label,
    );
    header.append(identity, statusBadge);

    const spending = createElement("div", "category-spending");
    const amounts = createElement("div", "category-amounts");
    amounts.append(
      createElement(
        "strong",
        "category-spent",
        currencyFormatter.format(category.spent),
      ),
      createElement(
        "span",
        "category-budget",
        `of ${currencyFormatter.format(category.budget)}`,
      ),
    );

    const percentage = (category.spent / category.budget) * 100;
    const progress = createElement("div", "category-progress");
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", "100");
    progress.setAttribute(
      "aria-valuenow",
      String(Math.min(100, Number(percentage.toFixed(1)))),
    );
    progress.setAttribute(
      "aria-valuetext",
      `${currencyFormatter.format(category.spent)} of ${currencyFormatter.format(category.budget)} spent`,
    );
    const progressFill = createElement("span", "category-progress-fill");
    progressFill.style.width = `${Math.min(100, percentage).toFixed(1)}%`;
    progress.append(progressFill);
    spending.append(amounts, progress);

    const footer = createElement("footer", "category-card-footer");
    const expensesLink = createElement("a", "category-expenses-link", "View expenses");
    expensesLink.href = `transactions.html?category=${encodeURIComponent(category.name)}`;
    const editButton = createElement("button", "category-edit-button", "Edit");
    editButton.type = "button";
    editButton.dataset.action = "edit";
    editButton.setAttribute("aria-label", `Edit ${category.name} category`);
    footer.append(expensesLink, editButton);

    card.append(header, spending, footer);
    return card;
  }

  function renderCategories() {
    const fragment = document.createDocumentFragment();
    for (const category of categories) {
      fragment.append(createCategoryCard(category));
    }
    grid.replaceChildren(fragment);
  }

  function clearErrors() {
    nameError.hidden = true;
    budgetError.hidden = true;
    duplicateError.hidden = true;
    nameInput.setAttribute("aria-invalid", "false");
    budgetInput.setAttribute("aria-invalid", "false");
  }

  function closeForm() {
    form.hidden = true;
    form.reset();
    clearErrors();
    editingCategoryId = null;
    submitButton.textContent = "Create";
    formTitle.textContent = "New category";
    toggleButton.setAttribute("aria-expanded", "false");
  }

  function openNewCategoryForm() {
    editingCategoryId = null;
    form.reset();
    clearErrors();
    feedback.hidden = true;
    submitButton.textContent = "Create";
    formTitle.textContent = "New category";
    form.hidden = false;
    toggleButton.setAttribute("aria-expanded", "true");
    nameInput.focus();
  }

  function openEditCategoryForm(category) {
    editingCategoryId = category.id;
    nameInput.value = category.name;
    budgetInput.value = String(category.budget);
    clearErrors();
    feedback.hidden = true;
    submitButton.textContent = "Save Changes";
    formTitle.textContent = `Edit ${category.name}`;
    form.hidden = false;
    toggleButton.setAttribute("aria-expanded", "true");
    nameInput.focus();
  }

  function createCategoryId(name) {
    const slug = name
      .toLocaleLowerCase("en-US")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const baseId = `custom-${slug || Date.now()}`;
    let id = baseId;
    let suffix = 2;
    while (categories.some((category) => category.id === id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }
    return id;
  }

  function validateCategory() {
    const name = nameInput.value.trim();
    const budget = Number(budgetInput.value);
    const nameIsValid = name.length > 0;
    const budgetIsValid =
      budgetInput.value !== "" &&
      budgetInput.validity.valid &&
      Number.isFinite(budget) &&
      budget > 0;
    const duplicate = categories.some(
      (category) =>
        category.id !== editingCategoryId &&
        category.name.toLocaleLowerCase("en-US") ===
          name.toLocaleLowerCase("en-US"),
    );

    nameError.hidden = nameIsValid || duplicate;
    budgetError.hidden = budgetIsValid;
    duplicateError.hidden = !duplicate;
    nameInput.setAttribute("aria-invalid", String(!nameIsValid || duplicate));
    budgetInput.setAttribute("aria-invalid", String(!budgetIsValid));

    if (!nameIsValid || duplicate) {
      if (duplicate) {
        nameError.hidden = true;
      }
      nameInput.focus();
      return false;
    }
    if (!budgetIsValid) {
      budgetInput.focus();
      return false;
    }
    return true;
  }

  toggleButton.addEventListener("click", () => {
    if (form.hidden) {
      openNewCategoryForm();
    } else {
      closeForm();
    }
  });

  cancelButton.addEventListener("click", () => {
    closeForm();
    toggleButton.focus();
  });

  grid.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const editButton = event.target.closest('[data-action="edit"]');
    if (!editButton) {
      return;
    }
    const category = categories.find(
      (item) => item.id === editButton.closest("[data-category-id]")?.dataset.categoryId,
    );
    if (!category) {
      throw new Error("The selected category could not be found.");
    }
    openEditCategoryForm(category);
  });

  nameInput.addEventListener("input", () => {
    duplicateError.hidden = true;
    if (nameInput.value.trim()) {
      nameError.hidden = true;
      nameInput.setAttribute("aria-invalid", "false");
    }
  });
  budgetInput.addEventListener("input", () => {
    if (
      budgetInput.value !== "" &&
      budgetInput.validity.valid &&
      Number(budgetInput.value) > 0
    ) {
      budgetError.hidden = true;
      budgetInput.setAttribute("aria-invalid", "false");
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    feedback.hidden = true;
    if (!validateCategory()) {
      return;
    }

    const name = nameInput.value.trim();
    const budget = Number(budgetInput.value);
    if (editingCategoryId) {
      const category = categories.find(
        (item) => item.id === editingCategoryId,
      );
      if (!category) {
        throw new Error("The category being edited is no longer available.");
      }
      category.name = name;
      category.budget = budget;
      feedback.textContent =
        "Category updated in this preview only. Changes are not stored yet.";
    } else {
      categories.push({
        id: createCategoryId(name),
        name,
        icon: "label",
        accent: "#0037B0",
        expenseCount: 0,
        spent: 0,
        budget,
      });
      feedback.textContent =
        "Category added to this preview only. It is not stored yet.";
    }

    renderCategories();
    closeForm();
    feedback.hidden = false;
  });

  renderCategories();
})();
