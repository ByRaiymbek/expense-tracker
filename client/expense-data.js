(function () {
  const expenses = [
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

  window.expenseTrackerData = Object.freeze({
    expenses: Object.freeze(expenses.map((expense) => Object.freeze(expense))),
  });
})();
