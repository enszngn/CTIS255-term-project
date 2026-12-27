// ui.js: screen parts that more than one panel uses: elements, bars, errors, dialogs, toast

const TOAST_TIME = 2500;

let toastTimer = null;
// What to do when the red button of the confirmation dialog is clicked
let confirmAction = null;
// The button that opened the dialog gets the focus back when it closes
let modalOpener = null;

// createElement("p", "muted", "No expenses") gives <p class="muted">No expenses</p>
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

// Shows the message under a field. An empty message clears the error.
function setFieldError(field, message) {
  const errorText = document.getElementById(field + "Error");
  errorText.textContent = message;
  errorText.parentElement.classList.toggle("invalid", message !== "");
}

// Main numbers are not created again when the month changes, so their animation
// is restarted by hand: remove the class, make the browser notice, add it back.
function replayNumberAnimation() {
  document.querySelectorAll(".main-number").forEach(function (number) {
    number.classList.remove("fade-in");
    number.getBoundingClientRect();
    number.classList.add("fade-in");
  });
}

/* ---------- Bars ---------- */

// Used by Dashboard and Budget. The colors of each level are in style.css.
function updateBudgetBar(bar, budgetStatus) {
  bar.classList.toggle("warning", budgetStatus.level === "warning");
  bar.classList.toggle("over", budgetStatus.level === "over");
  bar.querySelector(".bar-fill").style.width = budgetStatus.percent + "%";
}

// Used by Dashboard and Reports. On the Dashboard each row is a button, in Reports it is only text.
function renderCategoryBars(container, categories, isClickable) {
  container.textContent = "";
  if (categories.length === 0) {
    container.append(createElement("p", "muted", "No expenses"));
    return;
  }
  categories.forEach(function (category) {
    const row = createElement(isClickable ? "button" : "div", "category-row");
    if (isClickable) {
      row.type = "button";
      row.dataset.category = category.name;
    }

    const fill = createElement("span", "bar-fill grow-right");
    fill.style.width = category.percent + "%";
    const track = createElement("span", "bar-track");
    track.append(fill);

    row.append(createElement("span", "category-name", category.name));
    row.append(createElement("span", "category-amount", formatMoney(category.total)));
    row.append(createElement("span", "category-percent", Math.round(category.percent) + "%"));
    row.append(track);
    container.append(row);
  });
}

/* ---------- Toast ---------- */

// Shows a short message at the bottom that disappears by itself
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, TOAST_TIME);
}

/* ---------- Dialogs ---------- */

// Opens "formModal" or "confirmModal" and puts the cursor on focusTarget
function openModal(modalId, focusTarget) {
  modalOpener = document.activeElement;
  document.getElementById(modalId).classList.add("open");
  // inert keeps the keyboard and mouse away from the page behind the dialog
  document.getElementById("app").inert = true;
  focusTarget.focus();
}

// Closes the open dialog. Does nothing if there is none.
function closeModal() {
  const modal = document.querySelector(".modal.open");
  if (!modal) {
    return;
  }
  modal.classList.remove("open");
  document.getElementById("app").inert = false;
  if (modalOpener && !modalOpener.disabled && document.body.contains(modalOpener)) {
    modalOpener.focus();
  }
}

function isModalOpen(modalId) {
  return document.getElementById(modalId).classList.contains("open");
}

// Asks a question. The action runs only if the user clicks the red button.
function askConfirmation(message, buttonText, action) {
  document.getElementById("confirmMessage").textContent = message;
  document.getElementById("confirmYes").textContent = buttonText;
  confirmAction = action;
  openModal("confirmModal", document.getElementById("confirmNo"));
}

document.getElementById("confirmYes").addEventListener("click", function () {
  // The dialog stays visible while it fades out, so a second click must do nothing
  if (isModalOpen("confirmModal")) {
    closeModal();
    confirmAction();
  }
});

document.querySelectorAll("[data-close]").forEach(function (button) {
  button.addEventListener("click", closeModal);
});
