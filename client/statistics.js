(async function () {
  const items = await window.expenseApi.allExpenses();
  const now = new Date();
  const categoryNames = [
    ...new Set(items.map((e) => e.category_name || "Uncategorized")),
  ];
  const months = Array.from({ length: 6 }, (_, i) => ({
    month: new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1),
    )
      .toISOString()
      .slice(0, 7),
    categories: Object.fromEntries(categoryNames.map((name) => [name, 0])),
    total: 0,
    expenseCount: 0,
  }));
  for (const e of items) {
    const m = months.find((v) => v.month === e.date.slice(0, 7));
    if (!m) continue;
    m.categories[e.category_name || "Uncategorized"] += Number(e.amount);
    m.total += Number(e.amount);
    m.expenseCount++;
  }
  const rangeButtons = [...document.querySelectorAll(".range-button")];
  const rangeLabel = document.querySelector("#range-label");
  const totalValue = document.querySelector("#stat-total");
  const totalCaption = document.querySelector("#stat-total-caption");
  const averageValue = document.querySelector("#stat-average");
  const averageCaption = document.querySelector("#stat-average-caption");
  const peakValue = document.querySelector("#stat-peak");
  const peakLabel = document.querySelector("#stat-peak-label");
  const trendDescription = document.querySelector("#trend-description");
  const trendChart = document.querySelector("#trend-chart");
  const trendBars = document.querySelector("#trend-bars");
  const trendLabels = document.querySelector("#trend-labels");
  const categoryRangeLabel = document.querySelector("#category-range-label");
  const categoryList = document.querySelector("#statistics-category-list");
  const summaryRows = document.querySelector("#monthly-summary-rows");

  if (
    rangeButtons.length !== 3 ||
    !rangeLabel ||
    !totalValue ||
    !totalCaption ||
    !averageValue ||
    !averageCaption ||
    !peakValue ||
    !peakLabel ||
    !trendDescription ||
    !trendChart ||
    !trendBars ||
    !trendLabels ||
    !categoryRangeLabel ||
    !categoryList ||
    !summaryRows
  ) {
    throw new Error("The statistics page is missing a required control.");
  }

  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });
  const shortMonthFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  });
  const longMonthFormatter = new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "UTC",
  });
  const monthYearFormatter = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const categoryColors = {
    Groceries: "#0037B0",
    "Dining & Coffee": "#FD651E",
    Household: "#1D4ED8",
    Utilities: "#B45309",
    Transit: "#15803D",
    Health: "#747686",
  };
  const rangeLengths = { "6m": 6, "3m": 3, "1m": 1 };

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

  function dateForMonth(month) {
    const [year, monthNumber] = month.split("-").map(Number);
    return new Date(Date.UTC(year, monthNumber - 1, 1));
  }

  function compactCurrency(amount) {
    return `$${(amount / 1000).toFixed(2)}k`;
  }

  function rangeShortLabel(selectedMonths) {
    const first = dateForMonth(selectedMonths[0].month);
    const last = dateForMonth(selectedMonths[selectedMonths.length - 1].month);
    if (selectedMonths.length === 1) {
      return `${shortMonthFormatter.format(last)} ${last.getUTCFullYear()}`;
    }
    const firstYear = first.getUTCFullYear();
    const lastYear = last.getUTCFullYear();
    const firstLabel = `${shortMonthFormatter.format(first)}${
      firstYear === lastYear ? "" : ` ${firstYear}`
    }`;
    return `${firstLabel}–${shortMonthFormatter.format(last)} ${lastYear}`;
  }

  function rangeLongLabel(selectedMonths) {
    const first = dateForMonth(selectedMonths[0].month);
    const last = dateForMonth(selectedMonths[selectedMonths.length - 1].month);
    if (selectedMonths.length === 1) {
      return monthYearFormatter.format(last);
    }
    const firstYear = first.getUTCFullYear();
    const lastYear = last.getUTCFullYear();
    const firstLabel = `${longMonthFormatter.format(first)}${
      firstYear === lastYear ? "" : ` ${firstYear}`
    }`;
    return `${firstLabel} to ${monthYearFormatter.format(last)}`;
  }

  function summarizeCategories(selectedMonths) {
    const totals = new Map(categoryNames.map((name) => [name, 0]));
    for (const month of selectedMonths) {
      for (const name of categoryNames) {
        const amount = month.categories[name];
        if (!Number.isFinite(amount) || amount < 0) {
          throw new Error(`Statistics data for ${name} is invalid.`);
        }
        totals.set(name, totals.get(name) + amount);
      }
    }
    return [...totals.entries()]
      .map(([name, amount]) => ({ name, amount }))
      .sort((left, right) => right.amount - left.amount);
  }

  function topCategory(month) {
    return month.total ? summarizeCategories([month])[0] : { name: "-", amount: 0 };
  }

  function validateMonthlyData() {
    for (const month of months) {
      const categoryTotal = categoryNames.reduce(
        (total, name) => total + month.categories[name],
        0,
      );
      if (
        !Number.isFinite(month.total) ||
        !Number.isInteger(month.expenseCount) ||
        Math.abs(categoryTotal - month.total) > 0.01
      ) {
        throw new Error(`Statistics data for ${month.month} is inconsistent.`);
      }
    }
  }

  function renderTrend(selectedMonths, highestMonth) {
    const maxTotal = Math.max(...selectedMonths.map((month) => month.total));
    const barFragment = document.createDocumentFragment();
    const labelFragment = document.createDocumentFragment();

    for (const month of selectedMonths) {
      const monthDate = dateForMonth(month.month);
      const isCurrent =
        month.month === selectedMonths[selectedMonths.length - 1].month;
      const isPeak = month.month === highestMonth.month;
      const column = createElement(
        "div",
        `statistics-trend-column${isCurrent ? " is-current" : ""}${
          isPeak ? " is-peak" : ""
        }`,
      );
      const value = createElement(
        "span",
        "statistics-trend-value",
        compactCurrency(month.total),
      );
      const bar = createElement("span", "statistics-trend-bar");
      if (!month.total) bar.style.minHeight = "0";
      bar.style.height = `${maxTotal ? (month.total / maxTotal) * 76 : 0}%`;
      column.append(value, bar);
      barFragment.append(column);
      labelFragment.append(
        createElement(
          "span",
          isCurrent ? "is-current" : "",
          shortMonthFormatter.format(monthDate),
        ),
      );
    }

    trendBars.replaceChildren(barFragment);
    trendLabels.replaceChildren(labelFragment);
    trendBars.style.setProperty(
      "--trend-column-count",
      String(selectedMonths.length),
    );
    trendLabels.style.setProperty(
      "--trend-column-count",
      String(selectedMonths.length),
    );
    trendChart.setAttribute(
      "aria-label",
      `Monthly spending from ${rangeLongLabel(selectedMonths)}: ${selectedMonths
        .map(
          (month) =>
            `${monthYearFormatter.format(dateForMonth(month.month))}, ${currencyFormatter.format(month.total)}`,
        )
        .join("; ")}.`,
    );
  }

  function renderCategoryDistribution(month) {
    const categoryTotals = summarizeCategories([month]);
    const fragment = document.createDocumentFragment();
    for (const category of categoryTotals) {
      const item = createElement("li", "statistics-category-item");
      const identity = createElement("div", "statistics-category-identity");
      const swatch = createElement("span", "statistics-category-swatch");
      swatch.style.backgroundColor =
        categoryColors[category.name] || "var(--color-primary)";
      swatch.setAttribute("aria-hidden", "true");
      identity.append(swatch, createElement("span", "", category.name));

      const values = createElement("div", "statistics-category-values");
      const share = month.total > 0 ? (category.amount / month.total) * 100 : 0;
      values.append(
        createElement(
          "span",
          "statistics-category-share",
          `${share.toFixed(1)}%`,
        ),
        createElement(
          "span",
          "statistics-category-amount",
          currencyFormatter.format(category.amount),
        ),
      );
      item.append(identity, values);
      fragment.append(item);
    }
    categoryList.replaceChildren(fragment);
    categoryRangeLabel.textContent = `${monthYearFormatter.format(
      dateForMonth(month.month),
    )} distribution (${currencyFormatter.format(month.total)})`;
  }

  function renderMonthlySummaries(selectedMonths) {
    const visibleMonths = selectedMonths.slice(-3).reverse();
    const fragment = document.createDocumentFragment();
    for (const month of visibleMonths) {
      const top = topCategory(month);
      const row = document.createElement("tr");
      row.append(
        createElement(
          "th",
          "monthly-summary-month",
          monthYearFormatter.format(dateForMonth(month.month)),
        ),
        createElement(
          "td",
          "monthly-summary-count",
          String(month.expenseCount),
        ),
        createElement(
          "td",
          "monthly-summary-top-category",
          `${top.name} (${currencyFormatter.format(top.amount)})`,
        ),
        createElement(
          "td",
          "monthly-summary-total",
          currencyFormatter.format(month.total),
        ),
      );
      row.querySelector("th").scope = "row";
      fragment.append(row);
    }
    summaryRows.replaceChildren(fragment);
  }

  function renderRange(range) {
    const selectedMonths = months.slice(-rangeLengths[range]);
    const total = selectedMonths.reduce((sum, month) => sum + month.total, 0);
    const average = total / selectedMonths.length;
    const highestMonth = selectedMonths.reduce((highest, month) =>
      month.total > highest.total ? month : highest,
    );
    const latestMonth = selectedMonths[selectedMonths.length - 1];
    const categories = summarizeCategories(selectedMonths);
    const shortLabel = rangeShortLabel(selectedMonths);
    const longLabel = rangeLongLabel(selectedMonths);

    rangeLabel.textContent = shortLabel;
    totalValue.textContent = currencyFormatter.format(total);
    totalCaption.textContent = `${selectedMonths.reduce((n, m) => n + m.expenseCount, 0)} transactions`;
    averageValue.textContent = currencyFormatter.format(average);
    peakValue.textContent = currencyFormatter.format(highestMonth.total);
    peakLabel.textContent = monthYearFormatter.format(
      dateForMonth(highestMonth.month),
    );

    if (!average || selectedMonths.length === 1) {
      averageCaption.textContent = "Current month total";
      averageCaption.classList.remove("is-positive", "is-negative");
    } else {
      const difference = ((latestMonth.total - average) / average) * 100;
      const direction = difference < 0 ? "below" : "above";
      averageCaption.textContent =
        Math.abs(difference) < 0.05
          ? `${shortMonthFormatter.format(dateForMonth(latestMonth.month))} is about average`
          : `${shortMonthFormatter.format(
              dateForMonth(latestMonth.month),
            )} is ${Math.abs(difference).toFixed(1)}% ${direction} average`;
      averageCaption.classList.toggle("is-positive", difference <= 0);
      averageCaption.classList.toggle("is-negative", difference > 0);
    }

    trendDescription.textContent = `Monthly totals from ${longLabel}`;
    renderTrend(selectedMonths, highestMonth);
    renderCategoryDistribution(months[months.length - 1]);
    renderMonthlySummaries(selectedMonths);
  }

  validateMonthlyData();
  for (const button of rangeButtons) {
    button.addEventListener("click", () => {
      const range = button.dataset.range;
      if (!rangeLengths[range]) {
        throw new Error(`Unsupported statistics range: ${range}`);
      }
      for (const rangeButton of rangeButtons) {
        const isActive = rangeButton === button;
        rangeButton.classList.toggle("is-active", isActive);
        rangeButton.setAttribute("aria-pressed", String(isActive));
      }
      renderRange(range);
    });
  }

  renderRange("6m");
})().catch((error) => {
  for (const id of [
    "stat-total",
    "stat-average",
    "stat-peak",
    "stat-peak-label",
    "stat-average-caption",
    "range-label",
    "trend-description",
  ])
    document.getElementById(id).textContent = "-";
  document.getElementById("stat-total-caption").textContent = error.message;
});
