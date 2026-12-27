// form.js: the dialog for adding and editing a transaction

const transactionForm = document.getElementById("transactionForm");
const amountInput = document.getElementById("amountInput");
const dateInput = document.getElementById("dateInput");
const descriptionInput = document.getElementById("descriptionInput");
const categoryButtons = document.getElementById("categoryButtons");

// null while adding, the id of the transaction while editing
let editingId = null;
let formType = "expense";
let formCategory = "";

/* ---------- Open ---------- */

// Adding: openTransactionForm("expense", null). Editing: openTransactionForm("expense", "t12").
function openTransactionForm(type, id) {
  // 1. Fill the fields: empty while adding, the old values while editing
  const transaction = findTransactionById(id);
  editingId = id;
  if (transaction === null) {
    document.getElementById("formTitle").textContent = "Add transaction";
    formCategory = "";
    amountInput.value = "";
    dateInput.value = getToday();
    descriptionInput.value = "";
  } else {
    document.getElementById("formTitle").textContent = "Edit transaction";
    formCategory = transaction.category;
    amountInput.value = getAmountInputText(transaction.amount);
    dateInput.value = transaction.date;
    descriptionInput.value = transaction.description;
  }
  setFormType(type);

  // 2. Clear the errors of the last time
  ["amount", "category", "date", "description"].forEach(function (field) {
    setFieldError(field, "");
  });

  // 3. Show the dialog with the cursor in Amount
  openModal("formModal", amountInput);
}

// Selects Expense or Income and draws the category buttons of that type
function setFormType(type) {
  formType = type;
  document.querySelectorAll("#typeButtons button").forEach(function (button) {
    button.classList.toggle("selected", button.dataset.type === type);
  });

  // "Other" exists in both types, every other category must be chosen again
  if (!getCategories(type).includes(formCategory)) {
    formCategory = "";
  }
  categoryButtons.textContent = "";
  categoryButtons.classList.toggle("income-choices", type === "income");
  getCategories(type).forEach(function (category) {
    const button = createElement("button", "choice", category);
    button.type = "button";
    button.dataset.category = category;
    button.classList.toggle("selected", category === formCategory);
    categoryButtons.append(button);
  });
}

/* ---------- Choose type and category ---------- */

document.getElementById("typeButtons").addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (button) {
    setFormType(button.dataset.type);
  }
});

categoryButtons.addEventListener("click", function (event) {
  const clicked = event.target.closest("button");
  if (clicked) {
    formCategory = clicked.dataset.category;
    categoryButtons.querySelectorAll("button").forEach(function (button) {
      button.classList.toggle("selected", button === clicked);
    });
    setFieldError("category", "");
  }
});

/* ---------- Typing clears the error of that field ---------- */

amountInput.addEventListener("input", function () {
  setFieldError("amount", "");
});

dateInput.addEventListener("input", function () {
  setFieldError("date", "");
});

descriptionInput.addEventListener("input", function () {
  setFieldError("description", "");
});

/* ---------- Save ---------- */

transactionForm.addEventListener("submit", function (event) {
  event.preventDefault();
  // The dialog stays visible while it fades out, so a second Enter must not save again
  if (!isModalOpen("formModal")) {
    return;
  }

  // 1. Find the error of each field. "" means the field is valid.
  const description = descriptionInput.value.trim();
  const amountError = getAmountError(amountInput.value);
  const categoryError = formCategory === "" ? "Choose a category" : "";
  const dateError = isRealDate(dateInput.value) ? "" : "Enter a valid date";
  const descriptionError = description === "" ? "Enter a description" : "";

  // 2. Show the errors and stop if there is one
  setFieldError("amount", amountError);
  setFieldError("category", categoryError);
  setFieldError("date", dateError);
  setFieldError("description", descriptionError);
  if (amountError !== "" || categoryError !== "" || dateError !== "" || descriptionError !== "") {
    return;
  }

  // 3. Add a new transaction, or change the one that is being edited
  const isNew = editingId === null;
  let transaction;
  if (isNew) {
    // The time in milliseconds is the id. If it is taken, the next free number is used.
    let number = Date.now();
    while (findTransactionById("t" + number) !== null) {
      number++;
    }
    transaction = { id: "t" + number };
    appData.transactions.push(transaction);
  } else {
    transaction = findTransactionById(editingId);
  }
  transaction.type = formType;
  transaction.amount = getAmountToSave(amountInput.value, transaction.amount);
  transaction.category = formCategory;
  transaction.date = dateInput.value;
  transaction.description = description;

  // 4. Close the dialog, save and update the screen
  closeModal();
  saveAndRefresh((formType === "income" ? "Income" : "Expense") + (isNew ? " added" : " saved"));
});
