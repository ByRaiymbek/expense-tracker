const transactions = [
  {
    id: "whole-foods",
    date: "2026-12-26",
    merchant: "Whole Foods Market",
    note: "Weekly produce and pantry restock",
    category: "Groceries",
    amount: 84.3,
  },
  {
    id: "blue-bottle",
    date: "2026-12-25",
    merchant: "Blue Bottle Coffee",
    note: "Two oat lattes and a croissant",
    category: "Dining & Coffee",
    amount: 14.5,
  },
  {
    id: "city-electric",
    date: "2026-12-24",
    merchant: "City Electric & Gas",
    note: "December billing cycle",
    category: "Utilities",
    amount: 142,
  },
  {
    id: "metro-pass",
    date: "2026-12-23",
    merchant: "Metro Transit Pass",
    note: "Monthly commuter reload",
    category: "Transit",
    amount: 64,
  },
  {
    id: "trader-joes",
    date: "2026-12-22",
    merchant: "Trader Joe's",
    note: "Dinner ingredients & snacks",
    category: "Groceries",
    amount: 92.4,
  },
  {
    id: "target-household",
    date: "2026-12-21",
    merchant: "Target Household",
    note: "Laundry detergent & paper goods",
    category: "Household",
    amount: 118.5,
  },
  {
    id: "sweetgreen",
    date: "2026-12-20",
    merchant: "Sweetgreen",
    note: "Weekday lunch bowl",
    category: "Dining & Coffee",
    amount: 19.25,
  },
  {
    id: "cvs-pharmacy",
    date: "2026-12-19",
    merchant: "CVS Pharmacy",
    note: "Prescription & vitamins",
    category: "Health",
    amount: 46.2,
  },
];

const transactionIcons = {
  edit: '<path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z"/>',
  delete: '<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m3 4v5m6-5v5"/>',
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const filterChips = [...document.querySelectorAll(".filter-chip")];
const tbody = document.querySelector("#transactions-tbody");
const tableWrapper = document.querySelector("#transactions-table-wrapper");
const emptyState = document.querySelector("#empty-state");
const visibleCount = document.querySelector("#visible-count");
const visibleTotal = document.querySelector("#visible-total");
const resetButton = document.querySelector("#clear-filters-btn");
const emptyResetButton = document.querySelector("#empty-reset-btn");
const toast = document.querySelector("#delete-toast");
const toastMessage = document.querySelector("#delete-toast-msg");
const undoButton = document.querySelector("#undo-delete-btn");

if (
  !searchInput ||
  !sortSelect ||
  filterChips.length === 0 ||
  !tbody ||
  !tableWrapper ||
  !emptyState ||
  !visibleCount ||
  !visibleTotal ||
  !resetButton ||
  !emptyResetButton ||
  !toast ||
  !toastMessage ||
  !undoButton
) {
  throw new Error("The transactions page is missing a required control.");
}

let activeCategory = "all";
const deletedTransactions = [];

function createIcon(name) {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = transactionIcons[name];
  return icon;
}

function createCell(className, text) {
  const cell = document.createElement("td");
  if (className) {
    cell.className = className;
  }
  cell.textContent = text;
  return cell;
}

function createTransactionRow(transaction) {
  const row = document.createElement("tr");
  row.dataset.transactionId = transaction.id;

  const date = new Date(`${transaction.date}T12:00:00Z`);
  row.append(createCell("transaction-date", dateFormatter.format(date)));

  const descriptionCell = document.createElement("td");
  const description = document.createElement("p");
  description.className = "transaction-description";
  description.textContent = transaction.merchant;
  const note = document.createElement("p");
  note.className = "transaction-note";
  note.textContent = transaction.note;
  descriptionCell.append(description, note);
  row.append(descriptionCell);

  const categoryCell = document.createElement("td");
  const category = document.createElement("span");
  category.className = "transaction-category";
  category.textContent = transaction.category;
  categoryCell.append(category);
  row.append(categoryCell);

  row.append(
    createCell(
      "transaction-amount",
      currencyFormatter.format(transaction.amount),
    ),
  );

  const actionsCell = document.createElement("td");
  actionsCell.className = "transaction-actions";

  const editLink = document.createElement("a");
  editLink.className = "edit-transaction";
  editLink.href = `add-expense.html?mode=edit&expense=${encodeURIComponent(transaction.id)}`;
  editLink.setAttribute("aria-label", `Edit ${transaction.merchant}`);
  editLink.append(createIcon("edit"));

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-transaction";
  deleteButton.type = "button";
  deleteButton.dataset.action = "delete";
  deleteButton.setAttribute("aria-label", `Delete ${transaction.merchant}`);
  deleteButton.append(createIcon("delete"));

  actionsCell.append(editLink, deleteButton);
  row.append(actionsCell);
  return row;
}

function compareTransactions(left, right) {
  if (sortSelect.value === "amount-desc") {
    return right.amount - left.amount || right.date.localeCompare(left.date);
  }
  if (sortSelect.value === "amount-asc") {
    return left.amount - right.amount || right.date.localeCompare(left.date);
  }
  return right.date.localeCompare(left.date);
}

function updateList() {
  const query = searchInput.value.trim().toLocaleLowerCase("en-US");
  const matchingTransactions = transactions
    .filter((transaction) => {
      const categoryMatches =
        activeCategory === "all" || transaction.category === activeCategory;
      const searchText =
        `${transaction.merchant} ${transaction.note}`.toLocaleLowerCase("en-US");
      return categoryMatches && (!query || searchText.includes(query));
    })
    .sort(compareTransactions);

  const fragment = document.createDocumentFragment();
  let total = 0;
  for (const transaction of matchingTransactions) {
    fragment.append(createTransactionRow(transaction));
    total += transaction.amount;
  }
  tbody.replaceChildren(fragment);

  visibleCount.textContent = `${matchingTransactions.length} ${
    matchingTransactions.length === 1 ? "expense" : "expenses"
  }`;
  visibleTotal.textContent = currencyFormatter.format(total);
  tableWrapper.hidden = matchingTransactions.length === 0;
  emptyState.hidden = matchingTransactions.length > 0;
}

function setActiveCategory(category) {
  activeCategory = category;
  for (const chip of filterChips) {
    const isActive = chip.dataset.category === category;
    chip.classList.toggle("is-active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  }
  updateList();
}

function resetFilters() {
  searchInput.value = "";
  sortSelect.value = "date-desc";
  setActiveCategory("all");
}

searchInput.addEventListener("input", updateList);
sortSelect.addEventListener("change", updateList);
for (const chip of filterChips) {
  chip.addEventListener("click", () => {
    setActiveCategory(chip.dataset.category);
  });
}
resetButton.addEventListener("click", resetFilters);
emptyResetButton.addEventListener("click", resetFilters);

tbody.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  const deleteButton = event.target.closest('[data-action="delete"]');
  if (!deleteButton) {
    return;
  }

  const row = deleteButton.closest("[data-transaction-id]");
  const transactionIndex = transactions.findIndex(
    (transaction) => transaction.id === row?.dataset.transactionId,
  );
  if (transactionIndex === -1) {
    throw new Error("The selected transaction could not be found.");
  }

  const [transaction] = transactions.splice(transactionIndex, 1);
  deletedTransactions.push({ transaction, transactionIndex });
  toastMessage.textContent = `${transaction.merchant} removed from the list.`;
  toast.hidden = false;
  updateList();
});

undoButton.addEventListener("click", () => {
  const removed = deletedTransactions.pop();
  if (!removed) {
    return;
  }

  transactions.splice(removed.transactionIndex, 0, removed.transaction);
  if (deletedTransactions.length === 0) {
    toast.hidden = true;
  } else {
    toastMessage.textContent = "Expense restored. Undo the previous removal.";
  }
  updateList();
});

updateList();
