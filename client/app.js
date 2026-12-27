const pages = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "index.html",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/></svg>',
  },
  {
    id: "transactions",
    label: "Transactions",
    href: "transactions.html",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.75h7l4 4v12.5H7z"/><path d="M14 3.75v4h4M10 12h5M10 15.5h5"/></svg>',
  },
  {
    id: "categories",
    label: "Categories",
    href: "categories.html",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/></svg>',
  },
  {
    id: "statistics",
    label: "Statistics",
    href: "statistics.html",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V11M10 20V5M16 20v-7M22 20H2"/></svg>',
  },
];

const icons = {
  wallet:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8h15a2 2 0 0 1 2 2v3h-5a2 2 0 0 0 0 4h5M16 13h.01"/></svg>',
  add: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 18-6-6 6-6M8 12h12"/></svg>',
};

const currentPageId = document.body.dataset.page;
const currentPage = [...pages, { id: "add-expense", label: "Add Expense" }].find(
  (page) => page.id === currentPageId,
);
const appHeader = document.querySelector("#app-header");

if (!currentPage) {
  throw new Error(`Unknown page identifier: ${currentPageId}`);
}

if (!appHeader) {
  throw new Error("The shared app header mount point is missing.");
}

if (currentPageId === "add-expense") {
  appHeader.className = "site-header focused-header";
  appHeader.innerHTML = `
    <div class="header-inner">
      <a class="back-link" href="transactions.html">${icons.back}<span>Back</span></a>
      <span class="focused-title" id="form-header-title">Add Expense</span>
      <div class="form-mode-switch" role="group" aria-label="Form mode">
        <button id="mode-add-btn" type="button" aria-pressed="true">New</button>
        <button id="mode-edit-btn" type="button" aria-pressed="false">Edit</button>
      </div>
    </div>
  `;
} else {
  appHeader.className = "site-header";
  appHeader.innerHTML = `
    <div class="header-inner">
      <a class="brand" href="index.html" aria-label="Expenses Tracker home">
        <span class="brand-mark" aria-hidden="true">${icons.wallet}</span>
        <span>Expenses Tracker</span>
      </a>
      <nav class="primary-navigation" aria-label="Primary navigation"></nav>
      <a class="add-expense-link" href="add-expense.html">${icons.add}<span>Add Expense</span></a>
    </div>
  `;

  const primaryNavigation = appHeader.querySelector(".primary-navigation");
  const mobileNavigation = document.querySelector("#mobile-navigation");
  const appFooter = document.querySelector("#app-footer");

  if (!primaryNavigation || !mobileNavigation || !appFooter) {
    throw new Error("A shared navigation or footer mount point is missing.");
  }

  mobileNavigation.className = "mobile-navigation";

  for (const page of pages) {
    const primaryLink = document.createElement("a");
    primaryLink.href = page.href;
    primaryLink.textContent = page.label;
    if (page.id === currentPageId) {
      primaryLink.setAttribute("aria-current", "page");
    }
    primaryNavigation.append(primaryLink);

    const mobileLink = document.createElement("a");
    mobileLink.href = page.href;
    mobileLink.innerHTML = `${page.icon}<span>${page.label}</span>`;
    if (page.id === currentPageId) {
      mobileLink.setAttribute("aria-current", "page");
    }
    mobileNavigation.append(mobileLink);
  }

  appFooter.innerHTML = `
    <footer class="site-footer">
      <div class="footer-inner">
        <span>Expenses Tracker · Personal Finance</span>
        <span class="footer-period">USD · Dec 2026</span>
      </div>
    </footer>
  `;
}
