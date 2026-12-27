(function () {
  const expenseData = window.expenseTrackerData;
  if (!expenseData || !Array.isArray(expenseData.expenses)) {
    throw new Error("The shared expense preview data is unavailable.");
  }

  const form = document.querySelector("#expense-form");
  const amountInput = document.querySelector("#amount-input");
  const amountControl = document.querySelector(".expense-amount-control");
  const descriptionInput = document.querySelector("#description-input");
  const dateInput = document.querySelector("#date-input");
  const categoryField = document.querySelector("#category-field");
  const categoryInputs = [...document.querySelectorAll('input[name="category"]')];
  const amountError = document.querySelector("#amount-error");
  const descriptionError = document.querySelector("#description-error");
  const dateError = document.querySelector("#date-error");
  const categoryError = document.querySelector("#category-error");
  const successBanner = document.querySelector("#success-banner");
  const successTitle = document.querySelector("#success-title");
  const successSummary = document.querySelector("#success-summary");
  const recordError = document.querySelector("#record-error");
  const headerTitle = document.querySelector("#form-header-title");
  const pageHeading = document.querySelector("#page-heading");
  const pageSubtitle = document.querySelector("#page-subtitle");
  const addModeButton = document.querySelector("#mode-add-btn");
  const editModeButton = document.querySelector("#mode-edit-btn");
  const previewValidationButton = document.querySelector("#test-validation-btn");
  const saveButton = document.querySelector("#save-btn");

  if (
    !form ||
    !amountInput ||
    !amountControl ||
    !descriptionInput ||
    !dateInput ||
    !categoryField ||
    categoryInputs.length === 0 ||
    !amountError ||
    !descriptionError ||
    !dateError ||
    !categoryError ||
    !successBanner ||
    !successTitle ||
    !successSummary ||
    !recordError ||
    !headerTitle ||
    !pageHeading ||
    !pageSubtitle ||
    !addModeButton ||
    !editModeButton ||
    !previewValidationButton ||
    !saveButton
  ) {
    throw new Error("The expense form is missing a required control.");
  }

  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });
  const searchParams = new URLSearchParams(window.location.search);
  let currentMode = "new";

  function setFieldError(input, errorElement, hasError) {
    errorElement.hidden = !hasError;
    input.setAttribute("aria-invalid", String(hasError));
  }

  function clearErrors() {
    setFieldError(amountInput, amountError, false);
    amountControl.classList.remove("is-invalid");
    setFieldError(descriptionInput, descriptionError, false);
    setFieldError(dateInput, dateError, false);
    categoryField.setAttribute("aria-invalid", "false");
    categoryError.hidden = true;
  }

  function selectCategory(category) {
    for (const input of categoryInputs) {
      input.checked = input.value === category;
    }
  }

  function updateModeControls(mode) {
    const isEditMode = mode === "edit";
    addModeButton.setAttribute("aria-pressed", String(!isEditMode));
    editModeButton.setAttribute("aria-pressed", String(isEditMode));
    headerTitle.textContent = isEditMode ? "Edit Expense" : "Add Expense";
    pageHeading.textContent = isEditMode
      ? "Update expense details"
      : "Record an expense";
    pageSubtitle.textContent = isEditMode
      ? "Review the expense details and make any needed changes."
      : "Enter the amount, pick a category, and save it to your December 2026 ledger.";
    saveButton.textContent = isEditMode ? "Save Changes" : "Save Expense";
  }

  function setMode(mode, expenseId, isInitial = false) {
    currentMode = mode;
    updateModeControls(mode);
    clearErrors();
    successBanner.hidden = true;
    recordError.hidden = true;
    saveButton.disabled = false;

    if (mode === "new") {
      amountInput.value = isInitial ? "42.50" : "";
      descriptionInput.value = "";
      dateInput.value = "2026-12-27";
      selectCategory("Groceries");
      return;
    }

    const expense = expenseData.expenses.find(
      (item) => item.id === expenseId,
    );
    if (!expense) {
      amountInput.value = "";
      descriptionInput.value = "";
      dateInput.value = "";
      selectCategory(null);
      recordError.hidden = false;
      saveButton.disabled = true;
      return;
    }

    amountInput.value = expense.amount.toFixed(2);
    descriptionInput.value = expense.merchant;
    dateInput.value = expense.date;
    selectCategory(expense.category);
  }

  function validate() {
    const amountIsValid =
      amountInput.value !== "" &&
      amountInput.validity.valid &&
      Number(amountInput.value) > 0;
    const descriptionIsValid = descriptionInput.value.trim().length > 0;
    const dateIsValid = dateInput.value !== "" && dateInput.validity.valid;
    const selectedCategory = categoryInputs.find((input) => input.checked);
    const categoryIsValid = Boolean(selectedCategory);

    setFieldError(amountInput, amountError, !amountIsValid);
    amountControl.classList.toggle("is-invalid", !amountIsValid);
    setFieldError(descriptionInput, descriptionError, !descriptionIsValid);
    setFieldError(dateInput, dateError, !dateIsValid);
    categoryField.setAttribute("aria-invalid", String(!categoryIsValid));
    categoryError.hidden = categoryIsValid;

    const firstInvalidInput = [
      !amountIsValid ? amountInput : null,
      !categoryIsValid ? categoryInputs[0] : null,
      !descriptionIsValid ? descriptionInput : null,
      !dateIsValid ? dateInput : null,
    ].find(Boolean);

    if (firstInvalidInput) {
      firstInvalidInput.focus();
      return false;
    }
    return true;
  }

  function clearFieldErrorWhenValid(input, errorElement, isValid) {
    if (input.getAttribute("aria-invalid") === "true" && isValid) {
      setFieldError(input, errorElement, false);
      if (input === amountInput) {
        amountControl.classList.remove("is-invalid");
      }
    }
  }

  addModeButton.addEventListener("click", () => {
    setMode("new", null);
  });
  editModeButton.addEventListener("click", () => {
    setMode("edit", searchParams.get("expense") || "whole-foods");
  });

  amountInput.addEventListener("input", () => {
    successBanner.hidden = true;
    clearFieldErrorWhenValid(
      amountInput,
      amountError,
      amountInput.value !== "" &&
        amountInput.validity.valid &&
        Number(amountInput.value) > 0,
    );
  });
  descriptionInput.addEventListener("input", () => {
    successBanner.hidden = true;
    clearFieldErrorWhenValid(
      descriptionInput,
      descriptionError,
      descriptionInput.value.trim().length > 0,
    );
  });
  dateInput.addEventListener("change", () => {
    successBanner.hidden = true;
    clearFieldErrorWhenValid(
      dateInput,
      dateError,
      dateInput.value !== "" && dateInput.validity.valid,
    );
  });
  for (const input of categoryInputs) {
    input.addEventListener("change", () => {
      successBanner.hidden = true;
      if (input.checked) {
        categoryField.setAttribute("aria-invalid", "false");
        categoryError.hidden = true;
      }
    });
  }

  previewValidationButton.addEventListener("click", () => {
    amountInput.value = "0.00";
    descriptionInput.value = "";
    successBanner.hidden = true;
    validate();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    successBanner.hidden = true;
    if (!validate()) {
      return;
    }

    const amount = currencyFormatter.format(Number(amountInput.value));
    successTitle.textContent =
      currentMode === "edit"
        ? "Expense changes validated"
        : "Expense details validated";
    successSummary.textContent = `${descriptionInput.value.trim()} (${amount}). This frontend preview does not store changes yet.`;
    successBanner.hidden = false;
  });

  const initialMode = searchParams.get("mode") === "edit" ? "edit" : "new";
  const initialExpenseId = searchParams.get("expense") || "whole-foods";
  setMode(
    initialMode,
    initialExpenseId,
    initialMode === "new",
  );
})();
