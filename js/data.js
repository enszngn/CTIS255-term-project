// data.js: the Data panel, which exports all data to a JSON file and imports it back

const importInput = document.getElementById("importFile");
const importError = document.getElementById("importError");

/* ---------- Export ---------- */

document.getElementById("exportButton").addEventListener("click", function () {
  // 1. Put the data into a file in memory
  const file = new Blob([JSON.stringify(appData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(file);

  // 2. Download it by clicking a link that is not on the page
  const link = document.createElement("a");
  link.href = url;
  link.download = "budget-" + getToday() + ".json";
  link.click();
  showToast("Data exported");

  // 3. Free the memory after the download has started
  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);
});

/* ---------- Import ---------- */

// The real file input is hidden, so the Import button clicks it
document.getElementById("importButton").addEventListener("click", function () {
  importInput.click();
});

importInput.addEventListener("change", function () {
  importError.textContent = "";
  if (importInput.files.length === 0) {
    return;
  }

  // The file is read in the background. "load" fires when the text is ready.
  const reader = new FileReader();
  reader.addEventListener("load", function () {
    // 1. Check the whole file
    const newData = parseData(reader.result);
    if (newData === null) {
      importError.textContent = "Invalid file";
      return;
    }

    // 2. Find out if the budgets will change too
    const oldMonths = Object.keys(appData.budgets);
    let budgetsChange = oldMonths.length !== Object.keys(newData.budgets).length;
    oldMonths.forEach(function (month) {
      if (appData.budgets[month] !== newData.budgets[month]) {
        budgetsChange = true;
      }
    });

    // 3. Ask first, then replace the data
    const question = "Replace " + formatCount(appData.transactions.length, "transaction")
      + " with " + newData.transactions.length + (budgetsChange ? ", and all budgets?" : "?");
    askConfirmation(question, "Replace", function () {
      appData = newData;
      saveAndRefresh("Data imported");
    });
  });
  reader.addEventListener("error", function () {
    importError.textContent = "Invalid file";
  });
  reader.readAsText(importInput.files[0]);

  // Without this, choosing the same file again would not fire "change"
  importInput.value = "";
});
