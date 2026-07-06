const API_URL = "http://localhost:3000";

const appState = {
  taxData: null,
  federalYear: null,
  selectedProvince: null,
  selectedYear: null,
};

const elements = {
  loading: document.getElementById("loading"),
  errorMessage: document.getElementById("errorMessage"),
  incomeInput: document.getElementById("incomeInput"),
  provinceSelect: document.getElementById("provinceSelect"),
  yearDisplay: document.getElementById("yearDisplay"),
  federalTax: document.getElementById("federalTax"),
  provincialTax: document.getElementById("provincialTax"),
  totalTax: document.getElementById("totalTax"),
  resetButton: document.getElementById("resetButton"),
};

window.addEventListener("DOMContentLoaded", initializeApp);
elements.incomeInput.addEventListener("input", handleIncomeInput);
elements.provinceSelect.addEventListener("change", handleProvinceChange);
elements.resetButton.addEventListener("click", resetCalculator);

async function initializeApp() {
  showLoading(true);
  hideError();
  disableForm(true);

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}.`);
    }

    const data = await response.json();
    validateTaxData(data);

    appState.taxData = data;
    appState.federalYear = getLatestYear(data.federal);

    populateProvinceSelect(data.provincial);
    setDefaultProvinceAndYear();
    disableForm(false);
    calculateAndDisplayTax();
  } catch (error) {
    resetCalculator();
    showError(
      "Unable to download the tax bracket JSON file. Make sure the Tax-Bracket-App node server is running at http://localhost:3000."
    );
    console.error(error);
  } finally {
    showLoading(false);
  }
}

function validateTaxData(data) {
  if (!data || !data.federal || !data.provincial) {
    throw new Error("Invalid tax bracket data format.");
  }

  const federalYear = getLatestYear(data.federal);
  const federalBrackets = data.federal[federalYear]?.brackets;

  if (!Array.isArray(federalBrackets) || federalBrackets.length === 0) {
    throw new Error("Federal tax brackets are missing.");
  }
}

function populateProvinceSelect(provincialData) {
  const provinces = Object.keys(provincialData).sort();
  elements.provinceSelect.innerHTML = "";

  provinces.forEach((province) => {
    const option = document.createElement("option");
    option.value = province;
    option.textContent = province;
    elements.provinceSelect.appendChild(option);
  });
}

function setDefaultProvinceAndYear() {
  appState.selectedProvince = elements.provinceSelect.value;
  appState.selectedYear = getLatestYear(
    appState.taxData.provincial[appState.selectedProvince]
  );
  elements.yearDisplay.value = appState.selectedYear || appState.federalYear || "--";
}

function handleIncomeInput() {
  calculateAndDisplayTax();
}

function handleProvinceChange() {
  appState.selectedProvince = elements.provinceSelect.value;
  appState.selectedYear = getLatestYear(
    appState.taxData.provincial[appState.selectedProvince]
  );
  elements.yearDisplay.value = appState.selectedYear || "--";
  calculateAndDisplayTax();
}

function calculateAndDisplayTax() {
  if (!appState.taxData) {
    resetTaxResults();
    return;
  }

  const income = Number(elements.incomeInput.value);

  if (elements.incomeInput.value === "") {
    resetTaxResults();
    return;
  }

  if (!Number.isFinite(income)) {
    resetCalculator();
    return;
  }

  if (income < 0) {
    resetTaxResults();
    return;
  }

  const federalBrackets = appState.taxData.federal[appState.federalYear].brackets;
  const provincialBrackets =
    appState.taxData.provincial[appState.selectedProvince][appState.selectedYear]
      .brackets;

  const federalTax = calculateProgressiveTax(income, federalBrackets);
  const provincialTax = calculateProgressiveTax(income, provincialBrackets);
  const totalTax = federalTax + provincialTax;

  if (
    !Number.isFinite(federalTax) ||
    !Number.isFinite(provincialTax) ||
    !Number.isFinite(totalTax)
  ) {
    resetCalculator();
    return;
  }

  elements.federalTax.textContent = formatCurrency(federalTax);
  elements.provincialTax.textContent = formatCurrency(provincialTax);
  elements.totalTax.textContent = formatCurrency(totalTax);
}

function calculateProgressiveTax(income, brackets) {
  let tax = 0;

  for (const bracket of brackets) {
    const floor = Number(bracket.floor);
    const ceiling = Number(bracket.ceiling);
    const rate = Number(bracket.rate) / 100;

    if (!Number.isFinite(floor) || !Number.isFinite(rate)) {
      return Infinity;
    }

    if (income <= floor) {
      continue;
    }

    const upperLimit = ceiling === -1 ? income : Math.min(income, ceiling);
    const taxableAmount = Math.max(0, upperLimit - floor);
    tax += taxableAmount * rate;

    if (ceiling !== -1 && income <= ceiling) {
      break;
    }
  }

  return Number(tax.toFixed(2));
}

function getLatestYear(yearObject) {
  return Object.keys(yearObject)
    .map(Number)
    .filter(Number.isFinite)
    .sort((a, b) => b - a)[0]
    ?.toString();
}

function formatCurrency(amount) {
  return amount.toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function resetCalculator() {
  elements.incomeInput.value = "";
  resetTaxResults();
}

function resetTaxResults() {
  elements.federalTax.textContent = "$0.00";
  elements.provincialTax.textContent = "$0.00";
  elements.totalTax.textContent = "$0.00";
}

function showLoading(isLoading) {
  elements.loading.classList.toggle("hidden", !isLoading);
}

function showError(message) {
  elements.errorMessage.textContent = message;
  elements.errorMessage.classList.remove("hidden");
}

function hideError() {
  elements.errorMessage.textContent = "";
  elements.errorMessage.classList.add("hidden");
}

function disableForm(isDisabled) {
  elements.incomeInput.disabled = isDisabled;
  elements.provinceSelect.disabled = isDisabled;
  elements.resetButton.disabled = isDisabled;
}
